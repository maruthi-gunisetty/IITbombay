import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2, MapPin, Ruler, Sparkles, Upload, CheckCircle2,
  ArrowRight, ArrowLeft, AlertCircle, Image as ImageIcon
} from 'lucide-react';
import HavenNavbar from '../../components/haven/HavenNavbar';
import HavenFooter from '../../components/haven/HavenFooter';
import { propertiesAPI, valuationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_STATES, formatINR } from '../../utils/stampDuty';

const CITY_GEO_PRESETS = {
  Mumbai: { lat: 19.076, lng: 72.8777, state: 'Maharashtra' },
  Pune: { lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  Bengaluru: { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  Hyderabad: { lat: 17.385, lng: 78.4867, state: 'Telangana' },
  Chennai: { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  Delhi: { lat: 28.6139, lng: 77.209, state: 'Delhi' },
  Gurugram: { lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  Vijayawada: { lat: 16.5062, lng: 80.648, state: 'Andhra Pradesh' },
  Tirupati: { lat: 13.6288, lng: 79.4192, state: 'Andhra Pradesh' },
  Kolkata: { lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  Ahmedabad: { lat: 23.0225, lng: 72.5714, state: 'Gujarat' },
  Goa: { lat: 15.2993, lng: 74.124, state: 'Goa' }
};

const AMENITY_OPTIONS = [
  '24/7 Security',
  'Covered Parking',
  'EV Charging',
  'Solar Power',
  'Rainwater Harvesting',
  'Clubhouse & Gym',
  'Swimming Pool',
  'Power Backup',
  'Modular Kitchen',
  'Landscaped Garden'
];

const CURATED_PHOTOS = [
  { label: 'Modern Villa Exterior', url: '/property-photos/prop-14.jpg' },
  { label: 'Urban Apartment Tower', url: '/property-photos/prop-43.jpg' },
  { label: 'Independent House', url: '/property-photos/prop-48.jpg' },
  { label: 'High-Rise Sky Duplex', url: '/property-photos/prop-19.jpg' },
  { label: 'Commercial Executive Wing', url: '/property-photos/prop-39.jpg' },
  { label: 'Residential Land Plot', url: '/property-photos/prop-53.jpg' }
];

const INITIAL_FORM = {
  name: '',
  property_type: 'Apartment',
  state: 'Maharashtra',
  district: '',
  city: 'Mumbai',
  locality: '',
  postal_code: '',
  full_address: '',
  land_area_sqft: 1800,
  built_up_area_sqft: 1450,
  bedrooms: 3,
  bathrooms: 2,
  floors: 1,
  property_age_years: 2,
  construction_quality: 'A Grade',
  property_condition: 'Excellent',
  parking_spaces: 1,
  amenities: ['24/7 Security', 'Covered Parking', 'Power Backup'],
  latitude: 19.076,
  longitude: 72.8777,
  image_url: '/property-photos/prop-43.jpg'
};

export default function ListPropertyPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(() => {
    try {
      const saved = sessionStorage.getItem('vestora_draft_listing');
      return saved ? { ...INITIAL_FORM, ...JSON.parse(saved) } : INITIAL_FORM;
    } catch {
      return INITIAL_FORM;
    }
  });

  const [valuationPreview, setValuationPreview] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    try {
      sessionStorage.setItem('vestora_draft_listing', JSON.stringify(formData));
    } catch {
      // ignore storage quota errors
    }
  }, [formData]);

  const handleCityPreset = (cityName) => {
    const preset = CITY_GEO_PRESETS[cityName];
    setFormData((prev) => ({
      ...prev,
      city: cityName,
      state: preset ? preset.state : prev.state,
      district: prev.district || cityName,
      latitude: preset ? preset.lat : prev.latitude,
      longitude: preset ? preset.lng : prev.longitude
    }));
  };

  const toggleAmenity = (amenity) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity]
      };
    });
  };

  const handleEstimatePrice = async () => {
    setEstimating(true);
    setErrorMsg('');
    try {
      const res = await valuationAPI.predict({
        city: formData.city || 'Mumbai',
        locality: formData.locality || formData.city || 'Central',
        property_type: formData.property_type,
        land_area_sqft: Number(formData.land_area_sqft) || 1200,
        built_up_area_sqft: Number(formData.built_up_area_sqft) || 1200,
        bedrooms: Number(formData.bedrooms) || 0,
        bathrooms: Number(formData.bathrooms) || 1,
        property_age_years: Number(formData.property_age_years) || 1,
        construction_quality: formData.construction_quality,
        property_condition: formData.property_condition
      });
      setValuationPreview(res.data);
    } catch (err) {
      setErrorMsg('Could not run live valuation preview; final value will still be calculated on publish.');
    } finally {
      setEstimating(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      setErrorMsg('Please sign in first to upload your personal property photo, or select a gallery template below.');
      return;
    }
    setUploadingPhoto(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await propertiesAPI.uploadPhoto(fd);
      if (res.data?.image_url) {
        setFormData((prev) => ({ ...prev, image_url: res.data.image_url }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Photo upload failed. Make sure the file is JPG/PNG/WEBP under 8 MB.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!user) {
      sessionStorage.setItem('vestora_draft_listing', JSON.stringify(formData));
      navigate('/login');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        ...formData,
        district: formData.district || formData.city,
        full_address:
          formData.full_address.trim() ||
          `${formData.locality || 'Sector 1'}, ${formData.city}, ${formData.state}`,
        land_area_sqft: Number(formData.land_area_sqft) || 1200,
        built_up_area_sqft: Number(formData.built_up_area_sqft) || 1000,
        bedrooms: formData.property_type === 'Residential Plot' ? 0 : Number(formData.bedrooms) || 1,
        bathrooms: formData.property_type === 'Residential Plot' ? 0 : Number(formData.bathrooms) || 1,
        floors: Number(formData.floors) || 1,
        property_age_years: Number(formData.property_age_years) || 0,
        parking_spaces: Number(formData.parking_spaces) || 0,
        latitude: Number(formData.latitude) || 19.076,
        longitude: Number(formData.longitude) || 72.8777
      };
      const res = await propertiesAPI.create(payload);
      sessionStorage.removeItem('vestora_draft_listing');
      navigate(`/property/${res.data.id}`);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to publish property listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const isPlot = formData.property_type === 'Residential Plot';

  return (
    <div className="bg-[#F7F7F7] text-[#111111] min-h-screen flex flex-col font-sans antialiased">
      <HavenNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#10B981]">
              Owner &amp; Seller Listing Studio
            </span>
            <h1 className="text-3xl font-bold text-[#111111] tracking-tight mt-1">
              List Your Property on Gruha Anwesh
            </h1>
            <p className="text-sm text-[#525252] mt-1">
              Publish directly into the verified catalog with automatic AI valuation, geo-tagging &amp; lead tracking.
            </p>
          </div>
          {!user && (
            <Link
              to="/login"
              className="px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#262626]"
            >
              Sign In to Publish
            </Link>
          )}
        </div>

        {/* 3-Step Indicator */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { num: 1, title: 'Type & Location', icon: MapPin },
            { num: 2, title: 'Dimensions & AI Price', icon: Ruler },
            { num: 3, title: 'Photo & Publish', icon: ImageIcon }
          ].map((s) => {
            const IconComp = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                    : done
                    ? 'bg-emerald-50 text-[#111111] border-emerald-200'
                    : 'bg-white text-[#525252] border-[#EAEAEA]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ${
                    active ? 'bg-white/15 text-white' : done ? 'bg-[#10B981] text-white' : 'bg-[#F4F4F5] text-[#111111]'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : <IconComp className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className={`text-[10px] uppercase tracking-wider font-semibold ${active ? 'text-gray-300' : 'text-[#737373]'}`}>
                    Step {s.num}
                  </p>
                  <p className="text-xs font-semibold truncate">{s.title}</p>
                </div>
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handlePublish} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-sm space-y-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Property Listing Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Banjara Hills Avenue 4 BHK Residence"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Property Classification *
                  </label>
                  <select
                    value={formData.property_type}
                    onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs font-medium outline-none focus:border-[#111111]"
                  >
                    <option value="Apartment">Apartment / Flat</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Villa">Villa</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Residential Plot">Residential Plot / Land</option>
                    <option value="Commercial">Commercial Space</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Quick City Preset (Auto-fills State &amp; Map Coordinates)
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(CITY_GEO_PRESETS).map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => handleCityPreset(city)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        formData.city === city
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#F7F7F7] text-[#525252] border-[#E5E5E5] hover:border-[#111111]'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">State *</label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  >
                    {SUPPORTED_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">Locality / Sector *</label>
                  <input
                    type="text"
                    required
                    value={formData.locality}
                    onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                    placeholder="e.g. Jubilee Hills"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">Full Street Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.full_address}
                    onChange={(e) => setFormData({ ...formData, full_address: e.target.value })}
                    placeholder="Plot / Flat number, society or lane name, landmark..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">Postal PIN Code</label>
                  <input
                    type="text"
                    value={formData.postal_code}
                    onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                    placeholder="e.g. 500033"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium flex items-center gap-2 cursor-pointer"
                >
                  <span>Next: Dimensions &amp; AI Valuation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    {isPlot ? 'Total Plot Area (sq. ft.) *' : 'Built-Up / Super Area (sq. ft.) *'}
                  </label>
                  <input
                    type="number"
                    required
                    min="200"
                    value={formData.built_up_area_sqft}
                    onChange={(e) => setFormData({ ...formData, built_up_area_sqft: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                    Land / Parcel Area (sq. ft.) *
                  </label>
                  <input
                    type="number"
                    required
                    min="200"
                    value={formData.land_area_sqft}
                    onChange={(e) => setFormData({ ...formData, land_area_sqft: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1.5">Build Quality</label>
                  <select
                    value={formData.construction_quality}
                    onChange={(e) => setFormData({ ...formData, construction_quality: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                  >
                    <option value="Ultra Luxury Specification">Ultra Luxury Specification</option>
                    <option value="Premium">Premium</option>
                    <option value="A Grade">A Grade</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
              </div>

              {!isPlot && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">Bedrooms (BHK)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.bedrooms}
                      onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">Bathrooms</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.bathrooms}
                      onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">Floors</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.floors}
                      onChange={(e) => setFormData({ ...formData, floors: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">Age (Years)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.property_age_years}
                      onChange={(e) => setFormData({ ...formData, property_age_years: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-[#111111] mb-2">Included Amenities</span>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((am) => {
                    const active = formData.amenities.includes(am);
                    return (
                      <button
                        key={am}
                        type="button"
                        onClick={() => toggleAmenity(am)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#10B981] text-white border-[#10B981] font-medium'
                            : 'bg-[#F7F7F7] text-[#525252] border-[#E5E5E5] hover:border-[#111111]'
                        }`}
                      >
                        {am}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live AI Valuation Preview Box */}
              <div className="p-5 rounded-2xl bg-[#F7F7F7] border border-[#EAEAEA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#111111] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#10B981]" />
                    Preview AI Recommended Listing Valuation
                  </p>
                  {valuationPreview ? (
                    <div className="mt-1">
                      <span className="text-xl font-bold text-[#10B981]">
                        {formatINR(valuationPreview.estimated_value)}
                      </span>
                      <span className="text-xs text-[#525252] ml-2">
                        (Range: {formatINR(valuationPreview.lower_bound)} – {formatINR(valuationPreview.upper_bound)})
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-[#737373] mt-0.5">
                      Run our ML valuation engine to benchmark your fair market ask before publishing.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleEstimatePrice}
                  disabled={estimating}
                  className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium cursor-pointer shrink-0"
                >
                  {estimating ? 'Calculating...' : 'Estimate Fair Value'}
                </button>
              </div>

              <div className="flex justify-between pt-3 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-full bg-[#F4F4F5] hover:bg-[#EAEAEA] text-[#111111] text-xs font-medium flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium flex items-center gap-2 cursor-pointer"
                >
                  <span>Next: Exterior Photo &amp; Publish</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#EAEAEA] bg-[#F4F4F5]">
                    <img
                      src={formData.image_url}
                      alt={formData.name || 'Property preview'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] text-[#737373] mt-2">
                    Live Catalog Card Preview · {formData.property_type} in {formData.city}
                  </p>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div className="p-4 rounded-xl bg-[#F7F7F7] border border-dashed border-[#D4D4D8]">
                    <label className="block text-xs font-semibold text-[#111111] mb-1">
                      Upload Real Property Exterior Photo (JPG / PNG / WEBP)
                    </label>
                    <p className="text-[11px] text-[#737373] mb-3">
                      Recommended for real-world buyers: clear daylight shot of your house, apartment block, or plot.
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingPhoto ? 'Uploading Photo...' : 'Choose Photo File'}</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#111111] mb-2">
                      Or Select a Verified Exterior Preset
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {CURATED_PHOTOS.map((cp) => (
                        <button
                          key={cp.url}
                          type="button"
                          onClick={() => setFormData({ ...formData, image_url: cp.url })}
                          className={`rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer ${
                            formData.image_url === cp.url ? 'border-[#10B981]' : 'border-transparent hover:border-[#D4D4D8]'
                          }`}
                        >
                          <img src={cp.url} alt={cp.label} className="w-full h-16 object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-full bg-[#F4F4F5] hover:bg-[#EAEAEA] text-[#111111] text-xs font-medium flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  <span>{submitting ? 'Publishing...' : user ? 'Publish Live Property Listing' : 'Sign In & Publish Listing'}</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </main>

      <HavenFooter />
    </div>
  );
}

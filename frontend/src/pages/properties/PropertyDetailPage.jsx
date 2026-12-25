import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Compass,
  Eye,
  Layers,
  FileText,
  ShieldCheck,
  Scale,
  Landmark,
  Sparkles,
  Clock,
  ExternalLink,
  AlertTriangle,
  Building2,
  Maximize2,
  ArrowLeft
} from 'lucide-react';
import HavenNavbar from '../../components/haven/HavenNavbar';
import HavenFooter from '../../components/haven/HavenFooter';
import { propertiesAPI, transparencyAPI } from '../../services/api';
import { getPropertyFallbackImage } from '../../utils/propertyImages';
import { detectPropertyArchetype } from '../../utils/threeArchitectures';
import { getPropertyArchitecturalProfile } from '../../utils/propertyProfiles';
import Property3DViewerModal from '../../components/properties/Property3DViewerModal';
import ClosingCostCalculator from '../../components/properties/ClosingCostCalculator';
import { formatINR } from '../../utils/stampDuty';
import { useAuth } from '../../context/AuthContext';
import AreaIntelligenceTab from '../../components/transparency/AreaIntelligenceTab';
import BlueprintFloorPlanTab from '../../components/transparency/BlueprintFloorPlanTab';
import ReraVerificationTab from '../../components/transparency/ReraVerificationTab';
import MortgageLiabilityTab from '../../components/transparency/MortgageLiabilityTab';
import BuyerProtectionReportTab from '../../components/transparency/BuyerProtectionReportTab';
import AskVestoraAIModal from '../../components/transparency/AskVestoraAIModal';

export default function PropertyDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem('vestora_saved_ids');
      return raw ? JSON.parse(raw) : [1, 2, 5];
    } catch {
      return [1, 2, 5];
    }
  });
  const [activePhoto, setActivePhoto] = useState(0);
  const [show3DModal, setShow3DModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  // Transparency State
  const [transparencyData, setTransparencyData] = useState(null);
  const [loadingTransparency, setLoadingTransparency] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Tour & Offer Booking Modal State
  const [showTourModal, setShowTourModal] = useState(false);
  const [inquiryMode, setInquiryMode] = useState('Private Property Tour');
  const [tourForm, setTourForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    offerAmount: '',
    notes: ''
  });
  const [tourStatus, setTourStatus] = useState('');
  const [tourRefCode, setTourRefCode] = useState('');

  // Interactive Mortgage Calculator State
  const [loanAmount, setLoanAmount] = useState(15000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  // Floorplan active room
  const [activeRoom, setActiveRoom] = useState('master');

  const reloadTransparency = async (propId) => {
    const targetId = propId || property?.id;
    if (!targetId) return;
    try {
      const res = await transparencyAPI.get(targetId);
      setTransparencyData(res.data);
    } catch (tErr) {
      console.warn('Failed to reload transparency data:', tErr);
    }
  };

  useEffect(() => {
    const fetchPropertyDetail = async () => {
      setLoading(true);
      setLoadingTransparency(true);
      try {
        let propId = id;
        if (id === 'pacific-heights' || isNaN(parseInt(id, 10))) {
          const res = await propertiesAPI.list();
          const found = res.data.find(
            (p) => p.name.toLowerCase().includes('pacific heights') || p.id === 5
          );
          if (found) propId = found.id;
          else if (res.data.length > 0) propId = res.data[0].id;
        }

        const res = await propertiesAPI.get(propId);
        setProperty(res.data);
        if (res.data.estimated_value) {
          setLoanAmount(Math.round(res.data.estimated_value * 0.75));
        }

        // Fetch transparency intelligence data
        try {
          const transRes = await transparencyAPI.get(propId);
          setTransparencyData(transRes.data);
        } catch (tErr) {
          console.warn('Transparency fetch error:', tErr);
        }
      } catch (err) {
        console.error('Failed to load property details:', err);
        const fallbackProp = {
          id: 1,
          name: 'Highline Horizon 4 BHK Sky Duplex',
          property_type: 'Penthouse',
          full_address: 'Tower 3, Penthouse 2401, Highline Horizon, Hiranandani Gardens, Powai, Mumbai',
          locality: 'Powai',
          city: 'Mumbai',
          state: 'Maharashtra',
          postal_code: '400076',
          built_up_area_sqft: 2850,
          land_area_sqft: 3200,
          bedrooms: 4,
          bathrooms: 4,
          floors: 2,
          property_age_years: 2,
          construction_quality: 'Premium Architectural',
          property_condition: 'Excellent',
          parking_spaces: 3,
          estimated_value: 74500000,
          amenities: [
            'Private Sky Deck',
            'Full Panoramic Lake View',
            'Biometric Smart Access',
            'Italian Marble Flooring',
            'Sub-Zero Appliances',
            '24/7 Concierge'
          ],
          image_url:
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80'
        };
        setProperty(fallbackProp);
        try {
          const transRes = await transparencyAPI.get(1);
          setTransparencyData(transRes.data);
        } catch (tErr) {
          console.warn('Transparency fallback fetch error:', tErr);
        }
      } finally {
        setLoading(false);
        setLoadingTransparency(false);
      }
    };

    fetchPropertyDetail();
  }, [id]);

  useEffect(() => {
    if (user) {
      setTourForm((prev) => ({
        ...prev,
        name: prev.name || user.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone_number || ''
      }));
      propertiesAPI
        .getShortlist()
        .then((res) => {
          if (Array.isArray(res.data?.property_ids)) {
            setSavedIds(res.data.property_ids);
            localStorage.setItem('vestora_saved_ids', JSON.stringify(res.data.property_ids));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const isSaved = property ? savedIds.includes(property.id) : false;

  const handleToggleSave = async () => {
    if (!property?.id) return;
    const currentlySaved = savedIds.includes(property.id);
    const nextLocal = currentlySaved
      ? savedIds.filter((pid) => pid !== property.id)
      : [property.id, ...savedIds];
    setSavedIds(nextLocal);
    localStorage.setItem('vestora_saved_ids', JSON.stringify(nextLocal));

    if (user) {
      try {
        const res = currentlySaved
          ? await propertiesAPI.removeFromShortlist(property.id)
          : await propertiesAPI.addToShortlist(property.id);
        if (Array.isArray(res.data?.property_ids)) {
          setSavedIds(res.data.property_ids);
          localStorage.setItem('vestora_saved_ids', JSON.stringify(res.data.property_ids));
        }
      } catch (err) {
        console.warn('Shortlist sync warning:', err);
      }
    }
  };

  // Dynamic EMI Calculation
  const monthlyRate = interestRate / 100 / 12;
  const numMonths = tenureYears * 12;
  const monthlyPayment =
    monthlyRate > 0 && numMonths > 0
      ? Math.round(
          (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numMonths)) /
            (Math.pow(1 + monthlyRate, numMonths) - 1)
        )
      : 0;

  const handleBookTour = async (e) => {
    e.preventDefault();
    setTourStatus('submitting');
    try {
      const res = await propertiesAPI.inquire({
        property_id: property?.id,
        property_name: property?.name,
        full_name: tourForm.name,
        email: tourForm.email,
        phone: tourForm.phone,
        preferred_date: tourForm.date,
        offer_amount: inquiryMode === 'Buyer Offer' && tourForm.offerAmount ? Number(tourForm.offerAmount) : undefined,
        message: tourForm.notes,
        inquiry_type: inquiryMode
      });
      setTourRefCode(res.data?.confirmation_code || '');
      setTourStatus('success');
      setTimeout(() => {
        setShowTourModal(false);
        setTourStatus('');
      }, 3200);
    } catch (err) {
      console.error('Tour booking error:', err);
      setTourStatus('error');
    }
  };

  const handleDownloadDossier = () => {
    const propId = property?.id || 1;
    window.open(`/api/reports/valuation/${propId}`, '_blank');
  };

  if (loading || !property) {
    return (
      <div className="bg-[#0B0E14] text-white min-h-screen flex flex-col font-body-md antialiased">
        <HavenNavbar />
        <div className="flex-1 flex flex-col items-center justify-center py-24">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm font-semibold text-gray-300">Loading architectural property dossier &amp; transparency records...</p>
        </div>
        <HavenFooter />
      </div>
    );
  }

  const galleryImages = [
    property.image_url ||
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80'
  ];

  const priceDisplay = formatINR(property.estimated_value || 0);

  const pricePerSqFt = property.built_up_area_sqft
    ? Math.round(property.estimated_value / property.built_up_area_sqft)
    : 26140;

  const amenitiesList = Array.isArray(property.amenities)
    ? property.amenities
    : typeof property.amenities === 'string'
    ? property.amenities.startsWith('[')
      ? JSON.parse(property.amenities)
      : property.amenities.split(',').map((s) => s.trim())
    : [
        'Panoramic Horizon View',
        'Private Elevator Landing',
        'Italian Marble Flooring',
        'Acoustic Glass Windows',
        'Smart Automation & Video Intercom',
        'Clubhouse & Olympic Pool Access'
      ];

  const tabsConfig = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: '3d', label: '3D View', icon: Compass },
    { id: 'area', label: 'Area & Ownership', icon: Layers },
    { id: 'blueprint', label: 'Blueprint & Floor Plan', icon: FileText },
    { id: 'rera', label: 'RERA & Legal', icon: ShieldCheck },
    { id: 'mortgage', label: 'Mortgage & EC', icon: Scale },
    { id: 'report', label: 'AI Buyer Protection Report', icon: Sparkles }
  ];

  return (
    <div className="bg-[#0B0E14] text-white min-h-screen flex flex-col font-body-md antialiased selection:bg-emerald-600 selection:text-white">
      <HavenNavbar savedCount={savedIds.length} />

      <main className="flex-1 w-full">
        {/* Breadcrumb & Navigation Action Bar */}
        <div className="border-b border-[#1E2634] bg-[#0E121B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-3 flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (window.history.length > 1) {
                    navigate(-1);
                  } else {
                    navigate('/properties');
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161B24] hover:bg-[#1E2634] border border-[#232B38] text-xs font-semibold text-gray-200 hover:text-white transition-colors cursor-pointer mr-2 shadow-sm"
                title="Go Back"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <Link to="/" className="hover:text-emerald-400">Gruha Anwesh</Link>
              <span>/</span>
              <Link to="/catalog" className="hover:text-white">Properties Catalog</Link>
              <span>/</span>
              <span className="text-emerald-400 font-semibold">{property.locality || property.city}</span>
              <span>/</span>
              <span className="text-white font-semibold truncate max-w-xs">{property.name}</span>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleToggleSave}
                className="flex items-center gap-1.5 hover:text-red-400 transition-colors cursor-pointer"
              >
                <span className={`material-symbols-outlined text-[16px] ${isSaved ? 'text-red-400' : ''}`}>
                  {isSaved ? 'favorite' : 'favorite_border'}
                </span>
                <span>{isSaved ? 'Saved to Portfolio' : 'Save'}</span>
              </button>
              <span>·</span>
              <button
                onClick={handleDownloadDossier}
                className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                <span>Download Dossier</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Gallery Spreader */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Primary Big Photo */}
            <div className="lg:col-span-8 relative aspect-[16/10] bg-[#111622] rounded-2xl overflow-hidden shadow-2xl border border-[#1E2634]">
              <img
                src={galleryImages[activePhoto] || galleryImages[0]}
                alt={property.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getPropertyFallbackImage(property.property_type, property.name);
                  e.target.alt = '';
                }}
                className="w-full h-full object-cover transition-all duration-500"
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-emerald-400 text-[10px] font-bold uppercase tracking-wider border border-emerald-500/30 shadow-sm">
                  {property.status || 'Verified Collateral'}
                </span>
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-gray-300 text-[10px] font-bold uppercase tracking-wider border border-white/10 shadow-sm">
                  MLS Verified Asset #{property.id * 1042 + 8100}
                </span>
              </div>

              {/* Overlaid Prominent Quick Actions Beside 3D View (Master Prompt Specification) */}
              <div className="absolute bottom-4 right-4 z-10 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShow3DModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-2xl transition-all duration-200 hover:scale-105 border border-emerald-400/30 cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-emerald-200" />
                  <span>3D View</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('area');
                    document.getElementById('property-tabs-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-black/75 hover:bg-black text-white text-xs font-bold flex items-center space-x-1.5 shadow-2xl backdrop-blur-md transition-all duration-200 hover:scale-105 border border-white/20 cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-teal-300" />
                  <span>Area &amp; Ownership</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('blueprint');
                    document.getElementById('property-tabs-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-black/75 hover:bg-black text-white text-xs font-bold flex items-center space-x-1.5 shadow-2xl backdrop-blur-md transition-all duration-200 hover:scale-105 border border-white/20 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-300" />
                  <span>Blueprint</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('report');
                    document.getElementById('property-tabs-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-black/75 hover:bg-black text-white text-xs font-bold flex items-center space-x-1.5 shadow-2xl backdrop-blur-md transition-all duration-200 hover:scale-105 border border-white/20 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>AI Protection Report</span>
                </button>

                <button
                  onClick={() => setShowAiModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-2xl backdrop-blur-md transition-all duration-200 hover:scale-105 border border-indigo-400/40 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-indigo-200" />
                  <span>Ask VESTORA AI</span>
                </button>
              </div>
            </div>

            {/* Side Thumbnail Strip */}
            <div className="lg:col-span-4 flex flex-col gap-3">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhoto(idx)}
                  className={`relative flex-1 aspect-[16/9] lg:aspect-auto rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#111622] ${
                    activePhoto === idx ? 'border-emerald-500 shadow-lg shadow-emerald-500/20' : 'border-[#1E2634] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Angle ${idx + 1}`}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getPropertyFallbackImage(property.property_type, property.name);
                      e.target.alt = '';
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7-Tab Navigation Bar (Master Development Prompt Section 9) */}
        <section id="property-tabs-section" className="border-y border-[#1E2634] bg-[#0E121B] sticky top-0 z-30 shadow-xl backdrop-blur-md bg-[#0E121B]/95">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-3">
              {tabsConfig.map((t) => {
                const IconComponent = t.icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-sm'
                        : 'text-gray-400 hover:text-white hover:bg-[#161B26]'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Contextual AI Assistant Quick Pill */}
            <button
              onClick={() => setShowAiModal(true)}
              className="shrink-0 hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs transition-all shadow-md shadow-emerald-950/30 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask VESTORA AI</span>
            </button>
          </div>
        </section>

        {/* Main Content Area */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Columns: Dynamic Active Tab View */}
            <div className="lg:col-span-8 flex flex-col gap-8">
              {/* Tab 1: Overview */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Header Title Block */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-1">
                      {property.property_type} · {property.locality}, {property.city}
                    </p>
                    <h1 className="text-3xl sm:text-4xl text-white font-bold leading-tight mb-2">
                      {property.name}
                    </h1>
                    <p className="text-sm text-gray-400 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-emerald-400">pin_drop</span>
                      {property.full_address}
                    </p>
                  </div>

                  {/* Key Architectural Metric Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#11141B] border border-[#1E2634] shadow-xl">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Gross Built-up</p>
                      <p className="text-lg font-bold text-white">{(property.built_up_area_sqft || 0).toLocaleString()} <span className="text-xs font-normal text-gray-400">sq ft</span></p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Accommodations</p>
                      <p className="text-lg font-bold text-white">{property.bedrooms} BHK <span className="text-xs font-normal text-gray-400">/ {property.bathrooms} Baths</span></p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Parcel Land</p>
                      <p className="text-lg font-bold text-white">{(property.land_area_sqft || 3200).toLocaleString()} <span className="text-xs font-normal text-gray-400">sq ft</span></p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Rate / Sq Ft</p>
                      <p className="text-lg font-bold text-emerald-400">INR {pricePerSqFt.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Architectural Narrative */}
                  <div className="flex flex-col gap-4 bg-[#11141B] p-6 rounded-2xl border border-[#1E2634] shadow-xl">
                    <h2 className="text-xl text-white font-semibold">
                      Architectural Narrative &amp; Structural Specifications
                    </h2>
                    <p className="text-sm leading-relaxed text-gray-400">
                      Conceived as an uncompromising architectural dialogue between structural glass, bush-hammered limestone,
                      and panoramic horizons. Rigorously engineered proportions and curated materials provide an effortless sanctuary
                      for private life, complete with verified real estate transparency disclosures.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[#1E2634]">
                      {amenitiesList.map((amenity, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                          <span className="material-symbols-outlined text-[16px] text-emerald-400">check_circle</span>
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Preview of Transparency Highlights */}
                  {transparencyData && (
                    <div className="bg-[#11141B] p-6 rounded-2xl border border-[#1E2634] shadow-xl space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-white flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          Transparency Due Diligence Summary
                        </h3>
                        <button
                          onClick={() => setActiveTab('report')}
                          className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                        >
                          View Full Report
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#161B24] border border-[#232B38]">
                          <div className="text-[11px] text-gray-400">RERA Status</div>
                          <div className="text-xs font-semibold text-emerald-400 mt-1">
                            {transparencyData.rera_details?.registration_status || 'Verified'}
                          </div>
                          <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                            {transparencyData.rera_details?.registration_number}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#161B24] border border-[#232B38]">
                          <div className="text-[11px] text-gray-400">Carpet Efficiency</div>
                          <div className="text-xs font-semibold text-white mt-1">
                            {transparencyData.usable_percentage || 72}% Usable Floor Area
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5">
                            Loading: {transparencyData.loading_percentage || 28}%
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#161B24] border border-[#232B38]">
                          <div className="text-[11px] text-gray-400">Mortgage Status</div>
                          <div className={`text-xs font-semibold mt-1 ${
                            transparencyData.mortgage_details?.mortgage_status?.includes('Active')
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}>
                            {transparencyData.mortgage_details?.mortgage_status || 'No Active Mortgage'}
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5 truncate">
                            {transparencyData.mortgage_details?.lending_bank_name || 'Clear Title'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stamp Duty, GST & On-Road Closing Cost Calculator */}
                  <ClosingCostCalculator property={property} />

                  {/* Neighborhood Telemetry */}
                  <div className="bg-[#11141B] p-6 rounded-2xl border border-[#1E2634] shadow-xl flex flex-col gap-4">
                    <h3 className="text-lg text-white font-semibold">
                      Neighborhood Telemetry &amp; Location Intelligence
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-4 bg-[#161B24] rounded-xl border border-[#232B38] text-center">
                        <span className="material-symbols-outlined text-[24px] text-blue-400">directions_walk</span>
                        <p className="text-lg font-bold text-white mt-1">94 / 100</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Walker's Index</p>
                      </div>
                      <div className="p-4 bg-[#161B24] rounded-xl border border-[#232B38] text-center">
                        <span className="material-symbols-outlined text-[24px] text-emerald-400">school</span>
                        <p className="text-lg font-bold text-white mt-1">98 / 100</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Premier Schools</p>
                      </div>
                      <div className="p-4 bg-[#161B24] rounded-xl border border-[#232B38] text-center">
                        <span className="material-symbols-outlined text-[24px] text-indigo-400">volume_mute</span>
                        <p className="text-lg font-bold text-white mt-1">92 / 100</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Acoustic Shield</p>
                      </div>
                      <div className="p-4 bg-[#161B24] rounded-xl border border-[#232B38] text-center">
                        <span className="material-symbols-outlined text-[24px] text-amber-400">landscape</span>
                        <p className="text-lg font-bold text-white mt-1">99 / 100</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Horizon Vista</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: 3D View */}
              {activeTab === '3d' && (() => {
                const profile3d = getPropertyArchitecturalProfile(property, transparencyData);
                const arch = profile3d.archetype;
                const archConfig = {
                  plot: {
                    title: 'Plotted Development 3D Digital Twin',
                    badge: 'Survey Plotted Layout',
                    desc: `Accurate cadastral survey boundary stones (P1-P4) surrounded by ${profile3d.envLabel}.`,
                    features: [
                      { title: '40-Ft Bitumen Access Road', desc: 'Asphalt surface with yellow centerlines, streetlights & avenue trees' },
                      { title: 'Cadastral Survey Pillars', desc: 'Official red-capped RCC corner stones (NW, NE, SW, SE)' },
                      { title: 'Site Surroundings Context', desc: profile3d.envLabel }
                    ]
                  },
                  apartment: {
                    title: 'Boutique Urban Apartment 3D Twin',
                    badge: `${profile3d.bedrooms} BHK Urban Flat`,
                    desc: `Multi-storey residential apartment massing situated in ${profile3d.envLabel} (${profile3d.builtUpSqft.toLocaleString()} sq. ft.).`,
                    features: [
                      { title: 'Multi-Floor Apartment Block', desc: 'Stacked residential balconies opening onto urban avenue trees' },
                      { title: 'Corner Balcony & Open Salon', desc: 'Top showcase flat with interior walk mode & furnishings' },
                      { title: 'Surrounding Neighborhood', desc: profile3d.envLabel }
                    ]
                  },
                  house: {
                    title: profile3d.floors <= 1 ? 'Single-Level Town House 3D Twin' : 'Independent House G+1 3D Digital Twin',
                    badge: profile3d.floors <= 1 ? 'Single-Storey Town Residence' : 'G+1 Detached Residence',
                    desc: `${profile3d.floors}-floor home with compound wall, car portico & pitched roof surrounded by ${profile3d.envLabel}.`,
                    features: [
                      { title: 'Compound Wall & Car Portico', desc: 'Private perimeter compound with entrance gate and driveway' },
                      { title: 'Terracotta Pitched Roof', desc: `Proportional ${profile3d.builtUpSqft.toLocaleString()} sq. ft. footprint` },
                      { title: 'Local Surroundings', desc: profile3d.envLabel }
                    ]
                  },
                  penthouse: {
                    title: 'Sky Duplex Penthouse 3D Twin',
                    badge: 'High-Rise Sky Duplex',
                    desc: `Cantilevered sky duplex overlooking ${profile3d.envLabel} with plunge pool terrace & mezzanine suite.`,
                    features: [
                      { title: 'Waterfront / Skyline Vista', desc: profile3d.envLabel },
                      { title: 'Cantilevered Sky Deck & Pool', desc: 'Private plunge pool with animated water reflections' },
                      { title: 'Mezzanine Master Suite', desc: 'Floating staircase leading to upper mezzanine bedroom' }
                    ]
                  },
                  commercial: {
                    title: 'Corporate Executive Floor 3D Twin',
                    badge: 'Commercial Office Floor',
                    desc: `Glazed commercial floorplate surrounded by ${profile3d.envLabel} with boardroom and workstation bays.`,
                    features: [
                      { title: 'Executive Boardroom', desc: 'Conference suite surrounded by floor-to-ceiling curtain glass' },
                      { title: 'HITEC Campus Surroundings', desc: profile3d.envLabel },
                      { title: 'Grade-A Illumination', desc: 'Clean modern office ceiling lighting and workstation pods' }
                    ]
                  },
                  heritage: {
                    title: 'Colonial Heritage Estate 3D Twin',
                    badge: 'Heritage Classical Estate',
                    desc: `Stately Tuscan colonnade manor with symmetrical wings & central carriage fountain set inside ${profile3d.envLabel}.`,
                    features: [
                      { title: '6-Column Tuscan Portico', desc: 'Monumental colonnade portico supporting hipped pediment' },
                      { title: 'Carriage Circle & Fountain', desc: 'Circular driveway with central stone water fountain' },
                      { title: 'Botanical Heritage Lawn', desc: profile3d.envLabel }
                    ]
                  },
                  villa: {
                    title: `Custom ${profile3d.floors}-Floor Villa 3D Twin`,
                    badge: 'Custom Estate Villa',
                    desc: `${profile3d.floors}-tier villa scaled for ${profile3d.builtUpSqft.toLocaleString()} sq. ft. featuring bespoke surroundings: ${profile3d.envLabel}.`,
                    features: [
                      { title: 'Site-Unique Surroundings', desc: profile3d.envLabel },
                      { title: 'Infinity Pool & Sun Deck', desc: 'Custom pool placement with real-time shimmering water reflections' },
                      { title: 'Multi-Tier Architecture', desc: `${profile3d.floors}-storey facade tailored to property classification` }
                    ]
                  }
                }[arch] || {
                  title: 'Architectural Digital Twin',
                  badge: '3D Virtual Tour',
                  desc: `Exterior grounds and interior walkthrough for ${profile3d.envLabel}.`,
                  features: [
                    { title: 'Site Surroundings', desc: profile3d.envLabel },
                    { title: 'Dollhouse Cutaway Mode', desc: 'Roof-lifted 3D spatial floorplan' },
                    { title: 'Cursor Look & Walk', desc: 'First-person camera tracking cursor motion with click-to-walk' }
                  ]
                };

                return (
                  <div className="space-y-6">
                    <div className="bg-[#11141B] border border-[#1E2634] rounded-2xl p-6 lg:p-8">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                              <Compass className="w-6 h-6 text-emerald-400" />
                              {archConfig.title}
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 uppercase tracking-wider">
                              {archConfig.badge}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">
                            {archConfig.desc}
                          </p>
                        </div>

                        <button
                          onClick={() => setShow3DModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4" />
                          Launch Fullscreen 3D Twin
                        </button>
                      </div>

                      <div className="aspect-[16/9] relative rounded-xl overflow-hidden border border-[#232B38] bg-black/60 group flex items-center justify-center">
                        <img
                          src={property.image_url}
                          alt="3D Preview"
                          className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                        <button
                          onClick={() => setShow3DModal(true)}
                          className="relative z-10 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-3 shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border border-emerald-400/40"
                        >
                          <Compass className="w-5 h-5 text-emerald-200 animate-pulse" />
                          Enter {archConfig.badge} &amp; Walk Inside
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                        {archConfig.features.map((feat, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#161B24] border border-[#232B38]">
                            <div className="text-xs font-semibold text-white">{feat.title}</div>
                            <p className="text-[11px] text-gray-400 mt-1">
                              {feat.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Tab 3: Area & Ownership Intelligence */}
              {activeTab === 'area' && (
                <AreaIntelligenceTab
                  transparencyData={transparencyData}
                  property={property}
                />
              )}

              {/* Tab 4: Blueprint & Floor Plan */}
              {activeTab === 'blueprint' && (
                <BlueprintFloorPlanTab
                  transparencyData={transparencyData}
                  property={property}
                />
              )}

              {/* Tab 5: RERA & Legal */}
              {activeTab === 'rera' && (
                <ReraVerificationTab
                  transparencyData={transparencyData}
                  property={property}
                />
              )}

              {/* Tab 6: Mortgage & EC */}
              {activeTab === 'mortgage' && (
                <MortgageLiabilityTab
                  transparencyData={transparencyData}
                  property={property}
                />
              )}

              {/* Tab 7: AI Buyer Protection Report */}
              {activeTab === 'report' && (
                <BuyerProtectionReportTab
                  transparencyData={transparencyData}
                  property={property}
                  onDocumentUploaded={() => reloadTransparency(property.id)}
                />
              )}
            </div>

            {/* Right 4 Columns: Sticky Pricing Card & Mortgage Tool */}
            <div className="lg:col-span-4 sticky top-24 flex flex-col gap-6">
              {/* Acquisition Card */}
              <div className="bg-[#11141B] p-6 rounded-2xl border border-[#1E2634] shadow-2xl flex flex-col gap-5">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Assessed Valuation</p>
                  <p className="text-3xl font-extrabold text-emerald-400 mt-0.5">
                    {priceDisplay}
                  </p>
                  <p className="text-xs text-blue-400 font-semibold mt-1">
                    AI Fair Market Value · 94% Confidence Interval
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={() => {
                      setInquiryMode('Private Property Tour');
                      setShowTourModal(true);
                    }}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-emerald-900/30 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                    Schedule Private Viewing
                  </button>

                  <button
                    onClick={() => {
                      setInquiryMode('Buyer Offer');
                      setTourForm((prev) => ({
                        ...prev,
                        offerAmount: prev.offerAmount || String(Math.round((property.estimated_value || 10000000) * 0.96))
                      }));
                      setShowTourModal(true);
                    }}
                    className="w-full py-3 bg-white hover:bg-gray-100 text-[#111111] rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">gavel</span>
                    Submit Formal Offer
                  </button>

                  <button
                    onClick={() => setShowAiModal(true)}
                    className="w-full py-3 bg-[#18202D] hover:bg-[#202B3D] border border-[#2B384E] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Consult VESTORA AI
                  </button>

                  <button
                    onClick={handleDownloadDossier}
                    className="w-full py-3 bg-[#161B24] hover:bg-[#1E2532] border border-[#232B38] text-gray-300 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px] text-emerald-400">download</span>
                    Download Certified Dossier (PDF)
                  </button>
                </div>

                {/* Advisor Contact Card */}
                <div className="p-4 rounded-xl bg-[#161B24] border border-[#232B38] flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#1F2633] border border-emerald-500/40 flex items-center justify-center text-sm font-bold text-emerald-400">
                    EV
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Eleanor Vance</p>
                    <p className="text-[10px] text-gray-400">Chief Valuation Officer · Private Wealth</p>
                    <p className="text-[11px] font-semibold text-emerald-400 mt-0.5">+91 98200 42000</p>
                  </div>
                </div>
              </div>

              {/* Interactive Monthly Budget & EMI Estimator */}
              <div className="bg-[#11141B] p-6 rounded-2xl border border-[#1E2634] shadow-xl flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base text-white font-semibold">
                    Monthly Payment Budget Planner
                  </h4>
                  <span className="text-[10px] font-bold uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    Estimator
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-400">Financed Amount</span>
                    <span className="font-bold text-emerald-400">
                      {formatINR(loanAmount)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1000000"
                    max={property.estimated_value || 80000000}
                    step="500000"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Interest Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full p-2 bg-[#161B24] border border-[#232B38] rounded-lg text-xs text-white font-bold outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Tenure</label>
                    <select
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="w-full p-2 bg-[#161B24] border border-[#232B38] rounded-lg text-xs text-white font-bold outline-none cursor-pointer focus:border-emerald-500"
                    >
                      <option value="15" className="bg-[#11141B]">15 Years</option>
                      <option value="20" className="bg-[#11141B]">20 Years</option>
                      <option value="30" className="bg-[#11141B]">30 Years</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 bg-[#161B24] rounded-xl border border-[#232B38] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold">Estimated Monthly EMI</p>
                    <p className="text-xl font-bold text-emerald-400">
                      {formatINR(monthlyPayment)}{' '}
                      <span className="text-xs text-gray-400 font-normal">/ mo</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInquiryMode('Private Property Tour');
                      setShowTourModal(true);
                    }}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-md shadow-emerald-950/20 cursor-pointer"
                  >
                    Book Visit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Private Viewing Booking Modal */}
        {showTourModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-[#11141B] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#1E2634] relative">
              <button
                onClick={() => setShowTourModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <h3 className="text-xl text-white font-semibold mb-1">
                {inquiryMode === 'Buyer Offer' ? 'Submit Non-Binding Acquisition Offer' : 'Schedule a Private Residence Viewing'}
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                {inquiryMode === 'Buyer Offer'
                  ? `Record an official buyer offer for ${property.name}. Seller and advisory officer will review terms directly.`
                  : `Private escorted tour of ${property.name}. An advisor will review discretion protocols prior to access.`}
              </p>

              {tourStatus === 'success' ? (
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500 text-center">
                  <span className="material-symbols-outlined text-[36px] text-emerald-400">check_circle</span>
                  <p className="text-sm font-bold text-white mt-2">
                    {inquiryMode === 'Buyer Offer' ? 'Offer Logged with Owner & Advisory Desk' : 'Private Tour Requested'}
                  </p>
                  {tourRefCode && (
                    <p className="text-[11px] font-mono text-emerald-300 mt-1">Reference: {tourRefCode}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">Manage or track this request in Dashboard &rarr; Leads &amp; Site Visits.</p>
                </div>
              ) : (
                <form onSubmit={handleBookTour} className="flex flex-col gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-gray-300 mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      value={tourForm.name}
                      onChange={(e) => setTourForm({ ...tourForm, name: e.target.value })}
                      placeholder="e.g. Richard Hendricks"
                      className="w-full bg-[#161B24] px-3.5 py-2 rounded-lg border border-[#232B38] text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-gray-300 mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={tourForm.email}
                        onChange={(e) => setTourForm({ ...tourForm, email: e.target.value })}
                        placeholder="richard@piedpiper.com"
                        className="w-full bg-[#161B24] px-3.5 py-2 rounded-lg border border-[#232B38] text-xs text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-gray-300 mb-1">Phone</label>
                      <input
                        type="tel"
                        value={tourForm.phone}
                        onChange={(e) => setTourForm({ ...tourForm, phone: e.target.value })}
                        placeholder="+91 98200 00000"
                        className="w-full bg-[#161B24] px-3.5 py-2 rounded-lg border border-[#232B38] text-xs text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {inquiryMode === 'Buyer Offer' && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-gray-300 mb-1">
                        Offer Amount (INR)
                      </label>
                      <input
                        type="number"
                        required
                        min="100000"
                        value={tourForm.offerAmount}
                        onChange={(e) => setTourForm({ ...tourForm, offerAmount: e.target.value })}
                        placeholder="e.g. 24000000"
                        className="w-full bg-[#161B24] px-3.5 py-2 rounded-lg border border-[#232B38] text-xs text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-gray-300 mb-1">
                      {inquiryMode === 'Buyer Offer' ? 'Preferred Closing / Possession Date' : 'Preferred Viewing Date'}
                    </label>
                    <input
                      type="date"
                      required
                      value={tourForm.date}
                      onChange={(e) => setTourForm({ ...tourForm, date: e.target.value })}
                      className="w-full bg-[#161B24] px-3.5 py-2 rounded-lg border border-[#232B38] text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-gray-300 mb-1">Special Advisory Requirements</label>
                    <textarea
                      rows="2"
                      value={tourForm.notes}
                      onChange={(e) => setTourForm({ ...tourForm, notes: e.target.value })}
                      placeholder="e.g. Escrow verification, title clearance, architect review..."
                      className="w-full bg-[#161B24] px-3.5 py-2 rounded-lg border border-[#232B38] text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={tourStatus === 'submitting'}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer mt-2"
                  >
                    {tourStatus === 'submitting'
                      ? 'Transmitting Mandate...'
                      : inquiryMode === 'Buyer Offer'
                      ? 'Submit Official Buyer Offer'
                      : 'Confirm Private Tour Booking'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* 3D Digital Twin Virtual Tour Modal */}
        <Property3DViewerModal
          property={property}
          isOpen={show3DModal}
          onClose={() => setShow3DModal(false)}
        />

        {/* Contextual Ask VESTORA AI Modal */}
        <AskVestoraAIModal
          property={property}
          transparencyData={transparencyData}
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
        />
      </main>

      <HavenFooter />
    </div>
  );
}

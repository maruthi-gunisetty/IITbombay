import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, Scale } from 'lucide-react';
import HavenNavbar from '../../components/haven/HavenNavbar';
import HavenFooter from '../../components/haven/HavenFooter';
import { propertiesAPI } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import PropertyImage from '../../components/common/PropertyImage';
import Property3DViewerModal from '../../components/properties/Property3DViewerModal';
import CatalogMapView from '../../components/properties/CatalogMapView';
import PropertyCompareModal from '../../components/properties/PropertyCompareModal';

export default function PropertyCatalogPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewer3DProperty, setViewer3DProperty] = useState(null);

  // Filter States
  const [searchTerm, setSearchTerm] = useState(searchParams.get('location') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('type') || 'all');
  const [priceRange, setPriceRange] = useState(searchParams.get('price') || 'all');
  const [minBeds, setMinBeds] = useState(searchParams.get('beds') || 'any');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [savedProperties, setSavedProperties] = useState(() => {
    try {
      const raw = localStorage.getItem('vestora_saved_ids');
      return raw ? JSON.parse(raw) : [1, 2, 5];
    } catch {
      return [1, 2, 5];
    }
  });
  const [compareIds, setCompareIds] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryNotes, setInquiryNotes] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  // Fetch properties from backend (with live Supabase fallback)
  const fetchProperties = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await propertiesAPI.list();
      setProperties(res.data || []);
    } catch (err) {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error: sbErr } = await supabase
            .from('properties')
            .select('*')
            .order('id', { ascending: false });
          if (!sbErr && data && data.length > 0) {
            const normalized = data.map((p) => ({
              ...p,
              amenities: typeof p.amenities === 'string' ? (() => { try { return JSON.parse(p.amenities); } catch { return []; } })() : (p.amenities || [])
            }));
            setProperties(normalized);
            return;
          }
        } catch (sbCatch) {
          console.error('Supabase fallback error:', sbCatch);
        }
      }
      console.error('Failed to load properties:', err);
      setError('Unable to reach property service. Showing verified local catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    if (user) {
      propertiesAPI
        .getShortlist()
        .then((res) => {
          if (Array.isArray(res.data?.property_ids)) {
            setSavedProperties(res.data.property_ids);
            localStorage.setItem('vestora_saved_ids', JSON.stringify(res.data.property_ids));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const toggleSave = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const currentlySaved = savedProperties.includes(id);
    const next = currentlySaved
      ? savedProperties.filter((p) => p !== id)
      : [id, ...savedProperties];
    setSavedProperties(next);
    localStorage.setItem('vestora_saved_ids', JSON.stringify(next));

    if (user) {
      try {
        const res = currentlySaved
          ? await propertiesAPI.removeFromShortlist(id)
          : await propertiesAPI.addToShortlist(id);
        if (Array.isArray(res.data?.property_ids)) {
          setSavedProperties(res.data.property_ids);
          localStorage.setItem('vestora_saved_ids', JSON.stringify(res.data.property_ids));
        }
      } catch (err) {
        console.warn('Shortlist sync fallback:', err);
      }
    }
  };

  const toggleCompare = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const compareProperties = properties.filter((p) => compareIds.includes(p.id));

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryEmail) return;
    try {
      await propertiesAPI.inquire({
        full_name: 'Private Placement Buyer',
        email: inquiryEmail,
        message: inquiryNotes || 'Interested in private off-market acquisition placement.',
        inquiry_type: 'Off-Market Placement'
      });
      setInquirySent(true);
      setInquiryEmail('');
      setInquiryNotes('');
      setTimeout(() => setInquirySent(false), 5000);
    } catch (err) {
      console.error('Inquiry error:', err);
    }
  };

  // Filter and sort properties
  const filteredProperties = properties
    .filter((p) => {
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesLoc =
          (p.name && p.name.toLowerCase().includes(term)) ||
          (p.locality && p.locality.toLowerCase().includes(term)) ||
          (p.city && p.city.toLowerCase().includes(term)) ||
          (p.full_address && p.full_address.toLowerCase().includes(term));
        if (!matchesLoc) return false;
      }

      if (propertyType !== 'all') {
        const pType = (p.property_type || '').toLowerCase();
        const target = propertyType.toLowerCase();
        if (!pType.includes(target) && !target.includes(pType)) return false;
      }

      if (minBeds !== 'any') {
        const targetBeds = parseInt(minBeds, 10);
        if (targetBeds && (p.bedrooms || 0) < targetBeds) return false;
      }

      const price = p.estimated_value || 0;
      if (priceRange === '2-5' && (price < 2000000 || price > 5000000)) return false;
      if (priceRange === '5-10' && (price < 5000000 || price > 15000000)) return false;
      if (priceRange === '15-25' && (price < 15000000 || price > 25000000)) return false;
      if (priceRange === '25+' && price < 25000000) return false;

      if (searchParams.get('filter') === 'saved' && !savedProperties.includes(p.id)) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return (a.estimated_value || 0) - (b.estimated_value || 0);
      if (sortBy === 'price_desc') return (b.estimated_value || 0) - (a.estimated_value || 0);
      if (sortBy === 'area_desc') return (b.built_up_area_sqft || 0) - (a.built_up_area_sqft || 0);
      return (b.id || 0) - (a.id || 0);
    });

  return (
    <div className="bg-[#F7F7F7] text-[#111111] min-h-screen flex flex-col font-sans antialiased selection:bg-[#111111] selection:text-white">
      <HavenNavbar savedCount={savedProperties.length} />

      <main className="flex-1 w-full">
        <div className="flex flex-col w-full">
          {/* Sticky Context & Filter Control Suite */}
          <section className="sticky top-20 z-40 bg-white/95 backdrop-blur-md border-b border-[#EAEAEA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-3">
              {/* Top Primary Filtering Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap items-center gap-3 min-w-0">
                  {/* Keyword Search */}
                  <div className="relative flex items-center min-w-[240px] flex-1 max-w-sm bg-[#F7F7F7] rounded-full border border-[#E5E5E5] focus-within:border-[#111111] focus-within:bg-white transition-colors">
                    <span className="material-symbols-outlined text-[#737373] pl-3.5 text-[18px]">search</span>
                    <input
                      className="w-full bg-transparent px-3 py-2 text-xs text-[#111111] outline-none placeholder:text-[#737373]"
                      placeholder="Search city, neighborhood, or property..."
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="pr-3 text-[#737373] hover:text-[#111111] cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">cancel</span>
                      </button>
                    )}
                  </div>

                  {/* Property Type Dropdown */}
                  <div className="relative bg-[#F7F7F7] rounded-full border border-[#E5E5E5] px-3.5 py-1.5 flex items-center gap-2">
                    <span className="text-xs text-[#737373]">Type:</span>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="bg-transparent text-xs font-medium text-[#111111] outline-none cursor-pointer"
                    >
                      <option value="all" className="bg-white text-[#111111]">All Property Types</option>
                      <option value="Penthouse" className="bg-white text-[#111111]">Sky Penthouse</option>
                      <option value="Villa" className="bg-white text-[#111111]">Modern Villa</option>
                      <option value="Historic" className="bg-white text-[#111111]">Historic Manor</option>
                      <option value="Waterfront" className="bg-white text-[#111111]">Waterfront Estate</option>
                      <option value="Apartment" className="bg-white text-[#111111]">Apartment Flat</option>
                      <option value="Independent" className="bg-white text-[#111111]">Independent House</option>
                      <option value="Plot" className="bg-white text-[#111111]">Residential Plot</option>
                    </select>
                  </div>

                  {/* Price Range Filter */}
                  <div className="relative bg-[#F7F7F7] rounded-full border border-[#E5E5E5] px-3.5 py-1.5 flex items-center gap-2">
                    <span className="text-xs text-[#737373]">Budget:</span>
                    <select
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="bg-transparent text-xs font-medium text-[#111111] outline-none cursor-pointer"
                    >
                      <option value="all" className="bg-white text-[#111111]">Any Valuation</option>
                      <option value="2-5" className="bg-white text-[#111111]">INR 20L – 50L</option>
                      <option value="5-10" className="bg-white text-[#111111]">INR 50L – 1.5 Cr</option>
                      <option value="15-25" className="bg-white text-[#111111]">INR 1.5 Cr – 2.5 Cr</option>
                      <option value="25+" className="bg-white text-[#111111]">INR 2.5 Cr+</option>
                    </select>
                  </div>

                  {/* Bedroom Selector Pills */}
                  <div className="flex items-center bg-[#F7F7F7] p-0.5 rounded-full border border-[#E5E5E5]">
                    {['any', '2', '3', '4', '5'].map((b) => (
                      <button
                        key={b}
                        onClick={() => setMinBeds(b)}
                        className={`px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                          minBeds === b
                            ? 'bg-[#111111] text-white'
                            : 'text-[#525252] hover:text-[#111111]'
                        }`}
                      >
                        {b === 'any' ? 'Any' : `${b}+ BHK`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* View & Sort Utilities */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-[#F7F7F7] rounded-full border border-[#E5E5E5] px-3.5 py-1.5 gap-2">
                    <span className="text-xs text-[#737373]">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-transparent text-xs font-medium text-[#111111] outline-none cursor-pointer"
                    >
                      <option value="newest" className="bg-white text-[#111111]">Newest</option>
                      <option value="price_asc" className="bg-white text-[#111111]">Price: Low to High</option>
                      <option value="price_desc" className="bg-white text-[#111111]">Price: High to Low</option>
                      <option value="area_desc" className="bg-white text-[#111111]">Largest Area</option>
                    </select>
                  </div>

                  <div className="flex items-center bg-[#F7F7F7] p-0.5 rounded-full border border-[#E5E5E5]">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded-full transition-all cursor-pointer ${
                        viewMode === 'grid' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#737373]'
                      }`}
                      title="Grid View"
                    >
                      <span className="material-symbols-outlined text-[18px]">grid_view</span>
                    </button>
                    <button
                      onClick={() => setViewMode('map')}
                      className={`p-1.5 rounded-full transition-all cursor-pointer ${
                        viewMode === 'map' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#737373]'
                      }`}
                      title="Map View"
                    >
                      <span className="material-symbols-outlined text-[18px]">map</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Tags Strip */}
              <div className="flex items-center justify-between text-xs text-[#737373]">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="font-semibold text-[#111111]">{filteredProperties.length} Verified Properties</span>
                  {searchTerm && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111]">
                      Location: {searchTerm}
                      <button onClick={() => setSearchTerm('')} className="hover:text-[#DC2626] ml-1 cursor-pointer">&times;</button>
                    </span>
                  )}
                  {propertyType !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111]">
                      Type: {propertyType}
                      <button onClick={() => setPropertyType('all')} className="hover:text-[#DC2626] ml-1 cursor-pointer">&times;</button>
                    </span>
                  )}
                  {priceRange !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111]">
                      Budget: {priceRange}
                      <button onClick={() => setPriceRange('all')} className="hover:text-[#DC2626] ml-1 cursor-pointer">&times;</button>
                    </span>
                  )}
                  {(searchTerm || propertyType !== 'all' || priceRange !== 'all' || minBeds !== 'any') && (
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setPropertyType('all');
                        setPriceRange('all');
                        setMinBeds('any');
                      }}
                      className="text-[#111111] hover:underline font-semibold ml-2 cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>

                <Link
                  to="/valuation"
                  className="hidden md:inline-flex items-center gap-1 text-[#111111] hover:underline font-medium"
                >
                  <span className="material-symbols-outlined text-[16px]">calculate</span>
                  Instant AI Valuation Studio &rarr;
                </Link>
              </div>
            </div>
          </section>

          {/* Results Area */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
            {loading ? (
              <div className="py-24 flex flex-col items-center justify-center text-center">
                <div className="w-10 h-10 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-sm font-medium text-[#111111]">Loading verified property registry...</p>
              </div>
            ) : viewMode === 'map' ? (
              <CatalogMapView properties={filteredProperties} />
            ) : filteredProperties.length === 0 ? (
              <div className="py-24 text-center bg-white rounded-2xl border border-[#EAEAEA] p-8">
                <span className="material-symbols-outlined text-[48px] text-[#D4D4D8]">search_off</span>
                <h3 className="text-lg font-semibold text-[#111111] mt-3">No matching properties found</h3>
                <p className="text-xs text-[#737373] mt-1 max-w-md mx-auto">
                  Try adjusting your location search or clearing filters to browse all registered properties.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setPropertyType('all');
                    setPriceRange('all');
                    setMinBeds('any');
                  }}
                  className="mt-4 px-5 py-2.5 bg-[#111111] text-white text-xs font-medium rounded-full hover:bg-[#262626] transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              /* Dribbble Monochrome Architectural Card Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map((p) => {
                  const isSaved = savedProperties.includes(p.id);
                  const priceDisplay =
                    p.estimated_value >= 10000000
                      ? `INR ${(p.estimated_value / 10000000).toFixed(2)} Cr`
                      : `INR ${((p.estimated_value || 0) / 100000).toFixed(2)} L`;

                  return (
                    <div
                      key={p.id}
                      className="bg-white border border-[#EAEAEA] hover:border-[#D4D4D4] rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex flex-col justify-between group"
                    >
                      <div>
                        {/* Image Banner */}
                        <div className="aspect-[4/3] bg-[#F4F4F5] relative overflow-hidden">
                          <PropertyImage
                            src={p.image_url}
                            alt={p.name}
                            propertyType={p.property_type}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {/* Property Type Badge */}
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[10px] font-medium text-[#111111] shadow-sm">
                            {p.property_type || 'Residential'}
                          </div>

                          {/* Status Badge */}
                          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[10px] font-semibold text-[#10B981] shadow-sm">
                            {p.status || 'Available'}
                          </div>

                          {/* 3D View Button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setViewer3DProperty(p);
                            }}
                            className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-[#111111]/85 hover:bg-[#111111] backdrop-blur-md text-white text-[11px] font-medium flex items-center space-x-1.5 transition-all cursor-pointer"
                            title="Explore in 3D"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            <span>3D View</span>
                          </button>

                          {/* Bookmark Toggle */}
                          <button
                            onClick={(e) => toggleSave(e, p.id)}
                            className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center text-[#525252] hover:text-[#DC2626] transition-colors shadow-sm cursor-pointer"
                            title={isSaved ? 'Remove from Saved' : 'Save Property'}
                          >
                            <span className={`material-symbols-outlined text-[18px] ${isSaved ? 'text-[#DC2626]' : ''}`}>
                              {isSaved ? 'favorite' : 'favorite_border'}
                            </span>
                          </button>
                        </div>

                        {/* Content Area */}
                        <div className="p-5 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-[15px] font-semibold text-[#111111] truncate group-hover:underline">
                                <Link to={`/property/${p.id}`}>{p.name}</Link>
                              </h3>
                              <div className="flex items-center space-x-1 text-xs text-[#737373] mt-0.5">
                                <span className="material-symbols-outlined text-[14px]">location_on</span>
                                <span className="truncate">{p.locality}, {p.city}</span>
                              </div>
                            </div>
                            <span className="text-[15px] font-semibold text-[#111111] whitespace-nowrap">
                              {priceDisplay}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-[#F0F0F0] text-center text-[11px] text-[#525252]">
                            <div>{(p.built_up_area_sqft || 0).toLocaleString()} sqft</div>
                            <div className="border-x border-[#F0F0F0]">{p.bedrooms || 3} BHK</div>
                            <div>{p.bathrooms || 3} Baths</div>
                          </div>

                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[#737373]">Specification:</span>
                            <span className="font-medium text-[#111111]">{p.construction_quality || 'Premium'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="px-5 py-3.5 bg-[#FAFAFA] border-t border-[#EAEAEA] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => toggleCompare(e, p.id)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                            compareIds.includes(p.id)
                              ? 'bg-[#10B981] text-white border-[#10B981]'
                              : 'bg-white text-[#525252] border-[#E5E5E5] hover:border-[#111111] hover:text-[#111111]'
                          }`}
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>{compareIds.includes(p.id) ? 'Compared' : 'Compare'}</span>
                        </button>
                        <Link
                          to={`/property/${p.id}`}
                          className="px-4 py-2 bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium rounded-full transition-colors flex items-center gap-1"
                        >
                          <span>Inspect</span>
                          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Off-Market Briefings Section */}
          <section className="w-full bg-white py-16 border-t border-[#EAEAEA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-[#F7F7F7] rounded-2xl p-8 sm:p-12 border border-[#EAEAEA] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#737373]">
                    Private Client Mandates
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-tight">
                    Seeking Off-Market Verified Residences?
                  </h2>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#525252] max-w-xl">
                    Register a private acquisition request to receive verified property dossiers, UDS records, and early off-market availability.
                  </p>
                </div>

                <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#EAEAEA]">
                  <form onSubmit={handleInquiry} className="flex flex-col gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#111111] mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={inquiryEmail}
                        onChange={(e) => setInquiryEmail(e.target.value)}
                        placeholder="e.g. buyer@domain.com"
                        className="w-full bg-[#F7F7F7] px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-xs text-[#111111] outline-none focus:border-[#111111]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#111111] mb-1">
                        Target Scope (Optional)
                      </label>
                      <input
                        type="text"
                        value={inquiryNotes}
                        onChange={(e) => setInquiryNotes(e.target.value)}
                        placeholder="e.g. 3 BHK Apartment in Hyderabad or Powai"
                        className="w-full bg-[#F7F7F7] px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-xs text-[#111111] outline-none focus:border-[#111111]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-[#111111] hover:bg-[#262626] text-white rounded-full text-xs font-medium transition-all cursor-pointer mt-1"
                    >
                      {inquirySent ? 'Request Registered' : 'Register Acquisition Request'}
                    </button>
                    {inquirySent && (
                      <p className="text-[11px] text-[#10B981] font-medium text-center">
                        Request received. Our property desk will reach out shortly.
                      </p>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 3D Architectural Digital Twin Virtual Tour Modal */}
        <Property3DViewerModal
          property={viewer3DProperty}
          isOpen={!!viewer3DProperty}
          onClose={() => setViewer3DProperty(null)}
        />

        {/* Side-by-Side Comparison Matrix Modal */}
        <PropertyCompareModal
          properties={compareProperties}
          isOpen={compareModalOpen}
          onClose={() => setCompareModalOpen(false)}
          onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        />

        {/* Floating Sticky Compare Tray */}
        {compareProperties.length > 0 && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#111111] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/15 flex flex-wrap items-center gap-4 max-w-[92vw]">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Scale className="w-4 h-4 text-[#10B981]" />
              <span>{compareProperties.length} / 3 Selected to Compare</span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              {compareProperties.map((cp) => (
                <span
                  key={cp.id}
                  className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] flex items-center gap-1.5 max-w-[160px]"
                >
                  <span className="truncate">{cp.name}</span>
                  <button
                    type="button"
                    onClick={() => setCompareIds((prev) => prev.filter((i) => i !== cp.id))}
                    className="hover:text-red-400 cursor-pointer"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-[11px] text-gray-300 hover:text-white cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="px-4 py-1.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold cursor-pointer"
              >
                Compare Now ({compareProperties.length})
              </button>
            </div>
          </div>
        )}
      </main>

      <HavenFooter />
    </div>
  );
}

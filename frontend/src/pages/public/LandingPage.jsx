import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calculator, Landmark, ShieldAlert, FileText, MapPin, TrendingUp,
  Bot, ArrowRight, ShieldCheck, CheckCircle2, Lock, Sparkles,
  Building, ArrowUpRight, RotateCcw, Home, Layers, Compass
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import { propertiesAPI } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../services/supabaseClient';
import PropertyImage from '../../components/common/PropertyImage';
import { getPropertyFallbackImage } from '../../utils/propertyImages';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85';

const SHOWCASE_OFFERS = [
  {
    id: 'area-uds',
    tabLabel: 'Area & UDS',
    title: 'Area & UDS Intelligence',
    desc: 'Stop confusing Carpet Area, Built-up Area, and Super Built-up Area. Inspect exact sq. ft. / sq. m. ratios and compute your apartment Undivided Share of Land (UDS) transparently.',
    ctaText: 'Explore Properties',
    ctaLink: '/catalog',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
    badgeTitle: 'Provisional UDS & Carpet Ratio',
    badgeStat: '78.4% Usable Carpet Efficiency'
  },
  {
    id: '3d-blueprint',
    tabLabel: '3D & Blueprints',
    title: 'Interactive 3D Walk & Blueprints',
    desc: 'Walk directly inside accurate property-specific 3D house geometry paired with zoomable architectural floor plans showing room dimensions and floor-wise layouts.',
    ctaText: 'Browse 3D Homes',
    ctaLink: '/catalog',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85',
    badgeTitle: 'Real-Time Spatial Geometry',
    badgeStat: 'Interactive Pointer Walk + Room Dimensions'
  },
  {
    id: 'rera-mortgage',
    tabLabel: 'RERA & Mortgage',
    title: 'RERA & Mortgage Liability Check',
    desc: 'Verify official state RERA portals including AP RERA, inspect recorded bank mortgages, lender NOC availability, and encumbrance status before paying an advance.',
    ctaText: 'Check Risk Center',
    ctaLink: '/login',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
    badgeTitle: 'Legal & Encumbrance Audit',
    badgeStat: 'Bank Charge & RERA Status Highlighted'
  },
  {
    id: 'ai-forecast',
    tabLabel: 'Land & 10-Yr AI',
    title: 'Land Cost & 10-Year Valuation AI',
    desc: 'Ask Gruha Anwesh AI about any house on our platform to inspect its underlying current land cost, mortgage implications, and provisional 10-year value estimate.',
    ctaText: 'Open Valuation Studio',
    ctaLink: '/valuation',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85',
    badgeTitle: 'Gruha Anwesh House AI',
    badgeStat: 'Current Land Cost + 10-Yr CAGR Projection'
  }
];

const KPI_SPARKS = [
  {
    value: '94.8%',
    label: 'ML Valuation Confidence',
    bars: [42, 58, 52, 68, 61, 78, 84, 76, 90, 88, 95]
  },
  {
    value: 'INR 48,500 Cr+',
    label: 'Evaluated Portfolio Book',
    bars: [35, 45, 50, 56, 62, 70, 68, 79, 85, 92, 98]
  },
  {
    value: '11.8%',
    label: 'Projected Locality 10-Yr CAGR',
    bars: [48, 40, 55, 60, 52, 66, 74, 71, 82, 86, 91]
  }
];

const PLATFORM_PILLARS = [
  {
    icon: Calculator,
    name: 'AI Property Valuation',
    role: 'Regression & Land Engine',
    metric: '94.8%',
    metricLabel: 'ML Accuracy',
    link: '/valuation'
  },
  {
    icon: ShieldCheck,
    name: 'RERA & Legal Audit',
    role: 'AP & State Portal Checks',
    metric: '100%',
    metricLabel: 'Audit Traceable',
    link: '/catalog'
  },
  {
    icon: Landmark,
    name: 'Mortgage & EC Check',
    role: 'Bank Charge & LTV Engine',
    metric: 'DTI < 45%',
    metricLabel: 'Underwriting Policy',
    link: '/login'
  },
  {
    icon: Bot,
    name: 'Ask VESTORA AI',
    role: 'House & 10-Yr Forecast AI',
    metric: 'BYOK',
    metricLabel: 'Gemini Powered',
    link: '/login'
  }
];

const FALLBACK_PROPERTIES = [
  {
    id: 1,
    name: 'Highline Horizon Penthouse',
    locality: 'Powai',
    city: 'Mumbai',
    property_type: 'Apartment / Flat',
    bedrooms: 4,
    bathrooms: 4,
    parking_spaces: 2,
    built_up_area_sqft: 2850,
    carpet_area_sqft: 2180,
    estimated_value: 74500000,
    status: 'Available',
    image_url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 2,
    name: 'DLF Magnolias Signature Villa',
    locality: 'Golf Course Road',
    city: 'Gurugram',
    property_type: 'Villa',
    bedrooms: 5,
    bathrooms: 6,
    parking_spaces: 4,
    built_up_area_sqft: 6400,
    carpet_area_sqft: 4950,
    estimated_value: 265000000,
    status: 'Available',
    image_url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 3,
    name: 'Jubilee Hills Hilltop Compound',
    locality: 'Jubilee Hills',
    city: 'Hyderabad',
    property_type: 'Independent House',
    bedrooms: 5,
    bathrooms: 6,
    parking_spaces: 4,
    built_up_area_sqft: 8600,
    carpet_area_sqft: 6700,
    estimated_value: 320000000,
    status: 'Available',
    image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 4,
    name: 'Assagao Heritage Estate',
    locality: 'Assagao',
    city: 'Goa',
    property_type: 'Villa',
    bedrooms: 4,
    bathrooms: 5,
    parking_spaces: 3,
    built_up_area_sqft: 6200,
    carpet_area_sqft: 4800,
    estimated_value: 185000000,
    status: 'Available',
    image_url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 5,
    name: 'Indiranagar Urban Courtyard',
    locality: 'Indiranagar',
    city: 'Bengaluru',
    property_type: 'Independent House',
    bedrooms: 4,
    bathrooms: 4,
    parking_spaces: 2,
    built_up_area_sqft: 4200,
    carpet_area_sqft: 3350,
    estimated_value: 112000000,
    status: 'Available',
    image_url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 6,
    name: 'Amaravati Riverside Skyflat',
    locality: 'Tadepalli',
    city: 'Vijayawada',
    property_type: 'Apartment / Flat',
    bedrooms: 3,
    bathrooms: 3,
    parking_spaces: 2,
    built_up_area_sqft: 2150,
    carpet_area_sqft: 1680,
    estimated_value: 24500000,
    status: 'Available',
    image_url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState(FALLBACK_PROPERTIES);
  const [activeCategoryTab, setActiveCategoryTab] = useState('All');
  const [searchCity, setSearchCity] = useState('All');
  const [searchType, setSearchType] = useState('All');
  const [priceCap, setPriceCap] = useState('All');
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);

  // Instant AI Valuation Playground State
  const [calcCity, setCalcCity] = useState('Mumbai');
  const [calcSqft, setCalcSqft] = useState(2400);
  const [calcBhk, setCalcBhk] = useState(3);
  const [calcQuality, setCalcQuality] = useState('Premium');
  const [calcResult, setCalcResult] = useState(null);

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const res = await propertiesAPI.list();
        if (res.data && res.data.length > 0) {
          setProperties(res.data);
          return;
        }
      } catch (err) {
        if (isSupabaseConfigured && supabase) {
          try {
            const { data } = await supabase
              .from('properties')
              .select('*')
              .order('id', { ascending: false });
            if (data && data.length > 0) {
              setProperties(data);
              return;
            }
          } catch {
            // use fallback array
          }
        }
      }
    };
    fetchProps();
  }, []);

  const formatCurrency = (val) => {
    if (!val) return 'INR 0';
    if (val >= 10000000) {
      return `INR ${(val / 10000000).toFixed(2)} Cr`;
    }
    return `INR ${(val / 100000).toFixed(2)} L`;
  };

  const handleClearFilters = () => {
    setActiveCategoryTab('All');
    setSearchCity('All');
    setSearchType('All');
    setPriceCap('All');
  };

  const filteredListings = properties
    .filter((p) => {
      const pType = (p.property_type || '').toLowerCase();
      if (activeCategoryTab === 'Apartments' && !pType.includes('apartment') && !pType.includes('flat') && !pType.includes('penthouse')) {
        return false;
      }
      if (activeCategoryTab === 'Villas' && !pType.includes('villa') && !pType.includes('estate')) {
        return false;
      }
      if (activeCategoryTab === 'Houses' && !pType.includes('house')) {
        return false;
      }
      if (activeCategoryTab === 'Plots' && !pType.includes('plot') && !pType.includes('land')) {
        return false;
      }
      if (searchCity !== 'All' && !(p.city || '').toLowerCase().includes(searchCity.toLowerCase())) {
        return false;
      }
      if (searchType !== 'All' && !pType.includes(searchType.toLowerCase())) {
        return false;
      }
      const val = p.estimated_value || 0;
      if (priceCap === 'under-5' && val > 50000000) return false;
      if (priceCap === '5-20' && (val < 50000000 || val > 200000000)) return false;
      if (priceCap === '20+' && val < 200000000) return false;
      return true;
    })
    .slice(0, 6);

  const displayListings = filteredListings.length > 0 ? filteredListings : properties.slice(0, 6);
  const activeOffer = SHOWCASE_OFFERS[activeOfferIdx];

  const runQuickValuation = (e) => {
    e.preventDefault();
    const cityRates = {
      Mumbai: 28500,
      Gurugram: 21000,
      Bengaluru: 14500,
      Hyderabad: 13200,
      Vijayawada: 8900,
      Goa: 18500
    };
    const qualityMultipliers = {
      Standard: 0.85,
      Premium: 1.0,
      Luxury: 1.25,
      'Ultra Luxury': 1.55
    };
    const baseRate = cityRates[calcCity] || 18000;
    const mult = qualityMultipliers[calcQuality] || 1.0;
    const estimatedValue = calcSqft * baseRate * mult;
    setCalcResult({
      estimated: estimatedValue,
      lower: estimatedValue * 0.94,
      upper: estimatedValue * 1.06,
      ratePerSqft: Math.round(baseRate * mult),
      confidence: 94.8
    });
  };

  return (
    <div className="bg-[#F7F7F7] text-[#111111] min-h-screen flex flex-col font-sans antialiased selection:bg-[#111111] selection:text-white">
      <Navbar />

      <main className="flex-1 w-full">
        {/* HERO SECTION — White architectural top band + Full-width Showcase Visual */}
        <section className="bg-white pt-10 pb-14 md:pt-14 md:pb-20 border-b border-[#EAEAEA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Editorial Asymmetric Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#F4F4F5] border border-[#E5E5E5] text-[11px] font-medium text-[#525252]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  <span>AI Property Intelligence &amp; RERA Transparency</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-semibold text-[#111111] tracking-[-0.03em] leading-[1.06]">
                  Every Dream Deserves an Address.
                </h1>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to="/catalog"
                    className="px-6 py-3 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-[13px] font-medium transition-all inline-flex items-center space-x-2"
                  >
                    <span>Explore Properties</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-3 rounded-full bg-white hover:bg-[#F7F7F7] text-[#111111] border border-[#E5E5E5] text-[13px] font-medium transition-all"
                  >
                    Get Started
                  </Link>
                  <Link
                    to="/valuation"
                    className="px-5 py-3 rounded-full bg-[#F7F7F7] hover:bg-[#EDEDED] text-[#111111] text-[13px] font-medium transition-all inline-flex items-center space-x-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Valuation</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 lg:pb-2">
                <p className="text-sm text-[#6B7280] leading-relaxed max-w-md lg:ml-auto">
                  Discover verified homes with complete Carpet vs. Super Built-up clarity, live 3D walkthroughs, UDS land share calculations, and RERA &amp; bank mortgage screening.
                </p>
              </div>
            </div>

            {/* Full-Bleed Architectural Hero Banner */}
            <div className="relative rounded-2xl overflow-hidden border border-[#EAEAEA] bg-[#171717] shadow-sm h-[360px] sm:h-[460px] lg:h-[520px]">
              <img
                src={HERO_IMAGE}
                alt="Modern architectural residence showcase"
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getPropertyFallbackImage('Villa', 'Modern Architectural Villa');
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

              {/* Subtle Bottom Overlay Bar */}
              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="bg-white/95 backdrop-blur-md border border-white/60 rounded-xl p-4 max-w-sm shadow-lg">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#737373] mb-1">
                    <span>FEATURED VERIFIED RESIDENCE</span>
                    <span className="text-[#10B981] font-semibold">RERA Ready</span>
                  </div>
                  <p className="text-sm font-semibold text-[#111111]">
                    Walk inside interactive 3D architecture before you visit
                  </p>
                </div>

                <Link
                  to="/property/1"
                  className="self-start sm:self-end px-5 py-2.5 rounded-full bg-white hover:bg-[#F4F4F5] text-[#111111] text-xs font-semibold shadow-lg transition-all inline-flex items-center space-x-2"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Launch 3D &amp; Transparency View</span>
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 2: FILTER + CURATED LISTINGS GRID (Matches Dribbble Reference) */}
        <section id="properties" className="py-16 md:py-24 bg-[#F7F7F7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Asymmetric Section Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
              <div className="lg:col-span-7">
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#111111] tracking-[-0.025em] leading-[1.15]">
                  We help you find the home that will be yours
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed lg:max-w-sm lg:ml-auto">
                  Every listing includes Carpet &amp; Super Built-up breakdowns, UDS estimates, 3D interior models, and mortgage screening.
                </p>
              </div>
            </div>

            {/* Category Underline Tabs + Clean Filter Bar */}
            <div className="bg-white border border-[#EAEAEA] rounded-2xl p-4 sm:p-5 mb-12 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              {/* Tabs Row */}
              <div className="flex items-center space-x-6 border-b border-[#EAEAEA] pb-3 mb-4 overflow-x-auto">
                {['All', 'Apartments', 'Villas', 'Houses', 'Plots'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveCategoryTab(tab)}
                    className={`text-xs sm:text-[13px] font-medium pb-3 -mb-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                      activeCategoryTab === tab
                        ? 'text-[#111111] font-semibold border-b-2 border-[#111111]'
                        : 'text-[#737373] hover:text-[#111111]'
                    }`}
                  >
                    {tab === 'All' ? 'All Properties' : tab}
                  </button>
                ))}
              </div>

              {/* Filter Inputs + Action Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#737373] mb-1">
                    City / Market
                  </label>
                  <select
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] font-medium outline-none focus:border-[#111111] cursor-pointer"
                  >
                    <option value="All">All Indian Cities</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Gurugram">Gurugram</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Vijayawada">Vijayawada (AP)</option>
                    <option value="Goa">Goa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#737373] mb-1">
                    Property Type
                  </label>
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value)}
                    className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] font-medium outline-none focus:border-[#111111] cursor-pointer"
                  >
                    <option value="All">Any Classification</option>
                    <option value="Apartment">Apartment / Flat</option>
                    <option value="Villa">Villa</option>
                    <option value="House">Independent House</option>
                    <option value="Plot">Residential Plot</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#737373] mb-1">
                    Valuation Budget
                  </label>
                  <select
                    value={priceCap}
                    onChange={(e) => setPriceCap(e.target.value)}
                    className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] font-medium outline-none focus:border-[#111111] cursor-pointer"
                  >
                    <option value="All">Any Price Range</option>
                    <option value="under-5">Up to INR 5 Cr</option>
                    <option value="5-20">INR 5 Cr – 20 Cr</option>
                    <option value="20+">INR 20 Cr+</option>
                  </select>
                </div>

                <div className="flex items-end justify-end space-x-2 pt-4 sm:pt-0">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="px-3.5 py-2.5 rounded-full text-xs font-medium text-[#525252] hover:text-[#111111] hover:bg-[#F4F4F5] inline-flex items-center space-x-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <Link
                    to="/catalog"
                    className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium transition-all whitespace-nowrap"
                  >
                    Show properties ({properties.length})
                  </Link>
                </div>
              </div>
            </div>

            {/* Subheader: New Verified Properties */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-[#111111]">New verified properties</h3>
              <Link
                to="/catalog"
                className="text-xs font-medium text-[#525252] hover:text-[#111111] inline-flex items-center space-x-1 transition-colors"
              >
                <span>View full catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 3-Column Dribbble Architectural Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayListings.map((prop) => (
                <Link
                  key={prop.id}
                  to={`/property/${prop.id}`}
                  className="group bg-white border border-[#EAEAEA] hover:border-[#D4D4D4] rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex flex-col"
                >
                  {/* Clean Photo */}
                  <div className="relative aspect-[4/3] bg-[#F4F4F5] overflow-hidden">
                    <PropertyImage
                      src={prop.image_url}
                      alt={prop.name}
                      propertyType={prop.property_type}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-white/95 text-[#111111] backdrop-blur-sm shadow-sm">
                        {prop.property_type || 'Residential'}
                      </span>
                    </div>
                  </div>

                  {/* Clean Metadata Block matching Dribbble Reference */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-[15px] font-semibold text-[#111111] leading-snug line-clamp-1 group-hover:underline">
                          {prop.name}
                        </h4>
                        <span className="text-[15px] font-semibold text-[#111111] whitespace-nowrap">
                          {formatCurrency(prop.estimated_value)}
                        </span>
                      </div>

                      <div className="flex items-center space-x-1 text-xs text-[#737373] mt-1">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">
                          {prop.locality ? `${prop.locality}, ${prop.city}` : prop.city}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0F0F0] flex items-center justify-between text-[11px] text-[#525252]">
                      <div className="flex items-center space-x-3">
                        <span>{prop.built_up_area_sqft || 2400} sqft</span>
                        <span>&middot;</span>
                        <span>{prop.bedrooms || 3} beds</span>
                        <span>&middot;</span>
                        <span>{prop.bathrooms || 3} baths</span>
                      </div>
                      <span className="text-[10px] font-medium text-[#10B981]">
                        3D + Legal
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

          </div>
        </section>

        {/* SECTION 3: SEE WHAT WE OFFER AND HOW IT WORKS (Split Architectural Showcase Card) */}
        <section id="features" className="py-16 md:py-24 bg-white border-y border-[#EAEAEA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
              <div className="lg:col-span-7">
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#111111] tracking-[-0.025em] leading-[1.15]">
                  See what we offer and how it works
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed lg:max-w-sm lg:ml-auto">
                  Full real estate due diligence in one place: area transparency, blueprints, UDS math, RERA records, and bank mortgage alerts.
                </p>
              </div>
            </div>

            {/* Large Split Showcase Container */}
            <div className="bg-[#F7F7F7] border border-[#EAEAEA] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left Text + Interactive Step Selector */}
              <div className="lg:col-span-5 p-8 sm:p-10 bg-white flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                    VESTORA Intelligence Module
                  </span>
                  <h3 className="text-2xl font-semibold text-[#111111] tracking-tight">
                    {activeOffer.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
                    {activeOffer.desc}
                  </p>
                  <div className="pt-2">
                    <Link
                      to={activeOffer.ctaLink}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs font-medium transition-colors"
                    >
                      <span>{activeOffer.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Bottom Module Selector Tabs matching Reference */}
                <div className="pt-8 mt-8 border-t border-[#EAEAEA] flex flex-wrap gap-2">
                  {SHOWCASE_OFFERS.map((offer, idx) => (
                    <button
                      key={offer.id}
                      onClick={() => setActiveOfferIdx(idx)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                        activeOfferIdx === idx
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F4F4F5] text-[#525252] hover:text-[#111111]'
                      }`}
                    >
                      {offer.tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Full Architectural Image + Inset Spec Card */}
              <div className="lg:col-span-7 relative min-h-[320px] lg:min-h-[420px] bg-[#171717]">
                <img
                  src={activeOffer.image}
                  alt={activeOffer.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = getPropertyFallbackImage('Apartment', activeOffer.title);
                  }}
                />
                <div className="absolute bottom-5 right-5 bg-white/95 backdrop-blur-md border border-[#EAEAEA] rounded-xl p-4 shadow-lg max-w-xs">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#737373] block">
                    {activeOffer.badgeTitle}
                  </span>
                  <span className="text-sm font-semibold text-[#111111] mt-0.5 block">
                    {activeOffer.badgeStat}
                  </span>
                </div>
              </div>
            </div>

            {/* 4-Column Capability Strip matching Reference "Expert Agents" Grid */}
            <div className="mt-14">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-semibold text-[#111111]">Intelligence pillars</h3>
                <Link to="/register" className="text-xs font-medium text-[#525252] hover:text-[#111111]">
                  Create free account &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {PLATFORM_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={idx}
                      className="bg-white border border-[#EAEAEA] rounded-2xl p-5 flex flex-col justify-between hover:border-[#D4D4D4] transition-all"
                    >
                      <div>
                        <div className="w-12 h-12 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-[#111111] mb-4">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="text-sm font-semibold text-[#111111]">{pillar.name}</h4>
                        <p className="text-xs text-[#737373] mt-0.5">{pillar.role}</p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#F0F0F0]">
                        <div className="text-lg font-semibold text-[#111111]">{pillar.metric}</div>
                        <div className="text-[11px] text-[#737373] mb-3">{pillar.metricLabel}</div>
                        <Link
                          to={pillar.link}
                          className="w-full py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
                        >
                          <span>Open Module</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 4: RELIABLE FACILITIES FOR STABLE INVESTMENTS + HORIZONTAL LISTING ROWS */}
        <section id="investments" className="py-16 md:py-24 bg-[#F7F7F7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
              <div className="lg:col-span-7">
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#111111] tracking-[-0.025em] leading-[1.15]">
                  Reliable data for transparent property investments
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed lg:max-w-sm lg:ml-auto">
                  Evaluate projected 10-year value, current underlying land cost, and RERA/mortgage clearance before committing capital.
                </p>
              </div>
            </div>

            {/* 3 Minimalist KPI Sparkline Cards matching Screenshot */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
              {KPI_SPARKS.map((kpi, idx) => (
                <div key={idx} className="bg-white border border-[#EAEAEA] rounded-2xl p-6">
                  <div className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-tight">
                    {kpi.value}
                  </div>
                  <div className="text-xs text-[#737373] mt-1 mb-5">{kpi.label}</div>

                  {/* Minimal Vertical Bar Sparkline */}
                  <div className="flex items-end space-x-1.5 h-10">
                    {kpi.bars.map((h, bIdx) => (
                      <div
                        key={bIdx}
                        className={`flex-1 rounded-sm transition-all ${
                          bIdx === kpi.bars.length - 1 ? 'bg-[#111111]' : 'bg-[#E5E5E5]'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Horizontal Investment & Legal Summary Rows */}
            <div className="mb-14">
              <h3 className="text-base font-semibold text-[#111111] mb-5">Verified investment highlights</h3>
              <div className="space-y-4">
                {displayListings.slice(0, 3).map((prop) => {
                  const estVal = prop.estimated_value || 75000000;
                  const proj10Yr = Math.round(estVal * 2.15);
                  return (
                    <div
                      key={`row-${prop.id}`}
                      className="bg-white border border-[#EAEAEA] hover:border-[#D4D4D4] rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center transition-all"
                    >
                      {/* Thumbnail */}
                      <div className="lg:col-span-3 h-40 rounded-xl overflow-hidden bg-[#F4F4F5]">
                        <PropertyImage
                          src={prop.image_url}
                          alt={prop.name}
                          propertyType={prop.property_type}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Middle Summary */}
                      <div className="lg:col-span-6 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-semibold text-[#111111]">{prop.name}</h4>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F4F4F5] text-[10px] font-medium text-[#525252]">
                            {prop.property_type || 'Residential'}
                          </span>
                        </div>
                        <p className="text-xs text-[#737373]">
                          {prop.locality ? `${prop.locality}, ${prop.city}` : prop.city} &middot;{' '}
                          {prop.built_up_area_sqft || 2600} sq. ft. &middot; {prop.bedrooms || 3} Beds
                        </p>
                        <p className="text-xs text-[#525252] leading-relaxed line-clamp-2">
                          Includes verified Area &amp; UDS calculation, architectural floor plan viewer, 3D interior walkthrough, and mortgage encumbrance intelligence.
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Link
                            to={`/property/${prop.id}`}
                            className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium transition-colors"
                          >
                            Inspect 3D &amp; Legal
                          </Link>
                          <Link
                            to={`/property/${prop.id}`}
                            className="px-4 py-2 rounded-full border border-[#E5E5E5] hover:border-[#111111] text-[#111111] text-xs font-medium transition-colors"
                          >
                            Buyer Protection Report
                          </Link>
                        </div>
                      </div>

                      {/* Right Financial Metrics */}
                      <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3 lg:text-right border-t lg:border-t-0 lg:border-l border-[#EAEAEA] pt-3 lg:pt-0 lg:pl-5">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#737373] block">Current Value</span>
                          <span className="text-sm font-semibold text-[#111111]">{formatCurrency(estVal)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#737373] block">Est. 10-Yr Value</span>
                          <span className="text-sm font-semibold text-[#10B981]">{formatCurrency(proj10Yr)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#737373] block">Carpet Efficiency</span>
                          <span className="text-xs font-medium text-[#111111]">
                            {prop.carpet_area_sqft && prop.built_up_area_sqft
                              ? `${Math.round((prop.carpet_area_sqft / prop.built_up_area_sqft) * 100)}% Usable`
                              : '78% Usable'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Instant AI Valuation Playground (Clean Monochrome Card) */}
            <div id="valuation-playground" className="bg-white border border-[#EAEAEA] rounded-2xl p-6 sm:p-10 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4 space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                    Instant Simulation
                  </span>
                  <h3 className="text-2xl font-semibold text-[#111111] tracking-tight">
                    Estimate fair property value in seconds
                  </h3>
                  <p className="text-xs text-[#6B7280] leading-relaxed">
                    Run our multi-variable regression benchmark without signing in.
                  </p>
                </div>

                <form onSubmit={runQuickValuation} className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#737373] mb-1">City</label>
                    <select
                      value={calcCity}
                      onChange={(e) => setCalcCity(e.target.value)}
                      className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2.5 text-xs text-[#111111] font-medium outline-none focus:border-[#111111] cursor-pointer"
                    >
                      <option value="Mumbai">Mumbai</option>
                      <option value="Gurugram">Gurugram</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Vijayawada">Vijayawada</option>
                      <option value="Goa">Goa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#737373] mb-1">Area (Sq Ft)</label>
                    <input
                      type="number"
                      min="500"
                      max="20000"
                      step="50"
                      value={calcSqft}
                      onChange={(e) => setCalcSqft(Number(e.target.value))}
                      className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2.5 text-xs text-[#111111] font-medium outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#737373] mb-1">Config</label>
                    <select
                      value={calcBhk}
                      onChange={(e) => setCalcBhk(Number(e.target.value))}
                      className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2.5 text-xs text-[#111111] font-medium outline-none focus:border-[#111111] cursor-pointer"
                    >
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4 BHK</option>
                      <option value="5">5+ BHK</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#737373] mb-1">Grade</label>
                    <select
                      value={calcQuality}
                      onChange={(e) => setCalcQuality(e.target.value)}
                      className="w-full bg-[#F7F7F7] border border-[#E5E5E5] rounded-lg px-3 py-2.5 text-xs text-[#111111] font-medium outline-none focus:border-[#111111] cursor-pointer"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Premium">Premium</option>
                      <option value="Luxury">Luxury</option>
                      <option value="Ultra Luxury">Ultra Luxury</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4 mt-1 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium transition-colors cursor-pointer inline-flex items-center space-x-2"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Calculate Valuation</span>
                    </button>

                    {calcResult && (
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <div>
                          <span className="text-[#737373]">Estimated: </span>
                          <span className="font-semibold text-[#111111] text-sm">{formatCurrency(calcResult.estimated)}</span>
                        </div>
                        <div>
                          <span className="text-[#737373]">Rate: </span>
                          <span className="font-semibold text-[#111111]">INR {calcResult.ratePerSqft.toLocaleString()}/sqft</span>
                        </div>
                        <Link to="/valuation" className="text-[#111111] font-semibold underline">
                          Full Studio &rarr;
                        </Link>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 5: SMART SELECTION BANNER + TRUST/GOVERNANCE */}
        <section id="security" className="py-16 md:py-24 bg-white border-t border-[#EAEAEA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

            {/* Editorial Callout Banner matching Reference */}
            <div className="bg-[#F7F7F7] border border-[#EAEAEA] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 p-8 sm:p-12 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-tight leading-snug">
                  Smart selection of transparent, verified real estate
                </h2>
                <p className="text-xs sm:text-sm text-[#525252] leading-relaxed max-w-md">
                  Compare Carpet Area, verify UDS land rights, inspect bank mortgage records, and chat with our house-focused AI using your own API key.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/catalog"
                    className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium transition-colors"
                  >
                    Explore properties
                  </Link>
                  <Link
                    to="/login"
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5] text-xs font-medium transition-colors"
                  >
                    Sign in to dashboard
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 h-64 sm:h-72 lg:h-80 bg-[#E5E5E5]">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85"
                  alt="Modern family residence"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = getPropertyFallbackImage('Villa', 'Residence');
                  }}
                />
              </div>
            </div>

            {/* Minimal Trust Bar matching Footer Headline */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-4">
              <h3 className="text-2xl font-semibold text-[#111111] tracking-tight max-w-md">
                We help you discover and own the finest verified homes
              </h3>
              <div className="flex items-center space-x-6 text-xs text-[#525252]">
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-[#111111]" />
                  <span>AES-256 BYOK Vault</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                  <span>RERA &amp; EC Audit Ready</span>
                </div>
              </div>
            </div>

          </div>
        </section>
      </main>

      {/* MINIMAL MONOCHROME FOOTER */}
      <footer className="bg-white border-t border-[#EAEAEA] py-12 text-xs text-[#737373]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-md bg-[#111111] flex items-center justify-center">
                <Home className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-bold text-[#111111] tracking-tight uppercase">
                GRUHA ANWESH
              </span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Every Dream Deserves an Address.
            </p>
          </div>

          <div className="space-y-2">
            <span className="font-semibold text-[#111111] block">Properties</span>
            <Link to="/catalog" className="block hover:text-[#111111] transition-colors">Browse Catalog</Link>
            <Link to="/valuation" className="block hover:text-[#111111] transition-colors">AI Valuation Studio</Link>
            <Link to="/property/1" className="block hover:text-[#111111] transition-colors">3D &amp; Transparency</Link>
          </div>

          <div className="space-y-2">
            <span className="font-semibold text-[#111111] block">Intelligence</span>
            <Link to="/dashboard/mortgage" className="block hover:text-[#111111] transition-colors">Mortgage Underwriting</Link>
            <Link to="/dashboard/risk" className="block hover:text-[#111111] transition-colors">Risk Intelligence</Link>
            <Link to="/dashboard/ai-chat" className="block hover:text-[#111111] transition-colors">Ask VESTORA AI</Link>
          </div>

          <div className="space-y-2">
            <span className="font-semibold text-[#111111] block">Account</span>
            <Link to="/login" className="block hover:text-[#111111] transition-colors">Sign In</Link>
            <Link to="/register" className="block hover:text-[#111111] transition-colors">Create Account</Link>
            <Link to="/dashboard/settings" className="block hover:text-[#111111] transition-colors">Personal API Key (BYOK)</Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-[#F0F0F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <span>&copy; 2026 Gruha Anwesh &amp; VESTORA. All rights reserved.</span>
          <span>Supabase Connected &middot; Real Estate Transparency Platform</span>
        </div>
      </footer>
    </div>
  );
}

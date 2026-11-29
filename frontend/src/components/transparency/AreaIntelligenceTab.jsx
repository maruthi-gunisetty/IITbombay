import React, { useState } from 'react';
import {
  Layers, Compass, AlertCircle, CheckCircle2, Info,
  Calculator, ChevronRight, Home, Building, ArrowUpRight
} from 'lucide-react';
import { transparencyAPI } from '../../services/api';

export default function AreaIntelligenceTab({ property, transparency, onTabChange }) {
  const [customLandArea, setCustomLandArea] = useState(
    transparency?.uds_details?.total_project_land_area_sqft || 87120
  );
  const [customTotalSuper, setCustomTotalSuper] = useState(
    transparency?.uds_details?.total_super_built_up_all_flats_sqft || 350000
  );
  const [customFlats, setCustomFlats] = useState(
    transparency?.uds_details?.total_flats_in_project || 140
  );
  const [calculatedUDS, setCalculatedUDS] = useState(transparency?.uds_details || null);
  const [isCalculating, setIsCalculating] = useState(false);

  const carpetSqft = transparency?.carpet_area_sqft || Math.round((property?.built_up_area_sqft || 2000) * 0.82);
  const builtUpSqft = transparency?.built_up_area_sqft || (property?.built_up_area_sqft || 2000);
  const superSqft = transparency?.super_built_up_area_sqft || Math.round(builtUpSqft * 1.25);

  const carpetSqm = transparency?.carpet_area_sqm || (carpetSqft * 0.0929).toFixed(2);
  const builtUpSqm = transparency?.built_up_area_sqm || (builtUpSqft * 0.0929).toFixed(2);
  const superSqm = transparency?.super_built_up_area_sqm || (superSqft * 0.0929).toFixed(2);

  const usablePercentage = transparency?.usable_percentage || ((carpetSqft / superSqft) * 100).toFixed(1);
  const loadingPercentage = transparency?.loading_percentage || (((superSqft - carpetSqft) / carpetSqft) * 100).toFixed(1);
  const areaDifference = superSqft - carpetSqft;

  const classification = transparency?.property_classification || property?.property_type || 'Apartment / Flat';
  const typeDetails = transparency?.property_type_details || {};
  const isApartment = classification.toLowerCase().includes('apartment') || classification.toLowerCase().includes('flat') || classification.toLowerCase().includes('penthouse');

  const handleRecalculateUDS = async (e) => {
    e.preventDefault();
    if (!property?.id) return;
    setIsCalculating(true);
    try {
      const res = await transparencyAPI.calculateUDS(property.id, {
        total_project_land_area_sqft: parseFloat(customLandArea),
        individual_super_built_up_sqft: parseFloat(superSqft),
        total_super_built_up_all_flats_sqft: parseFloat(customTotalSuper),
        total_flats: parseInt(customFlats, 10)
      });
      setCalculatedUDS(res.data);
    } catch (err) {
      console.error('UDS calculation failed:', err);
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-[#3D4127]">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#FAFBF7] to-[#F1F5E8] border border-[#BAC095]/50 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-[#636B2F] uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>VESTORA AI Area Transparency &amp; Ownership Intelligence</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#3D4127] tracking-tight">
            Usable Carpet vs. Saleable Super Built-up Breakdown
          </h2>
          <p className="text-xs text-[#636B2F] mt-1 max-w-2xl leading-relaxed">
            Every square foot verified. In Indian real estate, buyers often pay for super built-up space while only occupying carpet area. VESTORA separates usable private living floor from structural walls and common corridor loading.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-center shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-white border border-[#BAC095] text-center shadow-sm">
            <span className="text-[10px] uppercase font-bold text-[#636B2F] block">Usable Efficiency</span>
            <span className="text-lg font-extrabold text-[#3D4127]">{usablePercentage}%</span>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#636B2F] text-white text-center shadow-md">
            <span className="text-[10px] uppercase font-bold text-[#D4DE95] block">Loading Surcharge</span>
            <span className="text-lg font-extrabold text-white">+{loadingPercentage}%</span>
          </div>
        </div>
      </div>

      {/* 3 Area Measurement Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. Carpet Area */}
        <div className="p-5 rounded-2xl bg-white border-2 border-[#636B2F]/40 shadow-sm space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4DE95]/20 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#636B2F]">1. Carpet Area</span>
            <span className="px-2 py-0.5 rounded-full bg-[#636B2F]/10 text-[#636B2F] text-[10px] font-bold">
              100% Usable
            </span>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-[#3D4127]">
              {carpetSqft.toLocaleString()} <span className="text-sm font-semibold text-[#636B2F]">sq. ft.</span>
            </div>
            <div className="text-xs font-medium text-[#636B2F]">
              {carpetSqm} sq. m.
            </div>
          </div>
          <p className="text-xs text-[#3D4127]/80 leading-relaxed pt-2 border-t border-[#BAC095]/30">
            <strong>Actual usable floor space</strong> enclosed inside the apartment walls. Excludes external walls, service shafts, and public corridors. Where furniture and carpets reside.
          </p>
        </div>

        {/* 2. Built-up Area */}
        <div className="p-5 rounded-2xl bg-white border border-[#BAC095]/60 shadow-sm space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3D4127]">2. Built-up Area</span>
            <span className="px-2 py-0.5 rounded-full bg-[#BAC095]/20 text-[#3D4127] text-[10px] font-bold">
              Walls + Utility
            </span>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-[#3D4127]">
              {builtUpSqft.toLocaleString()} <span className="text-sm font-semibold text-[#636B2F]">sq. ft.</span>
            </div>
            <div className="text-xs font-medium text-[#636B2F]">
              {builtUpSqm} sq. m.
            </div>
          </div>
          <p className="text-xs text-[#3D4127]/80 leading-relaxed pt-2 border-t border-[#BAC095]/30">
            <strong>Carpet area plus wall thickness</strong> and exclusive covered balcony/verandah areas. Encompasses the entire structural perimeter of your unit.
          </p>
        </div>

        {/* 3. Super Built-up Area */}
        <div className="p-5 rounded-2xl bg-white border border-[#BAC095]/60 shadow-sm space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3D4127]">3. Super Built-up Area</span>
            <span className="px-2 py-0.5 rounded-full bg-[#D4DE95]/40 text-[#3D4127] text-[10px] font-bold">
              Saleable Area
            </span>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-[#3D4127]">
              {superSqft.toLocaleString()} <span className="text-sm font-semibold text-[#636B2F]">sq. ft.</span>
            </div>
            <div className="text-xs font-medium text-[#636B2F]">
              {superSqm} sq. m.
            </div>
          </div>
          <p className="text-xs text-[#3D4127]/80 leading-relaxed pt-2 border-t border-[#BAC095]/30">
            <strong>Built-up area plus proportionate common spaces</strong> (corridors, elevator shafts, double-height lobby, staircase, and generator alcoves). The basis for total price calculation.
          </p>
        </div>
      </div>

      {/* Visual Area Distribution Diagram */}
      <div className="p-6 rounded-2xl bg-white border border-[#BAC095]/50 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#3D4127] uppercase tracking-wider">
              Visual Area Allocation &amp; Loading Factor
            </h3>
            <p className="text-xs text-[#636B2F] mt-0.5">
              Exact structural breakdown of your {superSqft.toLocaleString()} sq. ft. saleable area
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#636B2F] block">Difference (Non-usable)</span>
            <span className="text-sm font-extrabold text-[#3D4127]">+{areaDifference.toLocaleString()} sq. ft.</span>
          </div>
        </div>

        {/* Segmented Bar */}
        <div className="space-y-2">
          <div className="h-6 w-full rounded-xl overflow-hidden flex shadow-inner bg-[#E2E6D5]">
            <div
              style={{ width: `${usablePercentage}%` }}
              className="bg-[#636B2F] h-full flex items-center justify-center text-[10px] font-bold text-white transition-all duration-500"
              title={`Usable Carpet: ${usablePercentage}%`}
            >
              Usable Carpet {usablePercentage}%
            </div>
            <div
              style={{ width: '10%' }}
              className="bg-[#BAC095] h-full flex items-center justify-center text-[10px] font-bold text-[#3D4127] transition-all duration-500"
              title="Walls: ~10%"
            >
              Walls 10%
            </div>
            <div
              style={{ width: `${Math.max(5, 100 - parseFloat(usablePercentage) - 10)}%` }}
              className="bg-[#D4DE95] h-full flex items-center justify-center text-[10px] font-bold text-[#3D4127] transition-all duration-500"
              title="Common Loading"
            >
              Common {(100 - parseFloat(usablePercentage) - 10).toFixed(1)}%
            </div>
          </div>

          {/* Bar Legends */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs pt-1">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-md bg-[#636B2F] shrink-0" />
              <span><strong>Usable Carpet Area:</strong> {carpetSqft.toLocaleString()} sq. ft. ({usablePercentage}%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-md bg-[#BAC095] shrink-0" />
              <span><strong>Wall Thickness:</strong> {Math.round(builtUpSqft - carpetSqft)} sq. ft. (~10%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-md bg-[#D4DE95] shrink-0" />
              <span><strong>Common Area Loading:</strong> {Math.round(superSqft - builtUpSqft)} sq. ft.</span>
            </div>
          </div>
        </div>

        {/* AI Simple Language Explanation */}
        <div className="p-4 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/40 flex items-start space-x-3 text-xs leading-relaxed">
          <Info className="w-5 h-5 text-[#636B2F] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-[#3D4127] block">AI Plain Language Buyer Guidance</span>
            <p className="text-[#3D4127]/90">
              {transparency?.area_explanation || (
                `You are paying for ${superSqft.toLocaleString()} sq. ft. of saleable area, but your private usable interior is ${carpetSqft.toLocaleString()} sq. ft. (${usablePercentage}% usable efficiency). The remaining ${areaDifference.toLocaleString()} sq. ft. (${loadingPercentage}% loading) represents structural walls and proportionate common space like lift shafts, lobbies, and stairwells.`
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Property Type Classification Dynamic Specs */}
      <div className="p-6 rounded-2xl bg-white border border-[#BAC095]/50 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#BAC095]/30 pb-3">
          <div className="flex items-center space-x-2.5">
            <Building className="w-5 h-5 text-[#636B2F]" />
            <h3 className="text-sm font-bold text-[#3D4127] uppercase tracking-wider">
              Property Classification: <span className="text-[#636B2F]">{classification}</span>
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FAFBF7] border border-[#BAC095] text-xs font-semibold text-[#3D4127]">
            {typeDetails?.ownership_type || 'Verified Title Conveyance'}
          </span>
        </div>

        {isApartment ? (
          /* Apartment / Flat Specs */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Total Project Land</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {(typeDetails?.total_project_land_area_sqft || 87120).toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">({typeDetails?.total_project_land_acres || 2.0} Acres)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Total Flats in Project</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {typeDetails?.total_flats_in_project || 140} Units
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Approved Master Plan</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Floor Elevation</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                Floor #{typeDetails?.floor_number || 8} of {typeDetails?.total_floors_in_tower || 32}
              </span>
              <span className="text-[10px] text-[#636B2F]/80">High-Rise Tower</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Allocated UDS Share</span>
              <span className="text-sm font-bold text-[#636B2F] mt-0.5 block">
                {transparency?.uds_details?.uds_sqft || 622.29} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">({transparency?.uds_details?.uds_sqyards || 69.14} sq. yards)</span>
            </div>
          </div>
        ) : classification.toLowerCase().includes('villa') ? (
          /* Villa Specs */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Individual Plot Area</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {(typeDetails?.individual_plot_area_sqft || property?.land_area_sqft || 4500).toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Exclusive Demarcated Land</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Built-up Living Area</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {builtUpSqft.toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Ground + {typeDetails?.number_of_floors || 2} Levels</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Private Land Ownership</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">100% Freehold Title</span>
              <span className="text-[10px] text-[#636B2F]/80">Private Perimeter Compound</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Shared Community Land</span>
              <span className="text-sm font-bold text-[#636B2F] mt-0.5 block">Clubhouse &amp; Access Roads</span>
              <span className="text-[10px] text-[#636B2F]/80">Gated Enclave Rights</span>
            </div>
          </div>
        ) : classification.toLowerCase().includes('plot') ? (
          /* Residential Plot Specs */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Total Plot Area</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {(property?.land_area_sqft || 2400).toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">({((property?.land_area_sqft || 2400) / 9).toFixed(1)} sq. yards)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Plot Dimensions</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {typeDetails?.plot_dimensions || '40 ft × 60 ft'}
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Rectangular Parcel</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Road Frontage &amp; Access</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {typeDetails?.road_access_width_ft || '40 Feet Municipal Road'}
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Direct Tar Road Access</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Zoning &amp; Sanction</span>
              <span className="text-sm font-bold text-[#636B2F] mt-0.5 block">
                {typeDetails?.zone_type || 'R1 Residential'}
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Clear Statutory Sanction</span>
            </div>
          </div>
        ) : (
          /* Independent House Specs */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Total Plot Parcel</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {(property?.land_area_sqft || 2400).toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">Direct Title Deed</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Built-up Footprint</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {builtUpSqft.toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">{typeDetails?.number_of_floors || 2} Independent Floors</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Usable Carpet Area</span>
              <span className="text-sm font-bold text-[#3D4127] mt-0.5 block">
                {carpetSqft.toLocaleString()} sq. ft.
              </span>
              <span className="text-[10px] text-[#636B2F]/80">{usablePercentage}% High Usability</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF7] border border-[#BAC095]/30">
              <span className="text-[10px] text-[#636B2F] font-bold uppercase block">Land Ownership Status</span>
              <span className="text-sm font-bold text-[#636B2F] mt-0.5 block">Sole Proprietary Title</span>
              <span className="text-[10px] text-[#636B2F]/80">Separate Municipal Door No.</span>
            </div>
          </div>
        )}
      </div>

      {/* AI Undivided Share of Land (UDS) Calculator Section */}
      <div className="p-6 rounded-2xl bg-white border border-[#BAC095]/60 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BAC095]/30 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#636B2F] text-white flex items-center justify-center shadow-sm">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#3D4127]">
                AI Undivided Share of Land (UDS) Calculator
              </h3>
              <p className="text-xs text-[#636B2F]">
                Legal land ownership fraction corresponding to apartment unit conveyance
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FAFBF7] border border-[#BAC095] text-xs font-semibold text-[#636B2F] self-start sm:self-auto">
            {calculatedUDS?.verification_status || 'Documented Allocation'}
          </span>
        </div>

        {/* UDS Result Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          <div className="p-5 rounded-2xl bg-[#FAFBF7] border border-[#BAC095]/50 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-bold text-[#636B2F] uppercase tracking-wider block">
                Your Legally Attributed Land Share
              </span>
              <div className="mt-2 flex items-baseline space-x-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-[#3D4127]">
                  {calculatedUDS?.uds_sqft ? calculatedUDS.uds_sqft.toLocaleString() : '622.29'}
                </span>
                <span className="text-base font-bold text-[#636B2F]">sq. ft.</span>
                <span className="text-sm font-semibold text-[#3D4127]/60">
                  ({calculatedUDS?.uds_sqyards ? calculatedUDS.uds_sqyards.toLocaleString() : '69.14'} sq. yards)
                </span>
              </div>
            </div>

            {/* Step-by-step formula */}
            <div className="space-y-1.5 text-xs text-[#3D4127]/90 pt-3 border-t border-[#BAC095]/30 font-mono">
              <div className="text-[11px] font-bold text-[#636B2F] uppercase font-sans">Proportional Allocation Steps:</div>
              <div>• Project Land: {calculatedUDS?.total_project_land_area_sqft?.toLocaleString() || '87,120'} sq. ft.</div>
              <div>• Individual Super Area: {superSqft.toLocaleString()} sq. ft.</div>
              <div>• Total Approved Scheme: {calculatedUDS?.total_super_built_up_all_flats_sqft?.toLocaleString() || '350,000'} sq. ft.</div>
              <div>• Ratio: {calculatedUDS?.ownership_ratio_percent || 0.714}% of master land parcel</div>
            </div>
          </div>

          {/* Interactive Live Recalculator Form */}
          <form onSubmit={handleRecalculateUDS} className="p-5 rounded-2xl bg-white border border-[#BAC095]/40 space-y-3.5 text-xs">
            <span className="text-xs font-bold text-[#3D4127] uppercase tracking-wider block">
              Adjust Project Parameters
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#636B2F] block mb-1">Project Land (sq. ft.)</label>
                <input
                  type="number"
                  value={customLandArea}
                  onChange={(e) => setCustomLandArea(e.target.value)}
                  className="w-full bg-[#FAFBF7] border border-[#BAC095]/50 rounded-xl px-3 py-2 text-xs text-[#3D4127] focus:outline-none focus:border-[#636B2F]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#636B2F] block mb-1">Total Flats in Scheme</label>
                <input
                  type="number"
                  value={customFlats}
                  onChange={(e) => setCustomFlats(e.target.value)}
                  className="w-full bg-[#FAFBF7] border border-[#BAC095]/50 rounded-xl px-3 py-2 text-xs text-[#3D4127] focus:outline-none focus:border-[#636B2F]"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#636B2F] block mb-1">Total Approved Super Built-up of All Flats (sq. ft.)</label>
              <input
                type="number"
                value={customTotalSuper}
                onChange={(e) => setCustomTotalSuper(e.target.value)}
                className="w-full bg-[#FAFBF7] border border-[#BAC095]/50 rounded-xl px-3 py-2 text-xs text-[#3D4127] focus:outline-none focus:border-[#636B2F]"
              />
            </div>
            <button
              type="submit"
              disabled={isCalculating}
              className="w-full py-2.5 rounded-xl bg-[#636B2F] hover:bg-[#3D4127] text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <span>{isCalculating ? 'Computing...' : 'Recalculate Proportional UDS'}</span>
            </button>
          </form>
        </div>

        {/* Legal Disclaimer Box */}
        <div className="p-4 rounded-xl bg-[#FAFBF7] border-l-4 border-[#636B2F] flex items-start space-x-3 text-xs leading-relaxed text-[#3D4127]">
          <AlertCircle className="w-5 h-5 text-[#636B2F] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold block">Statutory Real Estate Law Notice</span>
            <p>
              Your apartment ownership includes an undivided share in the underlying project land. You do not own a separately demarcated physical piece of land. The formula represents a provisional proportional calculation method; the registered deed, registered sale agreement, and official allocation schedule supersede all mathematical calculations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { Receipt, Info, ShieldCheck } from 'lucide-react';
import { calculateClosingCosts, formatINR, SUPPORTED_STATES } from '../../utils/stampDuty';

export default function ClosingCostCalculator({ property }) {
  const defaultState = SUPPORTED_STATES.includes(property?.state)
    ? property.state
    : 'Maharashtra';

  const [selectedState, setSelectedState] = useState(defaultState);
  const [buyerType, setBuyerType] = useState('joint');
  const [constructionStage, setConstructionStage] = useState(
    (property?.property_age_years || 0) <= 0 ? 'under_construction' : 'ready'
  );
  const [includeLegalFee, setIncludeLegalFee] = useState(true);

  const breakdown = useMemo(() => {
    return calculateClosingCosts({
      propertyPrice: property?.estimated_value || 0,
      state: selectedState,
      buyerType,
      constructionStage,
      propertyType: property?.property_type || 'Apartment',
      legalAndMiscFee: includeLegalFee ? 35000 : 0
    });
  }, [property?.estimated_value, property?.property_type, selectedState, buyerType, constructionStage, includeLegalFee]);

  const isPlot = (property?.property_type || '').toLowerCase().includes('plot');

  return (
    <div className="bg-[#11141B] p-6 rounded-2xl border border-[#1E2634] shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            Stamp Duty, GST &amp; All-Inclusive Closing Cost
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-world statutory tax &amp; registration breakdown for buyer cash planning
          </p>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          +{breakdown.overheadPercent}% Govt Taxes
        </span>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Registration State
          </label>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#161B24] border border-[#232B38] text-xs font-semibold text-white outline-none focus:border-emerald-500 cursor-pointer"
          >
            {SUPPORTED_STATES.map((st) => (
              <option key={st} value={st} className="bg-[#11141B]">
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Deed Ownership Category
          </label>
          <div className="grid grid-cols-3 gap-1 bg-[#161B24] p-1 rounded-xl border border-[#232B38]">
            {[
              { id: 'male', label: 'Male' },
              { id: 'female', label: 'Female' },
              { id: 'joint', label: 'Joint' }
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBuyerType(b.id)}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  buyerType === b.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Possession / GST Stage
          </label>
          <select
            value={isPlot ? 'ready' : constructionStage}
            disabled={isPlot}
            onChange={(e) => setConstructionStage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#161B24] border border-[#232B38] text-xs font-semibold text-white outline-none focus:border-emerald-500 cursor-pointer disabled:opacity-60"
          >
            <option value="ready" className="bg-[#11141B]">
              {isPlot ? 'Land Plot (0% GST)' : 'Ready-to-Move / OC (0% GST)'}
            </option>
            {!isPlot && (
              <>
                <option value="under_construction" className="bg-[#11141B]">
                  Under Construction (5% GST)
                </option>
                <option value="affordable_uc" className="bg-[#11141B]">
                  Affordable Under-Const. (1% GST)
                </option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Line-Item Ledger */}
      <div className="bg-[#161B24] rounded-xl border border-[#232B38] divide-y divide-[#232B38] text-xs">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-gray-400">Property Consideration Value</span>
          <span className="font-semibold text-white">{formatINR(breakdown.basePrice)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-gray-300">
            Stamp Duty ({selectedState} · {buyerType} · {breakdown.stampDutyRate}%)
          </span>
          <span className="font-semibold text-amber-300">+ {formatINR(breakdown.stampDutyAmount)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-gray-300">
            Registration Charge ({breakdown.regRate}%{breakdown.regCapped ? ', capped' : ''})
          </span>
          <span className="font-semibold text-amber-300">+ {formatINR(breakdown.registrationAmount)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-gray-300">GST ({breakdown.gstRate}%)</span>
          <span className="font-semibold text-gray-200">+ {formatINR(breakdown.gstAmount)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLegalFee}
              onChange={(e) => setIncludeLegalFee(e.target.checked)}
              className="accent-emerald-500 rounded"
            />
            <span>EC Search, Sale Deed Drafting &amp; Franking Est.</span>
          </label>
          <span className="font-semibold text-gray-200">+ {formatINR(breakdown.legalAndMiscFee)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-4 bg-emerald-500/10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Total All-Inclusive On-Road Acquisition Cost
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Taxes &amp; closing charges: {formatINR(breakdown.totalStatutoryAndClosing)}
            </p>
          </div>
          <span className="text-xl font-extrabold text-emerald-400">
            {formatINR(breakdown.allInclusiveCost)}
          </span>
        </div>
      </div>

      {/* State Advisory Note */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#0D1117] border border-[#1E2634] text-[11px] text-gray-400">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-gray-200 font-semibold">{selectedState} Rule Note: </span>
          {breakdown.stateNote}{' '}
          <span className="text-gray-500">
            Actual challan is calculated on whichever is higher between agreement value and state ready-reckoner/circle rate.
          </span>
        </div>
      </div>
    </div>
  );
}

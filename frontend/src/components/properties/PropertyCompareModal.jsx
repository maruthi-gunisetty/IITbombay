import React from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight, Scale } from 'lucide-react';
import PropertyImage from '../common/PropertyImage';
import { calculateClosingCosts, formatINR } from '../../utils/stampDuty';

function estimateMonthlyEmi(price) {
  const principal = (Number(price) || 0) * 0.75;
  const r = 8.5 / 100 / 12;
  const n = 20 * 12;
  if (principal <= 0) return 0;
  return Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
}

export default function PropertyCompareModal({ properties = [], isOpen, onClose, onRemove }) {
  if (!isOpen || properties.length === 0) return null;

  const rows = [
    {
      label: 'City & Micro-Market',
      render: (p) => `${p.locality || '-'}, ${p.city || '-'} (${p.state || '-'})`
    },
    {
      label: 'Asset Classification',
      render: (p) => p.property_type || 'Residential'
    },
    {
      label: 'Assessed Market Value',
      highlight: true,
      render: (p) => formatINR(p.estimated_value || 0)
    },
    {
      label: 'Effective Rate / Sq. Ft.',
      render: (p) => {
        const area = p.built_up_area_sqft || p.land_area_sqft || 1;
        return `INR ${Math.round((p.estimated_value || 0) / area).toLocaleString('en-IN')} / sqft`;
      }
    },
    {
      label: 'Est. Govt Stamp Duty & Closing',
      render: (p) => {
        const calc = calculateClosingCosts({
          propertyPrice: p.estimated_value || 0,
          state: p.state || 'Maharashtra',
          buyerType: 'joint',
          constructionStage: 'ready',
          propertyType: p.property_type
        });
        return `${formatINR(calc.totalStatutoryAndClosing)} (+${calc.overheadPercent}%)`;
      }
    },
    {
      label: 'All-Inclusive Acquisition Cost',
      highlight: true,
      render: (p) => {
        const calc = calculateClosingCosts({
          propertyPrice: p.estimated_value || 0,
          state: p.state || 'Maharashtra',
          buyerType: 'joint',
          constructionStage: 'ready',
          propertyType: p.property_type
        });
        return formatINR(calc.allInclusiveCost);
      }
    },
    {
      label: 'Est. Monthly EMI (75% LTV · 8.5%)',
      render: (p) => `${formatINR(estimateMonthlyEmi(p.estimated_value))} / mo`
    },
    {
      label: 'Built-Up Area',
      render: (p) => `${(p.built_up_area_sqft || 0).toLocaleString()} sq ft`
    },
    {
      label: 'Land / Plot Area',
      render: (p) => `${(p.land_area_sqft || 0).toLocaleString()} sq ft`
    },
    {
      label: 'Configuration & Parking',
      render: (p) =>
        (p.property_type || '').toLowerCase().includes('plot')
          ? 'Open Land Plot'
          : `${p.bedrooms || 0} BHK · ${p.bathrooms || 0} Baths · ${p.parking_spaces || 0} Park`
    },
    {
      label: 'Age & Build Specification',
      render: (p) => `${p.property_age_years || 0} yrs · ${p.construction_quality || 'Standard'}`
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white text-[#111111] rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-[#EAEAEA] shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-[#FAFAFA]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#111111]">
                Side-by-Side Property Comparison Matrix
              </h3>
              <p className="text-[11px] text-[#737373]">
                Comparing {properties.length} properties across price, true all-inclusive tax cost, EMI &amp; area
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EAEAEA] text-[#525252] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="overflow-auto flex-1 p-6">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr>
                <th className="w-52 align-bottom pb-4 pr-4 text-xs font-semibold uppercase tracking-wider text-[#737373]">
                  Comparison Criteria
                </th>
                {properties.map((p) => (
                  <th key={p.id} className="pb-4 px-3 align-top">
                    <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] overflow-hidden relative">
                      <button
                        type="button"
                        onClick={() => onRemove(p.id)}
                        className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-white/95 text-[#525252] hover:text-[#DC2626] flex items-center justify-center shadow cursor-pointer"
                        title="Remove from comparison"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <div className="h-32 w-full bg-[#F4F4F5]">
                        <PropertyImage
                          src={p.image_url}
                          alt={p.name}
                          propertyType={p.property_type}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-semibold text-[#111111] truncate">{p.name}</p>
                        <Link
                          to={`/property/${p.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#10B981] hover:underline mt-1"
                        >
                          <span>Full Dossier &amp; RERA</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA] text-xs">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-[#FAFAFA]">
                  <td className="py-3 pr-4 font-medium text-[#525252]">{row.label}</td>
                  {properties.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3 px-3 ${
                        row.highlight ? 'font-bold text-[#111111] text-sm' : 'font-medium text-[#111111]'
                      }`}
                    >
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

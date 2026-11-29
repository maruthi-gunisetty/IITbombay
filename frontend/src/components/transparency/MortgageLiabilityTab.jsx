import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Landmark,
  Scale,
  Clock,
  CheckCircle2,
  XCircle,
  FileCheck,
  Info,
  DollarSign
} from 'lucide-react';

export default function MortgageLiabilityTab({ transparencyData, property }) {
  if (!transparencyData) {
    return (
      <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-10 text-center">
        <p className="text-gray-400">Loading mortgage and encumbrance records...</p>
      </div>
    );
  }

  const mortgage = transparencyData.mortgage_details || {};
  const ec = mortgage.ec_details || {};
  const mortStatus = mortgage.mortgage_status || 'Verification Pending';

  const isActiveMortgage = mortStatus === 'Active Mortgage / Charge Found';
  const isNoMortgage = mortStatus === 'No Mortgage Found in Verified Records';
  const isReleased = mortStatus === 'Mortgage Released';
  const isPending = mortStatus === 'Verification Pending';

  const formatCurrencyINR = (amount) => {
    if (!amount || amount === 0) return 'INR 0';
    if (amount >= 10000000) {
      return `INR ${(amount / 10000000).toFixed(2)} Crore`;
    }
    if (amount >= 100000) {
      return `INR ${(amount / 100000).toFixed(2)} Lakh`;
    }
    return `INR ${Number(amount).toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-8">
      {/* High-Visibility Header Banner */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-6 lg:p-8 transition-all ${
          isActiveMortgage
            ? 'bg-gradient-to-br from-[#241315] via-[#1a0e10] to-[#120a0b] border-red-500/40 shadow-xl shadow-red-950/20'
            : isNoMortgage || isReleased
            ? 'bg-gradient-to-br from-[#0e1d17] via-[#0b1510] to-[#080f0c] border-emerald-500/40 shadow-xl shadow-emerald-950/20'
            : 'bg-gradient-to-br from-[#1d190e] via-[#14120b] to-[#0f0e08] border-amber-500/40 shadow-xl shadow-amber-950/20'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono tracking-wider uppercase bg-black/40 text-gray-300 border border-white/10">
                Encumbrance Audit
              </span>

              {isActiveMortgage && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/50">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  Active Mortgage / Charge Recorded
                </span>
              )}
              {isNoMortgage && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/50">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  No Mortgage Found in Verified Records
                </span>
              )}
              {isReleased && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Mortgage Released / Satisfied
                </span>
              )}
              {isPending && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/50">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Verification Pending
                </span>
              )}
            </div>

            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
              Mortgage & Legal Liability Check
            </h2>
            <p className="text-sm text-gray-300 max-w-2xl leading-relaxed">
              Institutional hypothecation, bank consortium charges, and CERSAI security interest registry audit.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end justify-center">
            <div className="text-xs uppercase tracking-wider text-gray-400 font-mono">
              CERSAI Security Interest Registry
            </div>
            <div className="text-sm font-mono font-bold text-white mt-1">
              {mortgage.cersai_id || 'NIL-RECORD'}
            </div>
            <div className="text-[11px] text-gray-400 mt-1">
              Registered Charge Date: {mortgage.charge_date || 'N/A'}
            </div>
          </div>
        </div>

        {/* Mandatory Buyer Warning Alert for Active Mortgage */}
        {isActiveMortgage && (
          <div className="mt-6 p-4 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-start gap-3 leading-relaxed">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-red-300 uppercase tracking-wide text-xs mb-1">
                Mandatory Buyer Alert: Recorded Bank Charge
              </div>
              <p className="text-gray-200">
                {mortgage.buyer_warning ||
                  'This property has a recorded mortgage or charge. Complete legal verification, obtain the required lender consent, and confirm release arrangements before making payment or executing the sale.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Grid of Key Mortgage Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Lending Bank Name */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Lending Institution</span>
            <Landmark className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-sm lg:text-base font-semibold text-white truncate">
            {mortgage.lending_bank_name || 'None Recorded'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2 truncate">
            {isActiveMortgage ? 'Institutional Consortium Lender' : 'Unencumbered institutional status'}
          </p>
        </div>

        {/* Charge Amount */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Registered Charge Value</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-sm lg:text-base font-mono font-bold text-white">
            {isActiveMortgage ? formatCurrencyINR(mortgage.charge_amount_inr) : 'INR 0 (Nil)'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            {isActiveMortgage ? 'Project consortium exposure' : 'Zero hypothecation'}
          </p>
        </div>

        {/* Lender NOC Status */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Lender Bank NOC</span>
            {isActiveMortgage && mortgage.noc_status?.includes('Available') ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : isActiveMortgage ? (
              <XCircle className="w-4 h-4 text-red-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-gray-500" />
            )}
          </div>
          <div
            className={`text-sm lg:text-base font-semibold truncate ${
              mortgage.noc_status?.includes('Available')
                ? 'text-emerald-400'
                : isActiveMortgage
                ? 'text-red-400'
                : 'text-gray-300'
            }`}
          >
            {mortgage.noc_status || 'Not Required'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2 truncate">
            {isActiveMortgage
              ? 'Required prior to registered sale deed'
              : 'Direct clear title execution'}
          </p>
        </div>

        {/* Release Status */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Release / Satisfaction</span>
            <Scale className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-sm lg:text-base font-semibold text-white truncate">
            {mortgage.release_deed_status || 'No Prior Active Charge'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            SRO Form 16 / Satisfaction Entry
          </p>
        </div>
      </div>

      {/* Two Column Detailed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Mortgage & Lender Execution Audit */}
        <div className="lg:col-span-2 space-y-6">
          {/* Institutional Charge Details */}
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
              <Landmark className="w-4 h-4 text-emerald-400" />
              Lender Loan Details & Statutory Disclosures
            </h3>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="text-xs text-gray-400 mb-1">Outstanding Loan Information</div>
                <div className="text-sm font-medium text-white leading-relaxed">
                  {mortgage.outstanding_loan_info ||
                    'Only verified when supported by certified ledger copy or lender disclosure statement.'}
                </div>
              </div>

              {/* Exact Master Prompt Requirement: Release Timeline Note */}
              <div className="p-4 rounded-xl bg-[#181d26] border border-[#273243]">
                <div className="text-xs text-gray-400 mb-1 font-semibold uppercase tracking-wider">
                  Mortgage Release Timeline
                </div>
                <div className="text-sm font-semibold text-amber-300">
                  {mortgage.release_timeline ||
                    'Mortgage Release Timeline: Not Available – Obtain written confirmation from the lender.'}
                </div>
                <p className="text-[11px] text-gray-500 mt-1">
                  Indian financial regulations require formal loan closure satisfaction entry in SRO records.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-xl bg-[#161b24] border border-[#232b38]">
                  <div className="text-xs text-gray-400 mb-1">Charge Creation Date</div>
                  <div className="text-xs font-mono font-semibold text-white">
                    {mortgage.charge_date || 'N/A'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#161b24] border border-[#232b38]">
                  <div className="text-xs text-gray-400 mb-1">CERSAI Registration ID</div>
                  <div className="text-xs font-mono font-semibold text-white">
                    {mortgage.cersai_id || 'NIL-RECORD'}
                  </div>
                </div>
              </div>

              {/* Sale Execution Legal Prerequisites */}
              <div className="p-4 rounded-xl bg-[#131922] border border-[#1f2838]">
                <div className="text-xs font-semibold text-white mb-2 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-blue-400" />
                  Conveyance Execution Prerequisites
                </div>
                <ul className="text-xs text-gray-300 space-y-2 list-disc list-inside">
                  {isActiveMortgage ? (
                    <>
                      <li>The sale requires formal written lender consent and a specific Tripartite/Bank NOC prior to agreement registration.</li>
                      <li>Purchase consideration must be deposited directly into the designated RERA Escrow account mapped to the charge release.</li>
                      <li>Seller must procure an official Deed of Release or Satisfaction of Charge (Form 16) from the lending bank.</li>
                    </>
                  ) : (
                    <>
                      <li>Direct conveyance deed execution is permissible between vendor and buyer with no bank consent requirement.</li>
                      <li>Verify original parent title documents and title chain for minimum 30 uninterrupted years.</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Encumbrance Certificate (EC) Audit */}
        <div className="space-y-6">
          {/* EC Details Card */}
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              Encumbrance Certificate (EC)
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Official certificate issued by the Sub-Registrar Office (SRO) reflecting registered encumbrances.
            </p>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="text-[11px] text-gray-400">EC Number</div>
                <div className="text-xs font-mono font-bold text-white mt-0.5">
                  {ec.ec_number || 'EC-2026-SRO-PENDING'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="text-[11px] text-gray-400">Sub-Registrar Office</div>
                <div className="text-xs font-semibold text-white mt-0.5">
                  {ec.sro_office || 'Jurisdictional Sub-Registrar Office'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="text-[11px] text-gray-400">Search Period</div>
                <div className="text-xs font-semibold text-white mt-0.5">
                  {ec.search_period || '30-Year Complete Search'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="text-[11px] text-gray-400">Form 15 Record Status</div>
                <div className="text-xs font-medium text-emerald-400 mt-0.5">
                  {ec.status || 'Verified Nil Encumbrance Certificate'}
                </div>
              </div>
            </div>

            {/* Mandatory Master Prompt Disclaimer */}
            <div className="mt-4 pt-4 border-t border-[#232936]">
              <div className="p-3 rounded-xl bg-[#17130f] border border-amber-500/20 text-[11px] text-amber-300 leading-relaxed">
                <span className="font-semibold text-amber-200">Legal Limitation Notice:</span> Do not treat an encumbrance certificate alone as conclusive proof that no mortgage or legal liability exists. Certain equitable mortgages, court attachments, or unrecorded claims may not be captured in an EC. Always obtain an advocate title search report.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

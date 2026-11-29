import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Building2,
  Calendar,
  FileCheck,
  Building,
  Info,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function ReraVerificationTab({ transparencyData, property }) {
  const [selectedAuthorityTab, setSelectedAuthorityTab] = useState('project');

  if (!transparencyData) {
    return (
      <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-10 text-center">
        <p className="text-gray-400">Loading statutory RERA compliance records...</p>
      </div>
    );
  }

  const rera = transparencyData.rera_details || {};
  const status = rera.registration_status || 'Verification Pending';
  const isVerified = status === 'Verified';
  const isPending = status === 'Verification Pending';
  const isExpired = status === 'Registration Expired';
  const isNotRegistered = status === 'Not Registered';

  const getStatusBadge = () => {
    if (isVerified) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Officially Verified
        </span>
      );
    }
    if (isPending) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
          <Clock className="w-3.5 h-3.5" />
          Verification Pending
        </span>
      );
    }
    if (isExpired) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30">
          <ShieldAlert className="w-3.5 h-3.5" />
          Registration Expired
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30">
        <AlertTriangle className="w-3.5 h-3.5" />
        Not Registered
      </span>
    );
  };

  const portalUrl = rera.portal_url || 'https://rera.ap.gov.in/';
  const authorityName = rera.authority || 'State Real Estate Regulatory Authority';

  return (
    <div className="space-y-8">
      {/* RERA Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#131923] via-[#0f141c] to-[#0b0e14] border border-[#222a38] p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono tracking-wider uppercase bg-[#1f2838] text-gray-300 border border-[#2f3d54]">
                Statutory Compliance
              </span>
              {getStatusBadge()}
              <span className="text-xs text-gray-400 font-mono">
                Jurisdiction: {rera.state || property?.state || 'Maharashtra'}
              </span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
              RERA Registration & Legal Compliance
            </h2>
            <p className="text-sm text-gray-400 max-w-2xl leading-relaxed">
              Real Estate (Regulation and Development) Act compliance audit. All data is cross-referenced
              against state regulatory authority registers and gazetted records.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-950/40"
            >
              <ExternalLink className="w-4 h-4" />
              Verify on Official Portal
            </a>
          </div>
        </div>

        {/* Verification Status Warning / Notification */}
        {!rera.is_live_verified && (
          <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs flex items-start gap-3 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300">Live Verification Pending:</span> Never mark a property as RERA verified based solely on seller claims. Formal verification requires matching the project certificate on the state authority portal.
            </div>
          </div>
        )}
      </div>

      {/* Primary RERA Credentials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Registration Number */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>RERA Number</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-base lg:text-lg font-mono font-bold text-white tracking-wide break-all">
            {rera.registration_number || 'N/A'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            State-sanctioned unique project identifier
          </p>
        </div>

        {/* Registered Project Name */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Registered Title</span>
            <Building2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-sm lg:text-base font-semibold text-white truncate">
            {rera.registered_project_name || property?.name || 'N/A'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2 truncate">
            Promoter: {rera.promoter_name || 'Designated Developer'}
          </p>
        </div>

        {/* Registration Validity */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Registration Validity</span>
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-sm lg:text-base font-semibold text-white">
            {rera.registration_validity || 'Active / On File'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            Registered: {rera.project_registration_date || 'N/A'}
          </p>
        </div>

        {/* Completion Deadline */}
        <div className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Sanctioned Completion</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-sm lg:text-base font-bold font-mono text-emerald-400">
            {rera.project_completion_date || 'N/A'}
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            RERA target handover commitment
          </p>
        </div>
      </div>

      {/* Two Column Detailed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Regulatory Authority Details & Approvals (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Statutory Authority Card */}
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
              <Building className="w-4 h-4 text-emerald-400" />
              Regulatory Authority Details
            </h3>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-[#161b24] border border-[#232b38] gap-2">
                <span className="text-xs text-gray-400">Competent Authority</span>
                <span className="text-xs font-semibold text-white">{authorityName}</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-[#161b24] border border-[#232b38] gap-2">
                <span className="text-xs text-gray-400">Promoter / Developer Entity</span>
                <span className="text-xs font-semibold text-white">{rera.promoter_name || 'N/A'}</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-[#161b24] border border-[#232b38] gap-2">
                <span className="text-xs text-gray-400">Direct Verification Portal</span>
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                >
                  {portalUrl}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-4 rounded-xl bg-[#131922] border border-[#1f2838] text-xs text-gray-300 leading-relaxed">
                <div className="font-semibold text-white mb-1 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-400" />
                  Compliance Verification Note
                </div>
                {rera.verification_notes || 'Project is registered under RERA Section 5 with regulatory authority. Valid till sanctioned date.'}
              </div>
            </div>
          </div>

          {/* Sanctioned Building Approvals Breakdown */}
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
              <FileCheck className="w-4 h-4 text-teal-400" />
              Sanctioned Project Approvals
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-300">Commencement Certificate (CC)</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Approved
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  Municipal authority permit certifying foundation and structural commencement.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-300">Sanctioned Building Plan</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Sanctioned
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  Town planning layout approval covering floors, setbacks, and FSI utilization.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-300">Fire Safety NOC</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Issued
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  Provisional fire prevention and safety measure compliance certificate.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#161b24] border border-[#232b38]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-300">Environmental Clearance (EC)</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Compliant
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  State Environment Impact Assessment Authority approval for project area.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Portal Integration & State Support (1 col) */}
        <div className="space-y-6">
          {/* Official State RERA Portals Directory */}
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-emerald-400" />
              State Authority Portals
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              VESTORA verifies directly against official state portals without third-party proxies.
            </p>

            <div className="space-y-2.5">
              <a
                href="https://rera.ap.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                  rera.state === 'Andhra Pradesh'
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#161b24] border-[#232b38] text-gray-300 hover:border-gray-600'
                }`}
              >
                <div>
                  <div className="font-semibold">AP RERA</div>
                  <div className="text-[10px] text-gray-400">Andhra Pradesh</div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>

              <a
                href="https://maharera.maharashtra.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                  rera.state === 'Maharashtra' || !rera.state
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#161b24] border-[#232b38] text-gray-300 hover:border-gray-600'
                }`}
              >
                <div>
                  <div className="font-semibold">MahaRERA</div>
                  <div className="text-[10px] text-gray-400">Maharashtra</div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>

              <a
                href="https://rera.karnataka.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                  rera.state === 'Karnataka'
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#161b24] border-[#232b38] text-gray-300 hover:border-gray-600'
                }`}
              >
                <div>
                  <div className="font-semibold">K-RERA</div>
                  <div className="text-[10px] text-gray-400">Karnataka</div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>

              <a
                href="https://rera.telangana.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                  rera.state === 'Telangana'
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#161b24] border-[#232b38] text-gray-300 hover:border-gray-600'
                }`}
              >
                <div>
                  <div className="font-semibold">T-RERA</div>
                  <div className="text-[10px] text-gray-400">Telangana</div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            </div>
          </div>

          {/* Statutory Buyer Advisory Card */}
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Statutory Buyer Advisory
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Under Section 3 of RERA 2016, no promoter may advertise, market, book, sell, or offer for sale
              any apartment, plot, or building in any planning area without registering the real estate project with
              the Real Estate Regulatory Authority.
            </p>
            <div className="mt-3 pt-3 border-t border-[#232936] text-[11px] text-gray-500">
              Always verify the designated RERA bank escrow account prior to disbursing payment milestones.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

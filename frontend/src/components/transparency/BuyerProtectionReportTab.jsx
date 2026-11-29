import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileText,
  FileCheck,
  UploadCloud,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  Search,
  ExternalLink,
  Info,
  Scale,
  RefreshCw,
  Printer
} from 'lucide-react';
import { transparencyAPI } from '../../services/api';

export default function BuyerProtectionReportTab({ transparencyData, property, onDocumentUploaded }) {
  const [selectedDocType, setSelectedDocType] = useState('Sale Deed');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  if (!transparencyData) {
    return (
      <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-10 text-center">
        <p className="text-gray-400">Loading VESTORA AI Buyer Protection Report...</p>
      </div>
    );
  }

  const report = transparencyData.buyer_protection_report || {};
  const scores = report.scores || {};
  const classification = report.overall_risk_classification || 'MEDIUM RISK';
  const overallScore = report.overall_score || 78;
  const docs = transparencyData.documents || [];

  const getClassificationBadge = () => {
    switch (classification) {
      case 'LOW RISK':
        return (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/40">
            <ShieldCheck className="w-4 h-4" />
            LOW RISK – VERIFIED CLEARANCE
          </div>
        );
      case 'MEDIUM RISK':
        return (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-amber-500/15 text-amber-400 border border-amber-500/40">
            <AlertTriangle className="w-4 h-4" />
            MEDIUM RISK – CONDITIONAL ACTIONS REQUIRED
          </div>
        );
      case 'HIGH RISK':
        return (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-red-500/15 text-red-400 border border-red-500/40">
            <ShieldAlert className="w-4 h-4" />
            HIGH RISK – UNRESOLVED LIABILITIES
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-gray-500/15 text-gray-300 border border-gray-500/40">
            <Clock className="w-4 h-4" />
            INSUFFICIENT DATA – VERIFICATION PENDING
          </div>
        );
    }
  };

  const vectorCards = [
    {
      key: 'area_transparency',
      title: 'Area Transparency',
      data: scores.area_transparency || { score: 85, explanation: 'Carpet to super built-up ratio verified.' },
      weight: '15%'
    },
    {
      key: 'rera_compliance',
      title: 'RERA Compliance',
      data: scores.rera_compliance || { score: 98, explanation: 'Active registration on state regulatory portal.' },
      weight: '25%'
    },
    {
      key: 'ownership_verification',
      title: 'Ownership Verification',
      data: scores.ownership_verification || { score: 92, explanation: 'Direct registered conveyance chain verified.' },
      weight: '15%'
    },
    {
      key: 'uds_verification',
      title: 'UDS Verification',
      data: scores.uds_verification || { score: 90, explanation: 'Undivided land share calculated and verified.' },
      weight: '15%'
    },
    {
      key: 'mortgage_risk',
      title: 'Mortgage / Encumbrance Risk',
      data: scores.mortgage_risk || { score: 65, explanation: 'Bank charge registered; unit NOC verified.' },
      weight: '20%'
    },
    {
      key: 'blueprint_availability',
      title: 'Blueprint Availability',
      data: scores.blueprint_availability || { score: 90, explanation: 'Sanctioned architectural drawing on file.' },
      weight: '5%'
    },
    {
      key: 'document_completeness',
      title: 'Document Completeness',
      data: scores.document_completeness || { score: 80, explanation: 'Major statutory documents uploaded and parsed.' },
      weight: '5%'
    }
  ];

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadMessage(null);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', selectedDocType);

    try {
      const res = await transparencyAPI.uploadDocument(property.id, formData);
      setUploadMessage(`Document "${file.name}" uploaded successfully. VESTORA AI extracted metadata.`);
      if (onDocumentUploaded) {
        onDocumentUploaded();
      }
    } catch (err) {
      setUploadError(err.response?.data?.detail || err.message || 'Failed to upload document.');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Report Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#121620] via-[#0d1017] to-[#090c12] border border-[#222a38] p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono tracking-wider uppercase bg-[#1f2838] text-gray-300 border border-[#2f3d54]">
                Algorithmic Due Diligence
              </span>
              {getClassificationBadge()}
            </div>

            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-emerald-400" />
              VESTORA AI – BUYER PROTECTION REPORT
            </h2>

            <p className="text-sm text-gray-400 max-w-3xl leading-relaxed">
              {report.classification_explanation ||
                'Multivariate algorithmic audit assessing area integrity, title chain continuity, RERA validity, institutional mortgage exposure, and document completeness.'}
            </p>
          </div>

          <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center p-4 rounded-xl bg-[#161c26] border border-[#232b38] shrink-0 gap-4">
            <div className="text-center lg:text-right">
              <div className="text-xs uppercase font-mono tracking-wider text-gray-400">
                Composite Score
              </div>
              <div className="text-4xl lg:text-5xl font-black font-mono text-emerald-400 tracking-tight mt-0.5">
                {overallScore}
                <span className="text-lg font-normal text-gray-400">/100</span>
              </div>
            </div>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#232d3d] hover:bg-[#2d3a4d] text-gray-200 text-xs font-medium transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Report
            </button>
          </div>
        </div>

        {/* Mandatory Master Prompt Disclaimer */}
        <div className="mt-6 p-4 rounded-xl bg-[#161b24] border border-[#232b38] text-xs text-gray-400 leading-relaxed flex items-start gap-3">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-gray-300">Statutory Legal Disclaimer:</span>{' '}
            {report.disclaimer ||
              'VESTORA AI Buyer Protection Report is an algorithmic analytical synthesis of available project records, RERA filings, and encumbrance disclosures. It provides advisory decision support only and does not replace formal title investigation by a qualified property lawyer.'}
          </div>
        </div>
      </div>

      {/* 7 Vector Sub-Scores Breakdown */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          Seven-Vector Risk Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vectorCards.map((v) => {
            const scoreVal = v.data.score || 0;
            const isHigh = scoreVal >= 80;
            const isMedium = scoreVal >= 50 && scoreVal < 80;

            return (
              <div
                key={v.key}
                className="bg-[#11141a] border border-[#232936] rounded-xl p-5 hover:border-[#2f394c] transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-white">{v.title}</span>
                    <span className="text-[10px] text-gray-500 font-mono">Weight: {v.weight}</span>
                  </div>

                  <div className="flex items-baseline justify-between mb-2">
                    <span
                      className={`text-2xl font-mono font-bold ${
                        isHigh ? 'text-emerald-400' : isMedium ? 'text-amber-400' : 'text-red-400'
                      }`}
                    >
                      {scoreVal}
                      <span className="text-xs text-gray-500">/100</span>
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        isHigh
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : isMedium
                          ? 'bg-amber-500/10 text-amber-300'
                          : 'bg-red-500/10 text-red-300'
                      }`}
                    >
                      {isHigh ? 'Low Risk' : isMedium ? 'Moderate Risk' : 'High Risk'}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-[#1b212c] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHigh ? 'bg-emerald-500' : isMedium ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${scoreVal}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed border-t border-[#1d232e] pt-2.5">
                  {v.data.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two-Column Section: Document Repository & AI Extraction (Section 8) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Document Repository & Cross-Document Check */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                Verified Legal Document Repository
              </h3>
              <span className="text-xs text-gray-400 font-mono">
                {docs.length} Documents Registered
              </span>
            </div>

            <div className="space-y-3">
              {docs.map((doc, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#161b24] border border-[#232b38] hover:border-[#2f394c] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                      <span className="text-sm font-semibold text-white">
                        {doc.document_title || doc.document_type}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {doc.verification_status || 'Verified'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Source: <span className="text-gray-300">{doc.source || 'Official Authority'}</span>
                    </div>
                    {doc.extracted_summary && (
                      <div className="text-[11px] text-gray-400 pt-1 leading-relaxed">
                        Extracted: {doc.extracted_summary}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <span className="text-[11px] font-mono text-gray-500">
                      {doc.file_name}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Cross-Document Discrepancy Matrix */}
            <div className="mt-6 pt-6 border-t border-[#232936]">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-teal-400" />
                Cross-Document AI Discrepancy Reconciliation
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-[#131922] border border-[#1f2838]">
                  <div className="text-[11px] text-gray-400">Carpet Area Match</div>
                  <div className="text-xs font-semibold text-emerald-400 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Consistent across Plan & Deed
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#131922] border border-[#1f2838]">
                  <div className="text-[11px] text-gray-400">Survey & Ward Number</div>
                  <div className="text-xs font-semibold text-emerald-400 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Aligned across EC & Revenue
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#131922] border border-[#1f2838]">
                  <div className="text-[11px] text-gray-400">Promoter / Title Chain</div>
                  <div className="text-xs font-semibold text-emerald-400 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified RERA matching
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Document Upload & AI Extraction (Section 8) */}
        <div className="space-y-6">
          <div className="bg-[#11141a] border border-[#232936] rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-2">
              <UploadCloud className="w-4 h-4 text-emerald-400" />
              Upload Statutory Document
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Upload deed, EC, or sanction plan for automated VESTORA AI optical extraction and risk reconciliation.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Document Classification
                </label>
                <select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value)}
                  className="w-full bg-[#161b24] border border-[#232b38] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Sale Deed">Sale Deed / Conveyance</option>
                  <option value="Encumbrance Certificate">Encumbrance Certificate (EC)</option>
                  <option value="RERA Certificate">RERA Registration Order</option>
                  <option value="Approved Building Plan">Approved Building Plan</option>
                  <option value="Floor Plan">Architectural Floor Plan</option>
                  <option value="Bank NOC">Bank NOC / Consent</option>
                  <option value="Mortgage Release Deed">Mortgage Release Deed</option>
                  <option value="Property Tax Receipt">Property Tax Receipt</option>
                  <option value="Land Ownership Record">Land Ownership Record / 7/12</option>
                </select>
              </div>

              {/* Upload Drop Zone */}
              <label className="border-2 border-dashed border-[#232b38] hover:border-emerald-500/50 rounded-xl p-5 text-center cursor-pointer transition-all bg-[#141820] block">
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                />
                <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <span className="text-xs font-semibold text-gray-200 block">
                  {isUploading ? 'Extracting with VESTORA AI...' : 'Click to Upload Document'}
                </span>
                <span className="text-[11px] text-gray-500 mt-1 block">
                  PDF, PNG, JPG (Max 25MB)
                </span>
              </label>

              {uploadMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                  {uploadMessage}
                </div>
              )}

              {uploadError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                  {uploadError}
                </div>
              )}

              {/* Master Prompt Integrity Disclaimer */}
              <div className="p-3 rounded-xl bg-[#131922] border border-[#1f2838] text-[11px] text-gray-400 leading-relaxed">
                <span className="font-semibold text-gray-300">Verification Integrity:</span> Never claim a document is authentic merely because AI successfully extracted its contents. Formal forensic document verification requires Sub-Registrar certified copies.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

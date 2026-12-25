import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock, Mail, Phone, MapPin, CheckCircle2,
  Search, Gavel, ExternalLink, Clock
} from 'lucide-react';
import { propertiesAPI } from '../../services/api';
import { formatINR } from '../../utils/stampDuty';

const LEAD_STATUSES = ['All', 'New', 'Scheduled', 'Visited', 'Negotiating', 'Closed'];

const STATUS_BADGE = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Scheduled: 'bg-amber-50 text-amber-700 border-amber-200',
  Visited: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Negotiating: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed: 'bg-zinc-100 text-zinc-700 border-zinc-200'
};

export default function LeadsWorkspace() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [draftEdits, setDraftEdits] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await propertiesAPI.listLeads({
        status: statusFilter !== 'All' ? statusFilter : undefined
      });
      const rows = res.data || [];
      setLeads(rows);
      const map = {};
      rows.forEach((l) => {
        map[l.id] = {
          status: l.status || 'New',
          preferred_date: l.preferred_date || '',
          officer_notes: l.officer_notes || ''
        };
      });
      setDraftEdits(map);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [statusFilter]);

  const handleSaveLead = async (leadId) => {
    const edit = draftEdits[leadId];
    if (!edit) return;
    setSavingId(leadId);
    try {
      await propertiesAPI.updateLead(leadId, {
        status: edit.status,
        preferred_date: edit.preferred_date || null,
        officer_notes: edit.officer_notes || ''
      });
      setToast('Lead & site-visit schedule updated.');
      setTimeout(() => setToast(''), 3000);
      fetchLeads();
    } catch (err) {
      setToast(err.response?.data?.detail || 'Could not update lead.');
      setTimeout(() => setToast(''), 4000);
    } finally {
      setSavingId(null);
    }
  };

  const visibleLeads = leads.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (l.full_name || '').toLowerCase().includes(q) ||
      (l.email || '').toLowerCase().includes(q) ||
      (l.property_name || '').toLowerCase().includes(q) ||
      (l.confirmation_code || '').toLowerCase().includes(q)
    );
  });

  const stats = {
    total: leads.length,
    tours: leads.filter((l) => (l.inquiry_type || '').toLowerCase().includes('tour')).length,
    offers: leads.filter((l) => (l.inquiry_type || '').toLowerCase().includes('offer')).length,
    active: leads.filter((l) => ['New', 'Scheduled', 'Negotiating'].includes(l.status)).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#10B981]">
            Seller &amp; Advisory CRM
          </span>
          <h1 className="text-2xl font-bold text-[#111111] tracking-tight">
            Leads, Site Visits &amp; Buyer Offers
          </h1>
          <p className="text-xs text-[#737373] mt-0.5">
            Track real-world property tour requests, buyer offers, and off-market placement mandates.
          </p>
        </div>

        <Link
          to="/catalog"
          className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium inline-flex items-center gap-1.5"
        >
          <span>View Public Catalog</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Leads', value: stats.total, sub: 'All logged inquiries' },
          { label: 'Site Visits Requested', value: stats.tours, sub: 'Escorted property tours' },
          { label: 'Formal Buyer Offers', value: stats.offers, sub: 'Negotiation pipeline' },
          { label: 'Active Pipeline', value: stats.active, sub: 'New / Scheduled / Negotiating' }
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">{card.label}</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">{card.value}</p>
            <p className="text-[11px] text-[#737373] mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {LEAD_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F7F7F7] text-[#525252] hover:text-[#111111]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search buyer, property, or GA- ref..."
            className="w-full pl-9 pr-3 py-2 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-xs outline-none focus:border-[#111111]"
          />
        </div>
      </div>

      {/* Lead List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-12 text-center text-xs text-[#737373]">
          Loading buyer leads and site-visit requests...
        </div>
      ) : visibleLeads.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-12 text-center space-y-2">
          <CalendarClock className="w-8 h-8 text-[#D4D4D8] mx-auto" />
          <h3 className="text-sm font-semibold text-[#111111]">No leads or visit requests yet</h3>
          <p className="text-xs text-[#737373] max-w-md mx-auto">
            When buyers schedule a private viewing, submit a formal offer on a property detail page, or request off-market placement, it appears here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleLeads.map((lead) => {
            const edit = draftEdits[lead.id] || {
              status: lead.status || 'New',
              preferred_date: lead.preferred_date || '',
              officer_notes: lead.officer_notes || ''
            };
            const isOffer = (lead.inquiry_type || '').toLowerCase().includes('offer');

            return (
              <div
                key={lead.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                {/* Left Info */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#F4F4F5] text-[#111111]">
                      {lead.confirmation_code}
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        isOffer
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-zinc-100 text-[#111111] border-zinc-200'
                      }`}
                    >
                      {lead.inquiry_type}
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        STATUS_BADGE[lead.status] || STATUS_BADGE.New
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-[#111111]">
                      {lead.full_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#525252] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-[#737373]" />
                        {lead.email}
                      </span>
                      {lead.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-[#737373]" />
                          {lead.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  {lead.property_name && (
                    <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111111] truncate">{lead.property_name}</p>
                        {lead.property_city && (
                          <p className="text-[11px] text-[#737373] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            <span>{lead.property_locality ? `${lead.property_locality}, ` : ''}{lead.property_city}</span>
                          </p>
                        )}
                      </div>
                      {lead.property_id && (
                        <Link
                          to={`/property/${lead.property_id}`}
                          className="text-[11px] font-semibold text-[#10B981] hover:underline shrink-0"
                        >
                          View Listing &rarr;
                        </Link>
                      )}
                    </div>
                  )}

                  {lead.offer_amount && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-900 flex items-center gap-1.5">
                        <Gavel className="w-4 h-4 text-emerald-700" />
                        Buyer Offer Submitted
                      </span>
                      <span className="text-sm font-bold text-emerald-700">
                        {formatINR(lead.offer_amount)}
                      </span>
                    </div>
                  )}

                  {lead.message && (
                    <p className="text-xs text-[#525252] bg-[#F7F7F7] p-3 rounded-xl border border-[#EAEAEA]">
                      &ldquo;{lead.message}&rdquo;
                    </p>
                  )}
                </div>

                {/* Right Scheduling & Status Update Controls */}
                <div className="lg:col-span-6 flex flex-col justify-between gap-3 bg-[#FAFAFA] p-4 rounded-xl border border-[#EAEAEA]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#737373] mb-1">
                        Pipeline Stage
                      </label>
                      <select
                        value={edit.status}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [lead.id]: { ...edit, status: e.target.value }
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E5] text-xs font-semibold text-[#111111] outline-none focus:border-[#111111]"
                      >
                        {LEAD_STATUSES.filter((s) => s !== 'All').map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#737373] mb-1">
                        Confirmed Visit / Closing Date
                      </label>
                      <input
                        type="date"
                        value={edit.preferred_date}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [lead.id]: { ...edit, preferred_date: e.target.value }
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E5] text-xs text-[#111111] outline-none focus:border-[#111111]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#737373] mb-1">
                      Advisor / Owner Follow-up Notes
                    </label>
                    <textarea
                      rows="2"
                      value={edit.officer_notes}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [lead.id]: { ...edit, officer_notes: e.target.value }
                        }))
                      }
                      placeholder="Log call outcome, confirmed visit time slot, or counter-offer response..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E5] text-xs text-[#111111] outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-[#737373] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Logged {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'recently'}
                    </span>
                    <button
                      type="button"
                      disabled={savingId === lead.id}
                      onClick={() => handleSaveLead(lead.id)}
                      className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium cursor-pointer"
                    >
                      {savingId === lead.id ? 'Saving...' : 'Save Update'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

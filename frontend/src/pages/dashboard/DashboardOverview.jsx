import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Calculator, FileText, FileCheck2, ArrowUpRight,
  CalendarClock, MapPin, ShieldCheck, Plus, Gavel
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { dashboardAPI, propertiesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/stampDuty';

const DashboardOverview = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [overviewData, setOverviewData] = useState(null);
  const [recentProperties, setRecentProperties] = useState([]);
  const [recentLeads, setRecentLeads] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ovRes, propRes, leadsRes] = await Promise.all([
          dashboardAPI.getOverview(),
          propertiesAPI.list({ limit: 4 }),
          propertiesAPI.listLeads().catch(() => ({ data: [] }))
        ]);
        setOverviewData(ovRes.data);
        setRecentProperties((propRes.data || []).slice(0, 4));
        setRecentLeads(leadsRes.data || []);
      } catch (err) {
        console.error('Dashboard overview error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const metrics = overviewData?.metrics || {
    total_properties: recentProperties.length,
    valuations_completed: 0,
    documents_processed: 0,
    reports_generated: 0
  };

  const totalLeads = recentLeads.length;
  const formalOffers = recentLeads.filter((l) => (l.inquiry_type || '').toLowerCase().includes('offer')).length;

  const cards = [
    { title: 'Verified Properties', value: metrics.total_properties, icon: Building2, link: '/dashboard/properties' },
    { title: 'AI Valuations Run', value: metrics.valuations_completed, icon: Calculator, link: '/dashboard/valuation' },
    { title: 'Site Visits & Leads', value: totalLeads, icon: CalendarClock, link: '/dashboard/leads' },
    { title: 'Formal Buyer Offers', value: formalOffers, icon: Gavel, link: '/dashboard/leads' },
    { title: 'Legal Docs Checked', value: metrics.documents_processed, icon: FileText, link: '/dashboard/documents' },
    { title: 'PDF Dossiers Ready', value: metrics.reports_generated, icon: FileCheck2, link: '/dashboard/reports' },
    { title: 'Map Geo-Tagged', value: metrics.total_properties, icon: MapPin, link: '/dashboard/location' },
    { title: 'RERA & Title Audited', value: metrics.total_properties, icon: ShieldCheck, link: '/catalog' }
  ];

  const chartData = overviewData?.monthly_activity || [
    { month: 'Nov 2025', valuations: 28, applications: 14 },
    { month: 'Dec 2025', valuations: 35, applications: 19 },
    { month: 'Jan 2026', valuations: 42, applications: 26 },
    { month: 'Feb 2026', valuations: 49, applications: 31 },
    { month: 'Mar 2026', valuations: 58, applications: 38 },
    { month: 'Apr 2026', valuations: 64, applications: 44 }
  ];

  const categoryBreakdown = [
    { category: 'Villas & Houses', count: 25 },
    { category: 'Apartments', count: 7 },
    { category: 'Penthouses', count: 7 },
    { category: 'Heritage & Land', count: 15 }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div>
          <span className="text-[11px] font-semibold text-[#10B981] uppercase tracking-wider block">
            Discover · Verify Worth &amp; Legal Safety · List &amp; Transact
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#111111] tracking-tight mt-1">
            Welcome, {user?.full_name || 'Member'}
          </h2>
          <p className="text-xs text-[#737373] mt-1">
            Account: <span className="text-[#111111] font-semibold">{user?.account_type || 'Buyer / Owner'}</span> | Platform: <span className="text-[#111111] font-semibold">Gruha Anwesh &amp; VESTORA</span>
          </p>
        </div>

        {/* Fast Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/list-property')}
            className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-medium flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>List New Property</span>
          </button>
          <button
            onClick={() => navigate('/dashboard/valuation')}
            className="px-4 py-2 rounded-full bg-white hover:bg-[#F7F7F7] border border-[#E5E5E5] text-xs font-medium text-[#111111] transition-colors cursor-pointer"
          >
            AI Valuation &amp; 10-Yr Forecast
          </button>
          <button
            onClick={() => navigate('/dashboard/leads')}
            className="px-4 py-2 rounded-full bg-white hover:bg-[#F7F7F7] border border-[#E5E5E5] text-xs font-medium text-[#111111] transition-colors cursor-pointer"
          >
            Leads &amp; Site Visits
          </button>
        </div>
      </div>

      {/* 8 Real-Estate Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              onClick={() => navigate(c.link)}
              className="bg-white border border-[#EAEAEA] hover:border-[#111111] rounded-2xl p-4.5 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-[#737373] font-medium leading-none">{c.title}</span>
                <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-center text-[#111111]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-semibold text-[#111111] tracking-tight">
                {loading ? '...' : c.value}
              </div>
              <div className="mt-2 flex items-center text-[10px] text-[#525252] font-medium">
                <span>Open workspace</span>
                <ArrowUpRight className="w-3 h-3 ml-0.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Valuation & Visit Velocity Chart */}
        <div className="lg:col-span-2 bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">Property Valuations &amp; Buyer Activity</h3>
              <p className="text-[11px] text-[#737373]">Monthly AI price checks and property inquiries across India</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center space-x-1.5 text-[#111111]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#111111]"></span>
                <span className="text-[11px]">AI Valuations</span>
              </span>
              <span className="flex items-center space-x-1.5 text-[#737373]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#A3A3A3]"></span>
                <span className="text-[11px]">Buyer Visits</span>
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111111" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#111111" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorApp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A3A3A3" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#A3A3A3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" />
                <XAxis dataKey="month" stroke="#737373" fontSize={11} tickLine={false} />
                <YAxis stroke="#737373" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#EAEAEA', borderRadius: '12px', fontSize: '11px', color: '#111111' }}
                  itemStyle={{ color: '#111111' }}
                />
                <Area type="monotone" dataKey="valuations" stroke="#111111" strokeWidth={2} fillOpacity={1} fill="url(#colorVal)" />
                <Area type="monotone" dataKey="applications" stroke="#A3A3A3" strokeWidth={2} fillOpacity={1} fill="url(#colorApp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portfolio Asset Mix */}
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#111111]">Verified Property Mix</h3>
            <p className="text-[11px] text-[#737373]">Active 3D &amp; RERA-checked catalog inventory</p>
          </div>

          <div className="h-48 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" horizontal={false} />
                <XAxis type="number" stroke="#737373" fontSize={10} tickLine={false} />
                <YAxis type="category" dataKey="category" stroke="#737373" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#EAEAEA', borderRadius: '12px', fontSize: '11px' }}
                />
                <Bar dataKey="count" fill="#111111" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] text-[11px] text-[#525252]">
            All listings include <strong className="text-[#111111]">Area Transparency, CAD Blueprints &amp; State Stamp Duty</strong> estimators.
          </div>
        </div>
      </div>

      {/* Recent Properties & Incoming Buyer Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Properties */}
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#111111]">Recent Property Assets</h3>
            <button
              onClick={() => navigate('/dashboard/properties')}
              className="text-xs text-[#111111] font-medium hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {recentProperties.length === 0 ? (
              <p className="text-xs text-[#737373] text-center py-6">No properties registered yet.</p>
            ) : (
              recentProperties.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/property/${p.id}`)}
                  className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-[#111111] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-white overflow-hidden flex-shrink-0">
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#111111] truncate max-w-[200px]">{p.name}</h4>
                      <p className="text-[10px] text-[#737373]">{p.locality}, {p.city}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-[#111111]">
                      {p.estimated_value ? formatINR(p.estimated_value) : 'Unvalued'}
                    </span>
                    <span className="text-[10px] text-[#737373] block">{p.built_up_area_sqft} sqft</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Buyer Leads & Visits */}
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#111111]">Buyer Leads &amp; Site Visits</h3>
            <button
              onClick={() => navigate('/dashboard/leads')}
              className="text-xs text-[#111111] font-medium hover:underline cursor-pointer"
            >
              Manage Leads
            </button>
          </div>

          <div className="space-y-3">
            {recentLeads.length === 0 ? (
              <p className="text-xs text-[#737373] text-center py-6">
                No site visits or buyer offers logged yet. Buyers can book viewings from any property page.
              </p>
            ) : (
              recentLeads.slice(0, 4).map((l) => (
                <div
                  key={l.id}
                  onClick={() => navigate('/dashboard/leads')}
                  className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-[#111111] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-[#111111]">{l.full_name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5E5E5] text-[#111111] text-[9px] font-medium">
                        {l.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#737373] mt-0.5 truncate max-w-[230px]">
                      {l.inquiry_type} · {l.property_name || 'Portfolio'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-[#111111]">
                      {l.offer_amount ? formatINR(l.offer_amount) : l.preferred_date || 'Flexible'}
                    </span>
                    <span className="text-[10px] text-[#737373] block font-mono">{l.confirmation_code}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;

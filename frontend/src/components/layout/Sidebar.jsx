import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Calculator, Landmark, ShieldAlert,
  FileText, AlertTriangle, MapPin, TrendingUp, FileCheck2,
  Bell, Bot, Users, History, Scale, Settings, HelpCircle,
  LogOut, ChevronLeft, ChevronRight, Home, CalendarClock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout, isAdmin, isBankOfficer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navSectionClass = "text-[10px] font-semibold text-[#8A8A8A] uppercase tracking-[0.12em] px-3 mb-2 mt-6";

  const linkClass = ({ isActive }) =>
    `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 group relative ${
      isActive
        ? 'bg-[#111111] text-white font-semibold shadow-sm'
        : 'text-[#525252] hover:text-[#111111] hover:bg-[#F4F4F5]'
    } ${collapsed ? 'justify-center px-0' : ''}`;

  return (
    <aside
      className={`h-screen sticky top-0 bg-white border-r border-[#EAEAEA] flex flex-col transition-all duration-300 z-40 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#EAEAEA]">
        <div className={`flex items-center space-x-3 ${collapsed ? 'hidden' : 'flex'}`}>
          <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center shadow-sm">
            <Home className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-bold text-[#111111] tracking-tight uppercase block leading-none">
              GRUHA ANWESH
            </span>
            <span className="text-[9px] text-[#737373] uppercase tracking-[0.14em] block font-medium mt-0.5">
              VESTORA SUITE
            </span>
          </div>
        </div>

        {collapsed && (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center">
              <Home className="w-4 h-4 text-white" />
            </div>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`p-1.5 rounded-lg text-[#737373] hover:text-[#111111] hover:bg-[#F4F4F5] transition-colors cursor-pointer ${
            collapsed ? 'hidden' : 'block'
          }`}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">

        {/* MAIN */}
        <div className={collapsed ? 'hidden' : navSectionClass}>Main</div>
        <NavLink to="/dashboard" end className={linkClass} title="Overview">
          <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Overview</span>}
        </NavLink>
        <NavLink to="/dashboard/properties" className={linkClass} title="Properties">
          <Building2 className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Properties</span>}
        </NavLink>
        <NavLink to="/dashboard/valuation" className={linkClass} title="Property Valuation">
          <Calculator className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Property Valuation</span>}
        </NavLink>
        <NavLink to="/dashboard/mortgage" className={linkClass} title="Mortgage Underwriting">
          <Landmark className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Mortgage Underwriting</span>}
        </NavLink>

        {/* INTELLIGENCE */}
        <div className={collapsed ? 'hidden' : navSectionClass}>Intelligence</div>
        <NavLink to="/dashboard/risk" className={linkClass} title="Risk Intelligence">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Risk Intelligence</span>}
        </NavLink>
        <NavLink to="/dashboard/documents" className={linkClass} title="Document Intelligence">
          <FileText className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Document Intelligence</span>}
        </NavLink>
        <NavLink to="/dashboard/fraud" className={linkClass} title="Fraud & Anomalies">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Fraud &amp; Anomalies</span>}
        </NavLink>
        <NavLink to="/dashboard/location" className={linkClass} title="Location Intelligence">
          <MapPin className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Location Intelligence</span>}
        </NavLink>
        <NavLink to="/dashboard/market" className={linkClass} title="Market Analytics">
          <TrendingUp className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Market Analytics</span>}
        </NavLink>

        {/* MANAGEMENT */}
        <div className={collapsed ? 'hidden' : navSectionClass}>Management</div>
        <NavLink to="/dashboard/reports" className={linkClass} title="Reports & Dossiers">
          <FileCheck2 className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Reports &amp; Dossiers</span>}
        </NavLink>
        <NavLink to="/dashboard/leads" className={linkClass} title="Leads & Site Visits">
          <CalendarClock className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Leads &amp; Site Visits</span>}
        </NavLink>
        <NavLink to="/dashboard/notifications" className={linkClass} title="Notifications">
          <Bell className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Notifications</span>}
        </NavLink>
        <NavLink to="/dashboard/ai-chat" className={linkClass} title="Gruha Anwesh Assistant">
          <Bot className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Gruha Anwesh AI</span>}
        </NavLink>

        {/* ADMINISTRATION (Admin & Bank Officers) */}
        {(isAdmin || isBankOfficer) && (
          <>
            <div className={collapsed ? 'hidden' : navSectionClass}>Administration</div>
            <NavLink to="/dashboard/admin/users" className={linkClass} title="User Directory">
              <Users className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>User Directory</span>}
            </NavLink>
            <NavLink to="/dashboard/admin/audit-logs" className={linkClass} title="Audit Traceability">
              <History className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>Audit Traceability</span>}
            </NavLink>
            <NavLink to="/dashboard/compliance" className={linkClass} title="Responsible AI Charter">
              <Scale className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>Responsible AI Charter</span>}
            </NavLink>
          </>
        )}

        {/* ACCOUNT */}
        <div className={collapsed ? 'hidden' : navSectionClass}>Portal &amp; Account</div>
        <NavLink to="/" className={linkClass} title="Public Estate Portal">
          <Building2 className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Public Estate Portal</span>}
        </NavLink>
        <NavLink to="/dashboard/settings" className={linkClass} title="Settings & BYOK">
          <Settings className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Settings &amp; BYOK</span>}
        </NavLink>
        <NavLink to="/dashboard/help" className={linkClass} title="Help Center">
          <HelpCircle className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Help Center</span>}
        </NavLink>
      </div>

      {/* Sidebar Footer with User Card & Logout */}
      <div className="p-3 border-t border-[#EAEAEA] bg-[#FAFAFA]">
        {!collapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[#111111] flex items-center justify-center text-xs font-bold text-white">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-[#111111] truncate">{user?.full_name || 'User'}</p>
                <span className="text-[10px] text-[#737373] font-medium block truncate">
                  {user?.account_type || 'Customer'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-[#737373] hover:text-[#DC2626] hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setCollapsed(false)}
            className="w-full flex justify-center p-2 text-[#737373] hover:text-[#111111] cursor-pointer"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;

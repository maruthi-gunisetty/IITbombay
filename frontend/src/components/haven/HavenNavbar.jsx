import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function HavenNavbar({ savedCount = 4, onOpenSaved, onOpenSearch }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navLinks = [
    { label: 'Buy', path: '/catalog' },
    { label: 'Rent', path: '/catalog?type=Rent' },
    { label: 'Sell', path: '/valuation' },
    { label: 'Exclusive Estates', path: '/catalog?category=exclusive' },
    { label: 'Neighborhoods', path: '/catalog?view=neighborhoods' },
    { label: 'Agents', path: '/advisor' },
    { label: 'Market Insights', path: '/dashboard/market' }
  ];

  const isActive = (path) => {
    if (path === '/catalog' && location.pathname === '/catalog' && !location.search) return true;
    if (path.includes('?') && location.pathname + location.search === path) return true;
    if (!path.includes('?') && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EAEAEA] text-[#111111]">
        <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-[#111111] flex items-center justify-center shadow-sm group-hover:bg-[#262626] transition-colors">
                <Home className="w-4 h-4 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-[16px] tracking-tight text-[#111111] font-bold uppercase leading-none">
                  GRUHA ANWESH
                </span>
                <span className="text-[9px] uppercase tracking-[0.16em] text-[#737373] font-medium mt-1">
                  VESTORA REAL ESTATE
                </span>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-6 pl-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`text-[13px] font-medium transition-colors py-1 ${
                    isActive(link.path)
                      ? 'text-[#111111] font-semibold border-b-2 border-[#111111]'
                      : 'text-[#525252] hover:text-[#111111]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Action Utilities */}
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={onOpenSearch || (() => { window.location.href = '/catalog'; })}
              className="flex items-center gap-1.5 text-[#525252] hover:text-[#111111] py-1 px-2 transition-colors cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[19px] text-[#111111]">search</span>
              <span className="hidden 2xl:inline text-[12px] font-medium">Find a property</span>
            </button>

            <Link
              to="/catalog?filter=saved"
              onClick={onOpenSaved}
              className="flex items-center gap-1.5 py-1 px-2 text-[#525252] hover:text-[#111111] transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-[#111111]">favorite</span>
              <span className="text-[12px] font-medium text-[#111111]">Saved ({savedCount})</span>
            </Link>

            <Link
              to="/list-property"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#111111] text-white text-[12px] font-medium hover:bg-[#262626] transition-all"
            >
              List Property
            </Link>

            {/* User Profile or Client Portal Sign In */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 pl-1 cursor-pointer focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-[#111111] flex items-center justify-center text-xs font-bold text-white">
                    {user.full_name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden md:inline text-xs font-semibold text-[#111111] max-w-[100px] truncate">
                    {user.full_name?.split(' ')[0]}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-[#EAEAEA] py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#EAEAEA]">
                      <p className="text-xs text-[#737373]">Signed in as</p>
                      <p className="text-sm font-semibold text-[#111111] truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]">
                        {user.role || user.account_type}
                      </span>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#111111] hover:bg-[#F7F7F7] font-medium"
                    >
                      <span className="material-symbols-outlined text-[18px] text-[#525252]">dashboard</span>
                      Client Dashboard
                    </Link>
                    <Link
                      to="/dashboard/valuation"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#111111] hover:bg-[#F7F7F7] font-medium"
                    >
                      <span className="material-symbols-outlined text-[18px] text-[#525252]">calculate</span>
                      AI Valuation Studio
                    </Link>
                    <Link
                      to="/dashboard/mortgage"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#111111] hover:bg-[#F7F7F7] font-medium"
                    >
                      <span className="material-symbols-outlined text-[18px] text-[#525252]">account_balance</span>
                      Mortgage Desk
                    </Link>
                    <Link
                      to="/dashboard/settings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#111111] hover:bg-[#F7F7F7] font-medium"
                    >
                      <span className="material-symbols-outlined text-[18px] text-[#525252]">settings</span>
                      Account Settings
                    </Link>

                    <div className="border-t border-[#EAEAEA] mt-1 pt-1">
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                        }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs text-[#DC2626] hover:bg-rose-50 font-medium cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">logout</span>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-[#E5E5E5] hover:border-[#111111] text-[#111111] text-[12px] font-medium transition-all hover:bg-[#F7F7F7]"
              >
                Sign In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-[#111111] hover:bg-[#F7F7F7] rounded-lg transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-white border-t border-[#EAEAEA] px-6 py-6 flex flex-col gap-4 shadow-xl">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-[15px] font-medium py-1.5 transition-colors ${
                  isActive(link.path)
                    ? 'text-[#111111] font-bold'
                    : 'text-[#525252] hover:text-[#111111]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-[#EAEAEA] pt-4 flex flex-col gap-3">
              <Link
                to="/list-property"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-[#111111] font-semibold"
              >
                <span className="material-symbols-outlined text-[20px] text-[#111111]">add_home</span>
                List Your Property
              </Link>
              <Link
                to="/catalog?filter=saved"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-[#111111] font-semibold"
              >
                <span className="material-symbols-outlined text-[20px] text-[#111111]">favorite</span>
                Saved Estates ({savedCount})
              </Link>
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full bg-[#111111] text-white text-sm font-medium"
                >
                  Enter Client Dashboard
                </Link>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-full border border-[#E5E5E5] text-sm font-medium text-[#111111]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-full bg-[#111111] text-white text-sm font-medium"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Spacer for fixed header */}
      <div className="h-20" />
    </>
  );
}

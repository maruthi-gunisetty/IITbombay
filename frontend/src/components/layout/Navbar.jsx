import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Menu, X, Home, Building, Sparkles, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Minimalist Geometric Architectural Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-lg bg-[#111111] flex items-center justify-center shadow-sm group-hover:bg-[#262626] transition-colors">
              <Home className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-[#111111] uppercase block leading-none">
                GRUHA ANWESH
              </span>
              <span className="text-[10px] tracking-[0.16em] text-[#737373] uppercase block font-medium mt-1">
                VESTORA REAL ESTATE
              </span>
            </div>
          </Link>

          {/* Clean Center Navigation Links matching Reference */}
          <div className="hidden lg:flex items-center space-x-8 text-[13px] font-medium text-[#525252]">
            <Link to="/catalog" className="text-[#111111] hover:text-[#111111] flex items-center space-x-1.5 transition-colors">
              <span>Properties</span>
            </Link>
            <a href="#features" className="hover:text-[#111111] transition-colors">
              Services
            </a>
            <Link to="/valuation" className="hover:text-[#111111] flex items-center space-x-1.5 transition-colors">
              <span>AI Valuation</span>
            </Link>
            <a href="#investments" className="hover:text-[#111111] transition-colors">
              Investments
            </a>
            <a href="#security" className="hover:text-[#111111] transition-colors">
              Verification
            </a>
          </div>

          {/* Right Action Pill Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              to="/catalog"
              className="px-4 py-2 text-[13px] font-medium text-[#525252] hover:text-[#111111] inline-flex items-center space-x-1.5 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Find a property</span>
            </Link>

            {user ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-[13px] font-medium transition-all duration-200 flex items-center space-x-2 cursor-pointer"
              >
                <span>Dashboard</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-[13px] font-medium text-[#111111] hover:text-[#525252] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-[13px] font-medium transition-all duration-200 flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>Get Started</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-[#525252] hover:text-[#111111] p-2 cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#EAEAEA] px-6 pt-4 pb-6 space-y-4">
          <Link
            to="/catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2 text-[#111111] py-1.5 text-sm font-medium"
          >
            <Building className="w-4 h-4 text-[#525252]" />
            <span>Properties Catalog</span>
          </Link>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#525252] hover:text-[#111111] py-1.5 text-sm font-medium"
          >
            Services &amp; Modules
          </a>
          <Link
            to="/valuation"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2 text-[#111111] py-1.5 text-sm font-medium"
          >
            <Sparkles className="w-4 h-4 text-[#525252]" />
            <span>AI Valuation Studio</span>
          </Link>
          <a
            href="#investments"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#525252] hover:text-[#111111] py-1.5 text-sm font-medium"
          >
            Investments &amp; RERA
          </a>
          <a
            href="#security"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#525252] hover:text-[#111111] py-1.5 text-sm font-medium"
          >
            Verification &amp; Trust
          </a>
          <div className="pt-4 border-t border-[#EAEAEA] flex flex-col space-y-3">
            {user ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/dashboard');
                }}
                className="w-full py-2.5 rounded-full bg-[#111111] text-white font-medium text-center text-sm"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-[#111111] font-medium text-sm border border-[#E5E5E5] rounded-full"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-full bg-[#111111] text-white font-medium text-center text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

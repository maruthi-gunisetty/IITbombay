import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function HavenFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
      setEmail('');
    }
  };

  return (
    <footer className="w-full bg-white text-[#525252] border-t border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-12">
          {/* Brand & Newsletter Column */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#111111] flex items-center justify-center shadow-sm">
                <Home className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg tracking-tight text-[#111111] font-bold uppercase">
                GRUHA ANWESH
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#737373] max-w-md">
              Every Dream Deserves an Address. Transparent property intelligence, RERA verification, and mortgage safety advisory.
            </p>

            <div className="mt-2">
              <p className="text-[11px] font-semibold uppercase text-[#111111] tracking-widest mb-2">
                Private Property Briefings
              </p>
              <form onSubmit={handleSubscribe} className="flex items-center max-w-md gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter corporate or private email"
                  required
                  className="flex-1 bg-[#F7F7F7] text-[#111111] px-4 py-2.5 rounded-full border border-[#E5E5E5] focus:border-[#111111] outline-none text-xs placeholder:text-[#737373]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#111111] text-white rounded-full text-xs font-medium hover:bg-[#262626] transition-colors shrink-0 cursor-pointer"
                >
                  {subscribed ? 'Subscribed' : 'Join Register'}
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-[#10B981] mt-1.5 font-medium">
                  Confirmed. Welcome to Gruha Anwesh &amp; VESTORA.
                </p>
              )}
            </div>
          </div>

          {/* Column 2: Curated Portfolios */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h4 className="text-[11px] font-semibold uppercase text-[#111111] tracking-widest">
              Portfolios
            </h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link to="/catalog?type=Villa" className="hover:text-[#111111] transition-colors">Private Villas</Link></li>
              <li><Link to="/catalog?type=Penthouse" className="hover:text-[#111111] transition-colors">Sky Penthouses</Link></li>
              <li><Link to="/catalog?type=Apartment" className="hover:text-[#111111] transition-colors">Apartments &amp; Flats</Link></li>
              <li><Link to="/catalog?type=Residential%20Plot" className="hover:text-[#111111] transition-colors">Residential Plots</Link></li>
            </ul>
          </div>

          {/* Column 3: Advisory & Intelligence */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h4 className="text-[11px] font-semibold uppercase text-[#111111] tracking-widest">
              Intelligence
            </h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link to="/valuation" className="hover:text-[#111111] transition-colors">AI Property Valuation</Link></li>
              <li><Link to="/list-property" className="hover:text-[#111111] transition-colors">List Your Property</Link></li>
              <li><Link to="/catalog" className="hover:text-[#111111] transition-colors">Map &amp; Compare Homes</Link></li>
              <li><Link to="/dashboard/leads" className="hover:text-[#111111] transition-colors">Leads &amp; Site Visits</Link></li>
              <li><Link to="/dashboard/market" className="hover:text-[#111111] transition-colors">Market Index</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact & Verification */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="text-[11px] font-semibold uppercase text-[#111111] tracking-widest">
              Verification Desk
            </h4>
            <p className="text-xs leading-relaxed text-[#737373]">
              Gruha Anwesh &amp; VESTORA Property Intelligence<br />
              IIT Bombay Hackathon Showcase<br />
              advisory@gruhaanwesh.com
            </p>
            <div className="flex items-center gap-3 mt-1">
              <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-semibold border border-[#A7F3D0]">
                RERA &amp; Mortgage Audit Ready
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#EAEAEA] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#737373]">
          <p>&copy; 2026 Gruha Anwesh &amp; VESTORA. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/help" className="hover:text-[#111111] transition-colors">Privacy</Link>
            <span>&middot;</span>
            <Link to="/compliance" className="hover:text-[#111111] transition-colors">Compliance</Link>
            <span>&middot;</span>
            <Link to="/dashboard" className="text-[#111111] hover:underline font-medium">Client Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

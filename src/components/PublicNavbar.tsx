import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Package, Menu, X, ArrowRight } from "lucide-react";

const NAV_LINKS = [
  { label: "Home",     to: "/" },
  { label: "Features", to: "/features" },
  { label: "About",    to: "/about" },
  { label: "Contact",  to: "/contact" },
];

const PublicNavbar = () => {
  const { currentUser } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#006194] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Package className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold text-slate-900 tracking-tight">
              Stock<span className="text-[#006194]">Ease</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                  location.pathname === l.to
                    ? "text-[#006194] bg-[#006194]/8"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-2">
            {currentUser ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 px-4 py-2 bg-[#006194] hover:bg-[#005280] text-white text-sm font-bold rounded-lg transition-all shadow-sm"
              >
                Dashboard <ArrowRight size={13} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#006194] hover:bg-[#005280] text-white text-sm font-bold rounded-lg transition-all shadow-sm"
                >
                  Get Started <ArrowRight size={13} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen((p) => !p)}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-100 shadow-lg">
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-[#006194] hover:bg-[#006194]/5 rounded-lg transition-all"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {currentUser ? (
                <Link to="/dashboard" className="flex items-center justify-center gap-1.5 py-2.5 bg-[#006194] text-white text-sm font-bold rounded-lg">
                  Dashboard <ArrowRight size={13} />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="py-2.5 text-center text-sm font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all">
                    Sign In
                  </Link>
                  <Link to="/register" className="flex items-center justify-center gap-1.5 py-2.5 bg-[#006194] text-white text-sm font-bold rounded-lg">
                    Get Started <ArrowRight size={13} />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;

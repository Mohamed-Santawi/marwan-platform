import { useEffect, useState } from "react";
import { Outlet, Link, ScrollRestoration, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { FaBars, FaGraduationCap, FaSignInAlt, FaTachometerAlt, FaTimes } from "react-icons/fa";
// Removed unneeded motion import

export const PublicLayout = () => {
  const { user, role } = useAuth();
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col overflow-x-hidden">
      {/* Navigation Bar */}
      <nav className="fixed w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="p-2 bg-yellow-400/10 rounded-lg group-hover:bg-yellow-400/20 transition-colors">
                <FaGraduationCap className="text-2xl text-yellow-400" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Marwan Platform</span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <Link to="/about" className="text-sm font-medium text-slate-300 hover:text-yellow-400 transition-colors">About Us</Link>
              <Link to="/contact" className="text-sm font-medium text-slate-300 hover:text-yellow-400 transition-colors">Contact</Link>
              <Link to="/achievements" className="text-sm font-medium text-slate-300 hover:text-yellow-400 transition-colors">Achievements</Link>
              <Link to="/top-students" className="text-sm font-medium text-slate-300 hover:text-yellow-400 transition-colors">Top Students</Link>
              <Link to="/testimonials" className="text-sm font-medium text-slate-300 hover:text-yellow-400 transition-colors">Testimonials</Link>
            </div>

            {/* User Action CTA & Mobile Toggle */}
            <div className="flex items-center gap-4">
              <div className="hidden md:block">
                {!user ? (
                  <Link 
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-400 text-slate-900 font-bold hover:scale-105 transition-transform"
                  >
                    <FaSignInAlt />
                    <span>Login</span>
                  </Link>
                ) : (
                  <Link 
                    to={role === "admin" ? "/admin" : "/student"}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-800 border border-slate-700 text-white font-bold hover:bg-slate-700 transition-colors"
                  >
                    <FaTachometerAlt className="text-yellow-400" />
                    <span>Dashboard</span>
                  </Link>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-slate-300 hover:text-white transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Content */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-b border-slate-800 animate-in slide-in-from-top duration-300">
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/about" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors">About Us</Link>
              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors">Contact</Link>
              <Link to="/achievements" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors">Achievements</Link>
              <Link to="/top-students" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors">Top Students</Link>
              <Link to="/testimonials" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-300 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors">Testimonials</Link>
              
              <div className="pt-4 border-t border-slate-800">
                {!user ? (
                  <Link 
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-400 text-slate-900 font-bold shadow-lg"
                  >
                    <FaSignInAlt />
                    <span>Login</span>
                  </Link>
                ) : (
                  <Link 
                    to={role === "admin" ? "/admin" : "/student"}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  >
                    <FaTachometerAlt className="text-yellow-400" />
                    <span>Dashboard</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-grow pt-20">
        <ScrollRestoration />
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 mb-6">
            <FaGraduationCap className="text-xl text-yellow-400" />
            <span className="text-lg font-bold text-white">Marwan Platform</span>
          </div>
          <p className="text-slate-400 mb-6 max-w-lg mx-auto">
            Empowering students with premium math education, sophisticated tools, and the latest in AI-assisted learning.
          </p>
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} Marwan Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

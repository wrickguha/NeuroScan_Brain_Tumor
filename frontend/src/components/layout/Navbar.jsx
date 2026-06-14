import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Brain, Menu, X, Activity, User } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Project', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-medical-600 p-2 rounded-lg text-white shadow-md shadow-medical-100 flex items-center justify-center">
                <Brain className="w-6 h-6 animate-pulse" />
              </div>
              <span className="font-bold text-xl text-slate-900 tracking-tight flex items-center">
                NeuroScan<span className="text-medical-600 font-semibold ml-0.5">AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive(link.path)
                    ? 'text-medical-600 border-b-2 border-medical-600 py-5'
                    : 'text-slate-600 hover:text-medical-500'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Authentication Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center space-x-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                <Activity className="w-4 h-4 text-medical-600" />
                <span>Go to Workspace</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-slate-600 hover:text-slate-900 text-sm font-semibold px-3 py-2 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-medical-600 hover:bg-medical-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm hover:shadow transition duration-200"
                >
                  Create Portal Account
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-500 hover:text-slate-700 focus:outline-none p-2 rounded-lg hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1 shadow-inner">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-base font-medium transition ${
                isActive(link.path)
                  ? 'bg-medical-50 text-medical-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="border-t border-slate-150 pt-4 mt-2 space-y-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={() => setIsOpen(false)}
                className="w-full flex justify-center items-center space-x-2 bg-medical-600 text-white text-base font-semibold px-4 py-3 rounded-lg shadow-sm"
              >
                <Activity className="w-5 h-5" />
                <span>Go to Workspace</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full flex justify-center text-center text-slate-700 hover:bg-slate-50 border border-slate-200 text-base font-semibold px-4 py-2.5 rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="w-full flex justify-center text-center bg-medical-600 text-white text-base font-semibold px-4 py-2.5 rounded-lg shadow-sm"
                >
                  Create Portal Account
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

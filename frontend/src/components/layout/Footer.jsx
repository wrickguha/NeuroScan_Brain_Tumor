import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, ShieldAlert } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto border-t border-slate-800">
      {/* Upper Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Column 1: Brand & Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-medical-600 p-1.5 rounded-lg text-white">
                <Brain className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">
                NeuroScan<span className="text-medical-500 font-semibold ml-0.5">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm">
              An advanced AI-powered decision support system designed to assist clinicians in detecting, segmenting, and classifying brain tumors from MRI scans.
            </p>
            <div className="flex items-center space-x-2 text-xs text-amber-500/95 bg-amber-950/40 border border-amber-900/50 p-2 rounded-md max-w-sm">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>
                <strong>Disclaimer:</strong> This is a decision-support prototype for an MCA Major Project. Not for direct diagnostic use.
              </span>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Quick Portal Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">About Project</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">Contact Support</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Security */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Legal & Info
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-white transition">Privacy Policy</Link>
              </li>
              <li>
                <span className="text-slate-500">HIPAA Compliance Ready</span>
              </li>
              <li>
                <span className="text-slate-500">Security Architecture</span>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Lower Section */}
      <div className="bg-slate-950 py-4 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {currentYear} NeuroScan AI. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">
            Designed as an MCA Major Project. Powered by Deep Learning.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

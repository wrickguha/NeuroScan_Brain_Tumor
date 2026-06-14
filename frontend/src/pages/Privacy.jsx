import React from 'react';
import { ShieldCheck, EyeOff, Lock, ServerCrash, HelpCircle } from 'lucide-react';

const Privacy = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Title */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Security & Privacy Protocol</h1>
          <p className="text-sm text-slate-505 max-w-md mx-auto leading-relaxed">
            NeuroScan AI clinical portal HIPAA compliance frameworks and security details.
          </p>
        </div>

        {/* HIPAA compliance statement */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-3.5 border-b border-slate-150 pb-3.5">
            <ShieldCheck className="w-8 h-8 text-medical-600 flex-shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-900">HIPAA Compliance Ready</h2>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Patient Protection</span>
            </div>
          </div>
          
          <div className="space-y-4 text-sm font-semibold text-slate-650 leading-relaxed">
            <p>
              In healthcare diagnostics, patient confidentiality is paramount. NeuroScan AI is structured around the security standards defined by the **Health Insurance Portability and Accountability Act (HIPAA)**.
            </p>
            <p>
              Our design handles patient protected health information (PHI) through strict isolation of credentials and scans.
            </p>
          </div>
        </div>

        {/* Core Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Item 1: Transmission */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-805">Data Encryption in Transit</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              When integrated with the Flask backend, all file transfers are conducted using secure TLS (HTTPS) channels, preventing packet sniffing of MRI image slices.
            </p>
          </div>

          {/* Item 2: Storage */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-850">Local Isolation</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              In mock database mode, all diagnostics and user credentials reside entirely in your browser\'s local sandboxed `localStorage`, completely offline.
            </p>
          </div>

        </div>

        {/* Security guidelines */}
        <div className="bg-amber-50 border border-amber-150 rounded-xl p-5 flex items-start space-x-3.5">
          <ServerCrash className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-amber-900 uppercase">Clinician Responsibility Guidelines</h4>
            <p className="text-xs text-amber-800 leading-relaxed font-semibold">
              Authorized clinical staff should always sign out when leaving workspace terminals to prevent unauthorized access to Patient PHI records. Change passwords immediately if credential sharing is suspected.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Privacy;

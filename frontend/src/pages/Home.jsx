import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Brain, ArrowRight, ShieldCheck, Activity, LineChart, FileText } from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-150 py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Hero Left: Text */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-1.5 bg-medical-50 border border-medical-100 text-medical-700 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-medical-600" />
                <span>MCA Major Project Prototype</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight tracking-tight">
                AI-Powered Brain Tumor Detection & Classification
              </h1>
              <p className="text-lg text-slate-500 leading-relaxed max-w-xl mx-auto lg:mx-0">
                A state-of-the-art decision support workspace for neurologists and radiologists, using advanced convolutional neural networks to identify and classify Glioma, Meningioma, and Pituitary tumors in seconds.
              </p>
              
              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-2">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center space-x-2 bg-medical-600 hover:bg-medical-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-medical-200 transition-all duration-200"
                  >
                    <span>Enter Portal Workspace</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center space-x-2 bg-medical-600 hover:bg-medical-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-medical-200 transition-all duration-200"
                    >
                      <span>Access Clinic Portal</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                    <Link
                      to="/about"
                      className="inline-flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold px-6 py-3.5 rounded-xl transition duration-200"
                    >
                      Learn More
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Hero Right: Tech Mockup */}
            <div className="relative flex justify-center lg:justify-end">
              {/* Graphic container */}
              <div className="relative w-80 h-80 sm:w-96 sm:h-96 bg-medical-50 rounded-3xl border border-medical-100/50 shadow-inner flex items-center justify-center">
                
                {/* Pulsing Concentric Rings */}
                <div className="absolute inset-4 rounded-full border border-medical-100 animate-ping opacity-20"></div>
                <div className="absolute inset-12 rounded-full border border-medical-200 animate-pulse opacity-40"></div>
                <div className="absolute inset-20 rounded-full border border-medical-300 opacity-60"></div>
                
                <div className="bg-white p-6 rounded-2xl shadow-2xl border border-slate-100 text-center relative z-10 w-72">
                  <Brain className="w-16 h-16 text-medical-600 mx-auto animate-bounce duration-1000" />
                  <p className="mt-4 font-bold text-slate-800">CNN Model Loaded</p>
                  <p className="text-xs text-slate-400 mt-1">Accuracy: 96.8% | Ep: 50</p>
                  
                  {/* Mock scanner overlay */}
                  <div className="mt-4 border-t border-slate-100 pt-3 flex justify-between text-[10px] font-semibold text-slate-500">
                    <span>Meningioma: 92%</span>
                    <span>Glioma: 94%</span>
                    <span>Pituitary: 91%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Clinical Intelligence
          </h2>
          <p className="text-slate-500 mt-2 text-sm">
            Equipped with state-of-the-art diagnostic utilities supporting radiologist workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center mb-4 border border-medical-100">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">
                Tumor Classification
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Upload MRI scans (JPEG/PNG) to classify them into Glioma, Meningioma, Pituitary Adenoma, or Normal states in under 3 seconds.
              </p>
            </div>
            <Link to="/upload" className="text-medical-600 hover:text-medical-700 font-semibold text-xs mt-6 flex items-center space-x-1">
              <span>Try upload</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center mb-4 border border-medical-100">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">
                MRI Comparison
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Render historical scans and current scans side-by-side to track tumor volume shrinkage, enlargement, or post-operative changes.
              </p>
            </div>
            <Link to="/compare" className="text-medical-600 hover:text-medical-700 font-semibold text-xs mt-6 flex items-center space-x-1">
              <span>Compare scans</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center mb-4 border border-medical-100">
                <LineChart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">
                Analytical Dashboards
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Monitor case histories, total monthly scans, and classification stats distributions in an interactive workspace dashboard.
              </p>
            </div>
            <Link to="/dashboard" className="text-medical-600 hover:text-medical-700 font-semibold text-xs mt-6 flex items-center space-x-1">
              <span>View Dashboard</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center mb-4 border border-medical-100">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">
                Diagnostic Reports
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Export medical-grade PDF-formatted diagnostic reports containing clinical findings, predictions, confidence levels, and guidelines.
              </p>
            </div>
            <Link to="/reports" className="text-medical-600 hover:text-medical-700 font-semibold text-xs mt-6 flex items-center space-x-1">
              <span>Open Reports</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

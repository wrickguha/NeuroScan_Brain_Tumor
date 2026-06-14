import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { Menu, X } from 'lucide-react';

const AuthLayout = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();

  // Get active page title for header
  const getHeaderTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Clinical Dashboard';
    if (path.startsWith('/upload')) return 'MRI Upload Workspace';
    if (path.startsWith('/prediction')) return 'AI Diagnostic Report';
    if (path.startsWith('/history')) return 'Scan History Database';
    if (path.startsWith('/compare')) return 'MRI Scan Comparison';
    if (path.startsWith('/chat-assistant')) return 'AI Radiologist Assistant';
    if (path.startsWith('/reports')) return 'Diagnostic Report Center';
    if (path.startsWith('/profile')) return 'Profile Settings';
    return 'Neurology Portal';
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Desktop Sidebar (visible on large screens) */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Slide-out Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Overlay background */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          ></div>
          
          {/* Drawer container */}
          <div className="fixed top-0 bottom-0 left-0 w-64 bg-slate-900 shadow-2xl flex flex-col z-50 animate-slide-in">
            {/* Close Button Header */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
              <span className="font-bold text-white text-lg">Menu</span>
              <button 
                onClick={() => setMobileSidebarOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Sidebar content */}
            <div className="flex-grow overflow-y-auto" onClick={() => setMobileSidebarOpen(false)}>
              <Sidebar />
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Header with Hamburger for Mobile */}
        <div className="flex items-center bg-white border-b border-slate-200 lg:border-none">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-4 text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition"
            aria-label="Open sidebar"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1">
            <Header title={getHeaderTitle()} />
          </div>
        </div>

        {/* Scrollable page body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Footer for workspace */}
        <Footer />
      </div>
    </div>
  );
};

export default AuthLayout;

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutGrid, 
  UploadCloud, 
  History, 
  Columns, 
  MessageSquare, 
  FileText, 
  UserCog, 
  Brain,
  ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
    { name: 'Upload MRI', path: '/upload', icon: UploadCloud },
    { name: 'Scan History', path: '/history', icon: History },
    { name: 'MRI Comparison', path: '/compare', icon: Columns },
    { name: 'AI Chat Assistant', path: '/chat-assistant', icon: MessageSquare },
    { name: 'Report Center', path: '/reports', icon: FileText },
    { name: 'Profile Settings', path: '/profile', icon: UserCog },
  ];

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col min-h-screen sticky top-0 z-30">
      
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <Link to="/dashboard" className="flex items-center space-x-2">
          <div className="bg-medical-600 p-1.5 rounded-lg text-white">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <span className="font-bold text-lg text-white tracking-tight">
            NeuroScan<span className="text-medical-400 font-semibold ml-0.5">AI</span>
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                active 
                  ? 'bg-medical-600 text-white shadow-lg shadow-medical-950/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer / System Status */}
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-200 flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-medical-400 flex-shrink-0" />
              <span className="truncate">Local Mock Engine</span>
            </p>
            <p className="text-[10px] text-slate-500 font-medium truncate">Flask base ready</p>
          </div>
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, Bell, Hospital } from 'lucide-react';

const Header = ({ title = 'Workspace' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-40">
      
      {/* Dynamic Title / Location indicator */}
      <div className="flex items-center space-x-3">
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h1>
        <span className="text-slate-300 hidden md:block">|</span>
        <div className="hidden md:flex items-center space-x-1 text-xs text-slate-500 font-medium bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full">
          <Hospital className="w-3.5 h-3.5 text-medical-600" />
          <span>{user?.institution || 'Metro General Hospital'}</span>
        </div>
      </div>

      {/* User Actions & Profile Panel */}
      <div className="flex items-center space-x-4">
        {/* Notifications Mock */}
        <button className="text-slate-400 hover:text-slate-600 relative p-1.5 rounded-full hover:bg-slate-50 transition">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full animate-ping"></span>
        </button>

        {/* User Card */}
        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-slate-800">{user?.name || 'Dr. Sarah Connor'}</p>
            <p className="text-xs text-slate-500 font-medium">{user?.role || 'Radiologist'}</p>
          </div>
          
          <button 
            onClick={() => navigate('/profile')}
            className="w-10 h-10 rounded-full border-2 border-slate-100 hover:border-medical-400 transition-colors overflow-hidden bg-slate-100 flex items-center justify-center flex-shrink-0"
            title="Edit Profile"
          >
            {user?.avatar ? (
              <img 
                src={user.avatar} 
                alt="Profile Avatar" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <User className="w-5 h-5 text-slate-500" />
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-lg transition duration-200"
            title="Sign Out of Portal"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

      </div>
    </header>
  );
};

export default Header;

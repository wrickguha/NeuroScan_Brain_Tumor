import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Brain, Lock, Mail, AlertCircle, HelpCircle } from 'lucide-react';

const Login = () => {
  const { login, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);

  // Parse if query contains "expired=true"
  const searchParams = new URLSearchParams(location.search);
  const isExpired = searchParams.get('expired') === 'true';

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    clearError();
    // If already logged in, skip login screen
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setLocalError('');
    clearError();
  };

  const validateForm = () => {
    if (!formData.email) {
      setLocalError('Please enter your clinic email.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setLocalError('Please enter a valid email format.');
      return false;
    }
    if (!formData.password) {
      setLocalError('Password is required.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate(from, { replace: true });
    } catch (err) {
      // Handled in Context state or locally
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center">
          <div className="bg-medical-600 p-3 rounded-2xl text-white shadow-lg shadow-medical-100 flex items-center justify-center">
            <Brain className="w-8 h-8 animate-pulse" />
          </div>
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-slate-900 tracking-tight">
          NeuroScan AI Portal
        </h2>
        <p className="mt-2 text-sm text-slate-500 font-medium">
          Secure medical workstation for authorized clinical staff
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-slate-200 shadow-sm sm:rounded-2xl sm:px-10">
          
          {/* Alerts */}
          {(localError || error || isExpired) && (
            <div className={`mb-6 p-4 rounded-xl border flex items-start space-x-2.5 ${
              isExpired 
                ? 'bg-amber-50 border-amber-200 text-amber-800' 
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-sm font-medium">
                {isExpired && !localError && !error ? 'Your security session has expired. Please sign in again.' : localError || error}
              </div>
            </div>
          )}

          {/* Form */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Clinic Email Address
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition-all sm:text-sm font-medium"
                  placeholder="doctor@hospital.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-medical-600 hover:text-medical-700"
                >
                  Forgot Password?
                </Link>
              </div>
              
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition-all sm:text-sm font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-medical-600 hover:bg-medical-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-medical-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
              >
                {loading ? 'Verifying Credentials...' : 'Access Workspace'}
              </button>
            </div>
          </form>

          {/* Registration Helper */}
          <div className="mt-6 border-t border-slate-150 pt-4 text-center">
            <span className="text-sm text-slate-500">
              Need access?{' '}
              <Link to="/register" className="font-bold text-medical-600 hover:text-medical-700">
                Register Portal Account
              </Link>
            </span>
          </div>
        </div>

        {/* Demo Credentials Box */}
        <div className="mt-4 bg-blue-50/50 border border-blue-150 rounded-2xl p-5 shadow-sm">
          <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-2 flex items-center">
            <HelpCircle className="w-4 h-4 mr-1 text-blue-600 flex-shrink-0" />
            Quick Demo Credentials
          </h4>
          <p className="text-xs text-blue-700/90 leading-relaxed mb-3">
            Use the seeded doctor account to access the workspace immediately and explore mock features.
          </p>
          <div className="space-y-1.5 text-xs text-blue-900/90 font-medium">
            <p>
              <strong className="text-blue-950">Email:</strong> doctor@brainai.com
            </p>
            <p>
              <strong className="text-blue-950">Password:</strong> Password123
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;

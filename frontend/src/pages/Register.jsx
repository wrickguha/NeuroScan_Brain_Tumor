import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Brain, User, Mail, Lock, Building2, Shield, AlertCircle } from 'lucide-react';

const Register = () => {
  const { register, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Radiologist',
    department: 'Radiology Department',
    institution: ''
  });
  
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    clearError();
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setLocalError('');
    clearError();
  };

  const validateForm = () => {
    if (!formData.name) return setLocalError('Full name is required.'), false;
    if (!formData.email) return setLocalError('Clinic email is required.'), false;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) return setLocalError('Invalid email format.'), false;
    
    if (!formData.password) return setLocalError('Password is required.'), false;
    if (formData.password.length < 6) return setLocalError('Password must be at least 6 characters.'), false;
    if (formData.password !== formData.confirmPassword) return setLocalError('Passwords do not match.'), false;
    
    if (!formData.institution) return setLocalError('Institution / Hospital name is required.'), false;
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        department: formData.department,
        institution: formData.institution
      });
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center">
          <div className="bg-medical-600 p-3 rounded-2xl text-white shadow-lg shadow-medical-100">
            <Brain className="w-8 h-8 animate-pulse" />
          </div>
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-slate-900 tracking-tight">
          Create Portal Account
        </h2>
        <p className="mt-2 text-sm text-slate-500 font-medium">
          Register to begin analyzing MRI neurological scans
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-4 border border-slate-200 shadow-sm sm:rounded-2xl sm:px-10">
          
          {/* Alerts */}
          {(localError || error) && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start space-x-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-sm font-medium">{localError || error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition sm:text-sm font-medium"
                    placeholder="Dr. John Watson"
                  />
                </div>
              </div>

              {/* Clinic Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Clinic Email Address
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition sm:text-sm font-medium"
                    placeholder="watson@clinic.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition sm:text-sm font-medium"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Confirm Password
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition sm:text-sm font-medium"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Role dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Clinical Role
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 sm:text-sm font-semibold"
                >
                  <option value="Radiologist">Radiologist</option>
                  <option value="Neurologist">Neurologist</option>
                  <option value="Oncologist">Oncologist</option>
                  <option value="Neurosurgeon">Neurosurgeon</option>
                  <option value="Researcher">Medical Researcher</option>
                </select>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Department
                </label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 sm:text-sm font-semibold"
                >
                  <option value="Radiology Department">Radiology</option>
                  <option value="Neurology Department">Neurology</option>
                  <option value="Oncology Division">Oncology</option>
                  <option value="Neurosurgery Division">Neurosurgery</option>
                  <option value="Clinical Diagnostics">Diagnostics</option>
                </select>
              </div>

              {/* Institution */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Institution Name
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building2 className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="institution"
                    type="text"
                    value={formData.institution}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition sm:text-sm font-medium"
                    placeholder="St. Jude Hospital"
                  />
                </div>
              </div>
            </div>

            {/* Terms mock check */}
            <div className="flex items-start space-x-2.5 pt-2">
              <Shield className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-slate-500 leading-relaxed">
                By creating an account, you confirm authorization to handle clinical MRI data in compliance with internal hospital privacy regulations.
              </p>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-medical-600 hover:bg-medical-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-medical-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
              >
                {loading ? 'Creating Doctor Account...' : 'Complete Portal Registry'}
              </button>
            </div>
          </form>

          {/* Nav Login */}
          <div className="mt-6 border-t border-slate-150 pt-4 text-center">
            <span className="text-sm text-slate-500">
              Already have clinical access?{' '}
              <Link to="/login" className="font-bold text-medical-600 hover:text-medical-700">
                Log In Here
              </Link>
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Register;

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { Brain, Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const validateForm = () => {
    if (!email) {
      setError('Please enter your email address.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await authApi.forgotPassword(email);
      setSuccessMsg(response.message || 'If this email is registered, a reset link has been dispatched.');
    } catch (err) {
      setError(err.message || 'Failed to request password reset. Try again.');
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
          Reset Portal Password
        </h2>
        <p className="mt-2 text-sm text-slate-500 font-medium">
          Enter your registered email to receive recovery instructions
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-slate-200 shadow-sm sm:rounded-2xl sm:px-10">
          
          {/* Success Panel */}
          {successMsg ? (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="bg-emerald-50 p-2.5 rounded-full text-emerald-600 border border-emerald-150">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Dispatched Successfully
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                {successMsg}
              </p>
              <div className="pt-4">
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-2 bg-slate-100 hover:bg-slate-250 text-slate-700 text-sm font-semibold px-5 py-2.5 rounded-lg border border-slate-250 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Login</span>
                </Link>
              </div>
            </div>
          ) : (
            /* Request Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Errors */}
              {error && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start space-x-2.5">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Clinical Email Address
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition sm:text-sm font-medium"
                    placeholder="doctor@hospital.com"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-medical-600 hover:bg-medical-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-medical-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                >
                  {loading ? 'Dispatched Request...' : 'Send Recovery Instructions'}
                </button>
              </div>

              <div className="text-center border-t border-slate-150 pt-4">
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-1.5 text-sm font-semibold text-medical-600 hover:text-medical-700"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Portal Login</span>
                </Link>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

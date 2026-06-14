import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Shield, CheckCircle2, AlertCircle, Lock, Building2 } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();

  // Profile Form States
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    role: user?.role || 'Radiologist',
    department: user?.department || 'Radiology Department',
    institution: user?.institution || ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Password Form States
  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
    setProfileError('');
    setProfileSuccess('');
  };

  const handlePassChange = (e) => {
    setPassData({ ...passData, [e.target.name]: e.target.value });
    setPassError('');
    setPassSuccess('');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileData.name) {
      setProfileError('Practitioner Name cannot be empty.');
      return;
    }
    if (!profileData.institution) {
      setProfileError('Institution / Clinic site is required.');
      return;
    }

    setProfileLoading(true);
    try {
      await updateProfile(profileData);
      setProfileSuccess('Profile metadata updated successfully.');
    } catch (err) {
      console.error(err);
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!passData.currentPassword) {
      setPassError('Current password is required.');
      return;
    }
    if (!passData.newPassword) {
      setPassError('New password is required.');
      return;
    }
    if (passData.newPassword.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (passData.newPassword !== passData.confirmPassword) {
      setPassError('New passwords do not match.');
      return;
    }

    setPassLoading(true);
    try {
      await changePassword({
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword
      });
      setPassSuccess('Security credentials updated successfully.');
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      console.error(err);
      setPassError(err.message || 'Incorrect current password.');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Security & Profile Settings</h2>
        <p className="text-xs text-slate-500 font-medium mt-1">Manage credentials, medical institution details, and account metadata.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (1/3): Profile details overview */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          
          <div className="w-24 h-24 rounded-full border-4 border-slate-100 overflow-hidden bg-slate-100 flex items-center justify-center relative group">
            {user?.avatar ? (
              <img src={user.avatar} alt="Practitioner Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-slate-400" />
            )}
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-805">{user?.name}</h3>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">{user?.role} | {user?.department}</p>
          </div>

          {/* Verification Badge */}
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-150 rounded-xl p-3 flex items-center space-x-2 text-xs font-semibold w-full justify-center">
            <Shield className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Authorized Medical Access</span>
          </div>

          <div className="text-left w-full space-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-550">
            <p className="flex justify-between">
              <span>Account ID:</span>
              <span className="font-mono text-slate-700">{user?.id}</span>
            </p>
            <p className="flex justify-between">
              <span>Clinic Email:</span>
              <span className="text-slate-700">{user?.email}</span>
            </p>
            <p className="flex justify-between">
              <span>Registered:</span>
              <span className="text-slate-705">June 2026</span>
            </p>
          </div>

        </div>

        {/* Right Columns (2/3): Profile Updates & Password updates */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card 1: Profile metadata form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-905 uppercase tracking-wider border-b border-slate-100 pb-2">
              Clinician Details
            </h3>

            {profileSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-start space-x-2.5">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span className="text-sm font-semibold">{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start space-x-2.5">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span className="text-sm font-semibold">{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    name="name"
                    type="text"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                  />
                </div>

                {/* Email (Readonly) */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Clinical Email
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      disabled
                      value={user?.email || ''}
                      className="block w-full pl-9 pr-3 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-xs font-semibold cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Role */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Clinical Role
                  </label>
                  <select
                    name="role"
                    value={profileData.role}
                    onChange={handleProfileChange}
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
                    value={profileData.department}
                    onChange={handleProfileChange}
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
                    Institution Site
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      name="institution"
                      type="text"
                      value={profileData.institution}
                      onChange={handleProfileChange}
                      className="block w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-955 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm transition"
                >
                  {profileLoading ? 'Saving...' : 'Update Clinician Profile'}
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: Password reset form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-905 uppercase tracking-wider border-b border-slate-100 pb-2">
              Update security credentials
            </h3>

            {passSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-start space-x-2.5">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span className="text-sm font-semibold">{passSuccess}</span>
              </div>
            )}

            {passError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start space-x-2.5">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span className="text-sm font-semibold">{passError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Current password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Current Password
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      name="currentPassword"
                      type="password"
                      value={passData.currentPassword}
                      onChange={handlePassChange}
                      className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* New password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    New Password
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      name="newPassword"
                      type="password"
                      value={passData.newPassword}
                      onChange={handlePassChange}
                      className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* Confirm new password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      name="confirmPassword"
                      type="password"
                      value={passData.confirmPassword}
                      onChange={handlePassChange}
                      className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={passLoading}
                  className="bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm transition"
                >
                  {passLoading ? 'Resetting...' : 'Change Passphrase'}
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Restore session from localStorage on load ───────────────────────────
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('brain_tumor_token');
        const storedUser  = localStorage.getItem('brain_tumor_user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error('Failed to restore auth session:', err);
        localStorage.removeItem('brain_tumor_token');
        localStorage.removeItem('brain_tumor_user');
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────
  const persistSession = (token, user) => {
    localStorage.setItem('brain_tumor_token', token);
    localStorage.setItem('brain_tumor_user', JSON.stringify(user));
  };

  const clearSession = () => {
    localStorage.removeItem('brain_tumor_token');
    localStorage.removeItem('brain_tumor_user');
  };

  // ── Login ────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.login(email, password);
      setToken(data.token);
      setUser(data.user);
      persistSession(data.token, data.user);
      return data.user;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Login failed. Please check credentials.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Register ─────────────────────────────────────────────────────────────
  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.register(userData);
      setToken(data.token);
      setUser(data.user);
      persistSession(data.token, data.user);
      return data.user;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Registration failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = () => {
    setToken(null);
    setUser(null);
    clearSession();
  };

  // ── Update Profile ────────────────────────────────────────────────────────
  const updateProfile = async (profileData) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const updatedUser = await authApi.updateProfile(user.id, profileData);
      // Merge in local-only fields that the backend doesn't store
      const merged = {
        ...user,
        ...updatedUser,
        role: profileData.role || user.role,
        department: profileData.department || user.department,
        institution: profileData.institution || user.institution,
      };
      setUser(merged);
      localStorage.setItem('brain_tumor_user', JSON.stringify(merged));
      return merged;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to update profile.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Change Password ───────────────────────────────────────────────────────
  const changePassword = async (passwordData) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.changePassword(user.id, passwordData);
      return response;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to change password.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

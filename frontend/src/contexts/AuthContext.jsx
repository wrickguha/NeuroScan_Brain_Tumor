import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restore session from localStorage on load
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('brain_tumor_token');
        const storedUser = localStorage.getItem('brain_tumor_user');
        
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

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.login(email, password);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('brain_tumor_token', data.token);
      localStorage.setItem('brain_tumor_user', JSON.stringify(data.user));
      return data.user;
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.register(userData);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('brain_tumor_token', data.token);
      localStorage.setItem('brain_tumor_user', JSON.stringify(data.user));
      return data.user;
    } catch (err) {
      setError(err.message || 'Registration failed.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('brain_tumor_token');
    localStorage.removeItem('brain_tumor_user');
  };

  const updateProfile = async (profileData) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const updatedUser = await authApi.updateProfile(user.id, profileData);
      setUser(updatedUser);
      localStorage.setItem('brain_tumor_user', JSON.stringify(updatedUser));
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwordData) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.changePassword(user.id, passwordData);
      return response;
    } catch (err) {
      setError(err.message || 'Failed to change password.');
      throw err;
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
    clearError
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

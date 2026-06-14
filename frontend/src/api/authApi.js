/**
 * authApi.js — Real Flask backend auth calls.
 * 
 * Backend response shape:
 *   { success, message, data: { user: { id, name, email, created_at }, access_token, refresh_token } }
 *
 * We normalise to the shape the rest of the app expects:
 *   { token, user }
 */
import axiosInstance from './axiosInstance';

export const authApi = {
  /**
   * POST /api/auth/login
   */
  login: async (email, password) => {
    const response = await axiosInstance.post('/auth/login', { email, password });
    const { data } = response.data;
    const token = data.access_token;
    const user = normalizeUser(data.user);
    return { token, user };
  },

  /**
   * POST /api/auth/register
   */
  register: async (userData) => {
    const response = await axiosInstance.post('/auth/register', {
      name: userData.name,
      email: userData.email,
      password: userData.password,
    });
    const { data } = response.data;
    const token = data.access_token;
    const user = normalizeUser(data.user);
    return { token, user };
  },

  /**
   * GET /api/auth/profile
   */
  getProfile: async () => {
    const response = await axiosInstance.get('/auth/profile');
    return normalizeUser(response.data.data.user);
  },

  /**
   * PUT /api/auth/profile  — update name (and optionally password)
   */
  updateProfile: async (_userId, profileData) => {
    const payload = { name: profileData.name };
    if (profileData.password) {
      payload.password = profileData.password;
      payload.current_password = profileData.currentPassword;
    }
    const response = await axiosInstance.put('/auth/profile', payload);
    return normalizeUser(response.data.data.user);
  },

  /**
   * PUT /api/auth/profile  — change password via profile endpoint
   */
  changePassword: async (_userId, { currentPassword, newPassword }) => {
    const response = await axiosInstance.put('/auth/profile', {
      current_password: currentPassword,
      password: newPassword,
    });
    return response.data;
  },

  /**
   * Forgot password — not implemented on the Flask backend yet;
   * returns a friendly error so the UI can show a message.
   */
  forgotPassword: async (_email) => {
    return { message: 'Password reset is not yet supported. Please contact your administrator.' };
  },
};

/**
 * Normalise the backend user object to the shape expected by the UI.
 */
function normalizeUser(backendUser) {
  if (!backendUser) return null;
  return {
    id: backendUser.id,
    name: backendUser.name,
    email: backendUser.email,
    // Fields not in backend — keep blank so UI falls back gracefully
    role: backendUser.role || 'Radiologist',
    department: backendUser.department || 'Radiology Department',
    institution: backendUser.institution || '',
    avatar: backendUser.avatar || null,
    createdAt: backendUser.created_at || new Date().toISOString(),
  };
}

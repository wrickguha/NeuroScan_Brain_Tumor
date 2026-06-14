import axiosInstance from './axiosInstance';
import { getUsers, saveUsers } from './mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

// Helper to simulate network latency for mock database
const delay = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));

export const authApi = {
  login: async (email, password) => {
    if (USE_MOCK) {
      await delay();
      const users = getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user || user.password !== password) {
        throw new Error('Invalid email or password');
      }

      // Generate a mock JWT token
      const mockToken = `mock-jwt-token-for-${user.id}-${Date.now()}`;
      
      // Separate password from returning object
      const { password: _, ...safeUser } = user;
      
      return {
        token: mockToken,
        user: safeUser
      };
    } else {
      const response = await axiosInstance.post('/auth/login', { email, password });
      return response.data;
    }
  },

  register: async (userData) => {
    if (USE_MOCK) {
      await delay();
      const users = getUsers();
      const exists = users.some(u => u.email.toLowerCase() === userData.email.toLowerCase());
      
      if (exists) {
        throw new Error('An account with this email already exists');
      }

      const newUser = {
        id: `usr-${Math.floor(100 + Math.random() * 900)}`,
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role || 'Doctor',
        department: userData.department || 'Radiology',
        institution: userData.institution || 'Hospital',
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(userData.name)}`,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);

      const mockToken = `mock-jwt-token-for-${newUser.id}-${Date.now()}`;
      const { password: _, ...safeUser } = newUser;

      return {
        token: mockToken,
        user: safeUser
      };
    } else {
      const response = await axiosInstance.post('/auth/register', userData);
      return response.data;
    }
  },

  forgotPassword: async (email) => {
    if (USE_MOCK) {
      await delay();
      const users = getUsers();
      const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (!exists) {
        throw new Error('No account found with this email address');
      }
      return { message: 'Password reset instructions sent to your email.' };
    } else {
      const response = await axiosInstance.post('/auth/forgot-password', { email });
      return response.data;
    }
  },

  updateProfile: async (userId, profileData) => {
    if (USE_MOCK) {
      await delay();
      const users = getUsers();
      const index = users.findIndex(u => u.id === userId);
      
      if (index === -1) {
        throw new Error('User not found');
      }

      // Merge data
      users[index] = {
        ...users[index],
        name: profileData.name,
        role: profileData.role,
        department: profileData.department,
        institution: profileData.institution,
      };

      saveUsers(users);
      const { password: _, ...safeUser } = users[index];
      return safeUser;
    } else {
      const response = await axiosInstance.put(`/auth/profile/${userId}`, profileData);
      return response.data;
    }
  },

  changePassword: async (userId, { currentPassword, newPassword }) => {
    if (USE_MOCK) {
      await delay();
      const users = getUsers();
      const index = users.findIndex(u => u.id === userId);

      if (index === -1) {
        throw new Error('User not found');
      }

      if (users[index].password !== currentPassword) {
        throw new Error('Incorrect current password');
      }

      users[index].password = newPassword;
      saveUsers(users);
      return { message: 'Password updated successfully' };
    } else {
      const response = await axiosInstance.put(`/auth/change-password/${userId}`, { currentPassword, newPassword });
      return response.data;
    }
  }
};

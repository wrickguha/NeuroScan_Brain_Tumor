import axiosInstance from './axiosInstance';
import { getScans, saveScans, getReports } from './mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const historyApi = {
  getHistory: async ({ search = '', sortBy = 'date_desc', page = 1, limit = 5 } = {}) => {
    if (USE_MOCK) {
      await delay();
      let scans = getScans();

      // Search Filter
      if (search) {
        const query = search.toLowerCase();
        scans = scans.filter(
          scan => 
            scan.patientName.toLowerCase().includes(query) ||
            scan.id.toLowerCase().includes(query) ||
            scan.prediction.toLowerCase().includes(query)
        );
      }

      // Sorting
      scans.sort((a, b) => {
        if (sortBy === 'date_desc') {
          return new Date(b.scanDate) - new Date(a.scanDate);
        } else if (sortBy === 'date_asc') {
          return new Date(a.scanDate) - new Date(b.scanDate);
        } else if (sortBy === 'name_asc') {
          return a.patientName.localeCompare(b.patientName);
        } else if (sortBy === 'name_desc') {
          return b.patientName.localeCompare(a.patientName);
        } else if (sortBy === 'confidence_desc') {
          return b.confidence - a.confidence;
        } else if (sortBy === 'confidence_asc') {
          return a.confidence - b.confidence;
        }
        return 0;
      });

      // Pagination
      const totalCount = scans.length;
      const startIndex = (page - 1) * limit;
      const paginatedScans = scans.slice(startIndex, startIndex + limit);
      const totalPages = Math.ceil(totalCount / limit);

      return {
        scans: paginatedScans,
        totalCount,
        totalPages,
        currentPage: page
      };
    } else {
      const response = await axiosInstance.get('/history', {
        params: { search, sortBy, page, limit }
      });
      return response.data;
    }
  },

  deleteScan: async (id) => {
    if (USE_MOCK) {
      await delay(300);
      const scans = getScans();
      const updated = scans.filter(s => s.id !== id);
      saveScans(updated);
      return { success: true, message: 'Scan deleted successfully' };
    } else {
      const response = await axiosInstance.delete(`/history/${id}`);
      return response.data;
    }
  },

  getReports: async () => {
    if (USE_MOCK) {
      await delay();
      return getReports();
    } else {
      const response = await axiosInstance.get('/reports');
      return response.data;
    }
  },

  getReportDetails: async (id) => {
    if (USE_MOCK) {
      await delay(300);
      const reports = getReports();
      const report = reports.find(r => r.id === id);
      if (!report) throw new Error('Report not found');
      return report;
    } else {
      const response = await axiosInstance.get(`/reports/${id}`);
      return response.data;
    }
  }
};

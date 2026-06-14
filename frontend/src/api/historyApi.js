/**
 * historyApi.js — Real Flask backend history & report calls.
 *
 * Backend GET /api/history returns:
 *   { success, data: { scans: [...], total, page, per_page } }
 *
 * Backend DELETE /api/history/<id> returns:
 *   { success, message }
 *
 * Backend GET /api/reports/<scan_id> returns:
 *   { success, data: { report: { ... } } }
 */
import axiosInstance from './axiosInstance';
import { normalizeScan } from './predictionApi';

export const historyApi = {
  /**
   * GET /api/history
   * Fetches paginated scan history.
   */
  getHistory: async ({ search = '', sortBy = 'date_desc', page = 1, limit = 5 } = {}) => {
    const response = await axiosInstance.get('/history', {
      params: { search, sort_by: sortBy, page, per_page: limit },
    });

    const { scans, total } = response.data.data;
    const normalizedScans = (scans || []).map(normalizeScan);
    const totalPages = Math.ceil((total || normalizedScans.length) / limit);

    return {
      scans: normalizedScans,
      totalCount: total || normalizedScans.length,
      totalPages: totalPages || 1,
      currentPage: page,
    };
  },

  /**
   * DELETE /api/history/<id>
   */
  deleteScan: async (id) => {
    const response = await axiosInstance.delete(`/history/${id}`);
    return response.data;
  },

  /**
   * Get all reports — derived from scan history since the backend
   * exposes /api/report/<scan_id> for PDF download but no list endpoint.
   * We fetch scan history and treat each scan as a reportable record.
   */
  getReports: async () => {
    const response = await axiosInstance.get('/history', {
      params: { per_page: 100, page: 1 },
    });
    const scans = response.data.data?.scans || [];
    return scans.map((scan) => {
      const normalized = normalizeScan(scan);
      return {
        id: `REP-${scan.id}`,
        scanId: scan.id,
        patientName: normalized.patientName,
        patientAge: normalized.patientAge,
        patientGender: normalized.patientGender,
        prediction: normalized.prediction,
        confidence: normalized.confidence,
        generatedDate: scan.created_at,
        doctorName: '',
        hospital: '',
      };
    });
  },

  /**
   * getReportDetails — uses predictionApi since backend has no separate report detail endpoint.
   * The scan details contain all necessary report fields.
   */
  getReportDetails: async (scanId) => {
    const { normalizeScan } = await import('./predictionApi');
    const response = await axiosInstance.get(`/history/${scanId}`);
    return normalizeScan(response.data.data?.scan);
  },
};

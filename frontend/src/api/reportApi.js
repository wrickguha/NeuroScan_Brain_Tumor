/**
 * reportApi.js — PDF report download from the Flask backend.
 *
 * GET /api/report/<scan_id>  →  binary PDF file
 */
import axiosInstance from './axiosInstance';

export const reportApi = {
  /**
   * Download the PDF report for a given scan ID.
   * Triggers a browser save-as dialog.
   */
  downloadPDF: async (scanId, patientName) => {
    const response = await axiosInstance.get(`/report/${scanId}`, {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NeuroScan_Report_${patientName || scanId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

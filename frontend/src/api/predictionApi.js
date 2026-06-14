/**
 * predictionApi.js — Real Flask backend prediction calls.
 *
 * Backend POST /api/predict returns:
 *   { success, data: { prediction, confidence, scan_id } }
 *
 * Backend GET /api/history/<id> returns:
 *   { success, data: { scan: { id, user_id, image_path, prediction, confidence, created_at } } }
 *
 * We normalise everything into the shape the pages expect so no page
 * component needs to change its field references.
 */
import axiosInstance from './axiosInstance';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
// Derive the server root (strip /api)
const SERVER_ROOT = API_BASE.replace(/\/api\/?$/, '');

export const predictionApi = {
  /**
   * POST /api/predict
   * Uploads an MRI image and returns the prediction result.
   *
   * @param {File}     file              - The image file
   * @param {object}   patientDetails    - { patientName, patientAge, patientGender, doctorName, hospital }
   * @param {Function} onUploadProgress  - Progress callback ({ loaded, total })
   * @returns {object} Normalised scan object
   */
  uploadScan: async (file, patientDetails, onUploadProgress) => {
    const formData = new FormData();
    formData.append('image', file);
    if (patientDetails) {
      formData.append('patientName', patientDetails.patientName || '');
      formData.append('patientAge', patientDetails.patientAge || '');
      formData.append('patientGender', patientDetails.patientGender || '');
    }

    const config = {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          onUploadProgress({
            loaded: progressEvent.loaded,
            total: progressEvent.total,
          });
        }
      },
    };

    const response = await axiosInstance.post('/predict', formData, config);
    const { prediction, confidence, scan_id } = response.data.data;

    // Return a normalised object — the navigate will use scan_id
    return {
      id: scan_id,
      prediction,
      confidence,
      // Patient metadata from the form (not stored in backend)
      patientName: patientDetails.patientName || 'Anonymous',
      patientAge: patientDetails.patientAge || '',
      patientGender: patientDetails.patientGender || '',
      doctorName: patientDetails.doctorName || '',
      hospital: patientDetails.hospital || '',
    };
  },

  /**
   * GET /api/history/<id>
   * Fetch a single scan's details.
   */
  getPredictionDetails: async (id) => {
    const response = await axiosInstance.get(`/history/${id}`);
    return normalizeScan(response.data.data.scan);
  },
};

/**
 * Normalise a backend MRIScan record to the shape expected by the UI.
 *
 * Backend fields:  id, user_id, image_path, prediction, confidence, created_at
 * UI expects:      id, patientName, patientAge, patientGender, mriImage,
 *                  prediction, confidence, scanDate, findings, recommendations
 */
export function normalizeScan(scan) {
  if (!scan) return null;

  const SERVER_ROOT = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

  // Build absolute URL for the stored image.
  // backend stores image_path as "uploads/<uuid>.png"
  // our static serve route is GET /uploads/<uuid>.png
  let mriImage = '';
  if (scan.image_path) {
    // Normalise path separators and strip any leading 'uploads/'
    const normalizedPath = scan.image_path.replace(/\\/g, '/');
    const filename = normalizedPath.replace(/^uploads\//, '');
    mriImage = `${SERVER_ROOT}/uploads/${filename}`;
  }

  let uiPrediction = scan.prediction;
  if (uiPrediction === 'Pituitary') uiPrediction = 'Pituitary Adenoma';
  if (uiPrediction === 'No Tumor') uiPrediction = 'Normal (No Tumor)';

  return {
    id: scan.id,
    user_id: scan.user_id,
    patientName: scan.patientName || `Scan #${scan.id}`,
    patientAge: scan.patientAge || '—',
    patientGender: scan.patientGender || '—',
    mriImage,
    image_path: scan.image_path,
    prediction: uiPrediction,
    confidence: scan.confidence,
    scanDate: scan.created_at,
    // findings / recommendations come from the backend's PDF service
    findings: scan.findings || getClinicalFindings(scan.prediction),
    recommendations: scan.recommendations || getClinicalRecommendations(scan.prediction),
    status: 'Report Generated',
    reportId: scan.report ? scan.report.id : null,
  };
}

// ── Clinical content helpers (mirror backend report_service.py) ────────────

function getClinicalFindings(prediction) {
  const map = {
    Glioma:
      'High-signal intensity intra-axial lesion showing irregular margins and peripheral enhancement. Surrounding vasogenic edema is extensive, with mild mass effect. Compression of the lateral ventricle is visible.',
    Meningioma:
      'Well-demarcated extra-axial dural-based mass showing uniform, intense enhancement on contrast administration. A prominent dural tail is visible. No significant parenchymal invasion.',
    Pituitary:
      'Symmetrical enlargement of the pituitary gland with a sellar-based lesion extending into the suprasellar cistern with mild compression of the optic chiasm.',
    'No Tumor':
      'No localized area of abnormal signal intensity or enhancement. Ventricular system, cerebral sulci, and cisterns are normal in caliber. Intracranial vascular flow voids are preserved.',
  };
  return map[prediction] || map['No Tumor'];
}

function getClinicalRecommendations(prediction) {
  const map = {
    Glioma:
      '1. Immediate neurosurgical assessment.\n2. Schedule brain biopsy or surgical resection for grading.\n3. Consider anti-seizure medication if symptomatic and corticosteroids for mass effect.',
    Meningioma:
      '1. Refer to neurology / neurosurgery for resection planning or stereotactic radiosurgery.\n2. Recommend annual contrast-enhanced MRI if asymptomatic and small.\n3. Symptomatic monitoring (headaches, seizures).',
    Pituitary:
      '1. Order hormone panel (prolactin, growth hormone, TSH, cortisol).\n2. Schedule visual field perimetry examination.\n3. Consultation for transsphenoidal hypophysectomy vs. medical therapy.',
    'No Tumor':
      '1. No evidence of intracranial neoplasm or abnormal mass effect.\n2. Correlate clinically. No further imaging recommended at this time.',
  };
  return map[prediction] || map['No Tumor'];
}

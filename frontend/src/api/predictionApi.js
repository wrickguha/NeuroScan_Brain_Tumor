import axiosInstance from './axiosInstance';
import { getScans, saveScans, getReports, saveReports } from './mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const delay = (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms));

// Detailed clinical data template generator
const getClinicalDetails = (prediction) => {
  switch (prediction) {
    case 'Glioma':
      return {
        findings: 'High-signal intensity intra-axial lesion showing irregular margins and peripheral enhancement in the left temporal lobe. Surrounding vasogenic edema is extensive, causing mild midline shift of 3mm. Compression of the lateral ventricle is visible.',
        recommendations: '1. Immediate neurosurgical assessment.\n2. Schedule brain biopsy or surgical resection for grading.\n3. Consider anti-seizure medication if symptomatic and corticosteroids for mass effect.'
      };
    case 'Meningioma':
      return {
        findings: 'Well-demarcated extra-axial dural-based mass arising along the right parasagittal region, measuring 2.5 x 2.2 cm. Shows uniform, intense enhancement on contrast administration. A prominent dural tail is visible. No significant parenchymal invasion.',
        recommendations: '1. Refer to neurology / neurosurgery for resection planning or stereotactic radiosurgery.\n2. Recommend annual contrast-enhanced MRI if asymptomatic and small.\n3. Symptomatic monitoring (headaches, seizures).'
      };
    case 'Pituitary Adenoma':
      return {
        findings: 'Symmetrical enlargement of the pituitary gland with a sellar-based lesion measuring 1.2 cm in width. The lesion extends into the suprasellar cistern with mild compression of the optic chiasm. Infiltration of the left cavernous sinus cannot be ruled out.',
        recommendations: '1. Order hormone panel (prolactin, growth hormone, TSH, cortisol).\n2. Schedule visual field perimetry examination.\n3. Consultation for transsphenoidal hypophysectomy vs. medical therapy (e.g. dopamine agonists).'
      };
    case 'Normal (No Tumor)':
    default:
      return {
        findings: 'No localized area of abnormal signal intensity or enhancement. Ventricular system, cerebral sulci, and cisterns are normal in caliber. Intracranial vascular flow voids are preserved. Bone marrow signal of the skull base is unremarkable.',
        recommendations: '1. No evidence of intracranial neoplasm or abnormal mass effect.\n2. Correlate clinically. No further imaging recommended at this time.'
      };
  }
};

export const predictionApi = {
  uploadScan: async (file, patientDetails, onUploadProgress) => {
    if (USE_MOCK) {
      // Simulate file upload progress
      if (onUploadProgress) {
        let loaded = 0;
        const total = 100;
        const interval = setInterval(() => {
          loaded += 25;
          onUploadProgress({ loaded, total });
          if (loaded >= total) {
            clearInterval(interval);
          }
        }, 300);
      }

      // Add a processing delay
      await delay(2000);

      // Random prediction selector
      const classes = ['Glioma', 'Meningioma', 'Pituitary Adenoma', 'Normal (No Tumor)'];
      const prediction = classes[Math.floor(Math.random() * classes.length)];
      const confidence = parseFloat((prediction === 'Normal (No Tumor)' ? 96 + Math.random() * 3.9 : 82 + Math.random() * 15.5).toFixed(1));
      
      const scanId = `SCAN-2026-${Math.floor(100 + Math.random() * 900)}`;
      const reportId = `REP-2026-${Math.floor(100 + Math.random() * 900)}`;
      
      const details = getClinicalDetails(prediction);

      // Convert local file to temporary URL preview
      let previewUrl = 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=400';
      if (file) {
        try {
          previewUrl = URL.createObjectURL(file);
        } catch (e) {
          console.error(e);
        }
      }

      const newScan = {
        id: scanId,
        patientName: patientDetails.patientName || 'Anonymous Patient',
        patientAge: parseInt(patientDetails.patientAge) || 30,
        patientGender: patientDetails.patientGender || 'Male',
        mriImage: previewUrl,
        prediction,
        confidence,
        scanDate: new Date().toISOString(),
        fileSize: file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '3.2 MB',
        dimensions: '512x512',
        findings: details.findings,
        recommendations: details.recommendations,
        status: 'Report Generated',
        reportId: reportId
      };

      // Save to Scans
      const scans = getScans();
      scans.unshift(newScan);
      saveScans(scans);

      // Generate Report
      const reports = getReports();
      const newReport = {
        id: reportId,
        scanId: scanId,
        patientName: newScan.patientName,
        patientAge: newScan.patientAge,
        patientGender: newScan.patientGender,
        prediction: newScan.prediction,
        confidence: newScan.confidence,
        generatedDate: newScan.scanDate,
        doctorName: patientDetails.doctorName || 'Dr. Sarah Connor',
        hospital: patientDetails.hospital || 'Metro General Hospital'
      };
      reports.unshift(newReport);
      saveReports(reports);

      return newScan;
    } else {
      // Flask connection
      const formData = new FormData();
      formData.append('file', file);
      formData.append('patientName', patientDetails.patientName);
      formData.append('patientAge', patientDetails.patientAge);
      formData.append('patientGender', patientDetails.patientGender);
      formData.append('doctorName', patientDetails.doctorName);
      formData.append('hospital', patientDetails.hospital);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (onUploadProgress && progressEvent.total) {
            onUploadProgress({
              loaded: progressEvent.loaded,
              total: progressEvent.total
            });
          }
        }
      };

      const response = await axiosInstance.post('/predict', formData, config);
      return response.data;
    }
  },

  getPredictionDetails: async (id) => {
    if (USE_MOCK) {
      await delay(500);
      const scans = getScans();
      const scan = scans.find(s => s.id === id);
      if (!scan) {
        throw new Error(`MRI Scan record with ID ${id} not found.`);
      }
      return scan;
    } else {
      const response = await axiosInstance.get(`/history/${id}`);
      return response.data;
    }
  }
};

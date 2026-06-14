// Mock Database using LocalStorage for the AI-Powered Brain Tumor Detection Frontend

const DB_KEYS = {
  USERS: 'brain_tumor_users',
  SCANS: 'brain_tumor_scans',
  CHAT: 'brain_tumor_chat',
  REPORTS: 'brain_tumor_reports',
};

// Seed Data
const DEFAULT_USER = {
  id: 'usr-001',
  name: 'Dr. Sarah Connor',
  email: 'doctor@brainai.com',
  password: 'Password123', // Clean text for mock auth
  role: 'Radiologist',
  department: 'Neurology Department',
  institution: 'Metro General Hospital',
  avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200',
  createdAt: '2026-01-15T08:00:00Z'
};

const DEFAULT_SCANS = [
  {
    id: 'SCAN-2026-001',
    patientName: 'John Doe',
    patientAge: 45,
    patientGender: 'Male',
    mriImage: 'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&q=80&w=400', // Mock MRI representation
    prediction: 'Glioma',
    confidence: 94.8,
    scanDate: '2026-06-12T10:14:00Z',
    fileSize: '3.8 MB',
    dimensions: '512x512',
    findings: 'Intra-axial lesion in the right temporal lobe showing peripheral enhancement. Significant surrounding vasogenic edema is noted. The mass effect is causing compression of the temporal horn of the lateral ventricle.',
    recommendations: '1. Immediate neurosurgical consultation is advised.\n2. Schedule a stereotactic biopsy for histopathological grading.\n3. Consider initiating corticosteroid therapy to manage edema.',
    status: 'Report Generated',
    reportId: 'REP-2026-001'
  },
  {
    id: 'SCAN-2026-002',
    patientName: 'Alice Johnson',
    patientAge: 38,
    patientGender: 'Female',
    mriImage: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=400',
    prediction: 'Meningioma',
    confidence: 89.2,
    scanDate: '2026-06-11T14:32:00Z',
    fileSize: '4.1 MB',
    dimensions: '512x512',
    findings: 'Well-defined, extra-axial mass along the left parasagittal dura. The mass measures approximately 2.8 cm, demonstrating uniform contrast enhancement. A clear CSF cleft is visible between the mass and adjacent brain parenchyma.',
    recommendations: '1. Neurosurgery consult for discussion of resection vs. active surveillance.\n2. Pre-operative embolization could be considered to reduce vascularity.\n3. Repeat MRI with contrast in 3 months if conservative management is chosen.',
    status: 'Report Generated',
    reportId: 'REP-2026-002'
  },
  {
    id: 'SCAN-2026-003',
    patientName: 'Robert Smith',
    patientAge: 52,
    patientGender: 'Male',
    mriImage: 'https://images.unsplash.com/photo-1579154204601-01588f351166?auto=format&fit=crop&q=80&w=400',
    prediction: 'Normal (No Tumor)',
    confidence: 99.4,
    scanDate: '2026-06-08T09:05:00Z',
    fileSize: '3.5 MB',
    dimensions: '512x512',
    findings: 'No abnormal intra- or extra-axial mass effect, acute hemorrhage, or infarct. Ventricles and sulci are normal for patient age. Major intracranial vascular flow voids are preserved.',
    recommendations: '1. No neurological abnormality detected by AI.\n2. Correlate with clinical presentation. No further imaging required at this stage.',
    status: 'Report Generated',
    reportId: 'REP-2026-003'
  },
  {
    id: 'SCAN-2026-004',
    patientName: 'Emily Davis',
    patientAge: 29,
    patientGender: 'Female',
    mriImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400',
    prediction: 'Pituitary Adenoma',
    confidence: 91.5,
    scanDate: '2026-06-05T11:20:00Z',
    fileSize: '3.9 MB',
    dimensions: '512x512',
    findings: 'Enlargement of the sella turcica by a well-circumscribed soft tissue mass measuring 1.4 cm. The lesion is causing mild superior displacement of the optic chiasm. Normal pituitary gland tissue is compressed.',
    recommendations: '1. Endocrine evaluation for hormone levels (prolactin, GH, ACTH, etc.).\n2. Ophthalmology consult for visual field testing.\n3. Discussion regarding transsphenoidal resection vs. medical management.',
    status: 'Report Generated',
    reportId: 'REP-2026-004'
  }
];

const DEFAULT_REPORTS = [
  {
    id: 'REP-2026-001',
    scanId: 'SCAN-2026-001',
    patientName: 'John Doe',
    patientAge: 45,
    patientGender: 'Male',
    prediction: 'Glioma',
    confidence: 94.8,
    generatedDate: '2026-06-12T10:15:00Z',
    doctorName: 'Dr. Sarah Connor',
    hospital: 'Metro General Hospital'
  },
  {
    id: 'REP-2026-002',
    scanId: 'SCAN-2026-002',
    patientName: 'Alice Johnson',
    patientAge: 38,
    patientGender: 'Female',
    prediction: 'Meningioma',
    confidence: 89.2,
    generatedDate: '2026-06-11T14:35:00Z',
    doctorName: 'Dr. Sarah Connor',
    hospital: 'Metro General Hospital'
  },
  {
    id: 'REP-2026-003',
    scanId: 'SCAN-2026-003',
    patientName: 'Robert Smith',
    patientAge: 52,
    patientGender: 'Male',
    prediction: 'Normal (No Tumor)',
    confidence: 99.4,
    generatedDate: '2026-06-08T09:07:00Z',
    doctorName: 'Dr. Sarah Connor',
    hospital: 'Metro General Hospital'
  },
  {
    id: 'REP-2026-004',
    scanId: 'SCAN-2026-004',
    patientName: 'Emily Davis',
    patientAge: 29,
    patientGender: 'Female',
    prediction: 'Pituitary Adenoma',
    confidence: 91.5,
    generatedDate: '2026-06-05T11:22:00Z',
    doctorName: 'Dr. Sarah Connor',
    hospital: 'Metro General Hospital'
  }
];

const DEFAULT_CHAT = [
  {
    id: 'msg-0',
    sender: 'bot',
    text: 'Hello! I am your AI Brain Tumor Assistant. How can I help you analyze scan details or answer general neuro-radiology questions today?',
    timestamp: '2026-06-14T07:00:00Z'
  }
];

// DB Helper Functions
export const initDb = () => {
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify([DEFAULT_USER]));
  }
  if (!localStorage.getItem(DB_KEYS.SCANS)) {
    localStorage.setItem(DB_KEYS.SCANS, JSON.stringify(DEFAULT_SCANS));
  }
  if (!localStorage.getItem(DB_KEYS.REPORTS)) {
    localStorage.setItem(DB_KEYS.REPORTS, JSON.stringify(DEFAULT_REPORTS));
  }
  if (!localStorage.getItem(DB_KEYS.CHAT)) {
    localStorage.setItem(DB_KEYS.CHAT, JSON.stringify(DEFAULT_CHAT));
  }
};

// Users Table Helpers
export const getUsers = () => {
  initDb();
  return JSON.parse(localStorage.getItem(DB_KEYS.USERS)) || [];
};

export const saveUsers = (users) => {
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
};

// Scans Table Helpers
export const getScans = () => {
  initDb();
  return JSON.parse(localStorage.getItem(DB_KEYS.SCANS)) || [];
};

export const saveScans = (scans) => {
  localStorage.setItem(DB_KEYS.SCANS, JSON.stringify(scans));
};

// Reports Table Helpers
export const getReports = () => {
  initDb();
  return JSON.parse(localStorage.getItem(DB_KEYS.REPORTS)) || [];
};

export const saveReports = (reports) => {
  localStorage.setItem(DB_KEYS.REPORTS, JSON.stringify(reports));
};

// Chat Table Helpers
export const getChatMessages = () => {
  initDb();
  return JSON.parse(localStorage.getItem(DB_KEYS.CHAT)) || [];
};

export const saveChatMessages = (messages) => {
  localStorage.setItem(DB_KEYS.CHAT, JSON.stringify(messages));
};

// Initial Call
initDb();

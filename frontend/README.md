# AI-Powered Brain Tumor Detection and Classification System

An advanced, clinician-centric decision support portal designed to assist radiologists and neurologists in analyzing patient MRI scans. Using a Convolutional Neural Network (CNN) pipeline, the system automatically detects, segments, and classifies brain malignancies into three major categories: **Glioma**, **Meningioma**, and **Pituitary Adenoma**, or flags the scan as **Normal (No Tumor)**.

This repository contains the frontend application, designed for direct, offline clinician interaction via an interactive mock database layer, while maintaining a clean API abstraction structure for easy integration with a Flask REST API backend.

---

## 🚀 Key Features

1. **Secure Practitioner Authentication**:
   - Authorized sign-in/registration panels.
   - Session recovery and route guards.
   - Seeded with quick demo clinician credentials.
2. **Clinical Analytics Dashboard**:
   - Live metrics calculating total scans processed and case distributions.
   - Recent scan logs table with real-time classification status badges.
   - Quick workspace navigation cards.
3. **MRI Diagnostic Workspace (Upload)**:
   - Interactive drag-and-drop file upload zone.
   - File size limit validations (max 10MB) and format checks (PNG, JPEG).
   - Multi-step clinical loader showing neural network segmentation progress.
4. **AI Diagnosis Report (Prediction)**:
   - Circular SVG confidence gauge chart.
   - Highlight bounding-box overlays simulating tumor segment locations.
   - Formatted panels showing radiologist findings and clinician guidelines.
   - Print-ready verification sheets.
5. **Scan Database (History)**:
   - Database table listing previous patient MRI entries.
   - Real-time debounced search bar and column sorting options (date, patient name, confidence).
   - Dynamic pagination.
6. **MRI Comparison Workspace**:
   - Side-by-side MRI slice viewers showing baseline and follow-up scans.
   - Mathematical variance computation indicating confidence deltas.
   - Contrast check guidelines and timeline spacing metrics.
7. **AI Radiologist Chat Assistant**:
   - Interactive context-aware messaging system.
   - Presets for clinical topics (e.g. glioma definition, tumor grades).
   - Simulates typing indicators and stores chat logs per doctor.
8. **Diagnostic Report Center**:
   - PDF-styled report folders.
   - Popups rendering printable diagnostic verification sheets.
   - Integration with local system printing modules.
9. **Practician Profile Settings**:
   - Profile metadata updates (institution, role, department).
   - Password reset validator forms.

---

## 🛠️ Technology Stack

- **Core Framework**: React 18+ (Vite)
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS v3 & PostCSS
- **API Wrapper**: Axios
- **Icon Assets**: Lucide React
- **State Management**: React Context API (Session Auth states)
- **Mock DB**: Client-side localStorage engine

---

## 📂 Project Directory Structure

```
src/
│
├── api/
│   ├── axiosInstance.js       # Configures Axios base routes & auth headers
│   ├── authApi.js             # User login, registration, and profile updates
│   ├── predictionApi.js       # MRI uploads, model predictions, and results
│   ├── historyApi.js          # Patient lists, search, sort, and pagination filters
│   ├── chatApi.js             # Conversational assistant logs & keywords responses
│   └── mockDb.js              # Persistent localStorage schemas & seed data
│
├── components/
│   ├── common/
│   │   ├── EmptyState.jsx      # Displayed when search / history grids are empty
│   │   ├── LoadingSkeleton.jsx # Pulse layout loaders for stats, tables, and reports
│   │   └── Modal.jsx           # Reusable backdrop dialogs
│   ├── dashboard/
│   │   └── StatCard.jsx        # Stat panels with customized color themes
│   └── history/
│       └── Pagination.jsx      # Offset controls for table rows
│
├── contexts/
│   └── AuthContext.jsx         # Context provider maintaining session tokens
│
├── layouts/
│   ├── AuthLayout.jsx          # Panel sidebar layout for secure workspace routes
│   └── PublicLayout.jsx        # Header/footer layouts for website views
│
├── pages/
│   ├── Home.jsx                # Clinical introduction website landing page
│   ├── Login.jsx               # Auth credential checks with demo hints
│   ├── Register.jsx            # Account creation forms with hospital details
│   ├── ForgotPassword.jsx      # Recovery guide dispatcher
│   ├── Dashboard.jsx           # Diagnostic totals, user badges, action grids
│   ├── UploadMRI.jsx           # File upload dragzones with progress loaders
│   ├── Prediction.jsx          # SVG probability dials and findings summaries
│   ├── History.jsx             # Paginated patient scan logs
│   ├── CompareMRI.jsx          # Side-by-side baseline contrast checkers
│   ├── ChatAssistant.jsx       # Radiologist assistant conversational box
│   ├── Reports.jsx             # Patient folders and printable report cards
│   ├── Profile.jsx             # Personal profile edits and password resets
│   ├── About.jsx               # Project background and neural model parameters
│   ├── Contact.jsx             # Contact forms for developer feedback
│   └── Privacy.jsx             # Privacy compliance policy protocols
│
├── routes/
│   └── ProtectedRoute.jsx      # Session route verification guard
│
├── App.css                     # Custom overrides
├── index.css                   # Tailwind directives and scrollbar layouts
├── App.jsx                     # Route paths declaration
└── main.jsx                    # Root mount element
```

---

## ⚙️ Installation & Development

### 1. Prerequisite Package Installation
Clone the workspace and run the following command in the `frontend` folder to install dependencies:
```bash
npm install
```

### 2. Configure Environment Settings
Create a `.env` file in the `frontend` folder (one is pre-seeded):
```env
# URL where your Flask application is hosted
VITE_API_BASE_URL=http://localhost:5000/api

# Toggle between local mock database and live Flask REST API
VITE_USE_MOCK=true
```

### 3. Launch Development Server
Launch the local Vite server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## 🧪 Production Build Verification
To compile the production assets into optimized static HTML, CSS, and JS bundles, execute:
```bash
npm run build
```
Output bundles are generated inside the `dist/` directory, ready to be hosted on Nginx, Apache, or static platforms (Vercel, Netlify).

---

## 🐍 Future Flask Backend Integration Guide

All API calls are insulated inside functions located under the `src/api/` directory. Transitioning from the mock local storage database to a live Python Flask server requires **zero modifications** to page components. 

### 1. Toggle API Mode
Update the `.env` settings in your environment:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK=false
```

### 2. Required Flask REST Endpoints
Ensure your Python Flask backend exposes the following CORS-enabled REST endpoints:

#### Authentication Endpoints
- **`POST /api/auth/register`**:
  - Expects: `{ name, email, password, role, department, institution }`
  - Returns: `{ token, user: { id, name, email, role, department, institution } }`
- **`POST /api/auth/login`**:
  - Expects: `{ email, password }`
  - Returns: `{ token, user: { id, name, email, role, department, institution } }`
- **`PUT /api/auth/profile/<id>`**:
  - Expects: JWT Auth header + `{ name, role, department, institution }`
  - Returns: Updated safe user object.
- **`PUT /api/auth/change-password/<id>`**:
  - Expects: JWT Auth header + `{ currentPassword, newPassword }`
  - Returns: `{ message }`

#### Diagnostics & Prediction Endpoints
- **`POST /api/predict`**:
  - Expects: Multipart Form Data containing `file` (MRI slice image), and fields `patientName`, `patientAge`, `patientGender`, `doctorName`, `hospital`.
  - Action: Runs PyTorch / TensorFlow CNN weights on the MRI slice, saves records.
  - Returns: `{ id, patientName, patientAge, patientGender, mriImage, prediction, confidence, scanDate, findings, recommendations, reportId }`
- **`GET /api/history`**:
  - Expects: Query params `?search=xyz&sortBy=date_desc&page=1&limit=5`
  - Returns: `{ scans: [...], totalCount, totalPages, currentPage }`
- **`GET /api/history/<id>`**:
  - Returns: Detailed prediction details for a specific scan.
- **`DELETE /api/history/<id>`**:
  - Returns: `{ success, message }`

#### Reports Endpoints
- **`GET /api/reports`**:
  - Returns array of report cards: `[{ id, scanId, patientName, patientAge, patientGender, prediction, confidence, generatedDate, doctorName, hospital }]`
- **`GET /api/reports/<id>`**:
  - Returns details of a specific report.

#### Conversational Assistant Endpoints
- **`POST /api/chat`**:
  - Expects: `{ message }`
  - Returns bot response: `{ id, sender: 'bot', text, timestamp }`
- **`GET /api/chat`**:
  - Returns previous session message logs.
- **`DELETE /api/chat`**:
  - Clears chat history.

### 3. Recommended CORS setup in Flask
Install `flask-cors` and register it on your Flask app:
```python
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
# Enable CORS for frontend development domain
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})
```

---

## 📷 Screenshots Section Placeholder
Below are placeholder frames for incorporating visual mockups of the clinical workspace pages:

* **Landing Homepage**: Overview of project highlights and portal portal access CTAs.
* **Clinic Portal login**: Practitioner secure credential login panel.
* **Practician Dashboard**: Stats grids, recent patient scan registries, and action lists.
* **MRI Diagnosis Workspace**: Drag-and-drop loader panel simulating neural network slice segmentation.
* **AI Diagnostic Report**: Probability circular gauges, bounding box highlights, and notes printout templates.
* **MRI Comparison Workspace**: Baseline and Follow-up MRI comparisons with calculated metric shifts.
* **AI Chat Assistant**: Medical conversation bot panel.

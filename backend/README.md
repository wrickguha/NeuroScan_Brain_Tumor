# 🧠 NeuroScan — AI-Powered Brain Tumor Detection Backend

> **MCA Major Project** | REST API Backend built with Flask, TensorFlow & MySQL

[![Python](https://img.shields.io/badge/Python-3.11+-blue)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0.3-green)](https://flask.palletsprojects.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.16-orange)](https://www.tensorflow.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## 📖 Project Overview

NeuroScan is an AI-powered backend system that detects and classifies brain tumors from MRI scans using a pre-trained deep learning model. It provides secure REST API endpoints consumed by a React frontend.

**Tumor Classes Supported:**
| Index | Class | Description |
|-------|-------|-------------|
| 0 | Glioma | Tumor in glial cells |
| 1 | Meningioma | Tumor in meninges |
| 2 | Pituitary | Pituitary gland tumor |
| 3 | No Tumor | No tumor detected |

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, login, refresh tokens, profile management
- 🧠 **AI Inference** — Singleton Keras model loaded once at startup for fast predictions
- 🖼️ **MRI Upload** — Secure file upload with type/size validation
- 📋 **Scan History** — View, detail, and delete MRI scan records
- 📊 **Comparison** — Side-by-side confidence comparison of two scans
- 📄 **PDF Reports** — Professionally styled reports with ReportLab
- 💬 **AI Chat** — Pluggable provider architecture (Gemini / OpenAI / Mock)
- 📈 **Dashboard** — Aggregated statistics and recent activity

---

## 🗂️ Folder Structure

```
backend/
├── app/
│   ├── __init__.py          # Application factory
│   ├── config.py            # Multi-environment configuration
│   ├── extensions.py        # SQLAlchemy, JWT, Migrate singletons
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py          # User model
│   │   ├── scan.py          # MRIScan & ChatHistory models
│   │   └── report.py        # Report model
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth_routes.py       # /api/auth/*
│   │   ├── prediction_routes.py # /api/predict
│   │   ├── history_routes.py    # /api/history, /api/compare
│   │   ├── report_routes.py     # /api/report/<id>
│   │   ├── dashboard_routes.py  # /api/dashboard
│   │   └── chat_routes.py       # /api/chat
│   ├── services/
│   │   ├── __init__.py
│   │   ├── prediction_service.py  # Keras inference + singleton loader
│   │   ├── report_service.py      # PDF generation with ReportLab
│   │   └── chat_service.py        # Pluggable AI chat (Gemini/OpenAI/Mock)
│   └── utils/
│       ├── __init__.py
│       ├── preprocessing.py   # Image resize, normalize, batch
│       └── validators.py      # Input validation helpers
├── model/
│   └── model.keras            # ← Place your trained model here
├── uploads/                   # MRI images (auto-created)
├── reports/                   # PDF reports (auto-created)
├── migrations/                # Flask-Migrate (auto-generated)
├── .env                       # Environment variables
├── run.py                     # Application entry point
├── requirements.txt
└── README.md
```

---

## ⚙️ Installation Guide

### Prerequisites

- Python 3.11 or higher
- MySQL 8.0 or higher
- pip

### 1. Clone & Navigate

```bash
git clone <your-repo-url>
cd Brain_Tumar_2.0/backend
```

### 2. Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

> ⚠️ TensorFlow installation may take a few minutes.

---

## 🗄️ Database Setup

### Create MySQL Database

```sql
-- In MySQL shell or MySQL Workbench
CREATE DATABASE neuroscan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'neuroscan_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON neuroscan.* TO 'neuroscan_user'@'localhost';
FLUSH PRIVILEGES;
```

### Tables are auto-created on startup

When you run `python run.py`, SQLAlchemy calls `db.create_all()` which automatically creates all tables:

| Table | Description |
|-------|-------------|
| `users` | Registered users |
| `mri_scans` | Uploaded MRI scans and predictions |
| `reports` | Generated PDF report metadata |
| `chat_history` | AI chat conversation history |

---

## 🔑 Environment Variables

Edit the `.env` file in the `backend/` directory:

```env
# Flask Security
SECRET_KEY=your-very-strong-secret-key-change-this
JWT_SECRET_KEY=your-very-strong-jwt-secret-key-change-this

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=neuroscan
DB_USER=root
DB_PASSWORD=your_mysql_password

# File Storage
MODEL_PATH=model/model.keras
UPLOAD_FOLDER=uploads
REPORT_FOLDER=reports

# CORS (set your React app URL for production)
CORS_ORIGINS=http://localhost:5173

# AI Chat Provider: "gemini" | "openai" | "mock"
CHAT_PROVIDER=mock
GEMINI_API_KEY=
OPENAI_API_KEY=

# Server
FLASK_ENV=development
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
```

---

## 🤖 Model Setup

Place your trained model file at:

```
backend/model/model.keras
```

The model is loaded **once** at startup using a singleton pattern. It must:
- Accept input shape: `(None, 224, 224, 3)`
- Output a softmax array of shape `(None, 4)`
- Class indices: `[Glioma, Meningioma, Pituitary, No Tumor]`

---

## 🚀 Running the Backend

### Development

```bash
# Activate virtual environment first
python run.py
```

The API will be available at: `http://localhost:5000`

### Production (Gunicorn)

```bash
gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app('production')"
```

---

## 📡 API Documentation

All responses follow a standard format:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { ... }
}
```

### Health Check

```http
GET /api/health
```

---

### 🔐 Authentication

#### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
    "access_token": "eyJ...",
    "refresh_token": "eyJ..."
  }
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}
```

#### Get Profile

```http
GET /api/auth/profile
Authorization: Bearer <access_token>
```

#### Update Profile

```http
PUT /api/auth/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "current_password": "securepass123",
  "password": "newpassword456"
}
```

#### Refresh Token

```http
POST /api/auth/refresh
Authorization: Bearer <refresh_token>
```

---

### 🧠 Prediction

#### Upload MRI & Predict

```http
POST /api/predict
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

image: <file>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "prediction": "Pituitary",
    "confidence": 96.8,
    "scan_id": 12
  }
}
```

**Constraints:**
- Formats: `jpg`, `jpeg`, `png`
- Max size: `10 MB`

---

### 📋 History

#### Get All Scans

```http
GET /api/history
Authorization: Bearer <access_token>
```

#### Get Single Scan

```http
GET /api/history/<scan_id>
Authorization: Bearer <access_token>
```

#### Delete Scan

```http
DELETE /api/history/<scan_id>
Authorization: Bearer <access_token>
```

---

### 📊 Compare Scans

```http
GET /api/compare/<scan1_id>/<scan2_id>
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "previous_prediction": "Glioma",
    "current_prediction": "Glioma",
    "previous_confidence": 87.4,
    "current_confidence": 94.3,
    "difference": 6.9,
    "same_diagnosis": true
  }
}
```

---

### 📄 PDF Report

```http
GET /api/report/<scan_id>
Authorization: Bearer <access_token>
```

Returns a downloadable PDF file.

---

### 📈 Dashboard

```http
GET /api/dashboard
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_scans": 18,
    "last_prediction": "Glioma",
    "reports_generated": 15,
    "recent_scans": [...],
    "prediction_breakdown": {
      "Glioma": 5,
      "Meningioma": 3,
      "Pituitary": 4,
      "No Tumor": 6
    }
  }
}
```

---

### 💬 AI Chat

#### Send Message

```http
POST /api/chat
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "message": "What is Glioma?"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "response": "A glioma is a type of tumor...",
    "provider": "mock"
  }
}
```

#### Get Chat History

```http
GET /api/chat/history
Authorization: Bearer <access_token>
```

#### Clear Chat History

```http
DELETE /api/chat/history
Authorization: Bearer <access_token>
```

---

## 🤖 Enabling Real AI Chat

### Google Gemini

1. Get API key: https://aistudio.google.com/app/apikey
2. Install: `pip install google-generativeai`
3. Update `.env`:
   ```env
   CHAT_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key
   ```

### OpenAI

1. Get API key: https://platform.openai.com/api-keys
2. Install: `pip install openai`
3. Update `.env`:
   ```env
   CHAT_PROVIDER=openai
   OPENAI_API_KEY=your_openai_api_key
   ```

---

## 🔒 Security Features

| Feature | Implementation |
|---------|---------------|
| Password Hashing | `werkzeug.security` (pbkdf2:sha256) |
| JWT Tokens | `flask_jwt_extended` with 24h expiry |
| File Validation | Extension + MIME type + size checks |
| SQL Injection | SQLAlchemy ORM (parameterized queries) |
| CORS | Configurable origin allowlist |
| Environment Secrets | `.env` via `python-dotenv` |

---

## 🌐 Deployment Guide

### Render / Railway

1. Set all environment variables in the dashboard
2. Set `FLASK_ENV=production`
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn -w 4 -b 0.0.0.0:$PORT "app:create_app('production')"`

### Docker

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 5000
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:create_app('production')"]
```

### VPS (Ubuntu + Nginx + Gunicorn)

```bash
# Install Nginx
sudo apt install nginx

# Nginx config: /etc/nginx/sites-available/neuroscan
server {
    listen 80;
    server_name your-domain.com;
    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    client_max_body_size 10M;
}
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## ⚠️ Disclaimer

This system is developed for academic purposes as part of an MCA major project. The AI predictions are not a substitute for professional medical diagnosis. Always consult a qualified medical professional for clinical decisions.

---

## 👨‍💻 Developer

**MCA Major Project** — AI-Powered Brain Tumor Detection and Classification System

Built with ❤️ using Flask, TensorFlow, and MySQL.

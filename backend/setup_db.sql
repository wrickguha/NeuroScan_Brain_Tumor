-- ═══════════════════════════════════════════════════════════════════
-- NeuroScan Database Setup Script
-- Run this in MySQL Workbench or MySQL CLI before starting the server
-- ═══════════════════════════════════════════════════════════════════

-- Create database
CREATE DATABASE IF NOT EXISTS neuroscan
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE neuroscan;

-- (Optional) Create a dedicated user — replace password as needed
-- CREATE USER IF NOT EXISTS 'neuroscan_user'@'localhost' IDENTIFIED BY 'StrongPassword123!';
-- GRANT ALL PRIVILEGES ON neuroscan.* TO 'neuroscan_user'@'localhost';
-- FLUSH PRIVILEGES;

-- ───────────────────────────────────────────────────────────────────
-- NOTE: Tables are automatically created by SQLAlchemy (db.create_all)
-- when you run `python run.py`. You do NOT need to manually create tables.
-- This script only handles the database creation step.
-- ───────────────────────────────────────────────────────────────────

-- Verify database was created
SHOW DATABASES LIKE 'neuroscan';

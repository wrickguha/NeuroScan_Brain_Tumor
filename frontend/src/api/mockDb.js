/**
 * mockDb.js — DEPRECATED
 * 
 * This file previously contained a LocalStorage-based mock database.
 * The frontend now connects to the real Flask backend at http://localhost:5000/api
 * 
 * All API calls use:
 *   - src/api/authApi.js       → /api/auth/*
 *   - src/api/predictionApi.js → /api/predict, /api/history/<id>
 *   - src/api/historyApi.js    → /api/history, /api/report/*
 *   - src/api/chatApi.js       → /api/chat, /api/chat/history
 *   - src/api/reportApi.js     → /api/report/<scan_id> (PDF download)
 */

// Kept as a stub to avoid import errors if referenced anywhere
export const initDb = () => {};
export const getUsers = () => [];
export const saveUsers = () => {};
export const getScans = () => [];
export const saveScans = () => {};
export const getReports = () => [];
export const saveReports = () => {};
export const getChatMessages = () => [];
export const saveChatMessages = () => {};

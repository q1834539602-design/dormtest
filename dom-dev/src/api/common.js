import http from './http';

// カレンダー画面データ（中核API）
export function getCalendarData(params) { return http.get('/api/calendar', { params }); }

// 認証
export function login(username, password) { return http.post('/api/auth/login', { username, password }); }

// 所属マスタ
export function getDepartments() { return http.get('/api/departments'); }
export function addDepartment(payload) { return http.post('/api/departments', payload); }
export function updateDepartment(id, payload) { return http.put(`/api/departments/${id}`, payload); }

// CSV入出力
export function importCsv(formData) { return http.post('/api/import/csv', formData, { headers: { 'Content-Type': 'multipart/form-data' } }); }
export function exportCsv(resource, params) { return http.get(`/api/export/${resource}`, { params, responseType: 'blob' }); }

// 操作ログ
export function getAuditLogs(params) { return http.get('/api/audit-logs', { params }); }

// システム設定
export function getSettings() { return http.get('/api/settings'); }
export function updateSettings(payload) { return http.put('/api/settings', payload); }

// ロール管理
export function getRoles() { return http.get('/api/settings/roles'); }
export function addRole(payload) { return http.post('/api/settings/roles', payload); }

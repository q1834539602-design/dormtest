import http from './http';

// 社員一覧（従来の入居者管理 → 社員マスタに変更）
export function getEmployees(params) { return http.get('/api/employees', { params }); }
export function addEmployee(payload) { return http.post('/api/employees', payload); }
export function updateEmployee(id, payload) { return http.put(`/api/employees/${id}`, payload); }
export function removeEmployee(id) { return http.delete(`/api/employees/${id}`); }
export function getEmployee(id) { return http.get(`/api/employees/${id}`); }

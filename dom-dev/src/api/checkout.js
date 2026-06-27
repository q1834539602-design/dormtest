import http from './http';

// 寮費一覧
export function getFees(params) { return http.get('/api/fees', { params }); }
// 寮費計算（日割り：利用日数 × 単価）
export function calcFee(payload) { return http.post('/api/fees/calc', payload); }
// 寮費CSVエクスポート
export function exportFees(params) { return http.get('/api/fees/export', { params, responseType: 'blob' }); }

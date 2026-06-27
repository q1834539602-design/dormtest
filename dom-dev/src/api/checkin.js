import http from './http';

// 入居履歴一覧（dormId, employeeId, year, month フィルタ対応）
export function getHistories(params) { return http.get('/api/histories', { params }); }
// 入居履歴詳細
export function getHistory(id) { return http.get(`/api/histories/${id}`); }
// 入居登録（employeeId, dormId, roomId, moveInDate, moveOutDate, reason）
export function addHistory(payload) { return http.post('/api/histories', payload); }
// 入居更新（version 含む）
export function updateHistory(id, payload) { return http.put(`/api/histories/${id}`, payload); }
// 入居削除（論理削除）
export function removeHistory(id) { return http.delete(`/api/histories/${id}`); }
// 変更履歴取得
export function getHistoryChangelog(id) { return http.get(`/api/histories/${id}/changelog`); }

import http from './http';

// 部屋一覧（dormId, capacity フィルタ対応）
export function getRooms(params) { return http.get('/api/rooms', { params }); }
// 部屋登録（dormId, name, area, capacity）
export function addRoom(payload) { return http.post('/api/rooms', payload); }
// 部屋更新
export function updateRoom(id, payload) { return http.put(`/api/rooms/${id}`, payload); }
// 部屋削除（論理削除）
export function removeRoom(id) { return http.delete(`/api/rooms/${id}`); }
// 部屋詳細
export function getRoom(id) { return http.get(`/api/rooms/${id}`); }

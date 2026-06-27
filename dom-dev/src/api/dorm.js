import http from './http';

// 寮一覧取得（地域・種別フィルタ対応）
export function getDorms(params = {}) {
  return http.get('/api/dorms', { params });
}

// 寮登録（name, address, type, region, layout, managerId, notes）
export function addDorm(payload) {
  return http.post('/api/dorms', payload);
}

// 寮更新
export function updateDorm(id, payload) {
  return http.put(`/api/dorms/${id}`, payload);
}

// 寮削除（論理削除）
export function removeDorm(id) {
  return http.delete(`/api/dorms/${id}`);
}

// 寮詳細取得
export function getDorm(id) {
  return http.get(`/api/dorms/${id}`);
}

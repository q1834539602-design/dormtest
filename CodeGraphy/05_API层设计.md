# API 層設計

> **更新日：2026-06-25** | **ベース：docxxsj 詳細設計**

## 概要

API 層は **Axios HTTP クライアント**を使用してバックエンドと直接通信する。統一レスポンス形式 `{ error, message, body, success }` に対応。JWTトークン認証・楽観ロック（version）を実装。

## アーキテクチャ

```
Views (Vue Components)
    │  store.addDorm() / store.fetchAll() など
    ▼
Pinia Store (src/store/index.js)
    │  dormApi.getDorms() / histApi.addHistory() など
    ▼
API Layer (src/api/*.js)
    │  http.get() / http.post() / http.put() / http.delete()
    ▼
Axios (src/api/http.js)
    │  JWT Token 付与 + 統一レスポンス処理 + エラーハンドリング
    ▼
Backend API (RESTful JSON)
    │  { error: 0, message: "ok", body: {...}, success: true }
    ▼
Database (MySQL)
```

## HTTP 基盤 (http.js)

```js
// src/api/http.js — Axios インスタンス
const service = axios.create({
  baseURL: 'http://localhost:8080',  // バックエンドURL
  timeout: 10000,
});

// リクエストインターセプター: JWT Token 自動付与
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dorm_auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// レスポンスインターセプター: 統一レスポンス処理
// { error: 0, message: "ok", body: {...}, success: true }
// → body を返す。error !== 0 の場合はエラーとして reject
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.error !== undefined) {
      if (res.error !== 0) return Promise.reject(new Error(res.message));
      return res.body !== undefined ? res.body : res;
    }
    // 旧形式 { code, msg, data } にも対応
    if (res.code !== undefined && res.code !== 200) {
      return Promise.reject(new Error(res.msg));
    }
    return res.data !== undefined ? res.data : res;
  },
  (error) => {
    console.error('API Error:', error.message);
    return Promise.reject(error);
  },
);
```

## API モジュール一覧

### 全モジュールが本物のHTTP呼び出しを実行

| ファイル | 関数 | HTTP |
|---------|------|------|
| `dorm.js` | `getDorms(params)` | `GET /api/dorms` |
| | `addDorm(payload)` | `POST /api/dorms` |
| | `updateDorm(id, payload)` | `PUT /api/dorms/{id}` |
| | `removeDorm(id)` | `DELETE /api/dorms/{id}` |
| | `getDorm(id)` | `GET /api/dorms/{id}` |
| `room.js` | `getRooms(params)` | `GET /api/rooms` |
| | `addRoom(payload)` | `POST /api/rooms` |
| | `updateRoom(id, payload)` | `PUT /api/rooms/{id}` |
| | `removeRoom(id)` | `DELETE /api/rooms/{id}` |
| | `getRoom(id)` | `GET /api/rooms/{id}` |
| `users.js` | `getEmployees(params)` | `GET /api/employees` |
| _(社員管理)_ | `addEmployee(payload)` | `POST /api/employees` |
| | `updateEmployee(id, payload)` | `PUT /api/employees/{id}` |
| | `removeEmployee(id)` | `DELETE /api/employees/{id}` |
| `checkin.js` | `getHistories(params)` | `GET /api/histories` |
| _(入居履歴)_ | `addHistory(payload)` | `POST /api/histories` |
| | `updateHistory(id, payload)` | `PUT /api/histories/{id}` |
| | `removeHistory(id)` | `DELETE /api/histories/{id}` |
| | `getHistoryChangelog(id)` | `GET /api/histories/{id}/changelog` |
| `checkout.js` | `getFees(params)` | `GET /api/fees` |
| _(寮費)_ | `calcFee(payload)` | `POST /api/fees/calc` |
| | `exportFees(params)` | `GET /api/fees/export` |
| `common.js` | `getCalendarData(params)` | `GET /api/calendar` |
| | `login(username, password)` | `POST /api/auth/login` |
| | `getDepartments()` | `GET /api/departments` |
| | `addDepartment(payload)` | `POST /api/departments` |
| | `importCsv(formData)` | `POST /api/import/csv` |
| | `exportCsv(resource, params)` | `GET /api/export/{resource}` |
| | `getAuditLogs(params)` | `GET /api/audit-logs` |
| | `getSettings()` | `GET /api/settings` |
| | `updateSettings(payload)` | `PUT /api/settings` |
| | `getRoles()` | `GET /api/settings/roles` |
| | `addRole(payload)` | `POST /api/settings/roles` |

## 統一レスポンス形式

```json
{
  "error": 0,
  "message": "ok",
  "body": { ... },
  "success": true
}
```

| コード | 意味 |
|--------|------|
| 0 | 成功 |
| 400 | パラメータエラー |
| 401 | 認証失敗 |
| 403 | 権限不足 |
| 404 | リソース未検出 |
| 409 | 競合（重複データ） |
| 500 | サーバーエラー |

## 楽観ロック対応

version カラムを持つリソースの更新APIは、リクエストボディに `version` フィールドを含める：

| リソース | version送信 | 実装状況 |
|---------|------------|---------|
| `PUT /api/histories/{id}` | ✅ 送信 | `Checkin.vue` doCheckout/onSubmit |
| `PUT /api/employees/{id}` | ❌ 未送信 | **`Users.vue` 未対応 — 要修正** |

## API設計ドキュメント対比（docxxsj 8_API规范.md）

| docxxsj エンドポイント | 実装 | ファイル |
|----------------------|------|---------|
| `GET /api/calendar` | ✅ | `common.js` getCalendarData |
| `GET/POST/PUT/DELETE /api/dorms` | ✅ | `dorm.js` |
| `GET/POST/PUT/DELETE /api/rooms` | ✅ | `room.js` |
| `GET/POST/PUT/DELETE /api/histories` | ✅ | `checkin.js` |
| `GET /api/histories/{id}/changelog` | ✅ 定義のみ | `checkin.js`（UI未実装） |
| `GET/POST/PUT/DELETE /api/employees` | ✅ | `users.js` |
| `GET/POST/PUT /api/departments` | ✅ | `common.js` |
| `GET/POST /api/fees` / `POST /api/fees/calc` | ✅ | `checkout.js` |
| `POST /api/import/csv` | ✅ | `common.js` |
| `GET /api/export/{resource}` | ✅ | `common.js` |
| `GET/POST /api/settings/roles` | ✅ 定義のみ | `common.js`（UI未実装） |
| `GET /api/settings/params` / `PUT` | ✅ | `common.js` |
| `GET /api/audit-logs` | ✅ 定義のみ | `common.js`（UI未実装） |
| `POST /api/auth/login` | ✅ | `common.js` login |

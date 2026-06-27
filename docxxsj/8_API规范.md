# API 仕様（概要）

> **更新日：2026年6月22日**
> **ベース：寮管理システム 要件定義書（詳細版）**

## 設計方針
- REST形式
- JSONレスポンス
- すべてのAPIは統一レスポンス形式に従う

## 認証
- JWT Bearer Token を使用する。
- すべての API は Header に `Authorization: Bearer <token>` を含める。

## レスポンス形式
- 統一 JSON レスポンス：`{ "error": 0, "message": "ok", "body": {...}, "success": true }`
- エラー時は 0 以外の error コードを返す。

## エラーコード
| コード | 意味 |
|--------|------|
| 0 | 成功 |
| 400 | パラメータエラー |
| 401 | 認証失敗 |
| 403 | 権限不足 |
| 404 | リソース未検出 |
| 409 | 競合（重複データ） |
| 500 | サーバーエラー |

## エンドポイント一覧

### 認証
- `POST /api/auth/login` - ログイン（パラメータ：username, password）

### カレンダー画面（中核API）
- `GET /api/calendar?region=&year=&month=` - 寮割カレンダー一覧取得

### 寮管理 Dorms
- `GET /api/dorms?page=&size=&type=&region=&keyword=`
- `GET /api/dorms/{id}`
- `POST /api/dorms` - 作成（パラメータ：name, address, type, region, layout, managerId, notes）
- `PUT /api/dorms/{id}`
- `DELETE /api/dorms/{id}` - 論理削除

### 部屋管理 Rooms
- `GET /api/rooms?page=&size=&dormId=&capacity=`
- `GET /api/rooms/{id}`
- `POST /api/rooms` - 作成（パラメータ：dormId, name, area, capacity）
- `PUT /api/rooms/{id}`
- `DELETE /api/rooms/{id}` - 論理削除

### 入居履歴管理 Histories
- `GET /api/histories?page=&size=&dormId=&employeeId=&year=&month=`
- `GET /api/histories/{id}`
- `POST /api/histories` - 入居登録（重複チェック・性別チェック実施）
- `PUT /api/histories/{id}` - 更新（リクエストボディに version を含める）
- `DELETE /api/histories/{id}` - 論理削除
- `GET /api/histories/{id}/changelog` - 変更履歴取得

### 社員管理 Employees
- `GET /api/employees?page=&size=&name=&department=`
- `GET /api/employees/{id}`
- `POST /api/employees`
- `PUT /api/employees/{id}` - 更新（リクエストボディに version を含める）
- `DELETE /api/employees/{id}` - 論理削除

### 所属マスタ Departments
- `GET /api/departments`
- `POST /api/departments`
- `PUT /api/departments/{id}`

### 寮費管理 Fees
- `GET /api/fees?page=&size=&dormId=&year=&month=&employeeId=`
- `POST /api/fees/calc` - 該当月の寮費を日割り計算（パラメータ：employeeId, year, month）
- `GET /api/fees/export?year=&month=&dormId=` - CSVエクスポート

### CSV入出力
- `POST /api/import/csv` - CSVインポート（multipart/form-data）
- `GET /api/export/{resource}?year=&month=&dormId=` - CSVエクスポート

### システム設定
- `GET /api/settings/roles`
- `POST /api/settings/roles`
- `GET /api/settings/params`
- `PUT /api/settings/params/{key}`
- `GET /api/audit-logs?page=&size=&action=&targetType=`

## ページングとフィルタ
- ページングは `page`、`size` パラメータを使用し、`total` と `items` を返す。

## セキュリティ推奨
- すべての写操作（POST/PUT/DELETE）は 200/201 を返し、最新リソースデータを併せて返却する。
- 楽観ロック対象の更新APIはリクエストボディに `version` フィールドを含めること。
- エクスポート系 API は権限チェックを行う。

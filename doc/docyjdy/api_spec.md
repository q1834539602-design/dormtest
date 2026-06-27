# 接口设计（API Spec）

说明：所有接口基于 REST 规范，返回统一包装：`{ code, message, data }`。分页统一使用 `page`、`size` 参数，返回 `total` 与 `items`。

## 设计方針
- REST形式
- JSONレスポンス
- すべてのAPIは統一レスポンス形式 `{ code, message, data }` に従う

---

## 1. 認証

### ログイン
- **POST** `/api/auth/login`
- パラメータ：`{ username, password }`
- 戻り値：`{ token, user }`

---

## 2. カレンダー画面（中核API）

### 寮割カレンダー一覧取得
- **GET** `/api/calendar?region=&year=&month=`
- パラメータ：
  - `region`：地域（東京／大阪／名古屋／その他）
  - `year`：対象年
  - `month`：対象月
- 戻り値：各寮の入居状況（日単位のカレンダーデータ）
- 説明：地域・月を指定して寮情報を取得する。カレンダー画面のメインデータAPI。

---

## 3. 寮管理 Dorms

- **GET** `/api/dorms?page=&size=&type=&region=&location=`
  - 戻り値：`{ total, items: [ { id, name, address, type, region, roomsCount, managerName, notes } ] }`
- **POST** `/api/dorms`
  - パラメータ：`{ name, address, type, region, roomsCount, managerId, notes }`
- **GET** `/api/dorms/:id`
- **PUT** `/api/dorms/:id`
- **DELETE** `/api/dorms/:id`

---

## 4. 部屋管理 Rooms

- **GET** `/api/rooms?page=&size=&dormId=&capacity=&status=`
- **POST** `/api/rooms`
  - パラメータ：`{ dormId, name, area, capacity }`
- **GET** `/api/rooms/:id`
- **PUT** `/api/rooms/:id`
- **DELETE** `/api/rooms/:id`

---

## 5. 入居履歴管理（入退寮）

### 入居履歴一覧
- **GET** `/api/histories?page=&size=&dormId=&employeeId=&status=&year=&month=`
- 説明：月単位でフィルタ可能。カレンダー画面のデータソース。

### 入居登録
- **POST** `/api/histories`
  - パラメータ：`{ employeeId, dormId, roomId, moveInDate, moveOutDate, reason }`
  - 説明：入居情報を登録する。バリデーション（重複チェック・性別チェック）を実施。

### 入居更新
- **PUT** `/api/histories/:id`
  - パラメータ：`{ moveInDate, moveOutDate, reason }`
  - 説明：更新時に楽観ロック（version）チェックを実施。

### 入居削除
- **DELETE** `/api/histories/:id`

---

## 6. 社員管理 Employees

- **GET** `/api/employees?page=&size=&name=&department=`
  - 戻り値：`{ total, items: [ { id, name, gender, department, employeeType, firstUseDate } ] }`
- **POST** `/api/employees`
- **GET** `/api/employees/:id`
- **PUT** `/api/employees/:id`
- **DELETE** `/api/employees/:id`

---

## 7. 寮費管理 Fees

- **GET** `/api/fees?page=&size=&dormId=&year=&month=&employeeId=`
- **POST** `/api/fees/calc`
  - パラメータ：`{ employeeId, year, month }`
  - 説明：該当月の寮費を日割り計算。計算式：`利用日数 × 単価`
- **GET** `/api/fees/export?year=&month=&dormId=`

---

## 8. 所属マスタ

- **GET** `/api/departments`
- **POST** `/api/departments`
- **PUT** `/api/departments/:id`

---

## 9. CSV入出力

### CSVインポート
- **POST** `/api/import/csv`
  - パラメータ：`multipart/form-data（CSVファイル）`
  - 説明：Excel/CSVからのデータ移行。一時テーブル格納→バリデーション→本登録。

### CSVエクスポート
- **GET** `/api/export/{resource}?year=&month=&dormId=`
  - 説明：寮費や履歴をCSVとして出力。

---

## 10. 変更履歴

- **GET** `/api/histories/:id/changelog`
  - 戻り値：変更前データ、変更後データ、更新日時のリスト

---

## 注意事项
- すべての写操作（POST/PUT/DELETE）は 200/201 を返し、最新リソースデータを併せて返却する。
- エラーコードは統一フォーマットで返却し、フロントエンドで一貫したエラー表示を行う。
- 楽観ロック対象の更新APIはリクエストボディに `version` フィールドを含めること。

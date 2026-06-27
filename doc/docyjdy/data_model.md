# 数据模型（表结构）

说明：下面给出关键业务表的建议结构。データは将来拡張を考慮し、正規化した構造で管理する。
日付型はすべて「DATE型」とし、時刻は扱わない。

## dorms（寮）
- id (bigint, PK)
- name (varchar) - 寮名称
- address (varchar) - 住所
- type (enum: male, female) - 寮種別（男性寮／女性寮）
- region (varchar) - 地域（東京／大阪／名古屋／その他）
- layout (varchar) - 間取り（例：3DK）
- manager_id (bigint, FK -> employees.id, nullable) - 責任者
- notes (text)
- created_at, updated_at

## rooms（部屋）
- id (bigint, PK)
- dorm_id (bigint, FK -> dorms.id)
- name (varchar) - 部屋名称（例：洋室／手前洋室）
- area (decimal) - 部屋面積（㎡）
- capacity (int) - 定員（原則1名）
- created_at, updated_at

## employees（社員／入居者マスタ）
- id (bigint, PK)
- name (varchar) - 氏名
- gender (enum: male, female)
- department_id (bigint, FK -> departments.id) - 所属
- employee_type (enum: japanese, chinese) - 日本社員／中国出張社員
- first_dorm_use_date (date, nullable) - 初めて寮を使用した日（日本社員のみ）
- phone (varchar)
- email (varchar)
- notes (text)
- version (int) - 楽観ロック用
- created_at, updated_at
- deleted_at (datetime, nullable) - 論理削除

## departments（所属マスタ）
- id (bigint, PK)
- name (varchar) - 所属名称
- created_at, updated_at

## residence_history（入居履歴）← 業務の中核テーブル
- id (bigint, PK)
- employee_id (bigint, FK -> employees.id)
- dorm_id (bigint, FK -> dorms.id)
- room_id (bigint, FK -> rooms.id)
- move_in_date (date) - 入寮日（開始日）
- move_out_date (date, nullable) - 退寮日（終了日、NULL=無期限）
- move_out_reason (varchar, nullable) - 退寮理由
- version (int) - 楽観ロック用
- created_at, updated_at
- deleted_at (datetime, nullable) - 論理削除

## fees（寮費记录）
- id (bigint, PK)
- employee_id (bigint, FK -> employees.id)
- dorm_id (bigint, FK -> dorms.id)
- room_id (bigint, FK -> rooms.id)
- target_year (int) - 対象年
- target_month (int) - 対象月
- days_used (int) - 利用日数
- unit_price (decimal) - 単価
- amount (decimal) - 算出金額（利用日数 × 単価）
- status (enum: provisional, confirmed) - 確定ステータス
- created_at, updated_at

## change_log（変更履歴）
- id (bigint, PK)
- table_name (varchar) - 対象テーブル
- record_id (bigint) - 対象レコードID
- field_name (varchar) - 変更フィールド
- old_value (text) - 変更前データ
- new_value (text) - 変更後データ
- changed_by (bigint, FK -> users.id)
- changed_at (datetime) - 更新日時

## users（システム用户）
- id (bigint, PK)
- username (varchar)
- password_hash (varchar)
- real_name (varchar)
- role (varchar)
- status (enum: active, inactive)
- created_at, updated_at

## 備品管理（拡張用、将来追加予定）
- fixtures (id, name, type) - 備品マスタ
- room_fixtures (id, room_id, fixture_id, status) - 部屋別備品
- fixture_storage (id, fixture_id, location, status) - 備品保管

## 日用品費（拡張用、将来追加予定）
- utility_costs (id, room_id, year, month, amount) - 部屋単位・月単位

## 索引建議
- `residence_history`：`(employee_id)`、`(dorm_id, room_id)`、`(move_in_date, move_out_date)` に索引
- `fees`：`(employee_id, target_year, target_month)` に複合索引
- `change_log`：`(table_name, record_id)` に索引
- `dorms`：`(region)` に索引（地域フィルタ用）

# 前端组件与路由清单

## 设计方針
本システムの中心となる画面は**「寮割カレンダー画面」**である。
この画面はExcelの寮割表を踏襲しつつ、視覚的なカレンダー表示とリアルタイムな整合性チェックを提供する。

---

## 路由表（示例）
- `/login` -> `views/Login.vue` - ログイン画面
- `/calendar` -> `views/Calendar.vue` - **寮割カレンダー画面（メイン画面）**
- `/dorms` -> `views/Dorms/List.vue` - 寮管理一覧
- `/dorms/:id` -> `views/Dorms/Detail.vue` - 寮詳細
- `/rooms` -> `views/Rooms/List.vue` - 部屋管理一覧
- `/employees` -> `views/Employees/List.vue` - 社員管理一覧
- `/histories` -> `views/Histories/List.vue` - 入居履歴一覧
- `/fees` -> `views/Fees/List.vue` - 寮費管理
- `/settings` -> `views/Settings/*` - システム設定

---

## ページ詳細

### 寮割カレンダー画面 `/calendar`（中核画面）

#### 画面構成
1. **地域フィルタ** - ドロップダウンで地域を選択（東京／大阪／名古屋／その他／すべて）
2. **月切替ボタン** - 「←」前月、「→」翌月、現在年月表示
3. **検索ボックス** - 氏名で部分一致検索
4. **カレンダーテーブル** - 寮ごとに行を表示、日付ごとに入居状況をセル表示

#### カレンダーテーブルの行構成
| 寮名 | 入居者氏名 | ★ | 所属 | 部屋名 | 1日 | 2日 | ... | 月末 |
|------|-----------|----|------|--------|-----|-----|-----|------|

#### 色表示ルール
- **黄色**：入居中（入寮日 <= 対象日 かつ (退寮日 NULL または 退寮日 >= 対象日)）
- **赤色**：制約違反（同一部屋・同一期間に複数入居）
- **白色**：空き

#### インタラクション
- 月切替：ボタン操作で前月・翌月へ遷移、年跨ぎ自動対応
- 地域フィルタ：選択した地域の寮のみ表示
- 検索：氏名部分一致
- ソート：寮名昇順
- エラーセルにホバーでツールチップ表示

---

## 组件清单与说明

### カレンダー関連（優先度高）

#### `DormCalendar`（新規）
- 説明：寮割カレンダー全体を制御するコンテナコンポーネント
- Props：`region`, `year`, `month`
- 子コンポーネント：`CalendarHeader`、`CalendarTable`、`DormRow`

#### `CalendarHeader`（新規）
- 説明：地域フィルタ、月切替ボタン、検索ボックスを含むヘッダー
- Events：`@region-change`, `@month-change`, `@search`

#### `CalendarTable`（新規）
- 説明：カレンダーテーブル本体
- Props：`data`, `year`, `month`
- 機能：日付ヘッダー自動生成、色表示、エラーハイライト

#### `DormRow`（新規）
- 説明：寮ごとに行を表示、入居者カルテット（氏名・★・所属・部屋名）+ 日付セル
- Props：`dorm`, `residents`, `year`, `month`

#### `ResidentCell`（新規）
- 説明：日付セル。入居状況に応じて色を表示
- Props：`date`, `isOccupied`, `isError`
- 機能：エラー時ツールチップ表示

### 汎用コンポーネント（既存）

#### `BaseTable`
- 支持 `columns` 配置、`data`、分页事件、selection-change 事件

#### `SearchPanel`
- 接收字段配置，输出 `onSearch` 事件

#### `EntityDialog`
- Props：`visible, mode('create'|'edit'), model`
- Emit：`save, cancel`

#### `Uploader`
- 封装 Element Plus `el-upload` 用于文件上传，支持回显与进度

#### `Confirm`
- 统一确认弹窗封装

---

## 组件实现规范
- 采用 `<script setup>` 与 Composition API，样式使用 `scoped` + CSS 变量（Design Tokens）。
- 组件目录应包含 `index.js` 导出、`README.md` 说明、单元测试（后续）。
- カレンダー関連コンポーネントは `components/calendar/` ディレクトリに配置。

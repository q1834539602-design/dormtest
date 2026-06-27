# UI コンポーネント設計ガイド

> **更新日：2026年6月22日**
> **ベース：寮管理システム 要件定義書（詳細版）**

## 概要
主要ページと再利用可能なコンポーネントを列挙し、フロントエンド実装とスタイルの統一を図ります。
本システムの中心となる画面は**「寮割カレンダー画面」**である。

## 技術スタック
- フレームワーク：Vue 3 + Vite
- UI ライブラリ：Element Plus
- 状態管理：Pinia
- HTTP クライアント：Axios

## ルート一覧
| パス | ページ | 説明 |
|------|--------|------|
| `/login` | Login.vue | ログイン画面 |
| `/calendar` | Calendar.vue | **寮割カレンダー画面（メイン画面）** |
| `/dorms` | Dorms/List.vue | 寮管理一覧 |
| `/dorms/:id` | Dorms/Detail.vue | 寮詳細 |
| `/rooms` | Rooms/List.vue | 部屋管理一覧 |
| `/employees` | Employees/List.vue | 社員管理一覧 |
| `/histories` | Histories/List.vue | 入居履歴一覧 |
| `/fees` | Fees/List.vue | 寮費管理 |
| `/settings` | Settings/* | システム設定 |

## カレンダー関連コンポーネント（優先度高）

### DormCalendar（新規）
- 説明：寮割カレンダー全体を制御するコンテナコンポーネント
- Props：`region`, `year`, `month`
- 子コンポーネント：`CalendarHeader`、`CalendarTable`、`DormRow`

### CalendarHeader（新規）
- 説明：地域フィルタ、月切替ボタン、検索ボックスを含むヘッダー
- Events：`@region-change`, `@month-change`, `@search`

### CalendarTable（新規）
- 説明：カレンダーテーブル本体
- Props：`data`, `year`, `month`
- 機能：日付ヘッダー自動生成（28〜31日）、色表示、エラーハイライト

### DormRow（新規）
- 説明：寮ごとに行を表示、入居者カルテット（氏名・★・所属・部屋名）+ 日付セル
- Props：`dorm`, `residents`, `year`, `month`

### ResidentCell（新規）
- 説明：日付セル。入居状況に応じて色を表示
- Props：`date`, `isOccupied`, `isError`
- 機能：エラー時ツールチップ表示

## カレンダーテーブルの行構成
| 寮名 | 入居者氏名 | ★ | 所属 | 部屋名 | 1日 | 2日 | ... | 月末 |

## 色表示ルール
| 色 | 意味 | 条件 |
|----|------|------|
| **黄色** | 入居中 | 入寮日 <= 対象日 かつ (退寮日 NULL または 退寮日 >= 対象日) |
| **赤色** | 制約違反 | 同一部屋・同一期間に複数入居 |
| **白色** | 空き | 上記以外 |

## グローバルコンポーネント
- ページヘッダー（ユーザーメニュー含む）
- サイドナビゲーション
- `BaseTable` - 共通テーブル（ページング、ソート、列設定、選択）
- `SearchPanel` - 統一検索フィルタ
- `EntityDialog` - 新規/編集汎用モーダル（Props: visible, mode, model / Emit: save, cancel）
- `Uploader` - ファイルアップロード（CSV取込用）
- `Confirm` - 確認モーダル

## ページと主要コンポーネントの対応
| ページ | 主要コンポーネント |
|--------|-------------------|
| ログイン `/login` | LoginForm |
| カレンダー `/calendar` | DormCalendar, CalendarHeader, CalendarTable, DormRow, ResidentCell |
| 寮管理 `/dorms` | BaseTable, EntityDialog, SearchPanel |
| 部屋管理 `/rooms` | BaseTable, EntityDialog, SearchPanel |
| 社員管理 `/employees` | BaseTable, EntityDialog, SearchPanel |
| 入居履歴 `/histories` | BaseTable, EntityDialog, SearchPanel |
| 寮費 `/fees` | BaseTable, SearchPanel |
| 設定 `/settings` | BaseTable, EntityDialog, Uploader |

## インタラクション
- カレンダー：月切替（←前月/→翌月、年跨ぎ対応）、地域フィルタ、氏名検索、寮名ソート
- 一覧：ページング、フィルタ、ソート
- CRUD操作：EntityDialog で新規/編集、Confirm で削除確認
- エラー表示：制約違反セルは赤背景+ツールチップ

## スタイルとアクセシビリティ
- レスポンシブレイアウトを採用（PC優先）
- フォーム要素はキーボード操作とスクリーンリーダーに対応

## コンポーネント実装規範
- 采用 `<script setup>` 与 Composition API
- 样式使用 `scoped` + CSS 变量
- カレンダー関連コンポーネントは `components/calendar/` ディレクトリに配置

# Task.md

## ステータス凡例
- `完了` — 実装・テスト済み
- `未着手` — まだ着手していない
- `進行中` — 現在作業中

---

## 実装済みタスク

| # | タスク | ステータス | 備考 |
|---|---|---|---|
| 1 | Next.js 15 プロジェクト初期化（TypeScript + Tailwind） | 完了 | |
| 2 | Drizzle スキーマ定義（`lib/db/schema.ts`） | 完了 | users / courses / sections / lessons / enrollments / lesson_progress |
| 3 | Turso (libSQL) 接続設定（`lib/db/index.ts`, `drizzle.config.ts`） | 完了 | |
| 4 | better-auth セットアップ（`lib/auth.ts`, `lib/auth-client.ts`） | 完了 | email/password 認証、admin ロール対応 |
| 5 | 認証 API ルート（`app/api/auth/[...all]/route.ts`） | 完了 | |
| 6 | ログイン・登録ページ（`app/(auth)/login`, `app/(auth)/register`） | 完了 | |
| 7 | middleware によるルート保護（未ログイン→`/login`、非admin→`/courses`） | 完了 | |
| 8 | コース一覧 API（`GET /api/courses`） | 完了 | 公開コースのみ返す |
| 9 | コース詳細 API（`GET /api/courses/[courseId]`） | 完了 | セクション・レッスン・進捗を含む |
| 10 | 受講登録 API（`POST /api/courses/[courseId]/enroll`） | 完了 | 重複登録は INSERT しない |
| 11 | レッスン完了 API（`POST /api/lessons/[lessonId]/complete`） | 完了 | 重複完了は INSERT しない |
| 12 | 管理者 API — コース CRUD（`/api/admin/courses`） | 完了 | admin ロールのみアクセス可 |
| 13 | 管理者 API — セクション CRUD（`/api/admin/courses/[courseId]/sections`） | 完了 | |
| 14 | 管理者 API — レッスン CRUD（`/api/admin/courses/[courseId]/sections/[sectionId]/lessons`） | 完了 | |
| 15 | コース一覧ページ（`app/(student)/courses/page.tsx`） | 完了 | |
| 16 | コース詳細ページ（`app/(student)/courses/[courseId]/page.tsx`） | 完了 | カリキュラム表示・受講登録ボタン・進捗バー |
| 17 | 動画視聴ページ（`app/(student)/courses/[courseId]/lessons/[lessonId]/page.tsx`） | 完了 | YouTube IFrame 埋め込み |
| 18 | 進捗管理 UI（チェックマーク・進捗バー） | 完了 | `components/progress-bar.tsx`, `components/lesson-list.tsx` |
| 19 | 管理 CMS（コース・セクション・レッスン管理画面） | 完了 | `app/(admin)/admin/` |
| 20 | ナビバー（`components/navbar.tsx`） | 完了 | ログアウト・管理画面リンク |
| 21 | Vitest セットアップ（`vitest.config.ts`, `tests/setup.ts`） | 完了 | |
| 22 | テストファクトリ（`tests/factories.ts`） | 完了 | |
| 23 | ユニットテスト — `generateId`（`tests/unit/utils.test.ts`） | 完了 | 2件合格 |
| 24 | API テスト — `GET /api/courses`（`tests/api/courses.test.ts`） | 完了 | 2件合格 |
| 25 | API テスト — enroll（`tests/api/enroll.test.ts`） | 完了 | 3件合格 |
| 26 | API テスト — complete（`tests/api/complete.test.ts`） | 完了 | 4件合格 |
| 27 | API テスト — admin courses（`tests/api/admin-courses.test.ts`） | 完了 | 7件合格 |

---

## 未着手タスク

| # | タスク | ステータス | 備考 |
|---|---|---|---|
| 28 | Stripe 決済連携 | 完了 | `course.price` + `enrollment.paidAt` 追加、Checkout/Webhook 実装 |
| 29 | 管理者ユーザーの初期設定手順 | 完了 | `scripts/set-admin.ts` + `npm run set-admin -- <email>` |
| 30 | 本番環境デプロイ（Vercel + Turso） | 完了 | `.env.example`・README デプロイ手順・tsconfig tests 除外 |
| 31 | 管理者 API — コース単件取得（`GET /api/admin/courses/[courseId]`） | 完了 | 編集ページの初期データ取得に使用 |
| 32 | Google OAuth 認証（`lib/auth.ts` + ログイン・登録ページ） | 完了 | better-auth socialProviders、Google ボタン追加 |
| 33 | セクション・レッスン・コース削除機能 | 完了 | DELETE API 追加、編集ページに削除ボタン追加、保存完了メッセージ追加 |
| 34 | 管理画面 UI リニューアル（2カラムレイアウト） | 完了 | サイドバー追加、スラッグフィールド追加、未保存インジケーター、セクション追加UIを改善 |
| 35 | サムネイル画像アップロード（Vercel Blob） | 完了 | `POST /api/admin/upload`、管理画面にファイル選択UI追加 |

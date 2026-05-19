# My OEN Video Platform

Next.js 15 + Turso (libSQL) + Drizzle ORM + better-auth で構築した動画学習プラットフォームです。

## ローカル開発

```bash
# 依存関係のインストール
npm install

# .env.local を作成して環境変数を設定
cp .env.example .env.local
# → .env.local を編集して各値を入力する

# DB スキーマを Turso に適用
npm run db:push

# 開発サーバー起動
npm run dev
```

http://localhost:3000 で確認できます。

## 環境変数

`.env.example` を参照してください。本番では以下の点に注意:

| 変数 | 説明 |
|---|---|
| `TURSO_DATABASE_URL` | Turso の DB URL (`turso db show <name> --url`) |
| `TURSO_AUTH_TOKEN` | Turso の認証トークン (`turso db tokens create <name>`) |
| `BETTER_AUTH_SECRET` | 32文字以上のランダム文字列 (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | 本番 URL（例: `https://your-app.vercel.app`） |
| `NEXT_PUBLIC_APP_URL` | 本番 URL（`BETTER_AUTH_URL` と同じ値） |

## Vercel + Turso へのデプロイ

### 1. Turso データベースを作成する

```bash
# Turso CLI のインストール
brew install tursodatabase/tap/turso

# ログイン
turso auth login

# DB 作成（リージョンは nrt = 東京）
turso db create my-oen-video-platform --location nrt

# URL と認証トークンを確認
turso db show my-oen-video-platform --url
turso db tokens create my-oen-video-platform
```

### 2. DB スキーマを本番 Turso に適用する

`.env.local` に本番の Turso 認証情報を設定した状態で:

```bash
npm run db:push
```

### 3. 管理者ユーザーを作成する

1. `/register` でアカウントを登録する
2. `npm run set-admin` で role を `admin` に昇格させる:

```bash
# .env.local に本番の Turso 認証情報が設定されている状態で実行
npm run set-admin -- your@email.com
# → Done: your@email.com is now admin
```

ローカル開発環境でも同様に使用できます。

### 4. Vercel にデプロイする

```bash
# Vercel CLI のインストール（未インストールの場合）
npm i -g vercel

# デプロイ（初回は対話形式でプロジェクト設定）
vercel

# 本番デプロイ
vercel --prod
```

または [Vercel ダッシュボード](https://vercel.com/new) から GitHub リポジトリを連携してデプロイします。

### 5. Vercel に環境変数を設定する

Vercel ダッシュボード → Project → Settings → Environment Variables で以下を設定:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL` = `https://your-app.vercel.app`
- `NEXT_PUBLIC_APP_URL` = `https://your-app.vercel.app`

## テスト

```bash
# 全テスト実行
npm test

# ウォッチモード
npm run test:watch

# カバレッジ
npm run test:coverage
```

## 技術スタック

- **Framework**: Next.js 15 (App Router)
- **Database**: Turso (libSQL / SQLite)
- **ORM**: Drizzle ORM
- **Auth**: better-auth
- **Styling**: Tailwind CSS v4
- **Testing**: Vitest

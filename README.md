# Sowers Sports Club 練習レビューアプリ

保護者がスマホで練習レビューを送信し、管理者だけが集計を確認できるWebアプリです。

## URL構成

- 保護者用：`/review`
- 管理者用：`/admin`

## 機能

- 保護者が参加日をカレンダーで選択
- 競技をプルダウンまたはボタンで選択
- 1〜5点でレビュー
- 任意で子ども名・保護者名・コメント入力
- Supabaseにレビュー保存
- 管理者メールアドレス＋パスワードでログイン
- 日付別、競技別、名前・コメント検索
- 個別レビュー一覧
- 項目別平均
- 総合平均
- 低評価レビュー抽出

## 1. Supabase設定

1. Supabaseで新規プロジェクトを作成
2. `supabase_schema.sql` の内容を Supabase Dashboard > SQL Editor に貼り付けて実行
3. Supabase Dashboard > Authentication > Users で管理者ユーザーを作成
4. 作成した管理者ユーザーの UUID をコピー
5. SQL Editorで以下を実行

```sql
insert into public.admin_users (user_id) values ('ここに管理者ユーザーのUUID');
```

## 2. 環境変数

`.env.example` を `.env.local` にコピーして、Supabaseの値を入れてください。

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Supabase Dashboard > Project Settings > API から確認できます。

## 3. ローカルで確認

```bash
npm install
npm run dev
```

ブラウザで以下を開きます。

- http://localhost:5173/review
- http://localhost:5173/admin

## 4. Vercelで公開

1. このプロジェクトをGitHubにアップロード
2. Vercelで `Add New Project` からGitHubリポジトリを選択
3. Environment Variables に以下を追加
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

## 5. 保護者への案内文

本日はSowers Sports Clubにご参加いただきありがとうございました！
今後の練習改善のため、1分ほどのレビューにご協力ください。

▼レビューはこちら
https://公開URL/review

回答内容は管理者のみ確認します。

## 注意

- 保護者には `/review` のURLだけ送ってください。
- 管理者は `/admin` からログインします。
- 管理者アカウントを作りすぎると閲覧できる人が増えるため、最初は代表者・責任者だけにしてください。

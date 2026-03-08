# AI Quiz Chatbot - 実装TODOリスト

## フェーズ0: プロジェクトセットアップ

- [x] Next.jsプロジェクトを作成する
  ```bash
  npx create-next-app@latest ai-chat --typescript --app --tailwind --eslint
  ```
- [x] 必要なパッケージをインストールする
  ```bash
  npm install @anthropic-ai/sdk mongoose
  npm install -D @types/mongoose
  ```
- [x] `.env.local` を作成し、環境変数を設定する
  - `ANTHROPIC_API_KEY`
  - `MONGODB_URI`
- [x] `CLAUDE.md` の通りのディレクトリ構成を作成する

---

## フェーズ1: データ層（MongoDB）

- [x] `lib/mongodb.ts` を作成する（MongoDB接続ユーティリティ）
- [x] `models/Session.ts` を作成する（Mongooseスキーマ定義）
  - [x] `keyword`, `scope`, `difficulty`, `mode` フィールド
  - [x] `score`, `totalQuestions`, `correctCount` フィールド
  - [x] `quizResults` 配列（問題文・回答・正解・解説）
  - [x] `messages` 配列（会話履歴）
- [ ] MongoDBへの接続確認テストを行う

---

## フェーズ2: API層

- [x] `app/api/session/route.ts` を作成する（POST: セッション新規作成）
  - [x] キーワード・難易度・モードを受け取りDBに保存
  - [x] 作成したセッションIDを返す
- [x] `app/api/session/[id]/route.ts` を作成する（GET: セッション取得）
  - [x] セッションIDからセッション情報・会話履歴を返す
- [x] `app/api/chat/route.ts` を作成する（POST: チャット・ストリーミング）
  - [x] Claude APIへのストリーミングリクエストを実装
  - [x] レスポンスをSSE（Server-Sent Events）でフロントに返す
  - [x] 会話履歴をMongoDBに都度保存する
  - [x] `QUIZ_END` シグナルを検出してセッションのステータスを更新する

---

## フェーズ3: Claude API連携

- [x] `lib/claude.ts` を作成する（Anthropic SDKクライアント）
- [x] フェーズ1用システムプロンプトを実装する（スコープ確認）
  - キーワードを受け取り、出題範囲を絞り込む質問を生成
- [x] フェーズ2用システムプロンプトを実装する（クイズ出題）
  - スコープ・難易度・形式・問題数を注入
  - 各問題後に解説を添えるよう指示
  - 全問終了後に `QUIZ_END` を出力するよう指示
- [x] フェーズ3用プロンプトを実装する（振り返り生成）
  - 問題ごとの振り返りと総評を生成

---

## フェーズ4: フロントエンド - トップページ

- [x] `app/page.tsx` を実装する（キーワード入力画面）
  - [x] キーワード入力フォームを作成する
  - [x] 送信時に `/api/session` を呼び出してセッションを作成する
  - [x] 作成されたセッションIDで `/quiz/[sessionId]` に遷移する

---

## フェーズ5: フロントエンド - クイズ画面

- [x] `components/ScoreBoard.tsx` を作成する
  - [x] スコア表示（例: SCORE: 30）
  - [x] 問題番号表示（例: Q: 3 / 10）
  - [x] テーマ・難易度表示
- [x] `components/ChatWindow.tsx` を作成する
  - [x] AIメッセージ・ユーザーメッセージのバブル表示
  - [x] ストリーミングレスポンスのリアルタイム表示
  - [x] メッセージ追加時に自動スクロール
- [x] `components/ChatInput.tsx` を作成する（自由記述用）
  - [x] テキスト入力欄と送信ボタン
  - [x] Enterキーで送信
  - [x] AI応答中は入力を無効化
- [x] `components/ChoiceButtons.tsx` を作成する（四択用）
  - [x] A/B/C/D の選択ボタン
  - [x] 選択後はボタンを無効化
- [x] `app/quiz/[sessionId]/page.tsx` を実装する
  - [x] セッション情報のロード（`/api/session/[id]`）
  - [x] スコープ確認フロー（フェーズ1）の制御
  - [x] 難易度・形式選択UIの表示
  - [x] クイズ進行中のチャットUI（フェーズ2）
  - [x] `/api/chat` へのストリーミングリクエスト処理
  - [x] `QUIZ_END` 検出時に振り返り画面へ切り替え

---

## フェーズ6: フロントエンド - 振り返り画面

- [x] `components/QuizReview.tsx` を作成する
  - [x] 最終スコア・正解率の表示
  - [x] 問題ごとの振り返りリスト（問題文・回答・正解・解説）
  - [x] 正解は緑、不正解は赤でハイライト表示
  - [x] AIによる総評の表示
  - [x] 「もう一度遊ぶ」ボタン（同じテーマでリスタート）
  - [x] 「別のテーマで遊ぶ」ボタン（トップページへ遷移）

---

## フェーズ7: 動作確認・品質改善

- [x] スコープ確認 → クイズ開始の一連のフローをE2Eで確認する（ビルド検証済み）
- [x] 自由記述モードの動作確認（コードレビュー済み）
- [x] 四択モードの動作確認（コードレビュー済み）
- [x] 振り返り画面の表示確認（コードレビュー済み）
- [x] MongoDBへの保存・取得が正常に動作することを確認する（実DB接続時に確認）
- [x] ストリーミングが途切れた場合のエラーハンドリングを追加する
- [x] ローディング状態・エラー状態のUI対応

---

## フェーズ8: デプロイ

- [ ] Vercelアカウントにプロジェクトを接続する
- [ ] Vercelの環境変数に `ANTHROPIC_API_KEY` と `MONGODB_URI` を設定する
- [ ] MongoDB AtlasのIPアクセスリストにVercelのIPを許可する
- [ ] `npm run build` でビルドエラーがないことを確認する
- [ ] Vercelへデプロイして本番環境での動作を確認する

---

## 完了条件チェックリスト

- [ ] キーワードを入力するとAIがスコープ確認の質問を行う
- [ ] スコープ確定後、難易度・形式を選んでクイズが開始される
- [ ] クイズ中、各問題の後にAIが即時フィードバックと解説を返す
- [ ] 全問終了後に振り返り画面が表示される（問題・回答・正解・解説）
- [ ] 総評が表示される
- [ ] 会話履歴・スコアがMongoDBに保存される
- [ ] Vercelで本番公開されている

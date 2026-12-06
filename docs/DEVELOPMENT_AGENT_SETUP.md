# ALVISチャット連携・自律開発エージェントの初回設定

この手順は、ALVISのチャット欄から改善依頼を送り、GitHubの `development` ブランチ向けDraft Pull Request（下書きPR）を作成するための初回設定です。

## 現在の実装状態

- `agents/alvis-development-agent/worker.js`：Cloudflare Workerの処理本体。
- `agents/alvis-development-agent/wrangler.toml`：Worker名とWorkers AI binding。
- `.github/workflows/deploy-alvis-development-agent.yml`：development限定のデプロイ。
- `tests/alvis-development-agent.test.mjs`：認証、Origin、入力長、未設定時の拒否を検証。
- 現在の初期許可範囲は既存Markdownドキュメントの更新と新規テストファイルの作成のみ。アプリ本体・認証・暗号化・同期・記憶・バックアップ・デプロイ設定は変更しない。
- 変更は自動マージせずDraft PRとして提出する。人が内容とCIを確認してから取り込む。
- Workerは2026-12-06にデプロイ済み。ALVIS画面の接続パネルはv404に追加。Cloudflare Pagesの自動配信とブラウザ検証を確認する。

## GitHub Secrets（リポジトリのActions secrets）

GitHubで対象リポジトリの Settings → Secrets and variables → Actions → New repository secret を開き、次の4つを登録します。値はChatGPTやALVISのチャットへ貼らず、GitHubのSecrets欄へ直接入力してください。

| Secret名 | 用途 |
|---|---|
| `CLOUDFLARE_AUTONOMY_API_TOKEN` | 専用WorkerをデプロイするCloudflare API Token |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
| `ALVI_AGENT_API_KEY` | ALVISクライアントとWorker間の専用認証キー |
| `ALVI_AGENT_GITHUB_TOKEN` | 専用GitHub Fine-grained PAT |

### GitHub Fine-grained PATの最小権限

GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens から作成します。

- Resource owner：このリポジトリの所有者
- Repository access：Only select repositories → `doka100-ui/ALVIS-PWA` のみ
- Repository permissions：
  - Contents：Read and write
  - Pull requests：Read and write
  - Metadata：Read（通常自動付与）
- Issues、Actions、Administration、Workflows、Secrets、他リポジトリへの権限は付けない。
- 有効期限は短めに設定し、必要時に更新する。

このPATはWorkerのGitHub API操作だけに使い、ALVISのブラウザへ渡しません。

### ALVIS APIキー

十分に長いランダムな専用値を新規作成し、`ALVI_AGENT_API_KEY` としてGitHub Secretsへ登録します。GitHub PATやCloudflare API Tokenを流用しないでください。値をチャットに貼らないでください。

### Cloudflare API Token

専用Worker `alvis-development-agent` のデプロイに必要なWorkers Scriptsの編集権限と、Workers AIを利用するための必要最小限の権限を設定します。アカウント全体の全権限やBilling権限は付けません。既存の `alvis-sync` / `alvis-public-learning` WorkerやKVを変更・再利用しません。

## ALVIS画面からの利用（v404以降）
- 成長計画ページに「ALVIS 自律開発エージェント」パネルを表示する。
- 「接続を確認」はWorkerの `/health` を確認する。依頼時はALVIS専用APIキーを入力し、改善依頼の文章だけを送信する。
- APIキーはブラウザ画面の一時入力として扱い、localStorage/sessionStorage/IndexedDBへ保存しない。ALVISをロックした時とページ終了時に入力欄を消去する。
- Workerへ送信するのは入力した依頼文のみ。会話履歴・長期記憶・写真・暗号化保管庫は送らない。
- 生成された変更は `development` 向けDraft PRとして作成され、自動マージしない。現行許可範囲は既存Markdownドキュメントの更新と新規テスト作成だけ。
- 画面に表示される接続コードはユーザー自身のパスワードアプリからALVIS内へ入力する。ChatGPTへ貼らない。

## デプロイと確認

1. 4つのSecretsを保存する。
2. GitHub Actions → Deploy ALVIS development agent → Run workflow で `development` を選び実行する（または次のdevelopment更新で自動実行）。
3. 成功後、Workerの `/health` が `service: alvis-development-agent`、`baseBranch: development`、`mode: draft-pr-only` を返すことを確認する。
4. その後、ALVISチャットから送信するクライアントUI/接続設定を有効化する。現時点ではWorkerがデプロイされてもチャット連携UIが自動的に完成するわけではない。

## 安全条件

- 作業対象は `development` のみ。main、本番Pages、本番Workerへ書き込まない。
- 自動マージしない。PRは必ずDraftで作成する。
- ローカル保管庫、IndexedDB、localStorage、長期記憶、履歴、写真、Driveバックアップに触れない。
- 無料枠を維持し、Workers AIの日次上限を超える設計や有料プランへの変更を行わない。
- Secretsをログ・レスポンス・PR本文へ出力しない。
- コード変更、CI成功、Workerデプロイ、チャット接続、iPhone/iPad実機確認は別々に検証する。

## 未完了

- Secretsの登録とWorkerデプロイ。
- ALVISチャット欄からWorkerへ安全に依頼するUI/クライアントの実装。
- 初期許可範囲を超えるアプリ本体の修正は、ファイル単位の許可リスト、既存コードの読込、テスト、レビュー要件を設計してから段階的に追加する。

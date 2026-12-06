# ALVISチャット連携・自律開発エージェントの初回設定

この手順は、ALVISのチャット欄から改善依頼を送り、GitHubの `development` ブランチ向けDraft Pull Request（下書きPR）を作成するための初回設定です。

## 現在の実装状態

- `agents/alvis-development-agent/worker.js`：Cloudflare Workerの処理本体。2026-12-06デプロイ済み。
- `agents/alvis-development-agent/wrangler.toml`：Worker名とWorkers AI binding。
- `.github/workflows/deploy-alvis-development-agent.yml`：development限定のデプロイ。APIキーのCR/LFを除去してWorker Secretへ登録する。
- `assets/alvis-development-agent-client.mjs`：ALVIS画面から専用Workerへ改善依頼を送るクライアント。
- `tests/alvis-development-agent.test.mjs` と `tests/alvis-development-agent-client.test.mjs`：Worker認証、Origin、入力長、参照コンテキスト、応答形式、クライアントの安全性を検証。
- WorkerはHANDOFF、開発エージェント設定、Worker本体、既存テスト、自律更新ポリシーとそのテストを参照して提案する。
- 初期許可範囲は既存Markdownドキュメントの更新と新規テストファイルの作成のみ。アプリ本体・Worker・設定・既存テスト・認証・暗号化・同期・記憶・バックアップは変更しない。
- 変更は自動マージせずDraft PRとして提出する。人が内容とCIを確認してから取り込む。
- Worker healthと未認証401拒否、Worker/client tests、developmentブラウザSmokeは確認済み。実際のDraft PR作成はPATの書き込み権限不足で未完了。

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
  - Contents：**Read and write（必須）**。ブランチ作成 POST /git/refs とファイル書き込みに必要。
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
4. ALVIS画面の成長計画ページから接続確認し、ALVIS専用APIキーを入力してDraft PRを作成する。
5. GitHub ActionsのE2E検証は、APIキーとPATをSecretsからのみ使い、APIキーを画面やログに表示せずに同じWorkerを呼び出す。Draft PRの作成後は内容とCIを人が確認する。

### 現在の未完了事項

2026-12-06のE2E検証ではWorkerの参照ファイル読込とAI提案まで成功しましたが、GitHubのブランチ作成 POST /repos/doka100-ui/ALVIS-PWA/git/refs がHTTP 403 Resource not accessible by personal access tokenで拒否されました。Draft PRはまだ作成されていません。ALVI_AGENT_GITHUB_TOKENに登録したFine-grained PATのRepository accessがdoka100-ui/ALVIS-PWAのみであること、Repository permissionsのContents: Read and writeとPull requests: Read and writeを確認してください。既存PATを編集できる場合は新規発行不要です。権限変更後は新しい値をGitHub Actions secret ALVI_AGENT_GITHUB_TOKENに保存し、Deploy ALVIS development agentを再実行します。

E2E検証ではWorkerの参照ファイル読込とAI提案まで進みましたが、GitHubのブランチ作成 POST /repos/doka100-ui/ALVIS-PWA/git/refs がHTTP 403 Resource not accessible by personal access token で拒否されました。これはPATのContents書き込み権限不足です。GitHub Settings → Developer settings → Fine-grained tokensで対象PATを編集し、Repository accessが doka100-ui/ALVIS-PWA のみであること、Contentsが Read and write、Pull requestsが Read and write であることを確認してください。既存PATの権限を編集できる場合は新しいトークンを作る必要はありません。

## 安全条件

- 作業対象は `development` のみ。main、本番Pages、本番Workerへ書き込まない。
- 自動マージしない。PRは必ずDraftで作成する。
- ローカル保管庫、IndexedDB、localStorage、長期記憶、履歴、写真、Driveバックアップに触れない。
- 無料枠を維持し、Workers AIの日次上限を超える設計や有料プランへの変更を行わない。
- Secretsをログ・レスポンス・PR本文へ出力しない。
- コード変更、CI成功、Workerデプロイ、チャット接続、iPhone/iPad実機確認は別々に検証する。

## 未完了

- Fine-grained PATのContents権限をRead and writeに修正し、実際のDraft PR作成とPR内CI成功を確認する。
- ALVISのiPhone/iPad実機Safariで、成長計画ページの表示・接続・一時APIキー入力を確認する。
- 初期許可範囲を超えるアプリ本体の修正は、ファイル単位の許可リスト、既存コードの読込、テスト、レビュー要件を設計してから段階的に追加する。

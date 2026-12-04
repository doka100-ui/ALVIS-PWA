# ALVIS 公開学習Workerの初回配置手順

このWorkerはALVIS本体とは別の独立サービス。GitHub Actionsは **developmentブランチの `workers/**` 変更時だけ** デプロイする。main/production、ALVIS Pages本体、通常のアプリ画面変更では実行しない。

## 1. CloudflareでWorkerとKVを作成

1. Cloudflare Dashboard → Workers & Pages → Create application → Create Worker。
2. Worker名を正確に `alvis-public-learning` として作成し、Hello World等で一度Deployする。既存Workerに対する最小権限Tokenを使うため、先に作成する。
3. Storage & Databases → KVで `ALVIS_PUBLIC_LEARNING_RESULTS` namespaceを作成する。
4. namespace IDを控える。これは秘密鍵ではない。
5. Workerのworkers.devサブドメインを有効にする。

## 2. Cloudflare API Tokenを作成

CloudflareのAccount API Tokensで専用Tokenを作成する。

- Scope: 可能なら個別Worker `alvis-public-learning`
- Role: **Workers Editor**
- 既存WorkerへのデプロイなのでWorkers Adminは不要。
- KV bindingをWorkerへ設定するだけなら、KV namespaceへの別個の編集権限は不要。
- Zone/DNS、R2、Account Adminなど不要な権限は付与しない。

Cloudflare公式の権限表では、既存Workerのdeployは対象WorkerのEditorで可能。KV bindingのデプロイにも、binding先KVへの追加権限は不要。
参照: https://developers.cloudflare.com/workers/authorization/

## 3. GitHub Actionsへ設定

GitHub repository `doka100-ui/ALVIS-PWA` → Settings → Secrets and variables → Actions。

**Repository secrets**
- `CLOUDFLARE_API_TOKEN`: 上記の専用API Token
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare Account ID

**Repository variable**
- `ALVIS_PUBLIC_LEARNING_KV_ID`: 手順1のKV namespace ID

Token/Account IDをChatGPT、Issue、ソースコード、チャットへ貼らない。GitHub Actions Secretsへ直接設定する。

## 4. 初回デプロイ

設定が完了したら、ALVIS開発チャットで「CloudflareのSecretsとKV IDを設定した。公開学習Workerを初回配置して」と伝える。

こちらで `development` の `workers/` 内に安全な小変更をpushし、GitHub Actionsを起動する。workflowは以下を保証する。

- push先はdevelopmentのみ
- 変更対象は `workers/**` のみ
- checkout refもdevelopment固定、checkout tokenはpersistしない
- KV ID形式を検証し、一時 `wrangler.deploy.toml` を生成
- Cloudflare API Token/Account IDはGitHub Secretsから環境変数としてだけ渡す
- deploy後に一時Wrangler configを削除
- main/productionやALVIS Pages本体は変更しない

以後もWorkerコードの変更だけが自動デプロイ対象。通常のALVIS UI/アプリ変更ではWorkerは再配置されない。

## 5. ALVISで接続確認

1. GitHub Actionsの `Deploy ALVIS public learning Worker` がsuccessになったことを確認。
2. ログに表示されるWorker URL `https://alvis-public-learning.<account-subdomain>.workers.dev` を控える。
3. ALVIS統合版へログインし、自律成長画面の「アプリ終了中の公開学習」にWorker URLを入力する。
4. 「クラウド学習結果を取得」を押す。Cron初回実行前は結果0件でも正常。
5. Cloudflare DashboardでCron実行とWorkers AI使用量を確認する。

CronはUTCの6時間ごとに公開資料を1件調査する。ALVISアプリを完全に閉じていてもCloudflare上で実行される。

## 安全条件

- Workerは固定されたCloudflare公式公開資料だけを取得する。任意URLやユーザー入力URLを巡回しない。
- 会話、長期記憶、復号鍵、暗号化バックアップ、端末情報、Google Drive tokenはWorkerへ送らない。
- 結果はpublic/pendingとして保存し、ALVIS側でユーザーが承認するまで会話に使わない。
- Workers AI Freeの10,000 Neurons/日とWorkers FreeのCron CPU 10ms/起動を上限とする。超過しそうな場合は有料化せず停止して調査する。

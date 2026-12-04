# ALVIS 公開学習WorkerのCloudflare手動配置手順

この手順は独立した公開学習Workerだけを配置する。Wrangler CLIはv4.170.0に固定する。ALVIS Pages本体、main、productionには触れない。Cloudflare Workers Buildsによる自動配置は使用せず、GitHub Actionsの手動実行だけを使う。

## 1. CloudflareでWorkerとKVを準備

1. Cloudflare Dashboard → Workers & Pages → Create application → Create Worker。
2. Worker名を正確に `alvis-public-learning` として作成し、Hello World等で一度Deployする。既存Workerに対する最小権限を付けるため、先に作成する。
3. Storage & Databases → KVで `ALVIS_PUBLIC_LEARNING_RESULTS` namespaceを作成する。
4. namespace IDを控える。これは秘密鍵ではない。
5. Workerのworkers.devサブドメインが有効であることを確認する。

## 2. Cloudflare API Token

CloudflareのAccount API Tokensで専用Tokenを作成する。

- Scope: 可能なら個別Worker `alvis-public-learning`
- Role: **Workers Editor**
- 既存Workerに対するデプロイなのでWorkers Adminは不要。
- KV bindingをWorkerへ設定するだけならKV namespaceへの個別編集権限は不要。
- Zone/DNS、R2、Account Adminなど不要な権限は付与しない。

Cloudflare公式の権限表では、既存Workerのdeployは対象WorkerのEditorで可能。KV bindingのデプロイにも、binding先KVへの追加権限は不要とされている。
参照: https://developers.cloudflare.com/workers/authorization/

## 3. GitHub Actionsへ設定

GitHub repository `doka100-ui/ALVIS-PWA` → Settings → Secrets and variables → Actions。

**Repository secrets**
- `CLOUDFLARE_API_TOKEN`: 上記の専用API Token
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare Account ID

**Repository variable**
- `ALVIS_PUBLIC_LEARNING_KV_ID`: 手順1のKV namespace ID

Token/Account IDをChatGPT、Issue、ソースコード、チャットへ貼らない。GitHub ActionsのSecretsへ直接設定する。

## 4. 手動デプロイ

1. GitHub repositoryのActionsを開く。
2. **Deploy ALVIS public learning Worker** を選択。
3. Run workflowでbranchが `development` になっていることを確認して実行。
4. Workflowは `workflow_dispatch` のみで起動し、push時には動かない。checkout refもdevelopment固定。
5. deploy成功後、Actionsログに表示されるWorker URLを控える。

WorkflowはKV IDを検証し、一時Wrangler configを生成してdeploy後に削除する。Token/Account IDはGitHub Actions secretsから環境変数として渡し、ファイルやログへ書き出さない。GitHub Actionsのworkflow自体はまだ実行されていない。

## 5. ALVISで接続確認

1. 現行ALVIS統合版を開き、ログインする。
2. 自律成長画面の「アプリ終了中の公開学習」にWorker URLを入力する。
3. 「クラウド学習結果を取得」を押す。
4. Cron初回実行前は結果0件でも正常。WorkerのCron/ログ/Workers AI使用量をCloudflare Dashboardで確認する。

## 安全条件

- WorkerはCloudflare公式公開資料の固定URLだけを取得する。任意URL巡回はしない。
- 会話、長期記憶、復号鍵、バックアップ、端末データ、Google Drive tokenはWorkerへ送らない。
- 結果はpublic/pendingとして保持し、ALVIS側でユーザーが承認するまで会話に使わない。
- Workers AI Freeの10,000 Neurons/日を超える場合は有料化せず停止する。
- OAuth refresh tokenをWorkerへ渡さない。Google Driveへのバックグラウンド保存は未実装。
- Worker停止/削除はCloudflare Dashboardからユーザーが実行できる。

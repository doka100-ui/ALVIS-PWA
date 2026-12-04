# ALVIS 公開学習WorkerのCloudflare配置手順

この手順は **developmentブランチのWorkerを手動デプロイする場合だけ** 使用する。GitHub Actions workflow_dispatchを押すまでは何も配置しない。main/productionには触れない。

## 1. CloudflareでKV namespaceを作成

1. Cloudflare Dashboardを開く。
2. Storage & Databases → KVへ進む。
3. namespace名 `ALVIS_PUBLIC_LEARNING_RESULTS` を作成する。
4. 作成したnamespace IDを控える。namespace IDは秘密鍵ではない。

## 2. Cloudflare API Tokenを作成

Workerをデプロイする専用API Tokenを作成する。必要最小限の権限だけにする。

- Account / Workers Scripts: Edit
- Account / Workers KV Storage: Edit（namespace binding/deployに必要な範囲）
- Account / Workers AI: Read（Dashboardで権限選択肢が表示される場合）

Zone権限やDNS編集、アカウント全体の管理権限は付与しない。作成したTokenはChatGPT、Issue、ソースコードへ貼らない。

## 3. GitHubに設定

GitHub repository `doka100-ui/ALVIS-PWA` の Settings → Secrets and variables → Actions で設定する。

**Repository secrets**
- `CLOUDFLARE_API_TOKEN`: 直前に作成した専用API Token
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare Account ID

**Repository variable**
- `ALVIS_PUBLIC_LEARNING_KV_ID`: 手順1で作成したKV namespace ID

TokenとAccount IDはチャットへ送らない。

## 4. 手動デプロイ

Actions → **Deploy ALVIS public learning Worker** → Run workflow を選び、branchが `development` であることを確認して実行する。

このworkflowは手動実行のみ。pushではデプロイしない。wranglerは一時設定ファイルを生成し、実行後に削除する。GitへKV IDやTokenを書き込まない。

## 5. デプロイ後の確認

1. Actionsログに表示されたWorker URL（`https://<worker-name>.<account-subdomain>.workers.dev`）を控える。
2. ALVISを開き、ログインして自律成長画面の「アプリ終了中の公開学習」にWorker URLを入力する。
3. 「クラウド学習結果を取得」を押す。Cron初回実行前は結果が0件でも正常。
4. Cloudflare DashboardでWorkers AIの使用量がFree割当内であること、Cronが実行されることを確認する。

## 安全条件

- Workerは固定されたCloudflare公式公開資料だけを取得する。任意URLやユーザー入力URLを巡回しない。
- 会話、記憶、復号鍵、バックアップ、端末データ、Google Drive tokenはWorkerへ送らない。
- 結果はpublic/pendingとして保存し、ALVIS側でユーザーが承認するまで会話に使わない。
- Workers AI Freeの10,000 Neurons/日を超える場合は有料化せず停止する。Workers Paidへの切り替えや課金承認は行わない。
- Workerの削除/停止はCloudflare Dashboardからユーザーが実行できる。CronはWorkerを停止/削除すれば実行されない。

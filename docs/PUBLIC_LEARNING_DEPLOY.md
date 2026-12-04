# ALVIS 公開学習WorkerのCloudflare配置手順

このWorkerはALVIS本体とは別の独立サービス。Cloudflare Workers Buildsを使い、**developmentブランチだけ**から配置する。main/productionブランチやALVIS Pages本体のデプロイ設定は変更しない。

## 1. CloudflareでKV namespaceを作成

1. Cloudflare Dashboardを開く。
2. Storage & Databases → KVへ進む。
3. namespace名 `ALVIS_PUBLIC_LEARNING_RESULTS` を作成する。
4. namespace IDを控える。これは秘密鍵ではない。

## 2. Workerを作成

1. Workers & Pages → Create application → Create Worker。
2. Worker名を正確に `alvis-public-learning` として作成する。
3. 空のWorkerを作成したら、Workerの Settings → Builds へ進む。
4. ConnectからGitHubを選び、Cloudflare Workers & Pages GitHub Appを承認する。GitHub側では可能ならこのリポジトリ `doka100-ui/ALVIS-PWA` だけにアクセスを限定する。

Worker名は `workers/wrangler.toml` の `name` と一致させる。

## 3. Workers Buildsの設定

既存Workerの Settings → Builds で次を設定する。

| 項目 | 設定 |
|---|---|
| Git repository | `doka100-ui/ALVIS-PWA` |
| Production branch | `development` |
| Root directory | `workers` |
| Build command | `node prepare-wrangler.mjs` |
| Deploy command | `npx wrangler@4 deploy --config wrangler.deploy.toml` |
| Preview builds | OFF |
| Build watch paths | `workers/**`（設定欄がある場合） |

**Build variables**に次を追加する。

- Name: `ALVIS_PUBLIC_LEARNING_KV_ID`
- Value: 手順1で作成したKV namespace ID

このIDは秘密情報ではないためBuild variableでよい。Workerの実行時環境には含めない。Build commandが `wrangler.deploy.toml` を一時生成し、Deploy commandがその設定で配置する。生成ファイルは `workers/.gitignore` で除外される。

### Build用API Token

Cloudflare Workers BuildsのAPI Token設定では、可能なら既存Worker `alvis-public-learning` だけに限定したEditor権限のユーザーTokenを指定する。Workerが先に作成済みなら、新規Worker作成用のAdmin権限は不要。KV bindingを配置するだけなら、KV namespaceへの別個の編集権限は不要。

Cloudflareが自動生成するTokenを使う場合は、Dashboardに表示される権限範囲を確認し、不要なZone/DNS/R2/Account Admin権限を追加しない。TokenをChatGPT、GitHubのソースコード、Issue、チャットへ貼り付けない。Cloudflare側のBuild設定内だけで管理する。

## 4. ブランチと自動配置の確認

- Production branchは必ず `development`。
- Preview buildsはOFF。
- Build watch pathsを指定できる場合は `workers/**` のみ。
- この設定はALVISの別Workerにだけ適用され、ALVIS Pagesの本番サイトやmainブランチを変更しない。
- developmentの `workers/` に変更をpushするとWorkerが自動配置される。これは独立した公開学習Workerのみで、ALVIS本体の変更とは分離されている。

Workers BuildsのFree枠は月3,000 build minutes。Workers AIはFree割当10,000 Neurons/日。Worker Cron CPUはFreeで10ms/起動。無料枠を超えそうな場合は有料プランへ切り替えず、Workerを停止して調査する。

## 5. 配置後の確認

1. Workers Buildsの成功履歴とWorkerのDeploymentsを確認する。
2. Worker URL `https://alvis-public-learning.<account-subdomain>.workers.dev` を控える。
3. ALVIS統合版を開き、ログイン後、自律成長画面の「アプリ終了中の公開学習」にWorker URLを入力する。
4. 「クラウド学習結果を取得」を押す。Cron初回実行前は結果0件でも正常。
5. Cloudflare DashboardでCron実行とWorkers AI Neurons使用量を確認する。

CronはUTCの6時間ごとに1件の公開資料を調査する。ALVISアプリを閉じていてもWorkerはCloudflare上で実行される。

## 安全条件

- Workerは固定されたCloudflare公式公開資料だけを取得する。任意URLやユーザー入力URLを巡回しない。
- 会話、長期記憶、復号鍵、暗号化バックアップ、端末情報、Google Drive tokenはWorkerへ送らない。
- 結果はpublic/pendingとして保存し、ALVIS側でユーザーが承認するまで会話に使わない。
- Google Driveへの直接アクセス権限はWorkerに付与しない。
- Workers AI Freeの10,000 Neurons/日を超える場合は有料化せず停止する。
- Workerを停止する場合はCloudflare DashboardのWorker Settings/Buildsから切断・停止する。Workerを停止すればCronも実行されない。

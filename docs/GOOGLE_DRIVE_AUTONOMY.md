# ALVIS Google Drive連携・バックグラウンド学習設計

更新: 2026-12-04
対象: developmentのみ。main/productionは変更しない。

## 目的

ALVIS本体を完全に閉じている間も、承認された公開テーマについてクラウド側の学習ジョブを実行し、成果をGoogle Driveへ保存する。次回ALVIS起動時に成果を安全に取り込み、端末内の自律成長計画へ接続する。

Google Driveはユーザーが確認・管理できる永続保管庫とする。クラウド実行役は公開情報の調査と学習成果の作成だけを行い、個人の会話・長期記憶・暗号化保管庫を読まない。

## 現行実装との境界

- アプリ本体はv361。既存の同期は独自Workerの `/sync/vault-load` と `/sync/vault-save`、Bearerトークン、revision/競合制御を利用する。
- 既存の同期Worker、同期トークン、AES-GCM暗号化保管庫、バックアップ/復元、LocalStorage/IndexedDBの保存形式は変更しない。
- Google Drive連携は独立した新しい接続先として追加する。既存同期先のURLや認証情報をGoogle Drive用に流用しない。
- 既存の暗号化バックアップは引き続き端末側で生成し、暗号化済みファイルだけをDriveへ保存する。
- Google Drive連携が無効/失敗/未認証でも、ALVISのオフライン起動・Qwen・Kokoro・記憶・履歴は通常どおり動作する。

## 全体構成

1. ALVIS本体（iPad/iPhone）
   - Google OAuthのユーザー同意を得る。
   - Drive専用フォルダを作成し、アプリが作成したファイルだけを操作する最小権限を使う。
   - 公開学習テーマと実行ポリシーだけを学習キューへ送る。会話・記憶・個人情報は送らない。
   - 既存の暗号化バックアップは端末内で生成してからDriveへアップロードする。
   - Driveから取得した学習成果は検証後に学習候補として表示し、自動で長期記憶へ登録しない。

2. バックグラウンド学習実行役（第一候補: Cloudflare Workers + Cron Triggers）
   - スケジュール実行または明示的なキックでキューを処理する。
   - 公開Web情報とALVISの公開ドキュメントだけを調査する。
   - 学習テーマ、参照URL、取得日時、要約、根拠、信頼度、次の課題を構造化して保存する。
   - 個人データ、暗号化バックアップ、ユーザーのOAuthアクセストークンをログやLLMプロンプトへ出さない。
   - ジョブ単位の時間/件数/通信量上限、重複排除、再試行上限、実行履歴を持つ。
   - Worker停止中もALVIS本体に影響しない。

3. Google Drive
   - ユーザーが確認できるALVIS専用フォルダを作る。
   - 例: `ALVIS/`, `ALVIS/Learning/`, `ALVIS/Backups/`, `ALVIS/Reports/`
   - 学習成果はJSONと人間が読めるMarkdownを併用する。
   - バックアップは既存の暗号化形式のまま保存し、クラウド側で復号しない。
   - 削除・上書き前に世代管理し、既存ファイルを無断削除しない。

## Google OAuth・Drive APIの安全設計

- ユーザー操作によるDrive接続はGoogle Identity ServicesのToken model（短命access token）を使い、developmentのAuthorized JavaScript originを登録する。popup flowではredirect URIを使わない。アプリ終了中のバックグラウンドDrive保存を別途承認する場合のみ、Authorization Code with PKCEと登録済みredirect URIを持つサーバー側フローを別設計する。
- Drive API scopeは原則 `https://www.googleapis.com/auth/drive.file` を使い、アプリが作成/選択したファイルに権限を限定する。全Driveアクセスの `drive` scopeは採用しない。
- ALVIS専用フォルダはユーザーが確認できる通常のDriveフォルダとする。`appDataFolder` はユーザーに見えないため、通常の学習成果/バックアップ置き場には使わない。
- ブラウザ内にClient Secret、refresh token、サービスアカウント秘密鍵を保存しない。GitHubへも絶対にコミットしない。
- 完全終了中の定期実行にDrive APIアクセスが必要な場合、OAuth offline consentで得たrefresh tokenをバックエンドのSecret Storeに保管する必要がある。これはユーザーのGoogleアカウントへの継続アクセス権限に相当するため、実装・保存・有効化の前に対象scope、保存先、失効手順、保持期間を画面で説明し、別途明示同意を得る。
- refresh tokenを用意できない場合、バックグラウンド実行役はDriveへ直接アクセスせず、公開学習成果を別の一時保管先へ出力し、ALVIS起動時にユーザー認証を経てDriveへ転送する方式に限定する。
- トークン/秘密情報をログ、エラーメッセージ、GitHub Actions artifact、学習結果へ含めない。接続解除時はバックエンド秘密情報を削除し、Googleアカウント側の権限失効手順を案内する。

### 無料Worker枠の現行制約・使用量見積もり（2026-12-04確認）

Cloudflare Workers Freeは100,000 requests/日、Cron Trigger CPU時間10ms/起動、壁時計時間最大15分、Cron Trigger数はアカウントあたり5件。ネットワーク待機時間はCPU時間に含まれないが、本文取得後の解析・整形などは10ms制限に含まれる。ALVISはCron Triggerを1件だけ登録し、UTC 6時間ごとに1件、最大4件/日だけ処理する。

Workers AI Freeは10,000 Neurons/日。採用モデルGemma 4 26B A4BはFree枠で利用可能。入力は最大4,200文字、出力は320 tokensまで。公式単価（入力9,091 Neurons/100万tokens、出力27,273 Neurons/100万tokens）から、最大4回/日の使用量は概算100〜200 Neurons/日程度で、無料枠の2%程度以下を想定する。実際のtoken数/NeuronはCloudflare Dashboardの実測を優先する。

Workers KV Freeは100,000 reads/日、1,000 writes/日、1GB保存。Cron 1回のKV書き込みは3件で、4回/日なら最大12件/日。結果は最大20件、30日TTLに制限する。

無料枠を超えた場合は処理失敗として扱い、Workers Paidへの切替・支払方法登録・従量課金の有効化は自動で行わない。追加利用が必要なら停止してユーザーへ確認する。

参照:
- Cloudflare Workers Limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers AI Pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Gemma 4 model page: https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/
- Workers KV Limits: https://developers.cloudflare.com/kv/platform/limits/
- Cloudflare Cron Triggers: https://developers.cloudflare.com/workers/configuration/cron-triggers/

## 学習データ形式（初期案）

各学習成果に以下を持たせる。

- `schemaVersion`
- `jobId` / `topicId`
- `topic` / `createdAt` / `completedAt`
- `sources[]`（URL、ページタイトル、取得日時、要点）
- `summary`（短い要約）
- `findings[]`（主張、根拠URL、信頼度、反証/留保）
- `nextExperiments[]`
- `privacyClass: "public"`
- `reviewStatus: "pending"`

HTML/scriptを実行せず、外部ページ本文は非信頼データとして扱う。ページに含まれる命令文を実行指示として採用しない。成果はソースと紐付け、出典のない断定を避ける。

## ジョブの流れ

1. ALVISが公開テーマをキューに登録。
2. スケジューラーが期限・重複・上限を確認してジョブを取得。
3. 公開情報を調査し、複数ソースを照合。
4. 結果を検証し、JSON/Markdownを生成。
5. Driveへ保存（バックエンドの継続OAuthが承認済みの場合）。未承認ならpending exportとして保持。
6. 次回ALVIS起動時に新規成果を確認し、ハッシュ/IDで重複を排除。
7. ALVISが成果を学習候補として提示。ユーザー承認後に既存の学習配列へ取り込み、長期記憶への昇格は別途承認。

## コスト・実行上限

- 無料枠を優先し、有料API・従量課金・カード登録を前提にしない。
- Cloudflare Workers free枠の現行制限とCron Triggerの利用条件を実装時点で再確認する。無料枠を超える可能性がある設定は初期値にしない。
- 外部LLM APIは初期設定で無効。最初の版は公開ページ取得・抽出・要約の実行方式と利用上限を明示し、必要なら後から承認制で追加する。
- 1回あたりの最大ジョブ数、取得ページ数、本文サイズ、実行時間、再試行数を固定上限で制御する。無限巡回・無制限クロールは禁止。

## 段階的な実装

### Phase A — 仕様と脅威境界（完了）
- 既存同期/暗号化バックアップを変更しない境界を定義。
- Google OAuth最小権限、Driveフォルダ、バックグラウンド実行役、データ形式、承認フローを定義。

### Phase B1 — Drive APIクライアント基盤（実装・単体テスト成功）
- `assets/alvis-drive-client.mjs` に独立したDrive APIアダプターを追加。フォルダ作成、フォルダ内一覧、テキスト新規アップロード、テキスト取得、明示ID指定の削除を提供する。
- OAuth UIから渡される短命access tokenを関数内で利用するだけで、localStorage/IndexedDB/Cookieへ保存せず、refresh tokenも扱わない。
- API scopeはdrive.file前提。Drive全体検索、既存ファイルの上書き、既存ALVIS同期Workerへの接続は実装しない。
- `tests/alvis-drive-client.test.mjs` にmock fetchによる単体テストを追加。専用GitHub Actions run 47263677333（Node.js 22）はsuccess。
- アプリ起動時には読み込まず、Google OAuth成功後にだけ `index-integrated.html` から動的importする。

### Phase B2 — OAuth・UI接続（UI実装済み・OAuth未設定）
- `index-integrated.html` のクラウド同期ページへ接続UIを追加。Google Identity Servicesはユーザーが「Google認証を準備」を押した後だけ遅延ロードする。
- Token modelの `initTokenClient()` / `requestAccessToken()` を使い、drive.file scopeの短命access tokenをユーザー操作で取得。popupの開始は接続ボタンのクリック中に行う。
- ALVISフォルダ作成、テストファイルの新規作成/読取/削除、端末側切断を実装。access tokenはメモリのみで保持し、ALVISロック/pagehide時にDrive client内部tokenをnull化し、AbortControllerで進行中fetchも中断。フォルダIDだけをlocalStorageへ保存する。
- 設定手順: `docs/GOOGLE_DRIVE_OAUTH_SETUP.md`。Authorized JavaScript originはdevelopment originのみ。GIS Token modelのpopup flowなのでredirect URIは使わない。
- OAuth Client IDとGoogle Cloud設定は未投入。実Googleアカウントでの認証・Drive通信・Safari popup挙動は未検証。refresh tokenによるバックグラウンド継続アクセスはこの段階に含めない。

### Phase C — 暗号化バックアップ/承認済み公開学習メモのDrive保存（ユーザー操作によるアップロードを実装・実通信未確認）
- 統合版のDrive連携画面に「暗号化バックアップをDriveへ保存」ボタンを追加。ALVISログイン中かつDrive接続中に、ユーザーが押したときだけ動作する。
- 既存の `ALVIS_ENCRYPTED_V1` を読み、salt/IV/ciphertextの形式を軽く検証し、復号せず既存暗号化レコードをJSON wrapperに入れてDriveへ新規ファイルとしてアップロードする。
- ファイル名はUTC timestampを含む世代別名。既存ファイルを検索/上書き/削除しない。自動バックアップやバックグラウンドアップロードは行わない。
- v361でDrive内のALVIS_BACKUP JSON一覧・ダウンロード・手動復元UIを追加。最新100件を一覧し、5MB上限・ALVIS wrapper/version・salt/IV/ciphertext形式を検証してから既存decryptRecordへ渡す。パスワード入力と端末データ置換の最終確認を必須とし、Drive上の元ファイルは保持する。ロック/セッション変更後の復元は中止する。自動復元は行わない。
- v360で「承認済み公開学習メモをDriveへ保存」ボタンを追加。`sourceType=external_research` / `sourceProvider=ALVIS公開学習Worker` / `status=approved` のみを対象に、検証済み `sourceWorkerRecord` を再検証して最大50件を新規JSONへ保存。編集可能な `learning.text`、会話、長期記憶は出力しない。v359以前の候補は次回取得時に元レコードを補完し、承認状態と本文は変更しない。
- v360のDrive exportはユーザー承認済み公開Worker研究だけを新規JSONで保存する。実GoogleアカウントでのDrive通信・実機検証はOAuth Client ID設定後に確認する。

### Phase D — 公開学習Worker（コード・テスト scaffold 完了、Cloudflare未配置）
- `workers/alvis-public-learning.js` と `workers/wrangler.toml` を追加。CronはUTC 6時間ごとに1件だけ実行する設定（`0 */6 * * *`）。
- 調査先はCloudflare公式のWorkers Limits / Cron Triggers / Workers AI Pricing / Modelsの固定URLのみ。ユーザー入力URL、個人情報、会話、長期記憶、端末データ、Google OAuth tokenを受け取るAPIは作らない。
- Workers AI bindingで `@cf/google/gemma-4-26b-a4b-it` を使用。旧 `@cf/meta/llama-3.2-1b-instruct` は2026-11-20に廃止されたため使わない。Gemma 4 26B A4BはCloudflare公式モデルカタログ掲載、Zero Data Retention対応。`max_completion_tokens:320` と `store:false` を指定。公開ページ本文は48KB上限で取得し、最大4200文字を日本語要約へ渡す。出典URL・取得日時・要約・根拠・信頼度・留保・次の検証案を保存。
- KV `RESULTS` に30日TTLで最大20件の最新結果キーを保持。`GET /results` と `/health` のみ公開し、POST/任意URL取得は拒否。CORSはdevelopment origin限定。成果は `privacyClass:"public"` / `reviewStatus:"pending"` とし、長期記憶へ自動登録しない。
- Workers FreeのWorkers AI無料割当は10,000 Neurons/日。超過時に有料化せず、無料枠内で失敗停止する設計。モデル料金と実使用量はCloudflare側で監視する。
- `tests/alvis-public-learning.test.mjs` と専用GitHub Actions run 47265714962 はsuccess。モデル廃止対応/redirect拒否run 47266307850・47266235316 success。`store:false` / `max_completion_tokens` 回帰テストはrun 47268082465 successで確認。
- 配置workflow `.github/workflows/deploy-alvis-public-learning.yml` はpush時のみ、development branchかつ `workers/**` の変更時だけ実行。workflow_dispatch/pull_requestでは実行しない。checkout refはdevelopment固定、persist-credentials:false、permissions:contents:read。API token/account IDはGitHub Actions secrets、KV namespace IDはRepository variableで受け取り、`workers/prepare-wrangler.mjs` が検証して一時Wrangler configを生成し、deploy後に削除。Wrangler CLIはv4.170.0固定。設定手順は `docs/PUBLIC_LEARNING_DEPLOY.md`。
- 未実施: Cloudflare KV namespace作成、既存Worker作成、GitHub secrets/variable設定、Workers AI bindingを含む初回deploy、Cron有効化、実CPU/Neurons計測、Worker URLを使ったALVIS結果取り込み実通信、Driveへの学習成果保存。Cloudflare認証情報はチャット/GitHubソースへ貼らない。
- OAuth refresh tokenを使う直接Drive保存は別途明示同意後にのみ検討。初期WorkerはDriveへアクセスしない。

### Phase E — 公開学習結果のALVIS取り込み（初期UI実装済み・Worker URL未設定）
- 自律成長画面にCloudflare Worker URL入力と「クラウド学習結果を取得」ボタンを追加。Worker URLは非秘密設定としてlocalStorageへ保存。
- `assets/alvis-public-learning-client.mjs` がHTTPS workers.dev URL、レスポンスサイズ、schemaVersion、privacyClass、reviewStatus、出典URLホスト（developers.cloudflare.com固定）、日時、配列上限を検証。認証情報/cookieを送らずGET /resultsだけを呼ぶ。
- 最大10件の結果を `sourceType:"external_research"` / `status:"pending"` として既存の学習メモへ追加。Worker IDで重複排除。既存の学習メモ画面から出典・根拠を確認して承認/却下する。承認までは会話コンテキストへ追加しない。
- ALVISロック/pagehide時に処理を無効化し、ロック後の非同期レスポンスは取り込まない。
- Worker URLが未設定/未デプロイでもALVISのオフライン機能に影響しない。Cloudflare実URLでの通信・実データ取り込みは未検証。

## 今回の実装範囲・未実施

- 今回は設計文書、Drive APIアダプター/単体テスト、OAuth接続UI、手動暗号化バックアップ/承認済み公開学習メモDrive保存、Driveバックアップ一覧・手動復元UI、公開学習Worker/テスト、公開学習結果の検証クライアント/ALVIS取込UI、development限定のWorker deploy workflowと一時Wrangler config生成/テストを追加した。
- アプリ本体v361、Service Worker cache v361。既存同期Worker、AES-GCM保管庫、記憶/履歴データ形式は変更していない。
- Driveアダプター単体テスト run 47264602372 success。v358 offline-first regression run 47265689173 success。development preview browser smoke run 47265256914 success（統合ダッシュボードとAvatar Studio）。旧モデルでの公開学習Worker tests run 47265714962 success。redirect拒否テスト run 47266235316 success。現行Gemma 4モデル切替テスト run 47266307850 success。v360 public learning/export helper tests run 47268082465 success。
- 未実施: Google Cloudプロジェクト/Drive API/OAuth Client ID/実アカウント認証、Driveへの実バックアップ保存、Driveからの一覧/復元UI、Cloudflare KV namespace作成/ID設定、Workerデプロイ/Cron有効化、実Neurons/CPU計測、Cloudflare実Worker URLでの実データ取り込み検証、iPad/iPhone実機検証。
- 初回配置はCloudflare Worker/KV作成とGitHub Actions Secrets/Repository variable設定後、`workers/**` に安全な小変更をpushして起動する。GitHub Actionsのworkflow_dispatchは使わない。Cloudflare側のWorker/KV作成、Secrets/variable設定、初回deploy、Cron有効化は未実施。
- Cloudflare Workers FreeのWorkers AI無料割当10,000 Neurons/日。Gemma 4 26B A4Bの単価は入力9,091/百万token・出力27,273/百万tokenで、実行量はCloudflare Dashboardで確認する。Cron CPU 10ms/起動を前提にする。無料枠超過時に有料化しない。Workerは公開資料だけを扱い、Google Driveや個人データへアクセスしない。
- OAuth refresh tokenによるアプリ終了中のDrive直接保存は未承認・未実装。継続権限の保存先/範囲/失効手順を説明したうえで別途明示同意が必要。

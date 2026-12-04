# ALVIS 現行情報・最優先引き継ぎ (2026-12-04 v373)

## 最新確認
## Google Drive活用方針（2026-12-04）
- Google Driveは端末ローカル保存の代替ではなく、暗号化バックアップ・承認済み学習アーカイブ・端末間引き継ぎの拡張保存先として使う。オフライン時の基本機能はローカルで継続する。
- 保存容量はGoogleアカウント全体でGmail/Googleフォト等と共有されるため、ALVIS内に使用量・上限・Drive使用量の表示を設け、容量不足前にユーザーへ知らせる。
- 既存の最小権限 `drive.file` を維持し、全Driveファイルへの広範なアクセス権は要求しない。
- バックアップは新規ファイル保存とし、世代管理を優先。既存ファイルの自動削除・上書きは行わない。復元はユーザーの明示操作と確認を必須にする。
- 接続後の短命トークンはメモリ内だけで扱い、保存しない。自動アップロードはユーザーの明示的な設定・同意なしに開始しない。
- v372でDrive API about.getによる容量表示を追加。ユーザーのOAuth接続後に実機で取得成功を確認すること。

## 最新確認（2026-12-04 追記）
## v373（2026-12-04）
- v371の横顔スクリーンショットで口元が顔面より前後にずれて見えたため、プロファイル方向を再確認して口パーツ群のZ位置を再調整。v372のGoogle Drive容量表示機能はそのまま維持。
- 口腔内メッシュを唇の後ろへ配置し、正面・横顔の両方をCI画像で再確認する。v373の見た目は画像確認まで未確定。
- 統合アプリbuild ID / Service Worker cacheをv373へ更新。既存IndexedDB/localStorage/記憶/履歴/Qwen/Kokoro/Driveデータは変更しない。
- v372 Drive adapter unit tests run 47295996660 success、v372 offline-first run 47296123315 success。v372 preview browser smokeは確認中。

## v371（2026-12-04）
- Avatar Studioの横顔スクリーンショットで唇が顔面から離れて見える問題に対し、口パーツ群をZ方向へ0.08後退。母音用口腔メッシュは口腔内に残るよう位置を補正。
- 統合アプリbuild ID / Service Worker cacheをv371へ更新。既存のIndexedDB・localStorage・記憶・履歴・Qwen/Kokoro・Driveデータは変更しない。
- v370 preview smoke run 47290122396 completed/success。v371はAvatar Studio回帰、offline-first、preview browser smokeで再検証する。
- Google Drive OAuth接続はユーザー実機で成功。Driveバックアップ実保存・一覧・復元は未検証。

- v370のdevelopment preview browser smoke run `47290122396` は completed/success。Cloudflare Pages deployment待機、統合ダッシュボード、Avatar Studio WebGL描画、GLB morph export、スクリーンショット取得の全stepが成功。直前のrun `47289979868` は同一commitのPages deployment待機で失敗したが、後続runで成功を確認。
- Google Cloud ConsoleでユーザーがGoogle Drive APIを有効化し、ALVISのGoogle OAuth接続画面に「接続済み。暗号化バックアップの保存・一覧・手動復元と、承認済み公開学習メモの保存ができます。」と表示されたことをユーザー報告で確認。OAuth接続は成功。Driveへの実バックアップ保存・一覧・復元・公開学習メモ保存の実操作はまだ未検証。
- 次はALVISログイン中に暗号化バックアップを新規保存し、Drive一覧に現れることを確認する。復元操作は、別途ユーザーが明示的に希望するまで実施しない。Drive上の既存ファイルを削除/上書きしない。
- 更新直前のdevelopment HEAD: `9c29931c4ad0236be04b4cda4a5e7ab5ca440414`。HANDOFF自身の更新でHEADは進むため、以後の開発開始・コミット前は必ずbranch先端を再取得する。

- development HEAD: c716b2ac57711aa7d57eff0b2003ea86a94b83d9。作業ブランチはdevelopmentのみ。main/productionは変更禁止。
- アプリ統合版ビルドID: v373。現行URLはREADME.mdと以下の正本を使用。
- v369でGoogle Drive OAuthの403 / access_denied時に、OAuth Client IDとテストユーザーが同一Google Cloudプロジェクトに属するか案内する診断表示を追加。Google実アカウント接続の成功は未確認。
- v369 Offline-first regression run 47288886459: completed/success。v369 Dashboard preview browser smoke run 47288886716: completed/success（統合ダッシュボード、Avatar Studio WebGL描画、GLB/VRM morph exportを含む）。
- v370 Avatar Studioの眼球・虹彩・まぶた一式をz方向へ0.10単位後退し、横顔での眼球突出を抑える修正を追加。これはCI取得済みv369スクリーンショットで確認した眼球突出に対する局所修正で、顔全体の完成を意味しない。
- v370 Avatar Studio regression run 47289889197: completed/success。Offline-first run 47289979783: completed/success（offline-first、dashboard-image両job成功）。
- v370 development preview browser smoke run 47290122396: completed/success。Cloudflare Pages deployment待機、統合ダッシュボード、Avatar Studio WebGL描画、GLB morph export、スクリーンショット取得の全stepが成功。
- CIはPlaywright/CI環境での検証。iPad Pro M1 / iPhone 17 Pro Max実機SafariのGPU・メモリ・長時間動作は未確認。
- Google OAuthはユーザー操作で接続成功を確認。Google Drive APIも有効化済み。実バックアップ保存・一覧・復元・公開学習メモ保存は未検証。Client SecretやGoogleパスワードをALVISへ入力しない。
- Cloudflare公開学習WorkerはCloudflare credentials/KV namespace未設定のため未配置。Drive OAuth接続は成功したが、実バックアップ保存・一覧・復元は未検証。

## 現行URLの正本
- **ALVIS統合版（ALVISモード / アバターモード）:** https://development.alvis-pwa.pages.dev/index-integrated.html
- 18号 Avatar Studio: https://development.alvis-pwa.pages.dev/tools/avatar-studio.html
- 共通更新確認ページ: https://development.alvis-pwa.pages.dev/refresh.html
- 旧本番URL https://alvis-pwa.pages.dev/ は現行開発版ではない。通常の案内に使用しない。
- URLの正本はREADME.mdの「現在の開発版を開く」とこの節。過去の会話・古い引き継ぎ・コミット履歴に現れるURLを現行URLとして採用しない。

## 次工程の優先順
1. Driveへ暗号化バックアップを新規保存し、Drive一覧表示を確認する（復元は行わない）。
2. v370 preview smokeは成功済み。取得画像を確認し、修正後の正面/横顔スクリーンショットを比較する。
3. 18号Avatar Studioは手続き生成モデル。顔の参照一致は未達であり、CIでVRM出力できたことを完成扱いしない。正面/斜め/横顔の形状・髪の自然さを改善し、ユーザー参照画像との比較を優先。
4. Avatar Studioと本体VRM runtimeの統合テスト、オフライン動作、メモリ/フレーム時間の実機評価を続ける。既存のIndexedDBモデル/記憶/履歴を上書きしない。
5. Google Driveの実保存/一覧を検証し、接続後の安全性を確認する。ユーザーにメール入力・Client ID入力・接続操作を繰り返させない。
6. Cloudflare公開学習Workerは、ユーザー所有Cloudflare/GitHubのSecrets/KV設定が必要な箇所だけを明確に残し、可能なテストとコード監査は先に行う。

> この節は下記の古い履歴より優先する。開発再開時・URL案内時は必ずここを確認する。


## 2026-12-04 — Google Drive接続画面を簡素化（v364）

- Google Drive欄の通常表示をGoogleアカウントのメールアドレス＋接続ボタンに整理。Google OAuth Client IDは「初回設定」に折りたたみ、端末内へ保存して次回入力を省略。
- 接続ボタンがGoogle Identity Servicesの準備も行う。初回は準備完了後に同じボタンをもう一度押してGoogle公式ログインへ進む（popupのユーザー操作要件を維持）。
- GoogleパスワードをALVIS側で受け取る入力欄は追加しない。Google公式ログイン画面でのみ入力する。GmailアドレスをOAuth Client ID欄に入れる誤操作を説明で防止。
- app build / Service Worker cacheをv364へ更新。既存Drive scope、短命token、暗号化バックアップ/復元、ローカル保管庫は変更なし。Google実アカウント接続とiPad/iPhone実機確認は未実施。

## 2026-12-04 追加: Google Drive設定のログインID入力（v363）
- クラウド同期ページのGoogle Drive欄にGoogleアカウントメールアドレス入力欄を追加。入力値は端末localStorageの `ALVIS_GOOGLE_DRIVE_ACCOUNT_EMAIL_V1` に保存し、Google Identity Services TokenClientConfig / requestAccessTokenの `login_hint` に渡す。
- Googleパスワード欄は設けない。Googleパスワード・Client Secret・refresh tokenはALVISへ入力/保存せず、パスワード認証と2段階認証はGoogle公式画面で行う。
- 既存drive.file scope、短命access tokenメモリ保持、暗号化バックアップ、Drive clientは変更しない。Google Cloud OAuth Client IDの初回設定は依然必要。実アカウント認証・Drive実通信は未検証。
- app build v363、Service Worker cache v363。developmentのみ。

# ALVIS 現行情報・最優先引き継ぎ (2026-12-04)

## 2026-12-04 追加確認: v362 preview smoke 完了
- development HEAD `4f31e905dae69561c1cecd97de87e065bb13b6fe` のCloudflare Pages preview browser smoke run `47272282556` は completed/success。
- Playwright job `preview-browser-smoke` の全stepがsuccess。対象は同一commitのPages deployment待機、統合ダッシュボード検証、3D Avatar Studio描画、GLB morph export、スクリーンショット取得。
- これはCI上のChromium/WebKit検証であり、iPad Pro M1 / iPhone 17 Pro Max実機SafariのGPU・タッチ・長時間動作確認ではない。
- v362のWorker health UIはPages preview smokeまで成功。公開学習Worker自体はCloudflare credentials/KV設定不足で未配置。Google Drive OAuth実アカウント接続も未確認。
- 次工程はユーザーにCloudflare/GitHub設定を繰り返し求める前に、こちらで可能なWorkerテスト・運用安全性・オフライン依存監査を進める。Secrets等のアカウント所有者しか設定できない操作だけをユーザー作業として残す。

> この節は履歴より優先する。開発再開時・URL案内時は、まずここを確認すること。

## 現行URLの正本

- **ALVIS統合版（ALVISモード / アバターモード）:** https://development.alvis-pwa.pages.dev/index-integrated.html
- 18号 Avatar Studio: https://development.alvis-pwa.pages.dev/tools/avatar-studio.html
- 共通更新確認ページ: https://development.alvis-pwa.pages.dev/refresh.html
- **旧本番URL https://alvis-pwa.pages.dev/ は現行開発版ではない。通常の案内に使用しない。**
- URLの正本はREADME.mdの「現在の開発版を開く」とこの節。過去の会話・古い引き継ぎ・コミット履歴に現れるURLを現行URLとして採用しない。
- URLを案内する前に、developmentのREADMEとこの節を照合する。確認できない場合は推測でURLを送らず、確認できないと伝える。
- 新しい現行URLへ切り替える場合は、README.mdとこの節を同じコミットで更新し、旧URLは「旧URL」と明示して履歴に残す。旧URLを無差別に削除しない。

## 現在の開発状態

- リポジトリ: doka100-ui/ALVIS-PWA
- 作業ブランチ: development のみ。既定ブランチは main。main/productionは変更禁止。
- development HEADは固定値を正本にしない。開発再開・コミット前にGitHubのdevelopmentブランチ先端を必ず再取得し、古いSHAを現行と誤認しない。
- アプリ本体ビルド: v362（v361のDrive暗号化バックアップ機能を維持し、公開学習Workerの最終実行状態表示を追加。Service Worker cache v362）
- 自律成長システムはPhase 1部分実装。安全な自動コード修正ランナー、CI必須ゲート、rollback自動化、外部スケジューラー接続は未実装。
- 実機iPad/iPhone Safari検証・公開環境での最新デプロイ確認は、確認済みと記録されない限り未実施扱いにする。

## Google Drive連携・アプリ終了中の公開学習（2026-12-04）

- ユーザーはALVISを完全終了していても公開テーマを無料クラウド環境で学習させたいと希望し、個人情報を送らない方針でクラウド実行を承認。Google Driveとの連携も希望。
- 詳細仕様: `docs/GOOGLE_DRIVE_AUTONOMY.md`。Google Cloud OAuth手順: `docs/GOOGLE_DRIVE_OAUTH_SETUP.md`。
- Phase A: 既存独自同期Worker、AES-GCM保管庫、暗号化バックアップをDrive連携から分離する設計を完了。
- Phase B1: `assets/alvis-drive-client.mjs` とmock fetch testsを追加。Google Driveのdrive.file scopeでフォルダ作成/一覧/新規テキスト保存/取得/明示ID削除。multipart uploadはCRLF修正済み。専用CI run 47264602372 success。
- Phase B2: 統合版クラウド同期ページにGoogle OAuth接続UIを追加。GISは明示操作で読み込み、短命access tokenだけをメモリ内利用。Client Secret/refresh tokenは扱わない。ロック/pagehide時にtoken破棄し、Drive client内部tokenもnull化して進行中fetchをAbortControllerで中断。OAuth chooserのtimeout/遅延callbackも処理。Google Cloud Client IDと実アカウント接続は未確認。
- Phase C: Drive接続中かつALVISログイン中にユーザーが押した場合のみ、既存 `ALVIS_ENCRYPTED_V1` を復号せず日時付き新規JSONファイルとしてDriveへ保存。さらにv360で、ユーザー承認済みの公開Worker研究メモだけを、元の検証済みsourceWorkerRecordから新規JSONとしてDriveへ保存するボタンを追加。編集可能な自由記述、会話、長期記憶はエクスポートしない。自動アップロード/上書き/自動復元なし。v361でDrive内のALVIS_BACKUP JSON一覧・ダウンロード・手動復元を追加。最大100件、5MB上限、ALVIS形式検証、パスワード入力、最終上書き確認を必須とし、Drive上の元ファイルは保持。
- Phase D: `workers/alvis-public-learning.js` / `workers/wrangler.toml` / `tests/alvis-public-learning.test.mjs` を追加。UTC 6時間ごとにCloudflare公式4ソースのうち1件だけ取得し、Workers AI `@cf/google/gemma-4-26b-a4b-it` で日本語要約。Llama 3.2 1Bは2026-11-20廃止のため使用しない。KVへ30日TTL・最大20件。GET /resultsのみ、固定公開URLのみ、CORSはdevelopment origin限定。成果は `privacyClass:"public"` / `reviewStatus:"pending"`。個人会話/長期記憶/復号鍵/端末データ/Google tokenは送らない。旧モデルでのWorker専用CI run 47265714962 success。2026-11-20のLlama 3.2 1B廃止を発見しGemma 4 26B A4Bへ切り替え。redirect拒否も追加。新モデル切替CI run 47266307850 success、redirect拒否CI run 47266235316 success。AI呼び出しは `max_completion_tokens:320` と `store:false` を指定し、応答の保存を要求しない。
- v359: `assets/alvis-public-learning-client.mjs` と統合版自律成長画面のWorker URL入力・結果取得UIを追加。HTTPS workers.dev URLのみ許可し、資格情報なしのGETで公開/pending結果だけ取得。出典URLはdevelopers.cloudflare.comのみ許可し、ALVISロック/pagehide後は取り込みを中止。重複IDを除外し、既存 `data.learnings` に未承認の `external_research` メモとして保存。ユーザー承認までは会話コンテキストに入らない。
- v358のoffline-first regression run 47265256908 success。v359のoffline-first/dashboard-image run 47266173666 success。v360の公開学習Worker/承認済みDrive export helper tests run 47268082465 success。Worker deploy run 47267529116はGitHub Secrets `CLOUDFLARE_API_TOKEN` 未設定でvalidate段階failure（deploy未実行）。deploy workflow testはrun 47267750130でassertion誤りによりfailure後、Worker設定ファイルを検査する形へ修正しrun 47267856165 success。Drive adapter token-clear tests run 47268405446 success、offline-first run 47268405406 / 47268419194 success。v361のDrive一覧・復元UIを含むoffline-first regression run 47271301062はcompleted/success（offline-first、Drive adapter、Avatar Studio、dashboard-imageの全job成功）。Cloudflare Pages development preview browser smoke run 47271064067もcompleted/success（統合版表示、3D Avatar Studio、GLB morph export確認）。実機iPad/iPhone SafariとGoogle実アカウントでのDrive復元は未実施。
- Cloudflare Workers FreeのWorkers AI無料割当は10,000 Neurons/日。Gemma 4 26B A4Bは入力9,091/百万token・出力27,273/百万token。Worker Cron CPUは10ms/起動。無料枠を超える場合は有料化せず停止する設計。
- 未実施: Google Cloud OAuth Client ID/Drive API/実アカウント接続、Driveへの実バックアップ保存・一覧・復元の実通信確認、Cloudflare KV namespace作成/ID設定、GitHub Actions secrets/variable設定、Worker初回配置、Cron有効化、実Neurons/CPU計測、Cloudflare実Worker URLでのALVIS結果取り込み検証、継続OAuth権限、実機検証。
- Worker配置workflow `.github/workflows/deploy-alvis-public-learning.yml` はpush時のみ、branch=developmentかつpath=`workers/**` の変更時だけ実行。workflow_dispatchは使わない。checkout refもdevelopment固定、persist-credentials:false、permissions:contents:read。Cloudflare API Token/Account IDはGitHub Secrets、KV namespace IDはRepository variableで受け取り、`workers/prepare-wrangler.mjs` が形式検証して一時 `wrangler.deploy.toml` を生成。deploy後に削除し、`workers/.gitignore` で生成物を除外。設定手順 `docs/PUBLIC_LEARNING_DEPLOY.md`。Cloudflare Worker/KV/Secrets設定は未実施。
- 次工程: `docs/PUBLIC_LEARNING_DEPLOY.md` に従って既存WorkerとKV namespaceを作成し、GitHub secrets/variableを設定する。設定後にdevelopmentのworkers/へ安全変更をpushすればpath-filter付きdeploy workflowが実行される。Worker配置・Cronを確認。発行されたworkers.dev URLをALVIS自律成長画面へ入力し、公開学習結果の取得・承認フローを実通信で確認する。Google OAuth Client IDと実アカウント接続は別途確認。v360で承認済み公開学習メモのDrive保存UI、v361で暗号化バックアップのDrive一覧・手動復元UIを追加済みだが、実Google通信は未検証。
- 2026-12-04追加: 公開学習Workerの `GET /health` に最終実行状態を追加。成功/失敗、開始/完了UTC時刻、成功時のtopicIdだけを返し、例外本文や個人データは保存・公開しない。失敗状態をKVへ記録した後、元の例外はscheduled実行へ再throwしてCloudflare側の失敗記録を維持する。専用テスト run 47271937869 completed/success。Worker deploy run 47271937816はGitHub Actionsの入力検証でfailure（Cloudflare secrets/KV variable未設定）。deployは未実行。\n- 2026-12-04 v362追加: `index-integrated.html` のアプリ版表示とService Worker shell cacheをv362へ更新。公開学習画面はWorkerの `/health` を資格情報なしで取得し、最終Cron実行の成功/失敗・完了日時・公開テーマIDを表示する。健康状態取得に失敗しても公開学習結果の取得は継続する。クライアント側でWorker health envelopeと日時/IDを検証し、APIの余分なフィールドは取り込まない。Worker専用テスト run 47272145711 success、offline-first regression run 47272157629 success。Dashboard preview browser smoke run 47272150814は確認中。実機Safariは未確認。\n- developmentのみ。main/productionは変更禁止。現行ALVIS URLはこのファイル冒頭の正本を使用。

## 開発再開時の優先順

1. この節とREADME.mdで現行URL・ブランチ・HEADを確認する。
2. docs/ALVIS_SPEC.md、docs/ARCHITECTURE.md、docs/DEVELOPMENT.md と該当する機能設計書を読む。
3. 最新development HEADのコードを取得してから変更する。古いローカル断片を前提に編集しない。
4. 変更はdevelopmentのみ。既存データ、Qwen/Kokoro、暗号化バックアップ、オフライン起動を保護する。
5. 検証できた範囲と未検証範囲を分けて報告する。実機・公開配信・CIを推測で成功扱いしない。

---

## 3D依存CDNのオフライン再利用テストとブラウザSmoke完了 (2026-11-28)
- 現在のdevelopment HEAD: `5c8d7350c4894448e67fb2aa21814f544903c68c`。アプリ本体ビルドはv348。main/本番は未変更。
- GitHub Actions run `46131281205` (Dashboard preview browser smoke): completed/success。job `preview-browser-smoke` success。
- GitHub Actions run `46131230369` (Offline-first regression): completed/success。jobs `offline-first` と `dashboard-image` の両方success。
- Cloudflare Pages deployment for this development commit: success。これらはCI/preview確認であり、iPad Pro M1 / iPhone 17 Pro Maxの実機Safari確認ではない。
- Service Workerのtrusted CDN cache (`alvis-deps-v2`)について、jsDelivrのThree.js 0.186.0 / three-vrm 3.5.5とGoogle CDNのmodel-viewer 4.1.0を、オンライン初回取得後にキャッシュし、通信断時に再利用できる回帰テストを追加。テストのみの変更で、Service Worker実装、CDN URL、import map、モデル保存形式、ユーザーデータは変更していない。
- 現行の依存参照を再点検:
  - ALVIS VRM runtime (`assets/alvis-vrm-runtime.js`) はbare importの `three` / `three/addons` / `@pixiv/three-vrm` を使用。主import mapはThree.js 0.186.0とthree-vrm 3.5.5をjsDelivrから参照。
  - 既存GLB表示はmodel-viewer 4.1.0をGoogle CDNから遅延import。
  - Kokoro音声は `kokoro-js-jp@0.2.0` をjsDelivrから遅延importし、同CDNのdistをassetsUrlに指定。今回の3D依存オフラインテストの対象外で、モデル/音声アセットの完全オフライン保証とは別扱い。
  - HTMLにはThree.js 0.180.0 / three-vrm 3.5.5を参照する別のimport mapも存在し、Avatar Studioのローカルvendor Three.js r180とは別経路。バージョンを混在させず、各実行コンテキストを分けて検証する。
  - `@interviewflowai/talking-avatar@0.3.0` はimport mapに登録されているが、現行HTML内に実際のimport/use参照は見つからなかった。未使用と確定するまでは削除しない。
- 重要: 今回のオフラインテストが保証するのは、対象3D依存をオンラインで一度取得した後のキャッシュ再利用。初回から完全オフラインでのAvatar/GLB表示、Kokoro初回起動、モデル重み/音声アセットの完全キャッシュは保証しない。
- 次工程: CDN依存の完全なmodule dependency closure、各packageの公式ライセンス/NOTICE、ファイル容量、同一オリジンでのmodule path/import map整合性を確認する。まずThree.js 0.186.0とthree-vrm 3.5.5を既存CDN fallbackを壊さずローカル同梱できるか、小さな独立検証で判断する。Avatar Studioのr180 vendorをALVIS runtimeへ流用しない。
- 18号高品質実メッシュは未取得。無料・権利・プライバシー条件を満たす生成経路は未確定。参照画像の外部送信・課金なし。
- iPad/iPhone実機SafariでのGPUメモリ・長時間表示・初回オフライン起動は未確認。CI成功を実機検証済みと表現しない。
- 既存IndexedDB、Qwen、Kokoro、記憶、履歴、同期、暗号化バックアップの保存形式/ユーザーデータは変更していない。

## 開発再開時の状態確認・v348最終検証 (2026-11-28)
- 休止後にdevelopmentブランチを再確認。HEADは `99293220cbcb2b10a9216457eaa6c4d483342c76`（2026-11-25）。main/本番には変更なし。
- v348の不正拡張子ロードロック解除、二重読み込み防止、関連回帰テストを再確認。
- 最終CI: Offline-first regression checks run `45707943102` success。Dashboard preview browser smoke run `45707942919` success。後者のPlaywright検証では統合ダッシュボードとAvatar Studioの描画/GLB morph exportまで成功。Cloudflare Pages preview deploymentもsuccess。
- 直前の失敗run `45707862082` はdashboardテストがService Worker v347を期待していた古いassertionによるもの。テストをv348へ揃えた後、最新run `45707943102` でoffline-first成功を確認。アプリ側のv348キャッシュをv347へ戻す修正はしていない。
- VRM runtimeを再監査。WebGL context lost/restored、Avatar非表示時のrender loop停止、dispose時のResizeObserver/event listener解除、VRMUtils.deepDispose、renderer.dispose/forceContextLossは実装済み。現時点でGPU解放ロジックに新たなコード変更は不要と判断。
- オフライン依存の残課題: import mapのThree.js/three-vrmはjsDelivr、GLB表示用model-viewerはGoogle CDNから遅延import。Service Workerは成功した信頼CDN依存を `alvis-deps-v2` にキャッシュし、既に一度オンライン取得した依存は再利用可能。ただし初回Avatar/GLB表示を通信なしで行う保証はまだない。次工程で依存のローカル同梱可否とライセンス/バージョン整合性を調査する。現状のThree.js runtimeは0.186.0、three-vrm 3.5.5、Avatar Studio vendor Three.jsは別バージョンのため、単純なファイル流用は禁止。
- 18号高品質実メッシュは未取得。無料・権利・プライバシー条件を満たす生成経路は未確定。参照画像の外部送信・課金は引き続き未実施。
- iPad Pro M1 / iPhone 17 Pro Maxの実機SafariでのGPUメモリ・長時間表示・オフライン初回起動は未確認。CIの成功を実機検証済みと表現しない。
- 次の作業: まず3D依存ライブラリのローカル同梱可能性をバージョン整合性・ライセンス・容量・Safari動作の観点で調査し、ALVIS本体の既存データ/モデル保存形式を変えずに段階的にオフライン化する。その後18号の無料実メッシュ生成経路を再調査する。
- 開発方針: developmentのみ。main/本番変更禁止。既存のQwen、Kokoro、記憶、履歴、同期、暗号化バックアップは維持。

## 不正な拡張子選択時の3Dモデル読み込みロック解除 (2026-11-26)
- 調査で、VRM/GLB以外のファイルを選択した場合、ロードロックを取得した直後に try/finally の外で return しており、ロックが解除されない不具合を確認。
- 修正: 拡張子の検証を try 内へ移動。無効形式で早期 return しても finally が必ず実行され、ロックと file input
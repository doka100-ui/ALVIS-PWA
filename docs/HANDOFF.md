# ALVIS 現行情報・最優先引き継ぎ (2026-12-04)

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
- アプリ本体ビルド: v358（Drive OAuth UI・暗号化バックアップのDrive保存を追加。Service Worker cacheもv358へ更新）
- 自律成長システムはPhase 1部分実装。安全な自動コード修正ランナー、CI必須ゲート、rollback自動化、外部スケジューラー接続は未実装。
- 実機iPad/iPhone Safari検証・公開環境での最新デプロイ確認は、確認済みと記録されない限り未実施扱いにする。

## Google Drive連携・アプリ終了中の公開学習（2026-12-04）

- ユーザーがアプリ完全終了中の学習を希望し、無料枠優先のクラウド実行環境利用を承認。Google DriveとALVISの連携も希望。
- 詳細仕様: `docs/GOOGLE_DRIVE_AUTONOMY.md`。自律成長仕様との接続: `docs/ALVIS_AUTONOMOUS_GROWTH.md`。
- Phase A設計完了。Phase B1として `assets/alvis-drive-client.mjs` の独立Drive APIアダプター、`tests/alvis-drive-client.test.mjs` のmock fetch単体テスト、`.github/workflows/alvis-drive-client-tests.yml` の専用Node.js 22テストWorkflowを追加。run 47263677333 success。
- Driveアダプターは短命access tokenを呼び出し時に受け取るだけで、トークンを永続保存せず、refresh token/Client Secretを扱わない。drive.file scope前提。フォルダ作成、フォルダ内一覧、新規テキストアップロード、テキスト取得、明示ID指定削除を実装。
- 専用テストWorkflowはdevelopmentへの対象ファイルpush/PR時にmockテストだけを実行し、contents:read以外の権限を要求しない。初回実行 run 47263677333 はsuccess（Node.js 22）。
- Phase B2として統合版のクラウド同期ページへGoogle Drive接続UIを追加。Google Identity Servicesは「Google認証を準備」を押した時だけ読み込み、ユーザー操作でdrive.fileの短命access tokenを取得。ALVISフォルダ作成、接続テスト用ファイルの作成/読取/削除を実装。ロック/ページ終了時にメモリ上のtokenを破棄。OAuth chooserが閉じられた場合の120秒復帰、遅延callbackの無効化も実装。OAuth Client ID/Google Cloud設定と実アカウント接続は未確認。設定手順: `docs/GOOGLE_DRIVE_OAUTH_SETUP.md`。
- Phase Cの初期機能として「暗号化バックアップをDriveへ保存」ボタンを追加。ALVISログイン中・Drive接続中にユーザーが押した場合のみ、既存 `ALVIS_ENCRYPTED_V1` の暗号化レコードを復号せずJSONラッパーに入れ、新しいタイムスタンプ付きファイルとしてDriveへ保存する。自動アップロード/上書き/復号/自動復元はしない。Driveからの一覧・ダウンロード・復元UIは未実装。
- 既存同期は独自Workerの `/sync/vault-load` / `/sync/vault-save` を利用。Google Drive連携を別系統で実装し、既存同期先を流用しない。
- 最新CI: Offline-first regression run 47265689173 はsuccess。offline-first、Drive adapter単体テスト、avatar studio、dashboard-imageの各job/stepが成功。Dashboard preview browser smoke run 47265689107 はCloudflare Pages preview deployment待ちで、実ブラウザ検証結果は未確定。
- Google Driveはユーザーが確認できるALVIS専用フォルダを使用。OAuthはdrive.file最小権限を基本とする。アプリ終了中のWorkerがDriveへ直接保存するにはrefresh tokenの継続利用とバックエンドSecret Storeが必要なため、実装前に別途明示同意を得る。
- Workerへ送るのは公開学習テーマのみ。個人会話/長期記憶/復号鍵/端末情報/暗号化バックアップは送らない。成果はpendingで保存し、次回起動時に検証してユーザー承認後に取り込む。
- 未実施: Google Cloud Console設定、Drive API有効化、OAuth Client ID/OAuth consent、実Googleアカウントでの認証・Drive API通信、Driveバックアップ実保存確認、Driveからの一覧/復元UI、refresh token、Cloudflare Worker/Cron/Secrets、アプリ終了中のDrive保存、iPad/iPhone実機検証。
- 次工程: `docs/GOOGLE_DRIVE_OAUTH_SETUP.md` に従い、Google CloudでDrive APIとWeb OAuth Client IDを設定する。developmentのAuthorized JavaScript originは `https://development.alvis-pwa.pages.dev`。GIS Token modelのpopup flowなのでredirect URIは不要。Client IDだけをALVIS画面へ入力して接続テストを行う。Client Secret/refresh tokenは入力しない。
- developmentのみ。main/productionは変更禁止。現行ALVIS URLはこのファイル冒頭の正本を使用。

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
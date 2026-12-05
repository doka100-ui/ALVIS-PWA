# ALVIS 緊急復旧手順

この文書は、ALVIS本体へログインできない場合だけでなく、復旧ページ自体が開けない場合も含めた、3段階の復旧方針を定義する。

## 復旧の優先順位

### 1. ALVIS本体による自己復旧
- ALVISが起動できる場合は、アプリ内の診断・修復機能を優先する。
- 変更前に原因と対象範囲を確認し、既存データを保持する。
- 可能なら修正前後のビルドID、テスト結果、変更ファイルを記録する。

### 2. 独立した復旧ページ
- ALVIS本体にログインできない場合は、次の静的ページを開く。
  - https://development.alvis-pwa.pages.dev/recovery/
- このページはALVISのログイン・チャット・Qwen初期化に依存しない。
- 診断情報を取得し、確認ダイアログ後にALVISの `/service-worker.js` 登録だけを解除し、`alvis-cache-*` キャッシュだけを削除する。他アプリのService Workerは対象外。
- ChatGPTへ渡す復旧依頼文をワンタップでコピーできる。GitHub上の `docs/RECOVERY.md` も直接開ける。
- この修復は起動キャッシュだけを対象とし、localStorage、IndexedDB、長期記憶、会話履歴、写真保管庫、暗号化バックアップを削除・初期化してはならない。
- 既知の固定配信版として https://b052500b.alvis-pwa.pages.dev/index-integrated.html （v403）を案内する。ただしこれは当時の固定デプロイであり、最新状態ではない。現行の正常版と誤認しない。
- Cloudflare Pagesの配信障害・DNS障害・ネットワーク障害などで復旧ページも開けない場合は、次の段階へ進む。

### 3. ChatGPTからGitHubを直接修復
- ユーザーがこのChatGPT会話へ戻れる場合、ALVISの復旧ページを使わずに、私がGitHubコネクターでリポジトリを調査・修正する。
- 対象リポジトリは `doka100-ui/ALVIS-PWA`、対象ブランチは必ず `development` のみ。
- 作業開始時とコミット直前に `development` の最新HEADを取得し、古いSHAを前提に上書きしない。
- 変更は小さく分け、既存テスト・オフライン回帰・プレビュー検証を可能な範囲で実行する。
- Cloudflare Pagesが利用可能ならdevelopment previewの自動デプロイとURL上のビルドIDを確認する。Cloudflare自体が停止中なら、GitHub上の修正準備までに留まり、配信復旧を完了したとは報告しない。
- GitHubコネクターも利用できない場合は、ユーザーに秘密情報を貼らせず、GitHubの画面で行える最小限の手動手順を案内する。

## 絶対に守る保護ルール
1. `main`、本番Pages、既存の本番Workerには触れない。ユーザーの明示許可なしに変更しない。
2. localStorage、IndexedDB、暗号化保管庫、長期記憶、会話履歴、写真保管庫、Google Driveバックアップを削除・初期化・上書きしない。
3. 「全データ削除」「サイトデータをすべて消去」「保管庫を再作成」を復旧手段として案内しない。
4. キャッシュ修復はService WorkerとALVIS専用キャッシュに限定する。
5. APIトークン、GitHub PAT、パスワード、復号鍵をChatGPTやALVISのチャットへ貼り付けない。必要な資格情報はGitHub/CloudflareのSecretsへ直接登録する。
6. 無料枠を維持し、有料プラン・カード登録・従量課金をユーザーの明示許可なく有効化しない。
7. コード変更、テスト成功、Cloudflare配信成功、実機動作確認をそれぞれ区別し、未確認を完了と報告しない。

## 復旧後の確認
- GitHubの変更先が `development` であること。
- CIが成功していること。失敗した場合は原因を確認し、成功扱いにしない。
- Cloudflare Pages development previewが対象ビルドIDを配信していること。
- ALVISのログイン画面と基本チャットが起動すること。可能ならChromium/WebKit smokeとoffline-first regressionも確認する。
- 既存データを削除せず、ログイン後に長期記憶・履歴・写真・同期状態が保持されていることを確認する。
- 実機iPhone/iPadで未確認なら、その旨を明記する。

## 限界
3段階は復旧経路を分離するための設計であり、インターネット接続、GitHub、Cloudflare、ChatGPTのすべてが同時に利用不能な場合に遠隔修復を保証するものではない。その場合はサービス復旧後にGitHubの `development` から再開する。復旧ページのURL自体がCloudflare Pagesと同じ配信基盤にあるため、Cloudflare全体の障害時には独立して動作しない。第3段階はこの依存を補うための経路である。

## 現在の復旧URL
- ALVIS development: https://development.alvis-pwa.pages.dev/index-integrated.html
- 独立復旧ページ（ALVIS認証非依存）: https://development.alvis-pwa.pages.dev/recovery/
- 固定履歴版 v403: https://b052500b.alvis-pwa.pages.dev/index-integrated.html （参考用。最新ではない）
- GitHub development: https://github.com/doka100-ui/ALVIS-PWA/tree/development

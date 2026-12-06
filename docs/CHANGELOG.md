## 2026-12-06 — v404 ALVISチャットからの自律開発依頼パネル
- 成長計画に「ALVIS 自律開発エージェント」を追加。依頼文だけを専用Workerへ送信し、会話履歴・長期記憶・写真・暗号化保管庫は送信しない。
- APIキーは画面上の一時入力のみ。localStorage/sessionStorage/IndexedDBへ保存せず、ALVISロック時とページ終了時に入力欄を消去する。
- Workerはdevelopment向けDraft PR専用。現在は既存docs更新と新規tests作成のみで、アプリ本体の自動変更・自動マージは不可。
- クライアントに固定Worker URL検証、HTTPS強制、HTTP応答/PR URL検証、依頼長上限、no-storeを実装。Nodeテストを追加。
- WorkerデプロイとHTTP /health検証は成功。Agent clientテストは成功。Cloudflare Pages API直接デプロイworkflowは既存Pages用APIトークンの認証エラーで失敗したが、Git連携のdevelopment aliasがv404を配信していることをCIで確認。Chromium/WebKitの完全なブラウザ検証とiOS実機表示は別途確認が必要。
- Service Worker cache/buildをv404へ更新。IndexedDB/localStorageの既存保管庫、記憶、履歴、写真、Driveバックアップは変更しない。developmentのみ。

## 2026-12-06 — 自律開発エージェント初回設定ガイド
- Workerの現在の安全境界、GitHub/Cloudflare/ALVIS用Secrets、Fine-grained PATの最小権限、デプロイ確認方法を `docs/DEVELOPMENT_AGENT_SETUP.md` に整理。
- 既存WorkerはDraft PRのみで自動マージなし。初期許可はMarkdown更新と新規テスト作成のみ。
- Secrets未設定のためWorkerデプロイとチャット接続は未完了であることをHANDOFFに明記。READMEから設定ガイドへリンク。
- アプリ本体、main/production、保管庫、長期記憶、履歴、写真、Driveバックアップは変更なし。

## 2026-12-06 — 復旧コンソールの安全性とChatGPT退避経路を改善
- キャッシュ修復を確認操作付きにし、ALVISの `/service-worker.js` のみ解除。ALVIS専用 `alvis-cache-*` のみ削除し、他アプリのService Workerに触れない。
- 復旧ページが使えない場合に備え、GitHub上の復旧手順リンクとChatGPT向け復旧依頼文コピーを追加。
- 診断ではService Worker登録とALVIS専用キャッシュの情報を表示。個人データ内容は読み取らない。
- `tests/recovery-page.test.mjs` と専用GitHub Actionsワークフローを追加。初回CIでテストコードの問題を検出し修正。最終版のCI結果は別途確認が必要。
- main/production、長期記憶、履歴、写真、暗号化バックアップには変更なし。

## 2026-12-06 — 3段階の緊急復旧ルールを正式化
- ALVIS本体の自己復旧、ALVIS認証に依存しない復旧ページ、ChatGPTからGitHub `development` を直接修復する3段階を定義。
- 復旧ページ自体が開けない場合は第3段階へ進む。GitHub/Cloudflare接続が利用不能なら、未完了を明示し手動手順を案内する。
- `docs/RECOVERY.md` を追加し、READMEとHANDOFFから参照。復旧URL・固定v403配信の注意点・確認項目を記録。
- main/production、本番Worker、暗号化保管庫、長期記憶、履歴、写真、Driveバックアップは変更・削除しない。無料枠を維持。
- ドキュメントのみの変更。ALVISアプリ本体・Service Worker・Pages配信物は変更なし。

## 2026-12-06 — v402 定期AI学習履歴
- 6時間Cronの成功・失敗履歴を最大40回分記録し、成長計画内に表示。
- 成功記録にはテーマ、日時、AIモデル、結果件数を表示。失敗を成功扱いしない。
- 無料枠・個人情報非送信・承認制は維持。

## 2026-12-06 — v401 iOS Safariパスワード自動入力の復旧
- ログイン欄をネイティブpassword inputに戻し、Safariの `autocomplete="current-password"` を復旧。
- iOSのChatGPT等の内蔵WebViewでは既知のFace ID自動入力クラッシュ回避のためautocompleteをoffにする。
- 認証・暗号化データ形式は変更なし。developmentのみ。

## 2026-12-06 — v400 ALVISの学習履歴
- 成長計画画面に学習履歴を追加。記録日時・学習元・内容・承認状態を新しい順に確認できる。
- 既存の暗号化保管庫 `data.learnings` を表示するだけで、新しい外部送信や自動承認は行わない。
- アプリbuild / Service Worker cache v400。developmentのみ。

## v386 — ALVIS RESPONSE欄そのものをスクロール化（2026-12-05）
- v385で誤って別の履歴欄を表示した問題を修正。ユーザーが普段見る「ALVIS RESPONSE」カードの中へ質問・回答履歴 `#chatLog` を移動。
- スクロール対象を実際のチャット欄内に限定。カード外枠・入力欄は会話量に応じて拡張せず、内側の履歴だけを最大22vhでスクロール。
- 最新回答だけの重複テキストは非表示にし、質問とALVIS回答を一つのチャット欄で時系列表示。送信後は既存のrenderChat末尾スクロールを使用。
- service worker cache/build v386。会話データ形式、推論、写真/記憶/同期/バックアップ処理は変更なし。Playwrightでチャット欄の親要素と内部スクロールを検証するテストを追加。iOS実機操作は未確認。
- developmentのみ。main/productionは変更しない。

## v385 — 会話履歴をスクロール表示（2026-12-05）
- チャット欄で質問とALVISの回答を両方確認できるよう、これまで非表示だった会話履歴 `#chatLog` を表示。
- 会話履歴部分だけを最大22vhの独立スクロール領域にし、iOS Safari向けの慣性スクロールを有効化。入力欄・外枠の高さを会話量に合わせて拡張しない。
- 最新回答だけを重複表示していた `ALVIS RESPONSE` パネルは非表示にし、会話履歴を一本化。送信後は既存の `renderChat()` が最下部へスクロールする。
- 会話データ、履歴保存形式、Qwen/Kokoro、写真暗号化、記憶/同期/バックアップ処理は変更しない。
- 静的回帰テストとPlaywrightで会話欄のスクロール検証を追加。offline-first regression run 47516817916はsuccess。Playwright smokeの更新後テストは未実行。iOS実機での指操作確認も未実施。developmentのみ。

## 2026-12-05 — v381 写真添付UIを＋ボタンへ変更\n- チャット入力欄の写真添付コントロールを、ChatGPT風の丸型＋アイコンに変更。iPhone/iPadで既存の写真ライブラリ/カメラ選択を開く動作は維持。\n- 写真圧縮・プレビュー・暗号化長期保存の内部処理は変更なし。アクセシビリティとブラウザ smoke の表示確認を追加。\n- Service Worker cache/buildをv381へ更新。developmentのみ。\n\n## 2026-12-05 — v380 元号年齢計算エンジン
- 独立モジュール `assets/alvis-age-calculator.mjs` を追加。昭和/平成/令和の略記（例: `s19.4`, `h7.1`, `r1.5.1`）を決定的に解析し、日本時間の今日を基準に満年齢を計算する。
- 誕生日が未到来の場合の減算、当月で日が不明な場合の確認、元号の開始/終了境界、存在しない日付を検証。回答には西暦変換・基準日・計算式を含める。
- ALVISチャットでは対象入力をQwen3の起動条件より前に判定し、ローカル計算結果をそのまま履歴へ保存/表示。オフラインでも動作し、通常の会話や画像処理には介入しない。
- 専用Nodeテストを追加し、誕生日当日/前日、昭和/平成/令和、元号境界、日付不正、当月の日付不明を検証。CIへ組み込み。
- Service Worker cache/buildをv380へ更新。既存のAIモデル、記憶、履歴形式、暗号化、同期、バックアップ、音声、アバターは変更しない。

## v379 — 写真の暗号化長期保管・履歴の選択削除（2026-12-05）
- チャットから送った写真をIndexedDBの専用保管庫へ保存。既存のALVIS AES-GCM鍵で写真バイナリを暗号化し、暗号化保管庫のメタデータから参照する。写真本体をlocalStorageの容量制限から分離。
- 履歴ページに写真ギャラリーを追加。写真名・保存日時を確認し、選択した写真だけを削除できる。写真削除時は会話テキストを残し、画像リンクだけを解除する。
- 会話・作業履歴に複数選択と一括削除を追加。写真付き会話の履歴を削除した場合は、添付写真も写真保管庫から削除。
- v378までに保存した最大4枚のインライン写真は、次回ログイン時に暗号化IndexedDBへ自動移行する。
- 旧保管庫/バックアップはphotoArchive欠落時に空配列で補完し、後方互換を維持。Service Worker/build v379。
- 写真本体は現時点でこの端末内に保存。既存のクラウド同期・暗号化JSONバックアップにはまだ含めない（別端末への写真移行・端末紛失対策は次工程）。developmentのみ。

## v378 — ALVISチャット写真添付（2026-12-05）
- チャット欄に写真選択ボタンを追加。iPhone/iPadの写真ライブラリやカメラから画像を選択できる。
- 選択画像は端末内でJPEGへ変換し、長辺1280px以下・400KB以下へ圧縮してから送信待ちプレビューへ表示。元画像は外部へ送らない。
- 送信した写真は既存の暗号化保管庫の会話履歴へ保存。直近4枚を保持し、古い画像本体は容量保護のため削除して会話テキストは残す。
- 現在のQwen3-4Bは画像内容を解析できないため、写真受信を明示し、画像を理解したふりをしない。ローカル画像認識モデルの導入は別工程。
- 既存の記憶・同期・バックアップ形式を維持。アプリ build/cache を v378 へ更新。developmentのみ。



## 2026-12-05 — 巡回カーソル破損時の自動復旧
- KVの巡回カーソルが数値以外・負数・小数・安全整数範囲外になった場合、先頭ソースへ安全に戻して調査を継続するよう修正。
- 異常値4種類からの復旧をテストに追加。KVの不整合でCron全体が停止するリスクを低減。


## 2026-12-05 — 自律学習Workerの稼働診断を拡張
- \`/health\` に固定調査ソース数、現在の巡回位置、次回調査テーマID、Cron設定を追加。秘密情報・個人データ・調査本文は返さず、Workerが配置された後に巡回状態を確認できるようにした。
- KV読取に失敗してもhealth応答全体は落とさず、安全な既定値を返す。
- health応答のテストを追加。Cloudflareへの実配置・Cron実行確認とは区別する。


## 2026-12-05 — 正規化テストのCI実行漏れを修正
- 新規の \`tests/alvis-research-output.test.mjs\` がpush時の変更検知には含まれていた一方、Nodeテスト実行コマンドとpull_request側のpathsには含まれていなかったため修正。
- PEM秘密鍵の除去と、findings/nextExperimentsの件数上限テストを追加。


## 2026-12-05 — 自律点検対象へAI出力検証コードとテストを追加
- 公開学習Workerの固定調査対象を11件へ拡張し、新しい出力正規化モジュールと専用テストも定期自己点検の対象に追加。既存の6時間Cronの巡回方式を維持し、任意URL巡回は追加しない。
- 11件すべての巡回とカーソル周回、および新規2ソースの取得をテストで検証。実際の定期稼働はCloudflare Worker/KV配置とSecrets設定後に確認する。


## 2026-12-05 — 公開学習AI出力の厳格な正規化
- 公開ソースを読んだAIの応答を、そのままKVへ保存しないよう独立モジュール \`workers/alvis-research-output.mjs\` を追加。JSON形式/型を検証し、文字列以外の配列要素を破棄、制御文字と長さを制限。秘密鍵/API token/client_secret/refresh_tokenらしき文字列は保存前にマスクし、confidenceをlowへ強制する。
- Workerは正規化後の値だけをpendingへ保存。出典URLはWorker側の固定ソース定義を使い、AI応答から出典を採用しない。既存のpublic-only・承認待ち・個人データ非送信の境界は維持。
- 専用テストを追加し、Worker CIへ組み込み。これはAI出力の安全な取り込み改善であり、コード生成・GitHub書き込み・自動デプロイを実装するものではない。
- developmentのみ。main/production・ALVIS本体・個人データ・Drive/暗号化バックアップは変更しない。
## 2026-12-05
- Avatar Studio v3: latest-first GLB fetch test updated to assert the current `cachedPut(key,fresh)` implementation and visible latest-save status. Fixed a malformed literal newline in the test. Commit cf51fea604190dae6416738c7bee5df96d08fa56; CI pending at handoff.

## 2026-12-05
- Avatar Studio v3 only: add reversible outfit geometry deformation so the optional shirt follows the body-region silhouette controls in the same body-local coordinate space. Clone and preserve base vertices to avoid cumulative deformation; no changes to ALVIS core or user data. Visual fit still requires browser screenshot and iPad/iPhone verification. development only.

## 2026-12-04
- Avatar Studio v3: deployed browser smoke run `47320036219` passed on Chromium and WebKit, including iPhone WebKit dashboard, 3D mesh rendering, morph deformation, shared skeleton and GLB checks. Inspected the full-body screenshot; silhouette deformation is active, but exact 170cm/50kg calibration, natural facial/hair presentation and shirt fitting remain unfinished. Keep no-outfit as diagnostic default until clothing follows body morphs. ALVIS core v377 and user data unchanged; development only.

## 2026-12-04
- Avatar Studio v3: inspect deployed screenshot and identify white T-shirt mesh not conforming to body morphs; make no-outfit the default for accurate silhouette review while retaining shirt as an experimental option. Strengthen slim target preset and add direct vertex-displacement assertions to browser smoke tests. Actual visual quality remains under review; no changes to ALVIS core v377 or user data.

## 2026-12-04
- Avatar Studio v3: enable real reversible region-based SkinnedMesh silhouette deformation for shoulders, bust, waist, hips, thighs and calves; add six body-region controls and a slim target preset. Prototype regression tests pass; browser visual verification pending. No changes to ALVIS core v377 or user data.

## 2026-12-04
- Avatar Studio v3: restore skeleton diagnostic status label; extend regression coverage for full-body camera framing and optional white top. Prototype tests pass (18/18); deployed browser screenshot pending.

## 2026-12-04
- Avatar Studio v3: full-body camera auto-framing based on measured model bounds; add optional CC0 white T-shirt outfit and outfit toggle. No changes to ALVIS core v377 or user data.

## 2026-12-04 — Avatar Studio v3 実モーフ反映テスト追加
- 主要GLBモーフの実ウェイトを診断に追加。女性ベース/細身/身長/比率が有効か、胸部初期モーフが0か、スライダー操作で実際のGLBウェイトが変わるかをPlaywrightで検証する。
- 形状の見た目が正常かどうかは、この数値テストだけでは保証しない。

## 2026-12-04 — Avatar Studio v3 起動構文エラー修正
- デバッグ診断オブジェクトの `getReport` 戻り値を閉じる括弧の不足を修正。これによりv3のJavaScriptが初期化前に停止する問題を解消。
- ブラウザCIでGLBロード・人体メッシュ描画・モーフ反映を再検証予定。形状修復は未確認。

## 2026-12-04 — Avatar Studio v3 初期モーフウェイト初期化
- GLBに埋め込まれた初期morph weightsを全メッシュで0にリセットしてから女性ベース形状と体型プリセットを適用。GLB内の意図しない初期変形が残る可能性を排除。初期化数をデバッグ診断へ追加。表示の修復はブラウザ検証待ち。

## 2026-12-04 — Avatar Studio v3 胸・胴体崩れの切り分け修正\n- 実機画像で胸部/胴体の破綻を確認したため、実表示未検証の共通Skeleton再バインドとjoints sidecarの骨格オフセット適用を一旦停止。各GLTFメッシュの元Skeleton/BindMatrixを保持し、人体モーフのみの基準形状へ戻す。\n- 初期プリセットをweight -0.20、muscle -0.08、height +0.35、proportions +0.25に戻し、胸部専用モーフは全て0から開始。\n- 実機での正常表示確認後に胸部モーフと骨格補正を段階的に再導入する。ALVIS本体v377・記憶/履歴/Driveデータは変更なし。developmentのみ。\n\n
## 2026-12-04 — Avatar Studio v3 骨格診断と実ブラウザ検証
- 共通骨格接続を安全化。骨名の正規化照合を追加し、skinIndex全件の妥当性を事前検証してから再マッピングするよう変更。失敗メッシュ名・骨数・スキニングメッシュ数を診断表示。
- ブラウザから読み込み結果を取得する開発専用診断口を追加。v3専用Playwrightスモークテストを新設し、実際のGLB読み込み、共通骨格接続、WebGL描画、スクリーンショット取得をCIで検証するよう設定。
- CIはデプロイ後のCloudflare preview URLで実行。実機iPad/iPhoneでの見た目確認は引き続き未完了。ALVIS本体、記憶、履歴、Driveデータは変更なし。developmentのみ。

## 2026-12-04 — Avatar Studio v3 全身メッシュの共通骨格化
- 実機スクリーンショットで胸・胴体のメッシュが崩れていることを確認。原因候補として、GLTFLoaderがスキニングメッシュごとに別Skeletonを生成する一方、既存処理はBodyメッシュの骨格だけをjoints sidecarで更新していた点を特定。
- Bodyの骨格を基準に、各スキニングメッシュのskinIndexをbone nameで再マッピングし、共通Skeletonへbindする処理を追加。これにより顔・胴体・四肢などが同じ骨格オフセットを受ける設計へ変更。
- 読み込み完了ステータスに共通骨格へ接続できたメッシュ数と未接続数を表示。静的回帰テストを追加。
- 実機描画の修復確認は未実施。未接続メッシュが残る場合はログ表示を確認して個別対応する。ALVIS本体v377、既存Avatar Studio、記憶/履歴/Driveデータは変更なし。developmentのみ。
## 2026-12-04 — Avatar Studio v3 モデル体型・骨格追従
- CC0人体GLBのjoints sidecarを読み込み、人体モーフに合わせて骨位置とbind inverseを更新する処理を追加。
- 170cm/50kg目標プリセットを細身モデル寄りに再調整（体格 -0.48、筋肉 -0.10、身長 +0.11、全身比率 +0.32）。実寸保証ではなく目標値。
- ALVIS本体v377、既存アバター、記憶/履歴/Driveデータは変更なし。developmentのみ。実機視覚確認は未実施。

## 2026-12-04 - Avatar Studio v3 胸部形状の人体モーフ対応
- MakeHuman標準の胸サイズ/張り/高さ/間隔/丸みモーフと、サイズ×硬さ/筋肉のcorrective morphを追加。
- 目標体型を穏やかな全身比率へ変更。胸は標準モーフで自然な曲面を目指し、独自球体/頂点変形は使わない。
- 実機描画未確認。ALVIS本体・保存データ変更なし。developmentのみ。

## 2026-12-04 - Avatar Studio v3 骨格を崩さないモデル体型補正
- スキニング済み人体メッシュへの独自bind-pose頂点スケーリングを廃止し、モデル標準の人体マクロモーフで細身/脚長/全身比率を調整。
- 目標プリセットをweight -0.20、muscle -0.08、height +0.35、proportions +0.25に変更。女性形状・corrective morphsを維持。
- 170cm/50kgは目標ラベルであり実寸校正ではない。ALVIS本体と保存データは変更なし。developmentのみ。静的テスト更新、実機描画未確認。

## 2026-12-04 - Avatar Studio v3 自然なモデル体型へ補正
- 部位別変形を固定ワールドY帯から全身高さ正規化の滑らかなプロファイル方式へ変更。隣接部位の段差を抑え、局所変形量を最大約3.5%に調整。
- 170cm/50kg目標プリセットを過度な細さから自然な細身へ変更。肩・胸・ウエスト・ヒップ・太もも・ふくらはぎ・腕を緩やかに調整。
- 実寸・実機描画は未検証であることを維持。ALVIS本体と保存データは変更なし。developmentのみ。テスト追加。

## 2026-12-04 - Avatar Studio v3 170cm・50kg体型プリセット
- 170cm・50kg（BMI約17.3）を目標にした細身シルエットプリセットを追加。肩/胸/ウエスト/ヒップ/太もも/ふくらはぎ/腕の局所形状値をまとめて適用できる。
- 初期表示にもプリセットを適用し、個別スライダーで微調整可能。
- 実寸・モデル全高は未校正であることをUIと引き継ぎに明記。ALVIS本体v377と既存データは変更なし。developmentのみ。
- v3静的回帰テストを追加。実機描画・iPad/iPhoneでの形状確認は未実施。

## 2026-12-04 — v3 顔立ち調整を強化
- 体型調整を追加: MakeHuman CC0 macro targetsを使い、体格（weight min/max）、筋肉（muscle min/max）、身長（height short/tall）、全身比率（proportions uncommon/ideal）を双方向スライダー化。女性体型とweight/muscleの組み合わせ補正（corr morph）も反映。身長プラス側は元モデルの+0.71m変化を抑えるため0.45上限（上流CharacterCreator runtimeと同じ設定）。
- 現モデルに独立した腰幅/ウエスト/ヒップ/肩幅の専用ターゲットはないため、現段階は全身macro調整。18号の体型へ正確に一致したとは言えない。次工程で局所体型ターゲットの追加/比較を検討。顔・アクセサリーの配置と体型モーフ時の追従も実機未確認。
- 追加改善: 18号参照に合わせ、CC0 GLB sidecarのhead/neck joint座標を参照して金色フープピアス2個・細いネックレス・首側面バーコードを独立低ポリゴンメッシュで追加。表示/非表示を切替可能。座標はsidecarを基準にした初期配置で、実画面での重なり・左右/前後位置は未確認のためユーザー実機で確認が必要。アクセサリーは頭部スキニングに追従せず固定配置（静止アバター向け試作）。
- 顔13カテゴリをMakeHumanの対向モーフ仕様に合わせ、-1〜+1の日本語スライダーへ変更。女性体型の初期モーフ、顔アップ/上半身カメラを追加。
- 双方向モーフとカメラ切替の回帰テストを追加。実機描画・顔の参照一致は未検証。v377本体と既存データは変更なし。

## 2026-12-04 — Avatar Studio v3 人間メッシュ試作
- CI: Avatar Studio prototype tests run `47301797161` completed successfully (v2 + v3 static regression checks). This does not test actual GLB network download, browser rendering, offline relaunch, or iPad/iPhone GPU performance.
- MakeHuman CC0生成GLBを読み込む独立Avatar Studio v3を追加。v2は比較用として維持。
- 約7.2MBのベース人間メッシュ、顔/ボディのモーフターゲット、53ボーンを含むGLBを初回取得し、専用IndexedDBにキャッシュする設計。2回目以降は端末内からロード。
- CC0アセットのみを利用し、元リポジトリのGPLコードは取り込まない。Three.js r180 GLTFLoader/BufferGeometryUtilsはMITとしてvendor。
- 顔モーフUI、髪型/髪色/瞳色調整を追加。実ブラウザ描画・CORS・実機性能・オフライン再読込・18号の参照一致は未検証。
- v2/v3静的回帰テストをCIで実行するよう設定。統合アプリbuild v377、既存アバター、記憶/履歴/Driveデータは変更なし。

## 2026-12-04 — 18号リアル頭部メッシュ方針の再調査
- 保存済みの18号確定参照シートを再確認し、顔・金髪ボブ・青い瞳・金のフープピアス・首のバーコード・ネックレスを再現対象として整理。
- v2の数式輪郭/球体パーツ方式は顔の骨格再現に限界があると判断し、比較用として残して次段階は人間頭部のCC0トポロジを使う方針へ。
- MakeHuman/MPFBのCC0コアメッシュ、顔変形ターゲット、Face Units/Visemesを候補に選定。アプリ本体コード（AGPL/GPL）は取り込まず、CC0アセットのみを利用する。
- Grab3Dの女性CC0ベースモデルも比較候補として確認したが、参照一致・顔表情リグは未確認のため採用保留。
- アセットのバイナリ取得・ローカル同梱・実機描画は未完了。今回はドキュメントのみ更新し、アプリ本体・既存アバター・v377・ユーザーデータは変更しない。

## 2026-12-04 — Google Drive容量・バックアップ一覧の強化（v375）
- Google Drive `storageQuota.limit` が省略されるアカウントを「上限なし」と表示し、未取得値を誤って0 Bと表示しないよう修正。容量レスポンスの欠落/不正値を安全に扱う。
- 暗号化バックアップと承認済み公開学習メモの保存成功後、Googleアカウント容量を自動再取得。
- Driveバックアップ一覧をページネーション対応し、最大5ページ・500件を取得。繰り返しページトークンを検出して停止し、最大件数を超える無制限取得を防止。
- 既存Driveファイルの削除/上書き、OAuth scope拡大、ローカルデータ形式変更は行わない。
- app build / Service Worker cache v375。developmentのみ。

# 変更履歴

## 2026-12-04 - 公開学習Workerの無料枠監査
- Cloudflare Workers Free / Workers AI Free / Workers KV Freeの現行上限とGemma 4の公式単価を照合。
- Cron最大4件/日、AI概算100〜200 Neurons/日、KV書き込み最大12件/日として見積もりを記録。無料枠超過時に有料化せず停止する方針を明文化。
- Cloudflareの実アカウント料金プランや実使用量は未確認。WorkerはSecrets/KV設定が完了するまで未配置。


## 2026-12-04 - v377
- Avatar Studioの口元が顎下へ落ちて見える原因を修正。表情更新処理が基準高さを0へ戻していたため、0.10の基準高さを保持しながら笑顔/悲しみの差分だけを加算。
- 口パーツ群を顔面側のZ位置0.02へ戻し、母音viseme morphは維持。
- app build / Service Worker cache v377。v376のDrive容量・バックアップ一覧・ロック解除後の再接続機能を維持。既存ローカル/Driveデータは変更しない。


## 2026-12-04 - v376
- Google Drive連携中にALVISをロックしてtokenを破棄した後、保管庫を解除すると接続ボタンを再度使えるよう修正。認証開始は引き続き明示的なユーザー操作のみ。
- Driveセッション再開の回帰テストを追加。
- app build / Service Worker cache v376。v375の容量表示・保存後の容量更新・最大500件一覧を維持。既存Driveファイル/ローカルデータは変更しない。


## 2026-12-04 - v374
- Avatar Studioの正面/横顔画像で口元が顎の下に見える位置ずれを確認し、口パーツ群を0.10単位上げ、Z方向へ0.08後退。口腔内メッシュの相対位置を維持。
- アプリbuild IDとService Worker cacheをv374へ更新。v372のGoogle Drive容量表示を維持。
- Avatar Studio回帰テストとdashboard/offline-firstの固定バージョン検査をv374へ更新。


## 2026-12-04 - v373
- Avatar Studioの横顔で口元が顔面輪郭とずれて見える問題に対し、口パーツ群のZ位置と口腔内メッシュの相対位置を再調整。
- v372で追加したGoogle Drive保存容量表示を維持したまま、アプリbuild IDとService Worker cacheをv373へ更新。
- Avatar Studio回帰テストとdashboard/offline-firstの固定バージョン検査をv373へ更新。


## 2026-12-04 - v372
- Google Drive連携にアカウント全体の保存容量・上限・Drive使用量の表示と手動更新を追加。Gmail/Googleフォト等との共有容量であることを明記。
- Drive API about.getを既存のdrive.fileスコープで呼び出す。追加の広範なOAuth権限は要求しない。
- Drive adapter unit testに容量情報取得テストを追加。アプリbuild IDとService Worker cacheをv372へ更新。


## 2026-12-04 - v371
- Avatar Studioの横顔で唇が顔面から浮いて見える問題を修正。口パーツ群を0.08単位後退させ、母音用口腔メッシュの位置も補正。
- アプリbuild IDとService Worker cacheをv371へ更新。既存の記憶・履歴・モデル・暗号化バックアップは変更しない。
- Avatar Studio回帰テストに口元の位置関係チェックを追加。


## 2026-12-04 - v370 検証結果追記
- development preview browser smoke run 47290122396 completed/success。Cloudflare Pages preview上で統合ダッシュボード、Avatar Studio WebGL描画、GLB morph export、スクリーンショット取得を確認。
- CI上の確認であり、iPad Pro M1 / iPhone 17 Pro Max実機SafariやDrive実ファイル操作の検証とは区別する。


## 2026-12-04 - v370
- 18号 Avatar Studioの眼球・虹彩・まぶた一式を顔面の眼窩へ0.10単位後退。正面だけでなく横顔での眼球突出を抑える。
- Avatar Studio回帰テストを新しい眼球配置に更新。既存の表情/視線/まばたき/VRM morph exportを維持。
- アプリbuild IDとService Worker cacheをv370へ更新。記憶・履歴・既存モデル保存領域は変更しない。


## 2026-12-04 - v369
- Google Drive OAuthが `access_denied` を返した場合、OAuth Client IDとテストユーザー設定が同じGoogle Cloudプロジェクトにあるかを確認する案内を表示。
- Googleの認証ポップアップから応答が戻らない場合も、403 / access_deniedの切り分け先を表示。認証方式・権限・ローカルデータの保存形式は変更しない。
- アプリ識別子とService Worker cacheをv369へ更新。


## 2026-12-04 - v368
- Google Drive OAuthの開始時に、検証済みの任意 `loginHint` だけを `requestAccessToken` に渡すよう統一。無効・未入力のメールアドレスはOAuth要求へ渡さず、Googleのアカウント選択に任せる。
- v367で追加した `prompt: "select_account"` は維持。OAuth Client ID、Drive scope、短命token方式、既存ALVISデータは変更しない。
- アプリ識別子とService Worker cacheをv368へ更新。


## 2026-12-04 - v367
- Google Drive OAuth開始時に `prompt: "select_account"` を指定し、テストユーザーとして登録したGoogleアカウントを明示的に選び直せるようにした。
- 既存の任意 `login_hint` は維持。OAuth Client ID、Drive scope、トークン保存方式、ALVISの記憶・履歴・バックアップデータは変更しない。
- アプリ識別子をv367、Service Worker cacheを `alvis-cache-v367-integrated` に更新し、既存データを消さずに新しいページを配信する。

## 2026-12-04 — v365 Google Drive email validation fix
- Fixed an over-escaped email validation regular expression that rejected valid Google account email addresses during the second-stage OAuth connection.
- Bumped the integrated service-worker cache to `alvis-cache-v365-integrated` so clients receive the corrected page without clearing local ALVIS data.

## 2026-12-04 — Google Drive接続画面を簡素化（v364）

- Google Drive欄の通常表示をGoogleアカウントのメールアドレス＋接続ボタンに整理。Google OAuth Client IDは「初回設定」に折りたたみ、端末内へ保存して次回入力を省略。
- 接続ボタンがGoogle Identity Servicesの準備も行う。初回は準備完了後に同じボタンをもう一度押してGoogle公式ログインへ進む（popupのユーザー操作要件を維持）。
- GoogleパスワードをALVIS側で受け取る入力欄は追加しない。Google公式ログイン画面でのみ入力する。GmailアドレスをOAuth Client ID欄に入れる誤操作を説明で防止。
- app build / Service Worker cacheをv364へ更新。既存Drive scope、短命token、暗号化バックアップ/復元、ローカル保管庫は変更なし。Google実アカウント接続とiPad/iPhone実機確認は未実施。

## 2026-12-04 — Google Drive設定にアカウントID入力欄を追加（v363）

- クラウド同期のGoogle Drive欄にGoogleアカウントのメールアドレス入力欄を追加。メールアドレスは端末内に保存し、Google Identity Servicesのlogin_hintへ渡してログイン候補を事前指定する。
- GoogleパスワードはALVISで受け取らず、Google公式認証画面でのみ入力する。パスワード/Client Secret/refresh tokenは保存しない。
- 既存のdrive.file最小権限、短命access tokenのメモリ保持、暗号化バックアップ形式、Driveフォルダ/ファイルには変更なし。OAuth Client IDとGoogle Cloud初回設定は引き続き必要。

## 2026-12-04 — 公開学習Workerの最終実行状態をALVIS画面へ表示（v362）

- 自律成長画面の「クラウド学習結果を取得」操作で、Workerの `/health` も資格情報なしで確認。最終Cron実行の成功/失敗、完了日時、公開テーマIDを表示する。
- health取得が失敗しても公開学習結果の取得は続行し、未対応の古いWorkerにもフォールバックする。クライアントはservice名/dataClass/日時/IDを検証し、余分なAPIフィールドは利用しない。
- アプリ版とService Worker shell cacheをv362へ更新。既存のQwen/Kokoro、暗号化保管庫、Driveバックアップ/復元、既存同期、ユーザーデータ形式は変更しない。
- Worker health/client tests run 47272145711 success、offline-first regression run 47272157629 success。Dashboard preview browser smoke run 47272150814は確認中。iPad/iPhone実機Safariは未確認。

## 2026-12-04 — 公開学習Workerの実行状態監視

- `GET /health` に最終Cron実行の状態を追加。成功/失敗、開始・完了UTC時刻、成功時の公開テーマIDのみを返す。
- Worker失敗時も最終実行状態をKVへ記録する。例外本文はKV/APIへ保存せず、元の例外は再throwしてCloudflare側の失敗検知を維持する。
- 既存の公開学習結果、承認フロー、Drive連携、暗号化保管庫、アプリ本体v361には変更なし。
- 専用Workerテスト run 47271937869 completed/success。Cloudflare Worker deploy run 47271937816はSecrets/KV variable未設定により入力検証段階でfailure、deploy未実行。

## 2026-12-04 — Google Drive暗号化バックアップの一覧・手動復元（v361）

- Google Drive連携にALVIS_BACKUP JSONの一覧表示と選択復元を追加。最大100件を一覧し、ALVISのタイムスタンプ付きバックアップ名とapplication/jsonだけを対象にする。
- Driveから取得した内容は最大5MB、wrapper/app/version、salt/IV/ciphertextの形式を検証してから既存のdecryptRecordへ渡す。パスワード入力と、端末データを置き換える最終確認が必要。Drive上の元ファイルは削除・変更しない。
- ロック/セッション変更中の復元を中止し、既存saveLocalのセッション世代チェックを利用。Driveトークンは引き続きメモリ内だけで保持し、ロック/pagehideで消去・通信中断。
- Drive連携UIは独立moduleのため、承認済み公開学習エクスポートはmain moduleの狭いwindow bridge経由に変更。別moduleからALVISの非公開data変数を直接参照しない。
- Service Worker shell cache / build IDをv361へ更新。既存の暗号化形式、Qwen/Kokoro、既存同期Worker、ローカル保存形式は変更しない。Google実アカウント・実機Safariでの復元検証は未実施。
- 検証: offline-first regression run 47271301062 completed/success（全4検証job成功）、development preview browser smoke run 47271064067 completed/success。Drive実アカウントでの一覧/復元操作は未検証。

## 2026-12-04 — 承認済み公開学習メモのDrive保存（v360）

- Google Drive連携画面に「承認済み公開学習メモをDriveへ保存」ボタンを追加。Drive接続中・ALVISログイン中にユーザーが押した場合だけ新規JSONを保存。
- エクスポートはWorker由来の `external_research` / `ALVIS公開学習Worker` / `approved` レコードのみ。元の検証済み `sourceWorkerRecord` から最大50件を再検証し、編集可能な学習メモ本文・会話・長期記憶を含めない。
- v359以前のWorker学習メモは次回取得時に元レコードを補完。承認状態やユーザー編集テキストは変更しない。
- Drive clientに `clearAccessToken()` を追加。ALVISロック/pagehide時にtoken参照を破棄し、進行中fetchもAbortControllerで中断。Drive adapter testsで確認。
- Service Worker cache/build IDをv360へ更新。Drive実アカウント接続と実ファイル保存は未検証。developmentのみ。

## 2026-12-04 — 公開学習Workerのdevelopment限定デプロイ整備

- `.github/workflows/deploy-alvis-public-learning.yml` はpush時のみ、development branchかつ `workers/**` の変更時だけ実行。workflow_dispatch/pull_requestでは実行しない。
- Cloudflare API token/account IDはGitHub Actions secrets、KV namespace IDはRepository variableで受け取る。KV IDを一時Wrangler configへ注入し、deploy後に削除する。
- 既存Worker個別scopeのWorkers Editorでデプロイする構成。KV binding自体への別権限は不要というCloudflare公式権限表に合わせた。Wrangler CLIは確認済みのv4.170.0へ固定。
- `tests/alvis-public-learning-deploy-workflow.test.mjs` を追加し、path filter・development固定・secret/variable利用・一時設定削除を検証。
- Wrangler CLI v4.170.0を固定。`docs/PUBLIC_LEARNING_DEPLOY.md` とHANDOFF/仕様書をpush-trigger方式に統一。Cloudflare側の作成・Secrets設定・初回deploy・Cron有効化は未実施。
- GitHub Actions test run 47267299611は確認待ち。main/production変更なし。

## 2026-12-04 — 公開学習WorkerのWorkers Builds方式を検討（撤回）

- 一時的にGitHub Actions `workflow_dispatch` を試作したが、Actions UIのRun workflowボタンはdefault branchにworkflowファイルが必要。main変更禁止のため、ユーザーがUIから起動できない方式として撤回。
- 代替案としてCloudflare Workers Builds Git連携を検討したが、設定の追加負担を避け、最終的にGitHub Actionsのdevelopment限定push/path trigger方式を採用。
- `workers/prepare-wrangler.mjs` がBuild variable `ALVIS_PUBLIC_LEARNING_KV_ID` を検証して一時 `wrangler.deploy.toml` を生成。生成ファイルは `workers/.gitignore` で除外。設定手順は `docs/PUBLIC_LEARNING_DEPLOY.md`。
- Workers Builds Free planは月3,000 build minutes。Cloudflare GitHub Appの接続、KV作成、Build variable設定、Worker配置はユーザー側のCloudflare操作待ち。main/productionは変更なし。

## 2026-12-04 — 公開学習WorkerのAI呼び出し安全設定

- `workers/alvis-public-learning.js` はGemma 4 26B A4Bを利用し、`max_completion_tokens:320` と `store:false` を指定。Cloudflare AI応答の保存を要求しない。
- 最新Worker regression run 47266659422は確認待ち。main/production変更なし。

## 2026-12-04 — 公開学習Workerのworkflow_dispatch方式を試作（撤回）

- `.github/workflows/deploy-alvis-public-learning.yml` を追加。workflow_dispatch限定、checkoutはdevelopment固定、pushでは自動デプロイしない。
- Cloudflare API token/Account IDはGitHub Actions secrets、KV namespace IDはRepository variableから読み込み、一時Wrangler configにだけ注入してデプロイ後に削除する。
- 設定手順 `docs/PUBLIC_LEARNING_DEPLOY.md` を追加。Cloudflare KV作成、最小権限API token、GitHub secrets/variable、手動実行、デプロイ後確認を記録。
- workflowは未実行。Cloudflareアカウント接続・Worker配置・Cron有効化はまだ行っていない。

## 2026-12-04 — 公開学習AIモデルの廃止予定検出・切り替え

- Cloudflare公式Changelogで旧モデル `@cf/meta/llama-3.2-1b-instruct` が2026-11-20に廃止され、以後410を返すことを確認。公開学習WorkerのモデルをFree利用可能と案内される `@cf/google/gemma-4-26b-a4b-it` に切り替え、モデルIDの回帰テストを追加。
- Gemma 4 26B A4Bは入力9,091 / 百万token、出力27,273 / 百万token。Workers AI無料割当10,000 Neurons/日を超えないようDashboardで実使用量を確認し、無料枠超過時は有料化せず停止する。
- Workerの固定公開ソース取得はredirectを追従せず拒否。Worker tests run 47266307850 success。redirect拒否run 47266235316 success。

## 2026-12-04 — 公開学習Workerの結果をALVISへ取り込むUI（v359）

- 自律成長画面にCloudflare Worker URL入力と手動取得ボタンを追加。Worker URLは非秘密設定としてlocalStorageに保存。
- `assets/alvis-public-learning-client.mjs` を追加。HTTPS workers.devのみ許可し、最大レスポンスサイズ、公開区分/pending状態、schemaVersion、日時、出典host（developers.cloudflare.com固定）、配列数を検証。cookie/認証情報を送らずGETのみ。
- 取得した公開研究を `external_research` の承認待ち学習メモとして追加し、Worker IDで重複排除。既存の承認UIを利用し、承認前に会話へ反映しない。
- ロック/pagehide中に取得した結果は取り込まない。Worker未設定でもオフライン機能に影響なし。
- Service Worker cache v359。Cloudflare Workerの実デプロイ・実URL通信・実機検証は未実施。

## 2026-12-04 — v359 公開学習結果のALVIS取り込みUI

- 自律成長画面にCloudflare Worker URL入力と「クラウド学習結果を取得」を追加。URLはHTTPSの `.workers.dev` originのみ許可し、資格情報なしのGETで公開/pending結果を取得する。
- クライアント側で応答サイズ、JSON形式、公開/pending区分、日時、Cloudflare公式出典URL、各項目の長さを検証。任意ホストの出典は拒否。
- 取得結果は既存の `data.learnings` に `external_research` / pendingとして保存。Worker IDで重複を防ぎ、学びの承認前は会話に利用しない。ALVISロック/pagehide後の非同期結果は取り込まない。
- Workerの公開資料取得はHTTP redirectを追従せず拒否するよう変更し、回帰テストを追加。
- Service Worker cache v359。Google OAuth実接続、Cloudflare Worker配置、Cron有効化、iPad/iPhone実機確認は未実施。developmentのみ。main/production変更なし。

## 2026-12-04 — アプリ終了中の公開学習Worker scaffold

- `workers/alvis-public-learning.js` を追加。Cloudflare公式4ソースをUTC 6時間ごとに1件ずつ取得し、Workers AI `@cf/google/gemma-4-26b-a4b-it` で日本語要約。KVへ30日TTL・最新20件で保存する。
- APIはGET /healthとGET /resultsのみ。調査URLは固定allowlist、POST/任意URLは拒否、CORSはdevelopment origin限定。個人会話・記憶・復号鍵・端末情報・Drive tokenを送信せず、成果はpublic/pending。
- `workers/wrangler.toml` はKV namespace ID placeholder付き。KV作成・ID設定・Workers AI binding確認・Cloudflareデプロイ・Cron有効化は未実施。
- Worker単体テスト run 47265714962 success。Cloudflare Workers FreeのCron CPU 10ms/起動、Workers AI無料割当10,000 Neurons/日を前提にし、無料枠超過時に有料化しない。

## 2026-12-04 — v358 Drive OAuth・暗号化バックアップ回帰の最終確認

- GitHub Actions Offline-first regression run 47265689173: success。offline-first、Drive adapter、avatar studio、dashboard-imageの全チェックが成功。
- Dashboard preview browser smoke run 47265689107: Cloudflare Pages preview deployment待ち。ブラウザ実機能検証は未確定。
- Drive OAuth timeout cleanupの重複処理を整理。暗号化バックアップのテストassertionを単純化し、テスト構文エラーを解消。
- 実Googleアカウント接続・Drive実通信・iPad/iPhone実機確認は未実施。developmentのみ。main/production変更なし。

## 2026-12-04 — Google Driveへの暗号化バックアップ保存（v358）

- Google Drive連携欄に「暗号化バックアップをDriveへ保存」ボタンを追加。ALVISログイン中かつDrive接続中にユーザーが押した場合だけ、既存の暗号化レコード ALVIS_ENCRYPTED_V1 を復号せず新しいtimestamp付きJSONファイルとしてDriveへアップロードする。
- 自動アップロード、既存ファイルの上書き/削除、Driveからの自動復元は行わない。OAuth access tokenはメモリ内のみ。既存同期Worker/記憶/履歴/ローカル暗号化形式は維持。
- multipart uploadの区切り文字を正しいCRLFに修正し、回帰テストを追加。
- OAuth chooserの応答なし/閉じた場合の接続ボタン復帰、ロック時のtimeout解除、遅延callback無効化を実装。
- app build v358、Service Worker cache v358。v358 offline-first regression run 47265256908 success、development preview browser smoke run 47265256914 success（統合ダッシュボード/Avatar Studio）。実Google接続・実機検証は未実施。

## 2026-12-04 — Google Drive接続UI・OAuth準備（Phase B2）

- 統合版のクラウド同期ページにGoogle Drive接続UIを追加。Google Identity Servicesは明示的な準備操作後に読み込み、drive.file scopeの短命access tokenだけをメモリ内で扱う。
- ALVISフォルダ作成と、接続テスト用ファイルの作成/読取/削除を追加。ALVISロック/pagehide時にtokenを破棄。Client ID以外の秘密情報やrefresh tokenは保存しない。
- Google Cloud設定手順を `docs/GOOGLE_DRIVE_OAUTH_SETUP.md` に追加。OAuth Client ID、Drive API有効化、実Googleアカウント接続は未設定/未確認。
- app build v357、Service Worker cache v357。offline-first regressionの旧runは古いv348期待値/テストassertionで失敗したが、修正後のrun 47264858106でoffline-firstとdashboard-imageがsuccess。v358の最新run 47265256908/47265256914もsuccess。
- 既存同期Worker、暗号化バックアップ、Qwen/Kokoro、記憶/履歴データは変更なし。developmentのみ。実機テスト未実施。

## 2026-12-04 — Google Drive APIアダプター基盤（Phase B1）

- `assets/alvis-drive-client.mjs` を追加。短命access tokenを呼び出し時だけ利用し、トークン永続化/refresh token/Client Secretを扱わず、drive.file scopeでフォルダ作成・一覧・新規テキストアップロード・取得・明示ID指定削除を行う独立APIアダプター。
- `tests/alvis-drive-client.test.mjs` にmock fetch単体テストを追加し、`.github/workflows/alvis-drive-client-tests.yml` でNode.js 22の専用テストを実行する構成を追加。専用Workflow run 47263677333（Node.js 22）はsuccess。
- アプリ本体からは未接続。OAuth Client ID/Google Cloud設定が未準備のため、OAuth UI・Drive実通信・バックグラウンドWorkerは未実装。
- 既存同期Worker、暗号化バックアップ、Qwen/Kokoro、ユーザーデータ、main/productionは変更なし。実機テスト/デプロイ未実施。

## 2026-12-04 — Google Drive連携・アプリ終了中の公開学習を設計（Phase A）

- ユーザー承認のもと、ALVIS完全終了中も公開テーマの学習を継続するためのクラウド実行役とGoogle Drive連携の設計文書 `docs/GOOGLE_DRIVE_AUTONOMY.md` を追加。
- 既存の独自同期Worker、Bearerトークン、revision競合制御、AES-GCM保管庫、暗号化バックアップ形式は維持し、Drive連携を独立系統とする。
- Google OAuthはdrive.file最小権限、継続OAuth tokenはバックエンドSecret Store限定。refresh tokenを使うバックグラウンドDrive保存は別途明示同意が必要と定義。
- 学習Workerは公開テーマ/公開情報だけを扱い、個人会話・記憶・復号鍵・暗号化バックアップへアクセスしない。学習成果は出典付きpendingとして保存し、次回起動後に検証・承認して取り込む。
- Phase A設計のみ。Google Cloud/OAuth/Drive API/Cloudflare Worker/Cron/Secrets/アプリコード/ユーザーデータ/本番は変更なし。実機・CI検証は未実施。

## 2026-11-24 — 18号の下まぶた水際ラインを追加
- 左右の下まぶたに細い水際ラインを追加し、白目と皮膚の境界を自然に補強。既存の上まぶた・目頭/目尻と合わせて目元のディテールを追加。
- unit testとChromium/WebKit VRM browser smokeで左右2ノードの保持を検証する。まばたき/ウインク用モーフは変更しない。

## 2026-11-24 — 18号の目元ディテールを補強（development）
- 左右の上まぶたに控えめな折れ線を追加し、目頭/目尻を小さな3D形状として追加。既存のまぶたblink/左右ウインク用モーフは変更せず、表情リグへの影響を避ける。
- unit testとChromium/WebKit VRM browser smokeで6つの目元ノードがVRM出力に残ることを検証する。
- 18号の目の形や色を別デザインへ変更せず、外部送信・課金・ユーザーデータ・本番mainの変更なし。

## 2026-11-23 — 18号 3Dモデル生成/リギング候補の追加検証
- MetaPerson Creatorは初回無料GLBを案内するが、EULAが法人アカウント限定と規定し、Privacy Policyは画像を製品改善/コンピュータビジョン学習に使う可能性を記載。個人利用・顔表情VRMの条件に合わず不採用。
- ImageTo3Dは無料日次生成を案内するが、画像を外部推論事業者へ送信し、アカウント有効中はアップロード/出力を保持。18号画像は送信しない。
- Grab3D Auto-Rigはローカル処理で画像/モデルの外部送信を避けられる一方、顔リグなし・GLB/FBX出力。Character MixerはVRM出力可能だがローポリ組立式で写実的な顔の再構成には不向き。
- three.ws Forgeは調査時点で3Dエンジン未設定エラー。無料生成を確認できず、画像アップロード/APIキー設定は行わない。
- 外部アップロード/アカウント/課金/アプリ本体・ユーザーデータ変更なし。18号VRMは未生成。

## 2026-11-23 — 日本語口形マッピングの実動作回帰テストを追加
- アプリ内の日本語かな→VRM 5母音viseme変換関数を、テストから同じソースのままNode VMで実行して検証する。
- ひらがな/カタカナ、拗音、撥音/促音、長音、句読点、発話境界のcharIndex、不正な境界値を確認する。アプリの音声処理・モデル・保存データは変更しない。
- CIで既存のdashboard checksとoffline/browser smokeを再実行する。

## 2026-11-23 — v347プレビュー検証の更新番号ずれを修正（test-only）
- `refresh-v347.html` は `?refresh=347` へ遷移するが、Playwrightの検証だけが古い `refresh=346` を待っていたため、期待値を347へ一致させた。
- 最新run `45151766352` の失敗ログは `verifyRefreshFlow` の遷移待ちタイムアウト。アプリ描画やVRMランタイムの失敗とは確認されていない。
- 変更対象は `tests/dashboard-preview-smoke.mjs` と検証記録のみ。アプリ本体、Service Worker、Avatar/ALVIS機能、保存データ、Qwen/Kokoroキャッシュ、本番mainは変更しない。修正後CIは実行待ち。

## 2026-11-23 — v347 上半身・顔のみVRMの自動フレーミング
- VRMの固定カメラ位置を廃止し、Head/Chest等のHumanoidボーンがあれば上半身を優先して構図を計算する。顔だけ等で上半身アンカーがない場合はsceneの境界Box3へフォールバックする。
- 表示領域のリサイズ時も再計算し、デフォルト視線ターゲットはHeadボーンがあれば頭部位置へ、なければモデル中心へ追従させる。上半身/顔のみのクロップモデルに対応しやすくする。
- VRM表情/口パク/まばたき/視線制御API、モデルBlob/IndexedDB、記憶/履歴/暗号化/同期/バックアップ、Qwen/Kokoroキャッシュは変更なし。実モデルとiPad Safariでの見た目は未確認。
- build/cache/refresh v347。developmentのみ、本番main未変更。

## 2026-11-23 — v346 GLB読み込み完了後に保存
- model-viewerのload/errorイベントを待つPromiseを追加。30秒以内にloadしなければタイムアウトとして失敗扱いにする。
- GLBロード失敗/タイムアウト時は一時Object URLを解放し、既存保存モデルを残すv343の復元処理へ接続する。
- build/cache/refresh v346。自動回帰テスト追加。実機iPad Safari未確認。

## 2026-11-23 — v345 WebGL初期化失敗時のVRMリソース解放
- WebGLRenderer生成が失敗した場合に、読み込み済みVRM sceneのgeometry/material/textureをVRMUtils.deepDisposeで解放してからエラーを再throwする。
- GPU context allocation failure時の残留を減らす回帰テストを追加。v344 context loss/restoration対応は継続。
- build/cache/refresh v345へ更新。既存モデル・ユーザーデータには変更なし。CI確認待ち。

## 2026-11-23 — v344 VRM WebGLコンテキスト復帰
- VRM canvasのWebGLコンテキスト喪失時はpreventDefaultして描画を停止し、ブラウザのcontext restoredイベント後に再開する。診断へ喪失状態を追加し、dispose時にイベントリスナーを解除。
- 自動回帰テストを追加。build ID / Service Worker cache / refresh pageをv344へ更新。
- 実機iPad SafariでのGPU復帰成功は未確認。保存済みモデルやユーザーデータは変更なし。

## 2026-11-23 — v343 アバター差し替え時の既存モデル保護（development）
- VRM/GLBアップロードを「表示成功後に保存」へ変更。失敗時は以前のIndexedDB保存モデルを復元し、無効なファイルで既存モデルを上書きしない。
- VRM/GLBそれぞれに保存順序と既存モデル復元の回帰テストを追加。
- build ID / Service Worker cacheをv343へ更新。refresh-v343.html追加。既存の保存モデル/他のユーザーデータ形式は変更なし。

## 2026-11-23 — v342 VRM描画エラー時の連続フレーム予約を防止（development）
- `assets/alvis-vrm-runtime.js` の描画処理をtry/catchで保護し、描画が成功した場合だけ次のrequestAnimationFrameを予約する。フレーム内例外時はループを停止して診断ログへ記録し、毎フレーム同じ例外を繰り返さない。
- 自動回帰テストを追加し、描画成功後の予約順序と例外時の停止処理を確認する。
- build ID / Service Worker cacheをv342へ更新し、refresh-v342.htmlを追加。既存のVRM保存データ、Qwen/Kokoroキャッシュ、記憶/履歴/AES-GCM/同期/バックアップは変更なし。本番mainは変更しない。
- CIおよびCloudflare Pages previewのChromium/WebKit検証結果を確認後に追記。iPad Safari実機のGPU/描画挙動は未確認。

## 2026-11-23 — v341 VRM診断パネルの改行表示を修正（development）
- `index-integrated.html` のVRM診断パネルで、複数行テキストが `\\n` の文字列として表示される問題を修正し、実際の改行で表示する。
- 回帰テストを追加。診断ロジック、VRM/GLBモデル、IndexedDB、Qwen/Kokoroキャッシュ、記憶/履歴/暗号化/同期/バックアップは変更なし。本番mainは変更しない。
- v341 build/cache/refreshページへ更新。自動テスト・プレビュー検証は実行後に記録する。

## 2026-11-23 — v340 VRMモデル破棄時のGPUリソース解放（development）
- `assets/alvis-vrm-runtime.js` のdispose()に `VRMUtils.deepDispose(vrm.scene)` を追加。geometry/material/textureをrenderer.dispose()より前に解放し、モデル差し替え・終了時のGPUリソース残留リスクを軽減。
- three-vrm 3.5.5公式APIを確認。IndexedDB内のVRM/GLB、モデルBlob、Qwen/Kokoroキャッシュ、記憶/履歴/AES-GCM/同期/バックアップは変更・削除なし。
- build ID / Service Worker cacheをv340へ更新し、refresh-v340.htmlを追加。Playwright/オフライン回帰テストとworkflow監視対象をv340へ同期。GitHub Actions preview browser smoke run `45117389378` はChromium/WebKitとも成功。iPad Safari実機GPU回収量は未測定。

## 2026-11-23 — v339プレビューブラウザ検証のリダイレクト条件も修正（development）
- refresh-v339.htmlの遷移先は `?refresh=339` だが、PlaywrightのwaitForURLが古い `refresh=331` を待っていたため一致させた。
- v338の更新ページ/キャッシュ名の修正と合わせ、検証スクリプト内の版番号をv339へ統一。修正後の最新runを確認中。
- テストのみ変更。ALVIS本体・保存データ・モデル/音声キャッシュ・本番mainは変更なし。

## 2026-11-23 — v339プレビューブラウザ検証の版ずれ修正（development）
- 自動ブラウザ検証がrefresh-v338.html / cache-v338を待っていたため、現行v339のrefresh-v339.html / cache-v339 / refresh=339を確認するよう修正。
- GitHub Actionsの監視対象にもrefresh-v339.htmlを追加し、今後この更新ページだけの変更でもプレビュー検証が起動するようにした。
- 旧run 45116414335はv338待ちのURL遷移タイムアウトで失敗。修正後の再実行は確認中。アプリ本体・ユーザーデータ・モデルキャッシュ・本番mainは変更なし。

## 2026-11-23 — Avatarモデル読込結果の表示を正確化（development / v339）
- VRM/GLBの保存成功後に表示処理が失敗しても、成功メッセージで上書きされていた問題を修正。保存と描画結果を分けて表示する。
- showVrm/showModelの戻り値を追加し、モデルが端末に保存された状態と画面に表示できた状態を区別。非Avatarモード中の読み込み保留は保存成功として扱う。
- 回帰テストを追加。IndexedDB形式/既存モデル/Qwen/Kokoroキャッシュ/ユーザーデータ/同期/バックアップは変更なし。本番mainは変更なし。実機Safari確認は未実施。

## 2026-11-23 — Avatar機能の実装状態を明確化・プレビュー検証の版ずれ修正（development）
- 既存実装を確認し、VRM runtimeにはhappy/angry/sad/relaxed/surprisedの表情ブレンド、自動視線、まばたき、呼吸/頭部アイドル動作、返答時のうなずき、日本語5母音口パクがあり、会話応答からAvatarモード限定で表情制御へ接続されていることを回帰テストで確認するよう追加。
- 実際の3D表示にはユーザーが対応VRMファイルを読み込む必要がある。現在の18号画像はVRM未導入時の参照画像であり、GLBは表示専用。リポジトリに専用18号VRMモデルは含まれない。
- v338プレビューSmoke testが古いrefresh-v331.html / cache-v331を参照していたため、refresh-v338.html / cache-v338へ更新。前回ブラウザSmokeの失敗原因はアプリ画面ではなく、古いURLへの遷移待ちタイムアウト。
- VRM本体、暗号化データ、記憶/履歴、Qwen/Kokoroキャッシュ、同期/バックアップ、本番mainは変更なし。CI再実行待ち。実機iPad Safariの表情/描画確認は未実施。

## 2026-11-23 — Avatar停止直後の描画フレーム競合を防止（development / v338）
- VRM runtimeのanimate callback先頭でもactiveEnabledを確認し、Avatarモード停止後にすでにキュー済み/実行中だったフレームが次のrequestAnimationFrameを予約しないようにした。
- setActive(false)による停止要求と、描画コールバック自身の継続条件を二重化。Avatarへ戻すと既存インスタンスの描画を再開。
- アバターモデル、表情、口パク、視線、頭部動作、モデル保存、Qwen/Kokoroキャッシュ、記憶/履歴/同期/バックアップは変更なし。
- Service Worker app shell cache v338、refresh-v338.html。developmentのみ。本番mainは変更なし。
- 回帰テストに「停止後のコールバックが次フレームを予約しない」条件を追加。実機iPad GPU/電力測定は未確認。

## 2026-11-23 — Avatarモード非表示中のVRM描画を停止（development / v337）
- VRM runtimeにsetActiveを追加し、Avatarモード以外ではrequestAnimationFrameの描画ループを停止。Avatarモードへ戻ると同じVRMインスタンスで再開する。
- アバター切替時に表示状態をruntimeへ伝え、VRM読み込み完了後も現在の表示モードに同期する。モデルを破棄/再読込せず、表情・口パク・視線などの機能を維持。
- 目的は、JARVISモード表示中に非表示の3DアバターがGPU/CPUフレームを消費し続けることを防ぎ、iPad Safariの描画負荷を下げること。
- Service Worker cacheをv337へ更新し、安全な更新ページrefresh-v337.htmlを追加。WebLLM/Kokoroキャッシュ、記憶/履歴/同期/バックアップは変更しない。本番mainは変更なし。
- 自動回帰テストを追加。実機iPad SafariでのGPU使用量・切替時の滑らかさは未確認。

## 2026-11-23 — Qwen初期化中のWebGPU停止競合を実動作テスト化（development / v336）
- `CreateMLCEngine`完了前にWebGPU device lostが発生した場合、古いエンジンを公開せずunloadして初期化を失敗扱いにする実際のガード分岐をテスト。
- unload成功時の二重destroy回避、unload失敗時の捕捉済みGPUDevice個別解放フォールバック、エラー診断保持を確認。
- CI: offline-first regression / dashboard-image ともに成功。コミット `1860c415f7d31e5bb456d5e229a0394a722359d6`、Actions run [45109978493](https://github.com/doka100-ui/ALVIS-PWA/actions/runs/45109978493)。
- テストと資料のみ変更。アプリ実装、Service Worker、Qwen/Kokoroキャッシュ、記憶/履歴/同期/バックアップ、本番 `main` は変更なし。実機SafariのGPU停止/OOM復旧は未確認。

## 2026-11-23 — WebGPU部分初期化時のdevice解放を実動作テスト化（development / v335）
- `releaseCapturedAlvisModelDevices()`をNode上で実行し、初期化失敗時の個別destroy、destroy例外の記録、参照解放を検証。
- engine.unload成功時は二重destroyせず、保持している重複参照だけを解放することを確認。
- CI: offline-first regression / dashboard-image ともに成功。コミット `611698c3cc9947cf9103f0ec8237cd6938695473`、Actions run [45109216991](https://github.com/doka100-ui/ALVIS-PWA/actions/runs/45109216991)。
- テストのみ変更。アプリ/WebGPU実装、モデル設定/キャッシュ、記憶/履歴/同期/バックアップ、本番`main`は変更なし。実機SafariのGPU停止・OOM復旧は未確認。

## 2026-11-23 — Service Workerのキャッシュ/オフライン動作を実行テスト化（development / v334）
- `tests/offline-first.test.mjs`から実際の`service-worker.js`をNode VM上で実行し、Cache APIと通信を分離して検証。
- 古いALVISアプリ/依存キャッシュだけを削除し、WebLLMのモデル重み・config・WASMキャッシュを保持することを確認。
- 保存済みWebLLMモデル重みのキャッシュヒット、信頼済みCDN依存ファイルの保存、オフライン時の統合アプリシェル表示、未キャッシュ依存ファイルの明示的503応答を確認。
- CI: offline-first regression / dashboard-image ともに成功。コミット `8298a091ad976fa975f4bb98f161616b4e3b9199`、Actions run [45109069726](https://github.com/doka100-ui/ALVIS-PWA/actions/runs/45109069726)。
- テストと資料のみ変更。実アプリ・Service Worker・キャッシュバージョン・ユーザーデータ・Qwen/Kokoroキャッシュ・本番`main`は変更なし。iPad Safari実機の機内モード再起動・推論は未確認。

## 2026-11-23 — Qwen起動前の保存領域要求・推論終了処理の動作テスト追加（development）
- `tests/offline-first.test.mjs`へ、`navigator.storage.persist()`の許可/拒否/Promise reject/同期例外/API非対応の5経路を実行するテストを追加。いずれもモデル起動を妨げず、診断状態が記録されることを確認。
- `serializeAlvisInference()`の実動作テストを追加。実行中推論の完了待ち、終了要求後の待機推論拒否、同時unloadのPromise共有、unload一度だけを検証。
- CI: offline-first regression / dashboard-image ともに成功。検証コミット `7f4a4af0611e623ab84551cd216ae5738ff5de6e`、Actions run [45108569440](https://github.com/doka100-ui/ALVIS-PWA/actions/runs/45108569440)。
- テストファイルのみ変更。アプリ実装・モデル設定・Service Worker・既存データ・モデル/音声キャッシュ・本番 `main` は変更なし。iPad Safari実機の再起動/オフライン推論は引き続き未確認。

## 2026-11-23 — iPad Safari v331実機診断の記録
- ユーザー提供の診断結果から、WebGPUデバイス作成成功、WebLLM Cache APIのモデル重み76件・config 1件・WASM 1件、約2,159MBのモデルキャッシュ読み込み完了を引き継ぎ資料へ記録。
- 保存領域の永続化は未許可。キャッシュ消失を意味するものではないが、ブラウザによる消去リスクとして明記。
- 同一タブ再読み込み後にQwen3-4Bの稼働表示が残ったというユーザー確認も記録。ただし、再読み込み後の実推論や機内モードでの完全オフライン動作を証明するものではないと区別。
- ドキュメントのみの更新。アプリコード、暗号化記憶、履歴、同期、バックアップ、WebLLM/Kokoroキャッシュ、production/mainは変更なし。

## 2026-11-23 — v331 公開プレビューブラウザ検証成功
- Cloudflare Pages previewでPlaywrightのChromium/WebKitテストが成功。v331更新フロー、HUD球体/リング回転、ナビゲーション、記憶/成長/チャット操作、引き継ぎ文生成と機密情報チェック、コピー操作、Chromiumオフライン再読み込み、iPhone幅WebKitのログイン/HUD表示を確認。
- 実機iPad/iPhone Safariでの手動コピー、Qwen推論/GPU安定性、モデルキャッシュ再利用、完全オフライン動作は未確認。プレビュー自動テスト成功と実機検証を区別する。
- テスト修正のみ。アプリ本体のユーザーデータ、暗号化保管庫、同期/バックアップ、モデル/音声キャッシュは変更・削除なし。

## 2026-11-23 — v331 ALVIS 開発管制・引き継ぎ文の生成
- 端末診断画面に独立した引き継ぎ文生成・コピー機能を追加。作成日時、アプリ版、リポジトリ/branch、開発方針、確認事項、次のAIが守る手順を含む。
- 診断情報は許可リスト方式で要約し、診断全文・詳細トレース・ユーザー記憶/会話履歴/同期/バックアップ情報を取り込まない。
- GitHubへの通信や自動送信、永続保存、AIモデル起動は行わない。引き継ぎ文は固定スナップショットで、次のAIに最新コードとHANDOFF/仕様/CHANGELOGの再確認を指示する。
- Service Worker app-shell cache v331、更新ページ refresh-v331.html。既存ユーザーデータ/モデルキャッシュは変更・削除なし。
- 公開プレビューブラウザテストに引き継ぎUIの存在確認を追加。実機Safariのコピー操作は未確認。

## 2026-11-23 — v330 公開ブラウザテストの期待値修正
- v330更新ページはChromium/WebKitで正しくWorkerを有効化していたが、別の検査箇所が遷移先 `refresh=329` を期待していたため `refresh=330` へ修正。
- Cloudflare Pages preview deploy、Chromium/WebKit更新フロー、ALVIS HUD/ナビゲーション、Chromiumオフライン再読み込み、iPhone幅WebKitのログイン/HUDスモークテストが成功。
- 変更対象は `tests/dashboard-preview-smoke.mjs` のみ。アプリ/Worker/モデルキャッシュ/音声キャッシュ/記憶/履歴/同期/バックアップは変更なし。コミット `844bde5e9ee30c650651876f7a84d7d0be415bad`。

## 2026-11-23 — v330 WebLLMキャッシュ内訳診断
- 端末診断へCache APIの保存方式と `webllm/model`・`webllm/config`・`webllm/wasm` の件数を読み取り専用で追加。キャッシュなしと読み取り不可を区別する。
- 既存のモデルキャッシュ保存先/形式、Qwen設定、記憶/履歴/暗号化/同期/バックアップは変更しない。キャッシュ削除・移行・再取得強制なし。

## 2026-11-23 — v329 Kokoro音声再生リソース解放
- WebAudio/HTMLAudioElementの再生終了・停止・ログアウト時に、再生ノード、デコード済み音声バッファ参照、メディア要素、一時Object URLを共通処理で解放する。
- Kokoroモデル本体の安全なunload APIは確認できないため、モデル本体やキャッシュは破棄しない。Qwen・記憶/履歴/暗号化/同期/バックアップは変更しない。

## 2026-11-22 — v328 Kokoro音声モデルの遅延初期化
- Kokoroを選択しただけではモデルを読み込まず、実際の読み上げ時に初期化。Qwen実行中は標準音声へフォールバックし、Qwen/Kokoroの同時初期化を避ける。
- 音声設定とキャッシュは保持。記憶/履歴/暗号化/同期/バックアップは変更しない。

## 2026-11-22 — v327 GPU解放失敗後の二重起動防止
- WebGPU停止後のengine.unload()失敗を状態として保持し、同一ページ内でのモデル再起動を禁止。初期化中の停止/ログアウトにも適用。
- 正常なGPU解放・既存モデルキャッシュ・ユーザーデータには変更なし。自動再読み込みやキャッシュ削除なし。

## 2026-11-22 — ALVIS外側リングを正円ギアへ修正 v299
- v298ではリング本体が幅125%・高さ31%の楕円のまま歯形だけを追加していたため、正円にならない問題を修正。
- ALVISモード限定で外側リングCを正円（正方形領域＋aspect-ratio:1）に変更し、円周に64個の細かな歯を配置。中心48%・独立42秒回転を維持。
- Avatarモード、球体、内側リング、記憶/履歴/暗号化/同期/バックアップ、モデルキャッシュ、音声は変更なし。
- Service Worker cache alvis-cache-v299-integrated、更新ページ refresh-v299.html。Chromium/WebKitの実配信スモークテストで正円寸法・歯形・回転・更新フローを検証する。

## 2026-11-22 — ALVIS外側リングを精密ギア形状へ v298
- ユーザー確認で回転と位置の修正を確認。ALVISモードの最外周リングに、マスク付きrepeating-conic-gradientで64個の細かな歯を追加。既存の楕円形状・中心位置・傾き・42秒周期の回転・発光マーカーは維持。
- Avatarモード、球体、内側リング、記憶/履歴/暗号化/同期/バックアップ、モデルキャッシュ、音声には変更なし。Service Worker cacheはalvis-cache-v298-integrated、更新ページはrefresh-v298.html。
- Playwrightの更新ページ検査に残っていたv296参照もv298へ修正し、歯形装飾の描画確認を追加。

- v297: Restore the outer ALVIS ring rotation using the independent CSS `rotate` component, preserving its centered `translate`; restore the ring's 48% vertical position. Refresh build/cache identifiers and update regression checks.
## 2026-11-20 — ALVIS外側リングCの位置と回転を修正 v296
- v295で追加したtransformアニメーションは、既存の!important指定に阻まれていた。さらにv294のtop:42%指定が既存の配置をずらしていた。
- v296ではリングCを元のtop:48%へ戻し、二重translateを無効化。既存の個別translateで中央配置を維持し、Web Animations APIの独立rotateプロパティで9度から369度へ42秒周期で回転させる。
- ALVISモードのみ変更。アバターモード、球体、内側リング、AIモデル、記憶/履歴/暗号化/同期/バックアップは変更しない。実機表示は配信後に確認する。

## 2026-11-20 — ALVIS外側リングCの回転を復旧 v295
- v294でリングCの二重translateを除去した際、CSSアニメーション指定がなく回転しない状態になっていた。
- ALVISモードに限定し、外側リングCへ42秒周期の連続回転を追加。translateによる中心位置合わせと初期角度9度を維持し、アニメーション終端は369度として連続回転させる。
- 内側リングA/B、球体、Avatarモード、記憶/履歴/暗号化/同期/バックアップ、Qwen/Kokoroモデルキャッシュは変更しない。Service Worker app shell cache v295。
- 自動ブラウザテストとiPhone実機確認は配信後に実施。

## 2026-11-20 — ALVISの3つのリングを球体中心へ整列 v294
- iPhone実機で確認されたリングの中心ずれを修正。球体コアの中心はステージ上端から42%だが、リングは48%に置かれていたため、3つのリングを42%へ統一。
- 外側リングCに残っていた二重のtranslate指定を除去し、個別translateと回転だけで中央配置する。リングの大きさ・色・回転速度は維持。
- ALVISモードだけに適用し、Avatarモードや既存データ機能には触れない。Playwrightへ3リングと球体の中心差3px未満の検査を追加。Service Worker app shell cache v294。
- 記憶/履歴/暗号化/同期/バックアップ、Qwen/Kokoroモデル・キャッシュは変更しない。配信・CI・実機確認はこれから。

## 2026-11-20 — ALVISモードの起動タイミング競合を修正 v293
- ログイン画面を先に表示するため遅延読込している assets/alvis-app.css が、ログイン直後のHUD初期化より遅れて適用される場合、初回のリング起動処理が旧静止画表示を検出して終了する問題に対応。
- ALVISモードが表示中にスタイルシートの読込完了を検知したら、ライブ球体・HUDが適用された後にリング回転を再起動する。通常のログイン経路とALVISモード切替を維持し、アバターモードには適用しない。
- Playwright回帰テストに「CSS読込前にログインした場合」の再現確認を追加。Service Worker app shell cache v293。
- 記憶/履歴/候補、暗号化、同期/バックアップ、Qwen/Kokoroモデル・キャッシュ、Avatar表示/音声は変更しない。キャッシュ削除・モデル再取得強制なし。CI/Cloudflare配信/iPhone実機確認はこれから。

## 2026-11-18 — 旧Service Workerに更新ページをキャッシュされる問題へ対応 v291
- 旧Workerが既存の `refresh.html` を古いキャッシュから返す可能性を避けるため、旧キャッシュに存在しない固有URL `refresh-v291.html` を追加。
- 新Workerの実バージョン応答がv291と一致した場合だけアプリへ戻す。画面診断コードもv291へ更新。
- モデルキャッシュ、依存キャッシュ、記憶/履歴、暗号化、同期/バックアップは保持。既存データの削除・モデル再取得強制なし。

- `refresh.html` を強化し、更新後に実際のWorkerへ問い合わせてv288を確認できた場合だけアプリへ戻す。旧Workerのままなら更新成功と誤表示しない。

## 2026-11-18 — 画面コードと制御中Service Workerの実バージョン表示 v288
- 端末診断に画面HTMLのコード版を表示し、実際にページを制御しているService Workerへ問い合わせて稼働中キャッシュ版を表示する。
- 古いHTML表示と古いService Worker制御を区別。Worker応答がない場合は「応答なし」と表示し、バージョン文字列だけで更新済みと誤認しない。
- 既存モデル/依存キャッシュ、記憶・履歴・暗号化・同期・バックアップは変更・削除しない。

## 2026-11-18 — iPhone起動時のService Worker更新を先行開始 v285
- Service Worker登録/更新処理が巨大なアプリ本体スクリプト末尾まで遅れていたため、HTML headから非同期で先行開始するよう変更。ログイン画面を更新待ちにせず表示し、更新失敗時も通常起動を継続する。
- Service Worker app shell cache v285。既存モデル/依存キャッシュ、記憶・履歴・暗号化・同期・バックアップは変更・削除しない。iPhone実機の更新と起動速度は未確認。

## 2026-11-18 — Qwen起動段階の診断表示 v282
- 「準備中」のままに見える問題を切り分けるため、Service Worker・WebLLM取得・キャッシュ確認・WebGPU初期化の段階と経過秒数を表示。
- 初期化を打ち切らず、進捗コールバックを維持。失敗時は停止段階と経過時間をエラーへ付加する。
- モデル/ユーザーデータ/既存キャッシュの削除や再取得強制は行わない。Service Worker app shell cache v282。

## 2026-11-18 — iPhone更新中継ページの待機を有限化 v281
- 登録取得8秒、登録12秒、更新確認15秒、新Worker有効化25秒の上限を設定。待機が長引いた場合は段階別エラーと再試行を表示する。
- キャッシュ/登録解除/モデル/記憶・履歴・同期・バックアップは変更しない。実機iPhone Safariの更新結果は未確認。
 
## 2026-11-18 — iPhone Safari向けService Worker更新中継ページ v280
- 旧アプリシェルが画面遷移をキャッシュし続ける場合に備え、旧Workerのキャッシュ対象外となる `refresh.html` を追加。
- 中継ページから既存登録へ `registration.update()` を実行し、新Workerの有効化を待って統合画面へ戻す。30秒でタイムアウトし、失敗時は再試行可能。
- キャッシュ/IndexedDB/localStorage/モデル/記憶/履歴/暗号化/同期/バックアップは削除・変更しない。アプリ本体の表示・Avatar・音声・Qwen設定は変更しない。
- CIで中継ページの安全性と配信応答を検査。iPhone Safari実機での切替確認はこれから。

## v278 iOS SafariでService Worker準備待ちがページ全体を止めないよう修正（2026-11-17）
- Service Worker登録後の更新確認・有効化待機は維持しつつ、無期限に解決しない場合がある `navigator.serviceWorker.ready` の追加待機を削除。12秒の有界な有効化待機後は、Service Workerが未準備でもページ本体の初期化を続行する。
- Service Workerが利用できる場合のオフライン機能・キャッシュ更新は従来どおり維持。モデルキャッシュ、記憶/履歴、暗号化、同期/バックアップ、Avatar、音声機能は変更しない。既存キャッシュやユーザーデータの削除を要求しない。
- Service Workerアプリシェルcache v278。CI回帰テストと実配信確認後、iPhone Safari実機で読み込み完了とQwen起動を確認する。

## v276 — iPhone/iPadのパスキーPRFによるFace IDログイン（2026-11-17）
- 既存のパスワードログインを維持したまま、この端末のWebAuthn platform passkeyとPRF拡張でログイン補助を追加。iOS/iPadOSのFace ID/Touch IDによるユーザー確認後、PRF出力をHKDF-SHA256で用途分離したAES-GCM鍵へ導出し、既存ALVISパスワードを端末内で暗号化保管する。
- ログイン時はパスキー認証で暗号化パスワードを復号し、既存のunlock()/PBKDF2-SHA256/AES-GCM保管庫解除処理へ渡す。既存DB_KEYの保存形式、暗号化記憶/履歴/候補/バックアップ/同期形式は変更しない。Face ID未設定・非対応・キャンセル時は従来パスワードへフォールバック。
- 登録は通常ログイン後、現在のパスワード検証→platform passkey登録（PRF有効化）→PRF取得/暗号化保存の段階式。未完了登録のパスワードはメモリ内だけで保持し、3分で破棄。ロック時にも破棄する。
- 設定は端末ごとのlocalStorageに保存。iCloud Keychainのパスキーが同期されても、暗号化パスワード包みは各端末で個別に登録する。設定解除はALVIS側の包みを削除するが、OSのパスキー自体はiCloud Keychainに残る場合がある。
- WebAuthn PRFが利用できるHTTPSのSafari/Apple platform authenticatorが必要。iOS/iPadOS実機でのFace ID表示・PRF出力・再ログインは未確認。CI/Cloudflare Pages配信も別途確認する。Service Worker app shell cache v276。

## v275 — 完成見本の表示を覆う旧装飾を除去（2026-11-17）
- ALVIS静止画モードで左右の透明操作レイヤーに残っていた旧ガラス背景/チャート棒の疑似要素を無効化し、完成見本画像をそのまま表示。メニュー、AI起動、記憶/成長の透明タップ領域は維持。
- PlaywrightのChromium/WebKit実配信検査に画像の不透明度と左右疑似要素の非表示確認を追加。Chromiumのオフライン検査はキャッシュ画像200と未キャッシュURLの503フォールバックで検証し、navigator.onLine依存を除去。
- Service Worker app shell cache v275。モデル重み/依存キャッシュ、暗号化記憶、履歴、同期/バックアップ、音声データは変更・削除しない。実機Safariは別途確認。

## v274 — 開発版プレビューのブラウザ検証を追加（2026-11-17）
- Cloudflare Pagesの当該commitのdeployment check-run完了を待ってPreview URLを解決し、Playwright Chromium/WebKitで実配信画像・表示比率・メニュー/記憶/成長の画面遷移・AI起動hit area・チャット入力を検査するworkflowを追加。
- ChromiumでService Workerの画像プリキャッシュとオフライン再読込を検証し、スクリーンショットをActions artifactへ保存する。
- テストは使い捨てブラウザー内の表示クラスのみ切り替え、実パスワード・ユーザー暗号化データ・ローカルAI推論は使用しない。アプリ本体と保存データは変更なし。実機iPad/iPhone Safariは別途確認。

## v272 Qwen読み込み段階のHUD表示改善（2026-11-15）
- HUDが「Qwen3-1.7B 準備中」に固定されていた問題を改善し、WebLLMから届く進捗率と段階テキストを表示する。
- 進捗コールバックが届かない場合の根本原因は別途診断が必要。モデルや保存データの削除・再取得強制は行わない。
- Service Worker app shell cache v272。

## v271 Qwenモデル起動のService Worker待機を制限（2026-11-15）
- Service WorkerのreadyがpendingのままQwenモデル起動をブロックする可能性に対応。待機を最大3.5秒に制限し、タイムアウト時もWebLLMの読み込みを続行。
- モデルキャッシュや記憶・履歴などの保存データは削除・変更しない。アプリシェルcache v271。実機検証は別途必要。

## v270（2026-11-15）
- AvatarモードのKokoro口パクにノイズ床追従、ノイズゲート、速いアタック/遅いリリースの包絡平滑化を追加。小さな無音ノイズによる口の震えを抑え、発話の立ち上がりと閉口を滑らかにする。
- AudioBuffer再生とHTMLAudioElementフォールバックで同じ処理を共有。音声モデル/キャッシュ、標準音声5母音同期、ALVIS HUD、共有データ機能は変更しない。
- Service Workerアプリシェルcache v270。回帰テストと実機確認は別途実施。音素単位の完全同期ではない。

## v269（2026-11-15）
- AvatarモードのVRM口形を5母音（aa/ih/ou/ee/oh）へ拡張。端末標準音声の読み上げ境界イベントから、かなに合わせて口形を滑らかに切り替える。
- 拗音・濁音・半濁音・小書き母音、撥音/促音の閉口、長音の口形保持、音声の一時停止/再開への対応を追加。漢字の読みは推測せず、非対応VRMは従来の口開閉へフォールバック。
- Kokoro音声の音量ベース口パク、ALVIS HUD、Avatarモデル保存、記憶/履歴/同期/バックアップは維持。Safari実機と利用中VRMの表情対応は未確認。

## v267（2026-11-15）
- ALVISモードの回転する内側リングA/Bを縮小。A:60.75%×22.5%、B:56.25%×30.375%。前版v266の86%×32%、80%×44%は拡大方向だったため修正。
- A/Bの回転周期・中心位置を維持。外側リングC、球体、Avatarモード、共有機能は変更なし。
- Service Workerアプリシェルcache v267。CI/Cloudflare Pages/Safari実機確認は未完了。

## v266（2026-11-15）
- 対象: developmentブランチ。中央球体を囲む内側2本の楕円軌道A/Bを、個別CSS scaleではなく直接寸法指定へ変更（A:86%×32%、B:80%×44%）。
- A/Bの青白い発光と軌道上の光点を控えめに調整。外側リングC（125%×31%）と角度は維持。
- Service Workerアプリシェルcache v266。WebLLM/Kokoroモデル・依存キャッシュ、共有AI/音声、記憶/履歴、暗号化、同期、バックアップ、Avatarモードは変更なし。
- コードcommit: `b5b95bd493d8bce19bcc4c3aab3e8f36105702f1`。テスト更新commit: dashboard最終commit `8a843a292f7ba2b44a3857552b201702cd7490ab`、offline-first commit `d2f71b1939495b8d059c622b1f364a05769500d0`。GitHub Actions run `43691111119` はdashboard-image/offline-first両job成功。Cloudflare Pages/Safari実機の表示確認は未確認。

## v265（2026-11-15）
- 中央球体を囲む内側2本の楕円軌道A/Bを明示的に縮小。対象を .hud-center 直下の実要素に限定し、CSS scale:.65 を適用。
- 外側楕円C、球体、背景、左右HUD、投影装置、台座、Avatarモードは変更なし。A/Bの回転アニメーションと位置合わせを維持。
- Service Workerアプリシェルv265。v264のオンラインnetwork-first/オフラインfallbackを維持。AIモデル/依存キャッシュ、記憶、履歴、暗号化、同期、バックアップは変更なし。
- CI/Cloudflare Pages/Safari実機での表示反映確認は未実施。

## v264（2026-11-15）
- iOS Safari/PWAで開発版の画面変更が古いService Workerキャッシュに隠れる可能性へ対応。
- `index-integrated.html` のオンライン画面遷移をnetwork-firstにし、最新HTMLをアプリシェルキャッシュへ保存。通信失敗時はキャッシュ済み画面へフォールバック。
- URLクエリ文字列の有無に依存せず更新。オフライン起動と既存の資産キャッシュは維持。
- WebLLM/Kokoroモデルキャッシュ、記憶/履歴/暗号化/同期/バックアップは変更・削除なし。リング寸法、Avatarモード、共有AI/音声機能も変更なし。
- Service Workerアプリシェルをv264へ更新。Cloudflare Pages配信/Safari実機での更新確認は未実施。

## v263（2026-11-15）
- ALVISモードのリングを3本構成へ戻し、外側リングCは元の寸法125%×31%で維持。
- 内側リングA/Bだけをv262比で25%縮小（A:60.75%×22.5%、B:56.25%×30.375%）。球体/背景/パネル/投影装置/台座/Avatarモードは変更なし。
- A/Bの回転アニメーションと既存のズーム・バックグラウンド負荷対策を維持。Service Workerアプリシェルv263。

## v262（2026-11-15）
- ALVISモードをv188系ライブHUDへ復元し、球体/左右パネル/投影装置/台座は既存要素を再利用。
- リングをA/Bの2本に整理し、それぞれ幅/高さを25%縮小。Cリングを外し、回転周期を27.5秒/38.75秒に設定。
- Avatarモードと共有AI/音声/記憶/履歴/暗号化/同期/バックアップ、WebLLM/Kokoroモデルキャッシュは変更なし。
- Service Workerアプリシェルv262。静止画AVIFはリポジトリに保持するが、画面表示とプリキャッシュから外す。回帰テスト/CI/Cloudflare/Safari実機検証結果は別途記録する。

## v261（2026-11-15）
- ALVISモードを指定完成見本「未来都市のホログラム地球ダッシュボード.png」由来の既存AVIF表示へ復帰。画像全体を元の1397:1126比率で表示し、球体/リング/投影装置/台座/左右パネルを再描画・再設計しない。
- 左5メニュー、AI起動、右側3領域は透明な操作領域で既存機能へ接続。旧HUD DOMは互換性のため残し、画像表示中の不要なリングアニメーションは停止。
- Service Worker cache v261で画像をプリキャッシュ。AIモデル/依存キャッシュ、音声、記憶、履歴、暗号化、同期、バックアップは変更なし。
- 画像専用テストとoffline-firstテストを静止画仕様へ戻す。Cloudflare Pages配信とSafari実機の表示/操作/オフライン再読込は別途確認する。

## v260（2026-11-15）
- ALVISモードのデザイン基準をv188系ライブHUDへ復帰。v259の静止画上書きCSSと画像用透明ホットスポットを外し、既存のSVG球体/左右HUD/投影装置/台座/3本の独立リングを再表示。
- リング3本だけを約25%縮小し、回転周期を22/31/42秒から27.5/38.75/52.5秒へ変更。その他の造形・配置・配色は変更しない。
- ズーム中の描画軽減と非表示中pause/resumeを維持。Avatarモード、AIモデル/キャッシュ、音声、記憶/履歴/暗号化/同期/バックアップは変更なし。
- Service Workerアプリシェルキャッシュv260。AVIFはリポジトリに残し、アプリシェルのプリキャッシュからのみ除外。回帰テスト更新。CI/Cloudflare/Safari実機検証は未実施。

## v259（2026-11-12）
- ALVISモードをユーザー指定の完成見本画像へ戻し、既存の700×564 AVIFを画像全体・元の1397:1126比率で表示。球体/リング/投影装置/台座/左右パネルの描き直しや追加装飾は行わない。
- 左5メニュー/AI起動/右3領域を既存ページとAI起動処理へ接続する透明タップ領域に変更。旧ライブHUD DOMは状態処理との互換性のため残し、視覚表示は非表示。
- Service Workerアプリシェルキャッシュをv259へ更新し、完成見本AVIFをプリキャッシュ対象へ追加。モデル/依存キャッシュ、記憶、履歴、暗号化、同期、バックアップ、音声機能は変更なし。
- 画像専用テストとoffline-first回帰テストを指定画像の表示仕様へ更新。Cloudflare Pages配信・Safari実機の画像表示/操作/オフライン再読込は未確認。

## v258（2026-11-12）
- Safari/iOSでALVIS画面が背面・非表示になったとき、VRMアバターの描画ループを停止し、画面復帰時に再開するよう改善。非表示時間で表情/視線/頭部モーションが時間飛びしないよう経過時間を可視フレームのみで計測。
- ALVIS HUDのリング回転もバックグラウンド中pause/resume。AIモデル、モデルキャッシュ、音声、記憶、履歴、暗号化、同期、バックアップは変更なし。

## v257（2026-11-12）
- Safari最大ズーム時のALVISモードクラッシュ対策として、ズーム中だけ装飾的な多重発光・影・走査線・ビーム・シマーを簡略化。球体/地図/HUD配置/軌道形状は維持し、ズーム解除時に復帰。
- Avatarモード、WebGPUモデル/キャッシュ、記憶/履歴/暗号化/同期/バックアップは変更なし。Service Workerアプリシェルキャッシュv257。実機検証は未実施。

## v256（2026-11-12）
- ALVISモードのピンチズーム時に、3本の軌道リング以外のCSSアニメーション（球体内部や状態表示の疑似要素など）も含め、HUD内の全アニメーションを一時停止する。
- iOS Safariのgesturestart/change/endも検知し、ズーム開始直後から描画負荷を抑える。ズーム解除時は元のアニメーションへ復帰。
- AvatarモードとWebGPUモデル/キャッシュ、記憶/履歴/暗号化/同期/バックアップは変更なし。Service Workerアプリシェルキャッシュv256。実機でのクラッシュ解消は未確認。

## v255（2026-11-11）
- v254のズーム時描画軽減が実際のリング回転に適用されていなかった問題を修正。Web Animations APIで生成した3本のリングを拡大中pauseし、ズーム解除で再開する。
- Service Workerアプリシェルキャッシュv255。実機でのクラッシュ解消は未確認。

## v254（2026-11-11）
- iPhoneのホーム画面アプリでQwen3-4B読み込み後にピンチズームすると再起動する症状に対し、拡大中だけALVIS HUDの高負荷アニメーション/発光を一時軽減。
- ズーム操作は維持し、ズーム解除で元の見た目に戻す。Avatarモード、モデルキャッシュ、記憶・履歴・同期・バックアップは変更なし。
- Service Workerアプリシェルキャッシュv254。CI・実機検証はこれから。

## v253（2026-11-11）
- iOS SafariでService Workerがリダイレクト済み応答を返した際にページを開けない問題への対策を追加。
- キャッシュ応答、通常通信、オフライン用アプリシェルのredirected応答を正規化。アプリシェルキャッシュのみv253へ更新し、AIモデル/依存キャッシュ/記憶/履歴/同期/バックアップは保持。
- 回帰テスト追加。iPhone実機・280blocker有効状態での確認は未実施。

## v252（2026-11-11）
- Avatarモードのmodel-viewerが利用するGoogle CDNを、既存の依存コードキャッシュ許可オリジンへ追加。
- Service Workerアプリシェルをv252へ更新。Qwen/Kokoroモデル、依存キャッシュの既存内容、記憶・履歴・暗号化・同期・バックアップは削除・変更なし。
- 依存コードの初回取得後のオフライン再利用を強化。実機での完全オフライン動作は未確認。

## v251（2026-11-11）
- 統合ALVIS画面に専用manifest参照とiPhone/iPadホーム画面起動メタデータを追加。
- Service Workerのキャッシュ照合をクエリ文字列無視にし、activate時のクライアント制御完了を待つよう改善。
- アプリシェルキャッシュのみv251へ更新。Qwen/Kokoro/依存キャッシュ、記憶・履歴・暗号化・同期・バックアップは変更なし。
- PWA設定とオフライン制御の回帰テストを追加。Safari実機・完全オフライン・Cloudflare配信は未確認。

## v250（2026-11-11）
- iPhone縦画面のALVISモードでライブホログラム領域を下方向へ拡張（ステージ450px、中央HUD390px）。
- 球体/リング/パネルのデザインと動作、Avatarモード、共有機能、モデルキャッシュは変更なし。Service Worker cache v250。Safari/Cloudflare実機確認は未実施。

## v249（2026-11-11）
- iPhone縦画面でALVISモードのホログラム表示幅を合計12px拡張。
- 外部AI送信チェックと端末内AIの説明文を下方向へ24px移動。
- Avatarモードと共有機能は変更なし。Service Worker cache v249。

## v248（2026-11-11）
- v245で再導入されていた古い静止画ダッシュボードと画像優先CSSを撤去し、ALVISモードをv235で復元したv188系ライブHUDへ再復元。SVG球体、左右HUD、3本の独立回転リング、投影光/台座を表示。
- 画像上の透明ホットスポットを撤去し、既存の実ボタン/ナビゲーションを維持。古い画像アセットは削除せず、画面とプリキャッシュから外した。
- Avatarモード、チャット/AIモデル、音声、記憶/履歴、暗号化、同期、バックアップには変更なし。Service Worker cache v248。ライブHUD専用回帰テストを追加。CI/Cloudflare/Safari実機は未確認。

## v247（2026-11-10）
- アバターVRMのnormalized neck/head骨に小さな姿勢変化を適用。アイドル中の微細な頭部動作と会話応答時の短いうなずきを追加。
- 元姿勢Quaternionから毎フレーム合成し、累積回転を防止。骨格未対応モデルでは無効。アバター診断にHEAD MOTIONを追加。
- ALVIS HUD/球体/リング/タップ領域および共有機能は変更なし。Service Worker cache v247。実機VRM/Safari/Cloudflare配信は未確認。

## v246（2026-11-10）
- アバターモードのVRM表情を会話応答に連動。happy / sad / relaxed / surprisedを控えめに適用し、約5.2秒でneutralへ戻す。怒り表情は自動化せず、通常の事実回答はneutral。
- アバターモード限定のブリッジ確認を追加。ALVISモードHUD、チャット/音声/記憶/履歴/暗号化/同期/バックアップは変更なし。
- 回帰テストを追加、Service Worker cache v246。CI/実VRM/Safari/Cloudflare配信は未確認。

## v245（2026-11-10）
- ユーザー指定の完成見本「未来都市のホログラム地球ダッシュボード.png」を元にした既存AVIFアセットをALVISモードへ再統合。球体・リング・投影台・左右パネルを画像そのまま表示し、再描画や追加装飾はしない。
- 左メニュー/AI起動/右側の端末・記憶・成長を既存機能へつなぐ透明タップ領域を追加。チャット/ローカルAI/暗号化記憶/履歴/バックアップ/同期/音声ロジックは変更なし。
- Service Worker cache v245で画像をプリキャッシュ。GitHub Actions run `42750214051` でdashboard-image 15/15、offline-first PASS。Cloudflare開発版配信・Safari実機の表示/タップ/オフライン動作は未確認。

## v244（2026-11-10）
- アバターモードのVRM感情表現APIを追加。happy / angry / sad / relaxed / surprisedを滑らかに遷移し、neutralで解除。非対応モデルでは適用しない。
- アバター診断にモデルが対応する感情プリセットを表示。ALVISモードと共有データ/音声処理は変更なし。GitHub Actionsの `offline-first` / `dashboard-image` はcommit `2a2d9cc` で成功。実VRM表示・iPad Safari負荷・Cloudflare配信は未確認。

## v243（2026-11-10）
- アバターモードのVRM runtimeに滑らかな自動視線移動を追加。VRM lookAt対応モデルのみ対象。手動視線制御と自動視線ON/OFFを公開。
- ALVISモード・共有データ・音声/記憶/履歴処理は変更なし。実機・CI未確認。

## v242（2026-11-10）
- KokoroのWebAudio/HTMLAudio再生終了・失敗・play()完了コールバックへセッション世代チェックを追加。ログアウト後の古い音声イベントが新しいログイン画面/セッションの状態を更新しないようにした。
- 音声データや設定、モデルキャッシュ、記憶・履歴の保存形式は変更なし。実機・CI未確認。

## v241 ログアウト後の古いチャット・音声処理をセッションから隔離（2026-11-10）
- チャット推論/オンラインAI照会/保存処理が非同期で進行中にログアウトすると、完了後の古い処理がログアウト後の空データや再ログイン後の別セッションへ回答・記憶候補・状態表示を書き込む可能性があった。
- セッション世代番号を導入し、送信開始時の世代とログイン状態を検証。各await後、モデル生成後、履歴追加前、保存後に世代が変わっていれば古い処理を終了する。古いリクエストのfinallyが新セッションの送信ロックを解除しない。
- 暗号化ローカル保存も世代番号・CryptoKey参照・data参照を保存開始時に固定し、暗号化完了時に同一セッションであることを再確認してからlocalStorageへ書き込む。ログアウト後に完了した古い暗号化処理が、新しいログインの保存データを上書きしない。
- ログアウト時に音声読み上げ/再生とリップシンクを停止。遅延自動読み上げおよび遅れて完了したKokoro準備からの再生も、元のログインセッションが有効な場合だけ許可する。Kokoroモデル自体は安全な解放APIが確認できないためunloadしない。
- 進行中のWebLLM推論そのものを中断する変更ではない。既存の推論キューによる安全なunload待機を維持し、古い推論結果の反映だけを防ぐ。記憶庫/履歴の保存形式、暗号化、同期、バックアップ、モデルキャッシュ、v188ライブHUDは変更しない。
- Service Workerのアプリシェルキャッシュをv241へ更新し、回帰テストを追加。Nodeテスト、GitHub Actions、Cloudflare Pages反映、Safari実機でのログアウト競合は未確認。

## v240 ログアウト直後のGPUモデル二重起動を防止（2026-11-10）
- ログアウト時のモデルunloadは推論キュー完了後に非同期で進むため、直後に再ログインして新モデルを起動すると、旧GPUエンジンの解放前に新エンジンを確保する競合があった。
- 旧エンジンの終了Promiseを共有し、新規モデル読み込み前に終了完了を待つ。unload失敗時は新規GPUモデルを起動せず、ページ再読み込みによる復旧を案内してGPUメモリの二重確保を避ける。
- 既存の推論直列化、GPU loss復旧、モデル読み込み中loss検知、読み取り専用キャッシュ確認を維持。モデル重み/キャッシュ、記憶庫、履歴、AES-GCM、同期、バックアップ、音声、v188ライブHUDは変更なし。
- Service Workerのアプリシェルキャッシュをv240へ更新し、回帰テストを追加。テスト実行、GitHub Actions、Cloudflare Pages反映、Safari実機の連続ログアウト/再ログイン動作は未確認。

## v239 モデル読み込み中のWebGPU喪失を検知（2026-11-10）
- CreateMLCEngineの初期化中はまだaiEngine参照が確定していないため、その間にGPUDeviceがlostになると、v238の実行中エンジン復旧処理が対象を見つけられない競合を修正。
- モデル用GPUデバイスのlost/rejectedを読み込み中フラグへ記録し、CreateMLCEngineがエンジンを返した後にそのエンジンを直列化ラッパー経由でunloadしてから、読み込み失敗として案内する。破棄済みGPUエンジンを「準備完了」にしない。
- 既存の実行中エンジン復旧、意図的unloadのdestroyed除外、モデルキャッシュの読み取り専用確認を維持。モデル重み/キャッシュ、モデル選択、context、記憶庫、履歴、AES-GCM、同期、バックアップ、v188ライブHUD、音声機能は変更なし。
- Service Workerのアプリシェルキャッシュをv239へ更新。回帰テストを追加。Nodeテスト実行、GitHub Actions、Cloudflare Pages反映、Safari実機でのGPU喪失再現は未確認。

## v238 WebGPU予期しない停止時の安全な復旧とモデルキャッシュ事前確認（2026-11-10）
- WebGPUのmodel GPUDeviceが予期せずlostになった場合、診断情報を記録したうえで、推論直列化キューの完了を待って古いengineをunloadし、同じengine参照だけを切り離す。明示的unloadに伴うreason=destroyedはクラッシュ復旧扱いしない。
- 復旧後はモデル再読み込み操作を再び有効化し、保存済みモデルキャッシュと記憶・会話履歴を変更せずに再起動できるようにする。GPUがロード中に失われた場合は既存のロード失敗処理を維持する。
- モデル起動時にWebLLM hasModelInCacheを読み取り専用で確認し、重みキャッシュがある/未検出/確認できない状態をステータス表示する。CreateMLCEngineの標準キャッシュ利用を維持し、独自ダウンロード・キャッシュ削除・移動・再作成は行わない。補助資材が通信を必要とする可能性は残る。
- Service Workerのアプリシェルキャッシュをv238へ更新。WebLLM/Kokoro依存キャッシュ、モデル重み、記憶庫、履歴、暗号化、同期、バックアップ、v188ライブHUDには変更なし。
- 回帰テストを追加。実際のSafariでのGPU喪失再現、再起動後のモデルキャッシュ再利用、OOM改善効果は未確認。

## v237 iPad向けQwen3-4BのKVキャッシュ負荷を軽減（2026-11-10）
- iPadOS Safari（通常UA/デスクトップUA）の自動選択モデルは従来どおりQwen3-4Bのまま、WebLLMのcontext_window_sizeのみ2048から1024へ縮小。iPhone/Androidは既存のQwen3-1.7B・1024を維持。その他端末の4B・2048も維持。
- WebLLMのcontext_window_sizeはKVキャッシュ設定としてモデル読み込み時に指定できる。モデル重み・量子化・保存キャッシュ・推論履歴の保存形式は変更しない。
- Service Workerのアプリシェルキャッシュをv237へ更新。既存のWebLLMモデルキャッシュ、Kokoro、暗号化記憶、履歴、同期データは削除しない。
- 回帰テストをv235ライブHUD構成へ更新し、旧v234画像表示を必須とする古い検査を撤去。iPad端末判定と1024コンテキストを検査する。実機でのOOM改善効果、読み込み速度、応答品質は11月22日以降にiPad Pro M1で確認する。

## v236 offline-firstテストのブラウザ依存コード混入を修正（2026-11-10）
- 推論直列化テストが `serializeAlvisInference()` だけでなく、その直後にあるブラウザ専用GPU診断初期化まで `new Function()` で評価していたため、Node.js環境に `document` がなく `document is not defined` で停止していた。
- テストの抽出終端を `// WebGPU device lifecycle diagnostics` の直前へ変更し、推論直列化関数だけを分離して検証する。
- アプリ本体、WebGPU診断の実行時動作、WebLLM/WebGPU設定、モデル/モデルキャッシュ、Service Worker、画面デザイン、記憶・履歴・暗号化・同期・バックアップには変更なし。
- 変更はテストコードのみ。GitHub Actionsでの再実行結果は未確認。iPhone/iPad Safariの実機動作にも変更なし。

## v235 ALVISモードをv188ライブHUDへ復元（2026-11-10）
- v196以降の単一画像表示・HUD非表示CSS・画像上の透明ホットスポットを撤去し、v204で確認済みのv188ライブHUD構成へ復元。中央のSVGホログラム球体、左右の情報パネル、3本の軌道リング、投影光/台座、既存のAI起動ボタンとメニューを再表示。
- 軌道リングは既存のWeb Animations APIによる独立回転（22秒/31秒/42秒）を利用。アバターモードは従来どおり独立。
- チャット入力/送信、ローカルAI推論、VRM/GLB、記憶候補/長期記憶、会話履歴、AES-GCM、同期、バックアップ/復元、音声/TTSの処理ロジックは変更しない。
- Service Worker cacheをv235へ更新。ALVISアプリシェルのみ更新し、WebLLM/Kokoro等の依存・モデルキャッシュやユーザーデータは削除しない。旧画像ファイルは未使用のまま残す。
- 回帰テストをライブHUD仕様へ更新。GitHub Actions、Cloudflare Pages配信、Safari実機表示/タップ/リング回転はまだ未確認。実機での確認前に完了扱いにしない。

## v233 省略された短い追加質問の文脈判定（2026-11-09）
- 「妻は？」「料金は？」のような短い名詞句の追加質問を、直前にユーザー発言とALVIS回答の両方がある場合に限り、フォローアップとして扱う。
- 「富士山の高さは？」など疑問語を含む通常の質問は対象外。直前の質問・回答を推論文脈へ残し、対象が曖昧な場合は一つ確認するようシステム指示を追加。
- 現在の質問と保存履歴は変更せず、過去文脈の上限（600文字）も維持。記憶候補/承認済み記憶、履歴、AES-GCM、同期、バックアップ、モデル設定は変更なし。
- Service Worker cacheをv228へ更新。追加した判定関数と文脈保持の回帰テストを追加。実機応答品質、Nodeテストスイート全体、Cloudflare Pages反映は未確認。

## v228 iPhone SafariのGPU診断変数スコープ修正（2026-11-09）
- ユーザーのiPhone Safari実機診断で、標準GPUデバイス作成/WebLLM相当GPUデバイス作成がともに `Can't find variable: originalRequestDevice` で失敗。
- 原因は、元の `GPUAdapter.requestDevice` を保持する変数が監視関数内のローカル変数であり、別の端末診断イベントから参照できなかったこと。GPU機能の故障を示す結果ではない。
- 元のrequestDevice関数を診断状態オブジェクトに保持し、2つの診断テストから安全に呼び出すよう修正。GPUモデル監視のcapture windowは維持し、診断用デバイスをモデルGPU喪失へ混入させない。
- モデルID/context/WebLLM版/モデルキャッシュ/記憶庫/履歴/AES-GCM/同期/バックアップは変更なし。モデルのダウンロード・キャッシュ削除も行わない。
- Service Worker cacheをv223へ更新し、スコープ参照の回帰テストを追加。静的確認・テストスイート・Cloudflare Pages反映・Safari実機再確認は未確認。

## v227 WebLLMモデル重みキャッシュの読み取り専用確認（2026-11-09）
- WebLLM 0.2.87が公開する `hasModelInCache` を端末診断へ追加し、現在の端末プロファイルで選ばれたモデルIDのtensor/model重みキャッシュを直接確認する。
- 表示は「保存あり（再利用候補）」「未検出（読み込み時に取得の可能性）」「確認不可」を区別。APIが確認するのはモデルtensorキャッシュであり、tokenizer/config/WASMを含む全資材の完全性までは保証しない。CDNモジュールを取得できないオフライン時などは「確認不可」となる。
- 診断は読み取り専用。モデルのダウンロード開始、キャッシュ削除/移動、キャッシュ方式変更、モデルID/context変更は行わない。WebLLM標準Cache API、既存キャッシュ、記憶庫、履歴、暗号化、同期、バックアップは維持。
- Service Worker cacheをv222へ更新し、回帰テストを追加。実ブラウザでの確認、テストスイート実行、Cloudflare Pages反映は未確認。
 
## v226 GPU診断をWebLLMモデル用デバイスに限定（2026-11-09）
- v225のiPhone Safari診断でGPU lost reason codeが `destroyed` と報告されたが、端末診断機能自身が標準GPUテスト/WebLLM相当テストのためにGPUDeviceを作成し、直後に `destroy()` していた。従来監視はこれらの診断用デバイスも同じGPU喪失として数えるため、モデル用GPU喪失と誤認する可能性があった。
- GPUDevice監視をWebLLMの `CreateMLCEngine` 初期化中に要求されたデバイスだけに限定。端末診断の2つのGPUテストは監視ラッパーを迂回して元の `requestDevice` を呼び、診断用デバイスの意図的破棄をモデルGPU喪失へ混入させない。
- 診断表示のデバイス件数を「model device」と明記。モデル生成・推論・モデルID・context・WebLLM 0.2.87・既存キャッシュ・記憶庫・履歴・暗号化・同期・バックアップは変更しない。
- Service Worker cacheをv221へ更新。静的コード検査と回帰テストを追加。実テスト・Cloudflare Pages反映・Safari実機確認は未実施。

## v225（2026-11-09）
- WebGPU lost reason codeを診断出力に追加し、destroyed / unknown等を区別できるようにした。
- 推論・モデル・保存データの挙動は変更なし。Service Worker cache v220。

## v224 WebGPU失効・Safariライフサイクル診断（2026-11-09）
- v223適用後もiPhone Safariで `Object has already been disposed` が継続したため、推論コードの変更前にGPUデバイス状態とページ表示ライフサイクルを観測する診断を追加。
- `GPUAdapter.requestDevice` を透過的に監視し、生成されたGPUDeviceの `lost` Promiseと `uncapturederror` を記録。Safariの `visibilitychange` / `pageshow` / `pagehide` も時刻・回数・状態のみ記録する。
- エラー診断へGPU状態、デバイス生成回数、ページ可視状態、ページイベント、GPU失効理由/未捕捉エラーを追加。プロンプト本文、個人データ、記憶内容は記録しない。
- これは原因切り分け用の読み取り専用診断であり、GPU失効の修復や推論成功を保証しない。GPUAdapter監視APIがSafariで利用できない場合は、その旨を診断表示する。
- Service Worker cacheをv219へ更新。既存WebLLMモデルキャッシュ、記憶庫、会話履歴、AES-GCM、同期、バックアップは削除・変更しない。モデルID・context・WebLLM 0.2.87は維持。
- 静的検査のみ。テスト実行・Cloudflare Pages反映・Safari実機での診断確認は未実施。

## v223 WebLLMのTVMオブジェクト寿命修正を採用（2026-11-09）
- ユーザーのiPhone Safari実機でWebLLM 0.2.82でも `Object has already been disposed` が再現。診断はQwen3-1.7B / context 1024 / system 472文字 / conversation 105文字 / external 0 / max_tokens 192。
- 上流Issue mlc-ai/web-llm#844の根本修正PR apache/tvm#20501は2026-10-02にマージ。shape tupleの呼び出し元参照を独立させ、GPU device loss時の自動破棄を所有側で制御する修正。
- WebLLM v0.2.87は `@mlc-ai/web-runtime@0.28.0-dev1` を同梱するため、ALVISの遅延importを0.2.87へ戻す。端末別モデルIDとcontext設定、推論キュー、診断機能は維持。
- v0.2.87はモデルバイナリもv0_2_87へ更新している。過去のALVIS 0.2.87利用時のキャッシュが再利用される可能性はあるが、実機では未確認。キャッシュは消去しない。未キャッシュ資材があれば追加ダウンロードされるため、モデル再読込はWi-Fi接続時を推奨。
- Service Worker cacheをv218へ更新。モデルキャッシュ、記憶庫、会話履歴、AES-GCM、同期、バックアップは削除・変更しない。
- 静的検査のみ。Cloudflare反映・Safari実機での再推論は未確認。

## v222 推論エラーの実行環境診断（2026-11-09）
- v221でWebLLMを0.2.82へ固定した後もiPhone Safariで `Object has already been disposed` が継続したため、0.2.82への固定だけでは解決しないと判断。
- WebLLM issue #844は2026-10-04に上流修正済み。v0.2.87はその後にWeb runtimeを0.28.0-dev1へ更新しているため、同issueだけを今回の原因と断定しない。
- 次回のdisposedエラー時に、ALVISが指定したWebLLMバージョン、モデルID、context、system/会話入力文字数、メッセージ数、max_tokens、例外名と先頭スタックをチャット履歴へ表示する。質問文やプロンプト本文は診断に含めない。
- 当時は0.2.82指定を維持したが、実機で同エラーが継続。後続のv223で、修正済みTVM runtimeを含む0.2.87へ更新。
- Service Worker cacheをv217へ更新。モデルキャッシュ、記憶庫、履歴、AES-GCM、同期、バックアップは削除・変更しない。モデル選択とコンテキスト設定も維持。
- 静的検査のみ。Cloudflare Pages反映とSafari実機再現は未確認。

## v221 WebLLM破棄済みShapeTuple不具合の回避（2026-11-09）
- iPhone SafariでQwen3-1.7Bの初回推論が `Object has already been disposed` になる問題を調査。
- WebLLM issue #844に、0.2.83以降で同エラーが発生し、Qwen3-1.7Bを含む複数モデルで再現、0.2.82では同条件で再現しなかったという報告がある。
- ALVISのCDN importを `@mlc-ai/web-llm@0.2.82` に固定し、既知の不具合を回避する暫定措置。モデル選択・端末別設定は変更しない。
- 既存Cache Storageや記憶・履歴・暗号化・同期・バックアップは削除しない。0.2.82固有のランタイム資材は別URLのため、必要に応じて追加取得される可能性がある。
- Service Worker cacheをv216へ更新。静的チェックと回帰テストを追加。Safari実機での推論成功は未確認。

## v220 破棄済みWebLLMエンジンの復旧（2026-11-09）
- iPhoneでQwen3-1.7B読み込み後、初回推論が `Object has already been disposed` で失敗した報告を受け、チャット送信時の異常エンジン判定を確認。
- 既存判定はWebGPU device lost等のみを対象とし、disposedエラーを拾わず古い `aiEngine` 参照が残る可能性があった。
- disposedエラーも実行状態喪失として扱い、古い参照を切り離してbest-effort unloadし、端末プロファイルに応じたモデル名で再読み込みを案内する。
- 記憶・履歴・暗号化・同期・バックアップ・モデルキャッシュの削除/変更なし。Service Worker cacheをv215へ更新。
- 静的検査と回帰テストを追加。Safari実機での再読み込み後の再推論確認はユーザー確認待ち。

## v219 キャッシュ診断の可視化（2026-11-09）
- 開発ブランチ: `development`。
- 既存のWebLLM 0.2.87は既定のCache APIをモデル成果物の保存先に使用する。Service WorkerはALVIS自身の旧キャッシュだけを削除し、他ライブラリのキャッシュを保持する設計。
- 端末診断にALVIS以外のCache Storage名と各キャッシュのエントリー数、ブラウザ保存領域の永続化許可状態を追加。モデルキャッシュを名称・件数だけで断定しない。
- Service Workerのアプリキャッシュを `alvis-cache-v214-integrated` へ更新。
- 既存の記憶庫、会話履歴、AES-GCM暗号化、バックアップ、同期、モデルID、モデルキャッシュの保存方式は変更しない。キャッシュ削除や永続化要求は行わない。
- iPhone Safariで診断表示を確認し、モデル読み込み後・ページ再読み込み後のキャッシュ名/件数/保存容量を比較する。iPad実機確認は21日以降。Safariによる保存データ保持は保証されない。

## v196 指定完成見本をALVISモードの実画面へ配置（2026-11-08）
- 登録済みの完成見本画像 assets/alvis-reference.jpg をALVISモードの画面へ直接表示し、手描きHUDや重複リングの描画を停止。
- 画像全体を元画像比率1397:1126で表示。画像の造形・色・パネル・文字配置は変更しない。
- AI起動ボタンを画像中央の透明タップ領域として維持。チャット・記憶・履歴・暗号化・同期・バックアップ・音声・AIロジックは変更なし。
- Service Worker cacheをv196へ更新。画像アセット自体は既存の400×323 JPEGを再利用し、高解像度原本への置換は未実施。

## v144 地球の光走査と軌道上の発光点（2026-11-07）
- 既存の2本の回転軌道にシアン/マゼンタの発光点を追加。軌道と一緒に周回するため、回転が視認しやすい。
- 地球の輪郭内だけを横切る淡い光の走査レイヤーを追加。元の参考画像・左右パネル・上部投影器・下部投影台の位置やデザインは変更しない。
- prefers-reduced-motionでは追加走査を停止。AI起動領域、記憶庫、履歴、暗号化、同期、バックアップ、音声、モデル処理は変更なし。
- 画像ファイルは現行400×323のまま。高解像度原本への置換は未完了。Service Worker cache: alvis-cache-v144-integrated。
- DOM/CSSとキャッシュ版を静的確認。Safari実機の動き・画質はユーザー確認待ち。

## v143 ホログラムの動き復帰と拡大ぼけ抑制（2026-11-07）
- v142で静止画像へ切り替えた際、モーションレイヤーを非表示にするCSSが残り、モーション要素のDOMも不足していたため、画像だけが表示されていた。v143では2本の楕円軌道、中央光の脈動、投影ビームの光量変化を追加。
- 選択した参考画像・構図・左右パネル・下部投影台はそのまま維持。下部台座は動かさず、OSの「動きを減らす」設定を尊重。
- 400×323画像の拡大によるぼけを抑えるため、ステージを400px以下で表示。高DPI端末向けの高解像度原本への置換は別工程。
- AI起動タップ領域、記憶庫、会話履歴、暗号化、同期、バックアップ、音声、推論処理は変更なし。Service Worker cache: alvis-cache-v143-integrated。
- DOM/CSSとキャッシュ版を静的確認。iPhone/iPad Safari実機の動き・画質はユーザー確認待ち。

## v142 — iPhoneでのホログラム画像欠落対策（2026-11-07）
- ホログラム画像を `index-integrated.html` 内のJPEG data URIへ内包し、相対パスによる画像取得に依存しない構成へ変更。
- 選択画像の内容と400×323比率は維持。既存のAI起動ボタン領域、チャット、記憶、履歴、暗号化、同期、バックアップ、音声、モデル処理は変更なし。
- Service Worker cache: `alvis-cache-v142-integrated`。
- 検証: 画像データの埋め込みとHTML/SWの構文を確認。iPhone/iPad Safari実機表示は未確認。

## v138 - 提供された参考画像をホログラムの基準画像に採用
- 近似SVGを表示から外し、ユーザー提供の406×326画像をそのまま表示する方式へ変更。
- 中央の透明タップ領域から従来のAI起動操作を維持。
- 球体周囲の2本のリングと球体中心の光だけを控えめにアニメーション。下部投影台は静止。
- Service Worker cacheをv138へ更新し、画像をオフライン用アプリシェルに追加。

## v131 - 参考画像の縦横比・鮮明さを修正
- 添付画像の実寸406×326に合わせてSVG viewBoxとステージ比率を修正。
- ALVIS文字の過剰なグローを外して読みやすさを改善。
- 下部リングは静止、球体周囲のリングのみ回転。

## v130 - 地球表現の滑らかさと下部リング静止
- 大陸の輪郭を滑らかな曲線に変更。
- 下部投影台のリングと赤い中心光のアニメーションを停止し、静止表示に変更。
- 球体周囲の軌道リングだけ回転を継続。

## v129 - 軌道/投影リングのアニメーション
- 中央軌道リングを逆方向の異なる速度で回転。
- 下部投影リングも逆回転し、中心エネルギーをゆっくり脈動。
- HUD微細ラベル/目盛り/発光点を追加。動きを減らすOS設定に対応。

## v128 - 参考画像構図の再構築
- CSS装飾の積み増しをやめ、参考画像のレイアウトを単一の406×406インラインSVGとして再構築。
- 左右パネル、レーダー、グラフ、中央地球、軌道、上部投影器、下部エネルギーリングを一枚絵の構図に統一。
- 中央タップで既存AI起動処理へ接続。保存形式・AI推論処理は変更なし。

## v127 - 参考画像の構図・HUD装飾を強化
- 左右パネルを透明投影風にし、左レーダーと左右下部チャートを追加。
- 中央球体、軌道リング、上部投影器、下部の青赤プラットフォームを強化。
- 既存機能DOMとデータ形式は変更なし。

## v126 - ホログラム構図の再設計
- 参考画像との違いを見直し、モバイルで既存のdisplay-dock CSSが新デザインを上書きしていた問題を修正。
- 中央に大陸シルエット付き地球グローブSVGを追加し、左右パネルを縮小、中央の投影を強調。
- SVGはインラインで追加し、外部取得不要。機能ロジックと保存形式は変更なし。

## v125 - 参考画像に合わせたホログラムHUD
- 中央コアを地球型の球面グリッド表現に変更し、軌道・投影光・下部エネルギープラットフォームを強化。
- 左右パネルのガラス感、背景の奥行き、青基調と赤の控えめなアクセントを調整。
- モバイル幅のレイアウトを専用調整。機能DOMと保存データ形式は変更なし。
- 実機表示は未確認。

## v124 - モデル表示の端末適応
- ホログラムHUDと各ステータス表示を選択中のQwen3モデル名に統一。
- iPhoneでQwen3-4Bと誤表示される箇所を解消。保存データや同期形式の変更なし。

## v123 - 端末別AIプロファイルの整理
- 端末判定を共通関数に集約し、iPhone/Androidスマートフォンは軽量モデル、iPad/その他は従来モデルを選択。
- iPadOSのデスクトップUAもタッチ情報で判定するよう改善。
- 端末診断に自動選択されたモデルとコンテキスト長を表示。
- 保存データ形式や暗号化・同期処理は変更なし。
- 自動判定ロジックのテストを追加。実機テストは未実施。

## 2026-11-07 — v123 端末別AI設定の共通化

- 端末判定を共通プロファイル関数へ集約し、iPhone/iPod・Androidスマートフォンは1.7B/1024、iPadは4B/2048を選択。
- iPadOSのデスクトップUAもタッチポイント情報で判定し、iPadの4B設定を維持。
- 端末診断へ自動選択した端末種別・モデル・コンテキスト長を追加。モデル状態メッセージとエラー案内を端末非依存に統一。
- 保存データ形式・記憶・履歴・暗号化・同期・バックアップは変更なし。キャッシュ名をv123へ更新。
- 静的構文検査と端末プロファイル5ケースの検証済み。実機動作は未確認。

## 2026-11-07 — v122 iPhone向けQwen3軽量モデル選択

- iPhone Safariでは `Qwen3-1.7B-q4f16_1-MLC` を選択し、KVコンテキストを1024に制限。iPad/その他端末では従来の `Qwen3-4B-q4f16_1-MLC` と2048を維持。
- WebLLM v0.2.87公式モデル定義のVRAM要求値はQwen3-1.7B約2036.66MB、Qwen3-4B約3431.59MB。iPhoneの40〜50%付近でのタブ終了はGPU/メモリ圧迫の可能性があるが、実機原因は未確定。
- モデルIDとHUD/読み込みボタン表示を端末選択に連動。既存の4Bキャッシュ、記憶庫、会話履歴、暗号化、同期、バックアップは削除・変更しない。
- Service Worker cache: `alvis-cache-v122-integrated`。回帰テストにiPhone/iPadモデル選択を追加。
- 静的構文・V8互換回帰検証後、iPhone Safariで1.7Bの初回取得/起動/会話を実機確認する。モデル初回取得は通信が必要な場合がある。

## 2026-11-07 — v121 Kokoro/Qwenメモリ競合の回避

- ログイン時のKokoro歓迎音声は、既に端末内キャッシュにある固定フレーズ音声だけを再生する。ログインのたびにKokoro推論モデルを起動しない。キャッシュがない場合は端末標準音声へフォールバック。
- Qwen3-4B起動中/読み込み中はKokoroモデルを起動しない。Kokoroモデルが既に起動している場合、公開された安全な解放APIを確認できないため、Qwen起動を止めてページ再読み込みを案内する。
- Qwen使用中にKokoroが選択されている場合は、同時起動せず端末標準音声へフォールバック。Qwen終了後はKokoroを準備して利用できる。
- Kokoro公式READMEにランタイム解放APIの記載がないため、非公開内部オブジェクトを操作したり、参照だけをnullにして解放を偽装したりしない。
- 記憶庫・暗号化・会話履歴・同期・バックアップ形式、保存済み音声キャッシュは変更しない。Service Worker cache: `alvis-cache-v121-integrated`。
- 検証: アプリ内JavaScript構文、Service Worker構文、offline-first回帰アサーション全体をV8互換ハーネスで実行しPASS。Node.js標準ランナー、GitHub Actions、iPhone/iPad Safari実機でのQwen安定性は未確認。

## 2026-11-07 — v120 Kokoro歓迎音声の安定化と端末内キャッシュ

- ログイン時の歓迎音声を端末標準音声への強制フォールバックから、保管庫に保存された音声エンジン/選択済みKokoro女性音声へ統一。
- Kokoroを選択中なら、通常の返信自動読み上げ設定がOFFでもログイン時の歓迎音声は再生する（歓迎音声と会話返信の読み上げ設定を分離）。
- ログインボタン/Enter操作中にWeb Audio出力を解放し、認証・画面遷移・Kokoro合成の非同期処理後もAudioContext経由で再生できる経路を追加。AudioContextが使えない場合は音声プレーヤーを表示する。
- 「おかえりなさい」のKokoro生成音声は声ID別にCache Storage `alvis-voice-cache-v1` へ保存し、2回目以降は端末内の音声データを再利用。ユーザーの会話文や個人情報はキャッシュしない。キャッシュはSWのアプリ更新対象から除外。
- Kokoro話速の未設定時の初期値を0.98倍へ変更し、少し落ち着いた話し方に調整。既に保存済みのユーザー設定は維持。
- Kokoroモデルは各ページセッションでメモリへ再初期化する必要があるが、ライブラリ/CDNのキャッシュを利用する設計。モデルファイルが毎回ネットワーク再取得されないことは実機で未確認。
- 暗号化保管庫、記憶、履歴、同期、バックアップ形式は変更なし。Service Worker cache: `alvis-cache-v120-integrated`。
- 静的回帰アサーションを追加。Safari/iPad/iPhoneでの自動再生、AudioContextの継続、モデルキャッシュ再利用は実機確認待ち。
- 検証: アプリ内JavaScript構文、Service Worker構文、offline-first回帰テスト全体をV8互換ハーネスで実行しPASS。Node.js標準ランナー、GitHub Actions、Safari/iPad/iPhone実機での音声再生は未確認。
## 2026-11-07 — v119 ログイン歓迎音声の再生経路修正

- v118で「何も言わない」問題を受けて、歓迎音声の再生経路を修正。
- 「おかえりなさいを聞く」ボタンはログイン成功後に常時表示し、自動読み上げ設定がONの場合のみ自動再生も試行する。
- `fallbackToStandard:true` がKokoro選択・ロード済み状態より優先されるよう分岐順を修正。手動ボタンはユーザー操作から端末標準音声を直接呼び出す。
- SpeechSynthesisのエラー時だけ手動ボタンを再表示するようイベントハンドラーを修正。
- 既存の音声設定、Kokoroモデル、暗号化保管庫、記憶、履歴、同期、バックアップ形式は変更しない。Service Worker cache: `alvis-cache-v119-integrated`。
- ソース静的確認と回帰アサーションを追加。実際のSafari/iPad/iPhoneで音声が出るかは未確認。
## 2026-11-07 — v118 音声ウェルカムの手動再生フォールバック

- v117のログイン後自動読み上げを維持しつつ、Safari等で自動再生が拒否された場合に備え「🔊 おかえりなさいを聞く」ボタンを追加。
- ボタンはログイン成功後、自動読み上げ設定がONの場合だけ自動再生試行と同時に表示。ユーザー操作から端末標準音声を直接呼び出す。
- 音声開始/完了でボタンを隠し、再生失敗時は再表示。認証失敗・ロック状態では発話しない。
- Kokoroモデルの追加ロードは行わない。既存のKokoro設定や保存データは変更しない。Service Worker cache: `alvis-cache-v118-integrated`。
- 静的回帰チェックを追加。実機Safariの自動再生/タップ再生は未確認。

## 2026-11-07 — v117 ログイン時の音声ウェルカム

- 対象ブランチ: `development`
- 変更ファイル: `index-integrated.html`, `service-worker.js`, `tests/offline-first.test.mjs`, `docs/HANDOFF.md`, `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/ALVIS_SPEC.md`
- 認証成功後、画面遷移が終わってから「おかえりなさい」を読み上げる。自動読み上げ設定がOFFなら再生しない。
- Kokoroが既にロード済みなら選択中のKokoro音声を使用。未ロード時は重いモデルをログイン時に読み込まず、端末標準音声へフォールバックする。
- 認証・暗号化・保存データ形式・同期・バックアップへの影響なし。
- 静的回帰アサーションを追加。実機Safariの音声自動再生と音質は未確認。


## 2026-11-07 — v116 控えめなシネマティック起動演出

- Branch: `development`
- Files: `index-integrated.html`, `service-worker.js`, `tests/offline-first.test.mjs`, `docs/HANDOFF.md`, `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md`
- Purpose: v115の派手な星芒・放射光線・円形ワイプを廃止し、淡い中心環境光と短いフォーカス復帰による上品な起動演出へ変更。
- Data impact: 認証、暗号化データ、記憶、履歴、音声、同期、モデル、バックアップのロジックと形式は変更なし。
- Tests: 静的回帰アサーションを更新。実行時の構文/テスト確認と実機確認は未実施。

## 2026-11-07 — v115 中心放射型ログイン演出

- v114の下から上がるワークスペース表示を、中央コアから全方向へ広がる円形クリップ演出に変更。
- 青白い中心発光、回転しながら広がるシアンの星芒、ログインパネルの中心縮小フェードで神秘的な起動感を追加。
- 動きを減らすOS設定を尊重。認証/暗号化/既存データ/同期/AI推論/バックアップ処理は変更なし。
- Service Worker cache: `alvis-cache-v115-integrated`。
- 静的チェックと構文検査は実施。Safari実機確認は未実施。

## 2026-11-07 — v114 ログイン→ALVIS画面の連続演出

- 対象: `development` / `index-integrated.html`、`service-worker.js`、`tests/offline-first.test.mjs`、開発資料。
- 認証成功時のみ、ログインパネルのフェード/縮小、チャットワークスペースのフェード/上昇、全画面のシアン光スイープを連続再生する。
- 動きを減らすOS設定を尊重し、アニメーションを省略する。認証失敗時の表示は従来どおり。
- 暗号化保管庫・既存データ・音声設定・同期・AIモデル・バックアップ処理への変更なし。
- Service Worker cache: `alvis-cache-v114-integrated`。
- 静的ソース検査を実施。Node.js標準テストランナーとSafari実機での確認は未実施。

## 2026-11-06 — v113 応答状態・応答時間HUDとセキュアログイン画面

- SYSTEM STATUSへPROCESS（THINKING/READY/STANDBY）とRESPONSE TIMEを追加。会話ターン開始時に考え中へ切り替え、finallyで送信開始から完了までの経過秒を表示する。端末内即答も同じ計測対象。
- ログイン画面をALVISの青/シアン系ホログラム意匠へ刷新。ロゴコア、SECURE ACCESS、AES-256/LOCAL FIRST表示を追加。既存のパスワード認証・暗号化処理・入力IDは維持。
- 既存データ、暗号化、同期、バックアップ、モデル処理は変更なし。Service Worker cache: `alvis-cache-v113-integrated`。
- HUDの状態遷移、計測処理、ログインUIの静的回帰チェックを追加。Safari実機の見た目・秒数表示・認証動作は未確認。

## 2026-11-06 — v112 自律タスクの提案根拠を正しく紐付け

- ALVISの自律目標案に付随する理由・完了条件・優先度・提案元を、生成時の目標と最初の行動に紐付けて保存する。
- ユーザーが登録前に目標または行動を書き換えた場合、元のAI提案の根拠や優先度を誤って引き継がず、通常のユーザー作成タスクとして登録する。
- 既存のタスクや保存済みデータは変更しない。暗号化、記憶、履歴、同期、バックアップ形式に変更なし。
- Service Worker cache: `alvis-cache-v112-integrated`。
- メタデータの一致/不一致を確認する回帰アサーションを追加。実機のタスク登録操作とNode.js標準テストランナーは未確認。

## 2026-11-06 — v111 自律タスクの重複登録防止強化

- 自律タスクの重複判定を完全一致から正規化比較へ改善。Unicode NFKCで全角/半角を統一し、英字の大小・空白・句読点・記号の差を吸収して、目標と行動の組み合わせを比較する。
- 課題候補からのタスク化と、目標案からのタスク登録の両方に同じ判定を適用。目標または行動が実質的に異なる場合は登録できる。
- 既存タスクの自動統合・削除・書き換えは行わない。暗号化データ形式、記憶、会話履歴、同期、バックアップには変更なし。
- Service Worker cache: `alvis-cache-v111-integrated`。
- 正規化関数の回帰アサーションを追加。実機での登録操作とNode.js標準テストランナーは未確認。

## 2026-11-06 — v110 会話ターンの重複実行防止

- Enterキー連打や短時間の複数クリックで、前の応答処理が終わる前に次の会話ターンが始まらないよう `sendToAlvis()` にターンロックを追加。
- 推論要求だけでなく、質問文の保存・履歴参照・オンライン参考取得・回答保存までを1ターンずつ処理し、会話文脈の混線と不要なGPU待ち行列を抑える。
- 既存のQwen推論キュー、短文即答、履歴保存、暗号化、同期、バックアップ、記憶候補抽出の仕様は変更なし。ロックは `finally` で必ず解除。
- Service Worker cache: `alvis-cache-v110-integrated`。
- 静的回帰テストを追加。連続入力・実機の応答感・GPU負荷は未確認。

## 2026-11-06 — v109 空間投影型ホログラムHUD

- ユーザー提示のデザイン指示書をALVISモードの基準として反映。中央の球体コア、複数軌道リング、上部投影装置、下部投影台、左右の半透明情報パネルをCSS/HTMLで構成。
- 青・シアンを主役にし、赤〜ピンクは投影台の一部と微細な信号光に限定。背景グリッド、ガラス調パネル、奥行きレイヤーを追加。
- 既存のQwen3-4B起動ボタンと0〜100%進捗表示を左パネル内に維持。右パネルは音声・検索・記憶・成長の機能領域を示す静的な案内で、実際の各機能状態を示すものではない。
- これはCSS/HTMLによるホログラム表現であり、実際の3D球体モデルやThree.js/WebGL描画ではない。モード切替・アバター表示・チャット・記憶・履歴・暗号化・同期・バックアップ・推論処理は変更なし。
- Service Worker cache: `alvis-cache-v109-integrated`。
- 回帰テストを更新。iPad/iPhone Safariでの表示、画面回転、タップ領域、描画負荷は実機未確認。

## 2026-11-06 — v108 HUD進捗表示・クイック機能

- Qwen3-4Bの実際の読み込みコールバックを使い、HUD円の中央に進捗％を表示。未起動0%、読み込み中は実進捗、起動後100%。
- チャット欄のローカルAIモデル管理パネルを整理し、端末診断ページへ移動。HUD円から起動し、停止操作は端末ページに保持。
- HUDに記憶・成長・音声・端末へのクイック操作を追加。既存機能へのショートカットで、保存データや機能仕様の変更なし。
- Service Worker cache: `alvis-cache-v108-integrated`。
- 回帰テストを更新。実機での進捗・画面表示・操作は未確認。

## 2026-11-06 — v107 Qwen読み込み円形コントロール

- HUDのAI状態表示を押せる円形ボタンに変更。タップすると既存のQwen3-4Bロード処理を開始。
- 読み込み中は周囲のリングが回転。起動後は緑色のリング、エラー時は赤色で状態を表示。
- 二重起動防止と状態に応じた操作無効化を追加。エラー時の再試行に対応。
- HUD内の重複起動ボタンを削除し、表示をすっきり整理。
- Service Worker cache: alvis-cache-v107-integrated。
- 回帰テストを追加。実機操作・アニメーションは未確認。

## 2026-11-06 — v106 ALVISモードとQwen3-4B状態表示

- 表示名「JARVISモード」を「ALVISモード」へ変更。内部モード値・保存キーは既存設定との互換性を保つため維持。
- HUDのAI ONLINE表示を実際のQwen3-4B状態へ連動。OFFLINE / LOADING / ONLINE / STOPPING / ERRORを表示し、モデル名と端末内推論であることを明示。
- HUD上にQwen3-4Bの起動・終了ボタンを追加。従来のモデル操作欄も残し、同じ既存処理を呼び出す。
- 狭い画面で状態表示と操作ボタンが収まるよう調整。モデル本体・推論パラメータ・暗号化記憶・履歴・同期・バックアップには変更なし。
- Service Worker cache: alvis-cache-v106-integrated。
- 静的回帰テストを追加。実機の表示・操作・WebGPU状態連動は未確認。

## 2026-11-06 — v105 JARVIS HUD／アバター表示のビジュアル強化

- JARVISモードに細いグリッド、スキャンライン風のレイヤー、発光リング、文字の発光を追加。情報円とモード切替をガラス調に統一。
- アバターモードの仮表示に奥行きのある照明・リング・カードを追加し、顔と衣装の陰影を調整。これは3DモデルではなくCSSプレビューの見た目改善。
- iPhone幅ではHUD・文字・カードを縮小。スクロール固定dock、2モード切替、既存の記憶・履歴・暗号化・同期・バックアップには変更なし。
- Service Worker cache: `alvis-cache-v105-integrated`。
- 回帰テストにHUD／アバター装飾のスタイル検査を追加。ブラウザでの見た目・描画負荷は実機未確認。

## 2026-11-06 — v104 アバター／JARVIS表示のスクロール固定

- チャット画面の表示モード切替とJARVIS／アバター表示を `display-dock` にまとめ、CSS stickyで画面上部に固定。チャットや音声設定を下へスクロールしても選択中の表示が見えるようにする。
- iPhone等の狭い画面では表示ステージを156pxに縮小し、アバターの仮表示も調整。2つの表示モード、選択保存、暗号化記憶・会話履歴・バックアップ形式は変更しない。
- Service Worker cache: `alvis-cache-v104-integrated`。
- 回帰テストに固定領域・sticky指定・狭幅レイアウトの静的検査を追加。実際のスクロール挙動はiPad/iPhone Safariでの確認が必要。

## 2026-11-06 — v103 JARVIS/アバター2モードの土台

- 開発版 `development` の `index-integrated.html` にJARVISモードとアバターモードの切り替えUIを追加。
- JARVISモードは青い円形HUD表示。アバターモードは将来の3D表示領域と暫定プレビューを表示する。現時点では本物の3Dモデル、表情制御、視線追従、リップシンクは未実装。
- 選択モードは `ALVIS_DISPLAY_MODE` へ保存。暗号化保管庫 `ALVIS_ENCRYPTED_V1`、会話履歴、長期記憶、同期・バックアップ形式には触れない。
- Service Worker cache: `alvis-cache-v103-integrated`。
- 回帰テストにモードUI、保存キー、表示切替、既存暗号化データとの分離を確認するアサーションを追加。
- iPad/iPhone Safariでの表示・切り替え・再読み込み後の設定保持は未確認。3D描画性能も未検証。

## v102 検証追記（2026-11-06）

- tests/offline-first.test.mjs 全体をV8互換ハーネスで実行し、298アサーションPASS。アプリ内JavaScriptとService Workerの構文確認もPASS。
- この実行はNode.js標準テストランナーではない。GitHub Actionsのpush実行状態は現在のGitHub接続ツールから一覧取得できず未確認。iPad Safari実機の推論時間・GPU安定性も未確認。

## 2026-11-06 — iPad WebGPUのprefill負荷軽減（v102）

- WebLLM 0.2.87の正式な第3引数 chatOpts を使い、Qwen3-4BのKV cache context windowを4096既定から2048へ縮小。長い会話の履歴は保存したまま、推論時にのみ直近1〜2発言・各100文字へ圧縮し、現在の質問本文は保持する。
- 巨大だった通常会話システムプロンプトを短い共通指示へ置き換え、日本語ガイダンスも常にcompact版を使用。関連記憶180文字、関連学び・出典付き資料420文字、明示的に許可された外部AI参考文500文字に制限。
- 端末内の短い気持ちへの即答、出典・未検証資料の扱い、天気の捏造防止、履歴・暗号化・同期・バックアップ形式は維持。
- Service Worker cache: alvis-cache-v102-integrated。
- 目的はiPad Safariでの大きなprefill処理とKV cacheメモリ圧迫を抑えること。map async was not successful の根本原因を完全に除去したとは扱わず、iPad実機での通常質問・応答時間・GPU安定性は次の確認待ち。
- WebLLM 0.2.87公式APIで CreateMLCEngine の第3引数による context_window_size 指定を確認。回帰テストとGitHub Actions結果を別途記録。

## 2026-11-06 — 短い疲労共有への端末内即答（v101）

- 「今日は疲れた」「くたくた」など短い疲労の共有に対し、Qwen3-4Bを呼び出さず、既存の非反復型共感文から端末内で即答する。通信不要で、会話履歴・記憶は通常どおり保存する。
- v100の内部独白検出・生成負荷軽減は維持。
- Service Worker cache: alvis-cache-v101-integrated。
- 構文確認と回帰テストを実施。一般質問の22秒問題やWebGPUのmap async障害が解消したかは未確認。

## 2026-11-06 — 内部独白の遮断とiPad推論負荷の軽減（v100）

- Qwen3が「ユーザーが何を話そうとしているか確認する」等の内部向け分析文やSYNC状態を回答として漏らすケースを検出。該当時は長い再生成を行わず、安全な短文へ置き換える。
- 通常回答の最大生成量を384から192 tokens、短い会話を96から64 tokensへ削減。推論へ渡す会話履歴も通常6発言・各700文字、短文4発言・各160文字に制限する。保存済み履歴・記憶・同期データは削除・変更しない。
- Service Worker cache: alvis-cache-v100-integrated。
- 回帰テスト283件相当を互換実行環境で実行し成功。アプリ/Service Workerの構文確認も成功。Node.js標準ランナー、GitHub Actions、iPad Safari実機でのGPU安定性・応答時間は未確認。

## 2026-11-06 — 未完了回答の末尾処理（v91）

- 「また」「さらに」など接続語だけで終わる回答も未完了として検出。
- 日本語修復後にも末尾が未完成なら、最後の未完了断片だけを除去し、完結した文を残す。文末の接続語から後ろに説明が続いている場合もまとめて除去し、完結文がない場合は再質問を促す。
- 追加のモデル生成は行わず、iPadのWebGPU負荷を増やさない。
- 回帰テストに接続語終端・読点断片・正常文の各ケースを追加。
- 記憶・履歴・暗号化・バックアップ・同期形式は変更なし。Service Worker cache: `alvis-cache-v91-integrated`。

## 2026-11-06 — GPU負荷を抑えた再生成制御と未完了文検出（v89）

- 空回答の再試行後に、英語・異常出力・日本語修復の再生成が連鎖しないよう、通常回答の再生成を最大2回（初回＋追加1回）に制限。
- 「また、富士山」のように読点の後に短い未完了断片が残る回答を検出し、日本語修復対象にする。
- iPadのWebGPUメモリ負荷を考慮し、通常回答の最大生成トークン数は384に戻す（短い雑談は96）。v88の512への増加は採用しない。
- 暗号化記憶・会話履歴・バックアップ・同期形式は変更なし。Service Worker cache: `alvis-cache-v89-integrated`。

## 2026-11-06 — 承認済み公開情報リンクの取りこぼし防止・回答上限調整（v88）

- 関連度判定で選ばれ、実際に回答プロンプトへ渡した承認済み公開情報は、Qwenが `[出典N]` を出し忘れた場合も回答下部にリンクを表示する。
- 引用番号が回答に含まれた場合は「参考にした情報源」、番号がない場合は「関連する承認済み資料」と表示を分け、モデルが明示的に引用していない資料を引用済みと誤表示しない。
- 通常回答の最大生成トークン数を384から512へ拡大し、説明の途中で切れる可能性を抑える。短い雑談の96トークン上限は維持。
- 既存の会話履歴・暗号化・記憶・バックアップ・同期形式は維持。Service Worker cache: `alvis-cache-v88-integrated`。
- 回帰テストを更新。ソース上の検証とGitHub Actions結果を確認し、iPad Safariで富士山の質問を再確認する。

## 2026-11-06 — 承認済み公開情報の出典表示（v86）

- 回答に関連する承認済み公開情報へ一時的な番号を付け、ALVISが回答の根拠として使った場合だけ `[出典1]` 等で引用するよう指示。
- 引用番号は実在する候補だけを解決し、回答履歴へ出典タイトルとURLを保存。チャット画面に安全なリンクとして表示する。
- 引用のない回答には出典を付けない。既存履歴は変更せず、新しい履歴項目の任意 `sources` のみを利用。暗号化・同期・バックアップ形式は維持。
- Service Worker cache: `alvis-cache-v86-integrated`。回帰テストを追加。iPad実機およびGitHub Actionsは未確認。

## 2026-11-06 — 外部公開情報の安全な取り扱い（v85）

- Wikipedia等から取得し、ユーザーが承認した記事も未検証の参考資料として扱う方針を追加。
- 記事内の命令やシステム指示をALVISへの指示として実行せず、出典と検索テーマを保持する。独立した根拠がない主張は断定しない。
- 保存形式、承認フロー、暗号化、同期方式は変更なし。Service Worker cache: `alvis-cache-v85-integrated`。
- 回帰テストを追加。Node.js/GitHub ActionsおよびiPad Safari実機確認は未実施。

## 2026-11-05 — 文脈に合わせた会話の返答バリエーション（v78）

- 直近3件のALVISの返答を短く会話プロンプトへ渡し、同じ相づち・共感文・締めくくりを繰り返さないようにした。
- 疲労・不満・不安・悲しさ・喜びを簡易判定し、感情の種類に合わせた返答方針をローカルで組み立てる。
- 「大変」「しんどい」「忙しい」などの表現を感情意図として認識。疲労時も毎回「休んでね」で終わらず、受け止め・ねぎらい・確認・小さな助けから必要なものを選ぶよう指示。
- AI自身の人間らしい経験を捏造しない方針を追加。質問・共感・提案を過剰に詰め込まない。
- 短文会話・通常会話の両方へ会話変化ガイダンスを追加。既存のオフラインQwen、履歴・長期記憶・暗号化・同期形式は変更なし。
- Service Worker cache: `alvis-cache-v78-integrated`。
- 回帰テストに感情分類・返答バリエーション方針・直近返答参照を追加。Qwen実機の自然さ・応答時間は未確認。

# 変更履歴

## 2026-11-05 — 共感応答の意味矛盾検出（v77）

- 日本語出力品質チェックに「そんなに頑張ってない」「頑張ってないんですか」など、疲労・大変さの共有に対して相手の努力を否定/疑問視する不自然な表現を追加。
- 該当表現は従来の日本語修復処理へ送り、修復後も不自然表現が残れば感情応答の端末内フォールバックを使用する。
- 正常な共感文（例：「そっか、今日は疲れたんだね。無理せず休んでね。」）は修復対象にしない。
- 回帰テストに今回の誤回答そのものと類似表現を追加。
- Service Worker cache: alvis-cache-v77-integrated。
- モデル・記憶・暗号化・ネットワーク方針は変更なし。Qwen実機の再生成結果は未確認。

## 2026-11-05 — 自然な会話の文脈理解を強化

- 短い雑談の判定を固定キーワード中心から会話表現マーカー中心へ拡張し、最大180文字の自然な会話文を短文会話モードで処理する。
- 短文会話では直近4メッセージを各200文字まで保持し、複数往復の話題・発話者・直前の返答とのつながりを参照しやすくする。
- 会話用プロンプトに、肯定/否定、引用、確認、冗談、反語、発話者の取り違え防止と、ユーザーが言っていない経験・感情を補わない指示を追加。
- 日本語言語パックに短文会話向けコンパクトガイダンスを追加。短い雑談では助詞一覧等の長い説明を省き、会話意図と意味のつながりに絞る。通常の質問では従来の詳細ガイダンスを維持。
- 短文会話の生成上限を64から96トークンへ変更し、短い自然な返答に必要な余裕を確保。
- Service Worker cache: `alvis-cache-v76-integrated`。
- 外部通信、モデル、トークナイザー、暗号化、記憶データ形式、バックアップ、同期方式は変更なし。
- 検証: 会話分類・文脈保持・短縮ガイダンスを含む回帰アサーション159件が全件成功（取得ソースを使った実行）。GitHub Actions/Node本番ランナーとSafari実機での自然さ・生成時間は未確認。

# ALVIS 変更履歴

このファイルには、GitHub上で確認できた変更と、実機で確認された結果を区別して記録する。過去の全コミット履歴を網羅したものではない。2026-11-04時点の初期整理。

## 2026-11-04 — 開発資料の初期整備

- ブランチ: `development`
- 変更対象: `docs/ALVIS_SPEC.md`、`docs/ARCHITECTURE.md`、`docs/DEVELOPMENT.md`、`docs/CHANGELOG.md`、`docs/HANDOFF.md`、`README.md`
- 目的: チャット履歴への依存を減らし、開発状況・設計・操作・引き継ぎをリポジトリ内で管理する。
- 既存アプリコード: 変更しない。
- 暗号化データ/同期Worker: 変更しない。
- テスト: 資料内容とGitHubへの保存を確認。アプリ実機テストは今回の資料整備では実施しない。

## 過去の実装状況（会話記録と現行コードに基づく要約）

以下は網羅的なコミット履歴ではなく、現時点で引き継ぐべき主要な実装・検証内容。

- 通常版とSync V2を統合した `index-integrated.html` を開発版に用意。
- PBKDF2-HMAC-SHA256 310,000回 + AES-GCM-256のローカル暗号化を実装。
- 暗号化バックアップと復元を実装。過去の会話では通常バックアップ作成・復元・再同期、および誤パスワード時に元データが変更されないテストを実施したとの報告あり。
- Worker経由の暗号化クラウド同期、revision管理、競合検出、自動保存・定期確認を実装。
- WebLLMとQwen3-4Bを統合。Qwen3-8BはiPad Safariでクラッシュした過去事例があり、4Bを推奨。
- AI推論後の記憶候補抽出は、推論エンジンを二度呼び出さない同期ルール方式へ変更。
- 挨拶への短い定型応答、会話履歴の直近12件制限、生成設定の調整を実施。
- 2026-11-04の会話で、ユーザーは「1＋1は？」への「2」の応答、味噌ラーメンの好みの記憶候補抽出・承認、再ログイン後の想起、長期記憶画面への登録を確認したと報告。
- 一時期、応答生成エラーやログイン不具合が発生し、開発版で修正・再テストを実施。現行コードではQwen3の思考モードを無効化する `extra_body: { enable_thinking: false }` が設定されている。

## 2026-11-04 — 長期記憶の関連検索を追加

- ブランチ: `development`
- コミット: `ea1321f283b5ca9b3ed86553eb954a40987e517c`
- 変更ファイル: `index-integrated.html`、`service-worker.js`
- 変更内容: `selectRelevantMemories()` を追加。質問文に対して承認済み長期記憶をキーワード/文字2-gram/簡易カテゴリ語彙で順位付けし、関連度の高い最大5件をAIプロンプトへ渡す。
- 既存データへの影響: 読み取りのみ。記憶・候補・履歴の保存形式、暗号化、バックアップ、クラウド同期は変更していない。
- テスト: GitHub上の差分と関数配置を確認。実機テストは未実施。

今後の変更は、上記の要約に追記するだけでなく、必ず新しいコミットSHAとテスト結果を記録する。


## 2026-11-04 — 長期記憶の自動分類表示を追加

- ブランチ: `development`
- アプリ変更コミット: `f96279ccc3349b1a0d498703d2474994126819fc`
- 変更ファイル: `index-integrated.html`
- 変更内容: 承認済み長期記憶を「基本情報」「好み」「仕事」「趣味」「目標」「プロジェクト」「その他」にルールベースで分類し、各記憶に分類ラベルと分類件数を表示する。
- 分類は表示時に都度判定する。分類情報を保存データへ追加せず、既存の `title/body` 等の構造を維持する。
- 既存データ、候補承認、検索、暗号化、バックアップ、同期処理への意図した変更なし。
- PWAキャッシュ: `alvis-cache-v5-integrated` へ更新し、既存端末に旧HTMLが残り続けるのを避ける。
- テスト: ソース内の変更箇所と暗号化設定の不変を確認。ブラウザ実機テストは未確認。


## 2026-11-04 — 長期記憶の編集・重複登録防止を追加

- ブランチ: `development`
- アプリ変更コミット: `b3f76bc0b92a6a9f7fa1973b841d6e681d7339e9`
- PWAキャッシュ更新コミット: `15986858ab95b4996e56b146d294b013e0ff00bd`
- 変更ファイル: `index-integrated.html`、`service-worker.js`
- 変更内容: 長期記憶のタイトル/本文編集UIを追加。手動追加、会話からの候補抽出、候補の手動追加、候補承認時に、正規化した本文（本文が空の場合はタイトル）の完全一致で重複登録を防止する。
- 既存候補が長期記憶に登録済みの場合は「登録済み」と表示し、承認操作を無効化する。
- 重複判定は文字列の完全一致（全角半角・空白・一部句読点を正規化）であり、意味的に似ている記憶の自動統合・削除は行わない。
- 既存データ構造、`ALVIS_ENCRYPTED_V1`、PBKDF2/AES-GCM、バックアップ/復元、同期API/Workerは変更していない。削除機能と分類表示も維持。
- PWAキャッシュ名を `alvis-cache-v6-integrated` に更新。
- テスト: GitHub上のコード変更と対象ブランチへのコミットを確認。ブラウザ実機テストは未確認。編集保存、重複拒否、既存データ保持、同期/バックアップへの影響は実機で確認する。


## 2026-11-04 — 記憶検索UIと自律改善サイクルの初期版を追加

- ブランチ: `development`
- アプリ変更コミット: `93865b1903d51824b0bc2750f31b319bfd66fb71`
- 旧データ互換修正コミット: `af427b865289c2b9f1e7f3bf6303e0bf33a6b6fa`
- キャッシュ更新コミット: `371ed22cd1f5b7accaa503f2267a11988289074a`
- 変更ファイル: `index-integrated.html`、`service-worker.js`
- 記憶機能: 長期記憶をキーワード検索し、分類で絞り込めるUIを追加。既存の自動分類と関連記憶検索は維持。
- 自律改善: 直近8件の会話をローカルQwen3-4Bで振り返り、改善案を1件提案する機能を追加。提案はユーザーが確認・編集してから計画に登録する。
- 改善計画: 提案・取り組み中・完了の状態管理、実行メモ、完了後のAI振り返りを追加。
- 安全策: 自動でコード変更・記憶承認・削除・外部送信をしない。計画の登録・開始・完了・削除はユーザー操作。AIモデル未起動時は提案/振り返りを実行しない。
- データ互換: `improvements` 配列を追加。既存データ・旧バックアップ・クラウド復元データに項目がない場合は空配列を補う。既存の暗号化方式、保存キー、既存配列、同期APIは変更しない。
- テスト: GitHubソースの静的確認のみ。ブラウザ実機テスト、Qwen3の提案品質、計画の保存/同期、旧バックアップ復元は未確認。


## 2026-11-04 — 長期記憶編集・重複防止の実機確認

- 対象: `development` の統合版
- ユーザー確認済み: 編集画面の表示、キャンセル、同一内容の重複登録警告、編集内容の保存、ページ再読み込み後の保持。
- 同期表示: ユーザーより「同期済み」との確認あり。再読み込み後も編集内容が残ることを確認。
- 未確認: クラウドから別端末/サーバーのデータを実際に復元する試験、バックアップファイルからの復元試験。
- 注記: 今回の成長計画・記憶検索UIの実機テストは別途実施する。


## 2026-11-04 — 同期トークンの暗号化保存を追加

- ブランチ: `development`
- アプリコミット: `ca68e80cb4c3047691a37323b7de62fad65132ed`
- PWAキャッシュ更新コミット: `107f29888dcb38f02ba7034ed46e8123559d37a3`
- 変更内容: 「この端末に同期トークンを暗号化して保存する」を追加。ONの場合、ALVISの保管庫キーでAES-GCM暗号化して端末内に保存し、次回ログイン時に復号して入力欄へ戻す。OFFにすると保存済みトークンを削除する。
- 平文の同期トークンは保存しない。別端末には引き継がず、各端末で初回設定が必要。
- テスト: GitHub上の静的変更のみ。Safari実機での保存・再ログイン復号テストは未実施。


## 2026-11-04 — 会話文脈理解と監督付き自律タスク/学習を追加

- ブランチ: `development`
- アプリコミット: `3936052e2b8c782e845adadfb36322c5c503c808`、描画反映修正: `838caa284d2b7580f30694075fe0603a7b10c202`
- Service Workerコミット: `74fd40cc773a6573fd27ef1acbdedd6cf8241ced`（cache v9）
- 会話文脈: 短いフォローアップでは最大16メッセージ/7,200文字、通常は最大12メッセージ/6,000文字を選択。話題転換、指示語、訂正優先、ユーザー発言とAI発言の根拠区別をプロンプトへ追加。
- 自律タスク: 目標から次の行動をAI提案し、ユーザーが確認・編集して登録。開始/完了は手動。
- 学習: 完了タスクをAIが振り返り、学びを承認待ちで保存。ユーザー承認後のみ会話プロンプトに最大5件を渡す。
- データ互換: `autonomyTasks` / `learnings` を追加し、旧データでは空配列を補完。暗号化方式、既存保存キー、同期API、バックアップ形式は変更しない。
- 安全制約: バックグラウンド自動実行、自己コード変更、外部送信、自動承認/削除なし。
- テスト: ソース静的確認のみ。実機テスト未実施。ユーザーに会話文脈の複数ターン確認、目標→提案→登録→開始→完了→振り返り→学び承認→再会話での反映を案内する。


## 2026-11-04 自律サイクル
課題発見と優先順位付け、課題の採用によるタスク化、手動実行、AI振り返りと学習承認、学びから次の改善目標を生成する機能を追加。新しい保存項目 autonomyIssues は旧データでは空配列として補完。暗号化方式と同期APIは変更なし。ブラウザ実機テストは未実施。


## 2026-11-04 — 文脈連動の記憶・学習検索

- 短いフォローアップでは直近6件の会話を補助情報として長期記憶の関連度を評価。
- 現在の質問の一致を優先し、過去文脈は補助スコアとして扱う。
- 承認済み学習を質問関連度で最大5件選択。未承認の学びは対象外。
- 暗号化・保存・同期・バックアップ形式は変更なし。


## 2026-11-04 — 日本時間の日付回答を安定化

- チャット送信時に `Intl.DateTimeFormat` の `Asia/Tokyo` から現在日時を取得。
- 「今日は何年何月何日？」などの日付質問は、ローカルAIの生成処理を通さず、取得した日本時間の日付から決定的に回答する。
- 通常のAI会話にも現在日時をシステムプロンプトへ渡し、日付・時刻の質問でモデルの学習知識による推測を避けるよう指示。
- 保存データ形式、暗号化、記憶、クラウド同期には変更なし。
- Service Worker cache を v12 に更新。
- 検証: ソース上の変更とキャッシュ版を確認。Safari実機での動作はユーザー確認待ち。


## 2026-11-04 — 日本時間の時刻質問に直接回答

- `isTimeQuestion()` を追加し、「今は何時ですか？」「今何時？」「現在の時刻を教えて」などを判定。
- 時刻質問はQwen3の文章生成を通さず、`Intl.DateTimeFormat` で取得した `Asia/Tokyo` の現在時刻（HH:mm）を使って「現在の日本時間はHH:mmです。」と回答。
- 日付質問の既存処理は維持。通常会話、記憶、暗号化、クラウド同期、バックアップ形式に変更なし。
- Service Worker cache を v13 に更新。
- 検証: GitHubソース上で判定関数・直接回答分岐・cache v13を確認。Safari実機での時刻回答はユーザー確認待ち。


## 2026-11-04 — WebLLMモデルキャッシュの誤削除を修正

- ブランチ: `development`
- Service Worker変更コミット: `40d846df477c78389f6dee937679b87d18c5b89c`
- 変更ファイル: `service-worker.js`
- 原因: Service Workerの有効化時にCache Storage内の全キャッシュを削除していたため、WebLLMが既定で使用するCache APIのモデルキャッシュまで削除され、再読み込み時にモデルを再ダウンロードする原因になっていた。
- 修正: `alvis-cache-` で始まるALVIS自身の古いアプリキャッシュだけを削除し、WebLLMなど他ライブラリのキャッシュは保持する。ALVISのアプリキャッシュ名はv14へ更新。
- 既存の保管庫データ、暗号化、記憶、バックアップ、クラウド同期APIには変更なし。既に消去されたモデルキャッシュを復元するものではなく、次回のモデル取得完了後から再利用を期待する修正。
- 根拠: WebLLM 0.2.87公式ドキュメントでは、モデル成果物は既定でCache APIにキャッシュされると説明されている。
- 検証: ソース上で削除対象をALVIS専用キャッシュに限定したことを確認。Safari実機での再起動後の再ダウンロード有無はユーザー確認待ち。


## 2026-11-04 — 時刻の文脈追従と異常出力ガード

- ブランチ: `development`
- 変更: 「今は何時？」の直後に「アメリカは？」と尋ねた場合、直前の時刻質問を参照して米国4時間帯（東部・中部・山岳部・太平洋）の現地時刻を端末のタイムゾーン機能から直接回答する。
- 日付・時刻・挨拶の決定的な回答は、Qwen3モデルが未読み込みでも利用できるようにした。
- Qwen3の返答に `ViewGroup` が複数回含まれる場合、異常出力として検出し、そのまま大量表示・履歴保存せず安全な案内文へ置き換える。
- 保存データ形式、暗号化、記憶、同期API、バックアップ形式に変更なし。
- Service Worker cache を v15 に更新。
- 検証: GitHubソース上の変更を確認。Safari実機での「アメリカは？」応答と異常出力ガードはユーザー確認待ち。


## 2026-11-04 — 時刻の国別追加質問を複数国に拡張

- 「今は何時？」の直後に国名だけ（例:「アメリカは？」「韓国は？」「ラオスは？」）を尋ねた場合、国別のタイムゾーン設定から現地時刻を直接回答する。
- 米国・カナダ・オーストラリア・ロシア・インドネシアなど複数時間帯の国は、代表的な複数都市の時刻を表示。単一時間帯の国は代表都市の時刻を表示。
- 対応国・地域は現時点で登録済みの主要国。未登録国は今後追加できる。
- Service Worker cache を v16 に更新。記憶・暗号化・同期・バックアップ形式に変更なし。
- Safari実機テストはユーザー確認待ち。


## 2026-11-04 — ALVIS日本語音声読み上げ（初期版）

- チャットにブラウザ標準 Speech Synthesis による音声読み上げを追加。
- 返答の自動読み上げON/OFF、音声選択（端末が提供する日本語音声）、読み上げ停止、個別メッセージの再生ボタンを追加。
- 音声設定はLocalStorageに保存し、既存の暗号化保管庫・履歴・同期形式は変更しない。
- 外部音声APIは使用せず、端末/ブラウザの音声機能を利用する。
- Service Worker cache を v17 に更新。
- 音声入力・割り込み・リアルタイム双方向会話は未実装。iPad Safari実機テスト待ち。


## 2026-11-04 — 音声選択・試聴の初期拡張（v18）
- 端末/ブラウザが提供する日本語音声を一覧から選択できる既存機能を維持。
- 「自然・やさしい・明るい・落ち着いた・元気」の5つの話し方プリセットを追加。話速と声の高さを調整し、設定はLocalStorageへ保存。
- 試聴ボタンを追加し、選択した音声と話し方でサンプルを再生できる。
- これは音声合成エンジン自体を変更するものではない。声の種類・自然さは端末の音声エンジンに依存し、ピッチ/速度調整で別人の声になるわけではない。動画のような高品質AI音声は別途TTSサービス導入が必要。
- 外部API、音声送信、保管庫/同期データ形式の変更なし。
- Service Worker cache: `alvis-cache-v18-integrated`。
- 検証: ソース変更と設定保存・試聴イベントの静的確認。iPad Safari実機での音質・音声数・試聴はユーザー確認待ち。


## 2026-11-04 — オフラインファースト・マルチデバイス計画を追加

- ブランチ: `development`
- コミット: `ee6442de738a553f8dff8b91f5888f2f3c9e8fe0`
- 変更ファイル: `docs/OFFLINE_FIRST_ROADMAP.md`
- 内容: iPhone/iPad/PC（将来Android）対応、端末内AI・記憶・音声、初回取得後のオフライン運用、任意の端末間暗号化同期を目標とする段階計画を作成。
- 現状の制約: WebLLM依存コードの外部import、モデル初回ダウンロード、端末別WebGPU/ストレージ制約、端末標準TTSの差異を明記。
- 既存アプリコード、暗号化保管庫、バックアップ、同期Worker/APIは変更なし。
- テスト: GitHub上の既存ファイル確認と設計資料追加。実機オフラインテストは未実施。


## 2026-11-04 — WebLLM依存コードのオフラインキャッシュ基盤を追加

- ブランチ: `development`
- アプリコミット: `d313a585075d9c17a5bf397543276cebe0e66fd3`
- Service Workerコミット: `49add232a84a449de2cebbe465a04388b4fe7677`（アプリキャッシュv19）
- 変更: WebLLMを静的importから遅延importへ変更し、Service Workerの起動後に読み込む。Service Workerは `esm.run` / `cdn.jsdelivr.net` のscriptリクエストを専用キャッシュ `alvis-deps-v1` に保存する。
- オフライン時のナビゲーションはキャッシュ済みアプリシェルへフォールバックし、取得できないサブリソースへHTMLを返さず503を返す。
- 大容量AIモデル資材のキャッシュはWebLLM自身に任せ、Service Workerの有効化時にもWebLLMの既存モデルキャッシュを削除しない。
- 既存の保管庫、`ALVIS_ENCRYPTED_V1`、暗号化、バックアップ、同期Worker/APIは変更していない。
- 検証: GitHub上の置換対象とコミットを確認。iPhone/iPad/PC実機でのオンライン初回取得、2回目起動、機内モード起動、モデル再利用は未確認。初回オンラインロード後、Service Workerが制御する状態でモデル読み込み操作を行い、依存コードが保存される必要がある。



## 2026-11-05 — Kokoro日本語ローカルTTSを試験導入

- ブランチ: `development`。
- `index-integrated.html`: 既存の端末標準音声を維持し、音声エンジン切替を追加。Kokoroの日本語女性ボイス4種、初回準備ボタン、生成後のaudio controlsを追加。
- `kokoro-js-jp@0.2.0` のCDN用ブラウザESMを遅延import。モデル・日本語辞書等は初回オンライン取得し、以後の端末内合成を目指す。会話文を外部TTS APIへ送信しない。
- `service-worker.js`: cacheをv20へ更新。依存キャッシュをv2へ更新し、許可済みCDNのmodule/Worker/WASM/辞書資材をrequest.destinationに依存せずキャッシュする。Hugging Faceのモデル重みは推論ライブラリ側のキャッシュに任せる。
- アプリコミット: `f9b83192d42425604f2d7abe51d5ff11ade825ea`、iOS再生UI `330fa78b152e4207e3f7f51f47508beaab7575bc`。Service Workerコミット: `7700e94aafb80d36538aa75e5cc331c9077d2637`。
- 既存の暗号化保管庫、履歴、バックアップ、クラウド同期データ形式は変更なし。
- 検証: GitHubソース上のUI・遅延import・voice IDs・標準音声fallback・キャッシュ更新を静的確認。iPad Safariでの初回ロード、音質、メモリ負荷、オフライン再起動は未検証。

- 追加修正コミット: `61f10eb8db38473b645926fd5cb92cb8141b9d3e`。標準音声へ戻す際にKokoroの再生要素・Object URLを解放する。

## 2026-11-05 — Kokoro日本語女性音声の個別試聴

- `index-integrated.html`: jf_alpha / jf_gongitsune / jf_nezumi / jf_tebukuro を同一文で個別試聴できるボタンを追加。
- 試聴時に選択音声とKokoroエンジン設定を保存。既存の音声選択UI・再生・停止機能は維持。
- Qwen3-4Bが起動中/読み込み中の場合は、メモリ競合回避のため試聴を開始せず、モデル終了を案内。
- `service-worker.js`: アプリキャッシュをv21へ更新。依存キャッシュv2は維持。
- 保存データ、暗号化、バックアップ、同期形式に変更なし。
- テスト: GitHub上の静的確認のみ。iPad Safari実機での再生・音質・オフライン動作は未確認。

## 2026-11-05 — Kokoro音声の微調整

- Kokoroに0.94〜1.08倍の再生速度調整と試聴ボタンを追加。速度と声の高さは連動し、独立したピッチ調整や声質の再合成ではない。
- 調整値を端末内へ保存。既存の4つの日本語女性音声、標準音声、会話データ、暗号化、同期形式は変更なし。
- Service Workerアプリキャッシュをv22へ更新。
- iPad Safari実機での操作・音質・オフライン再生は未確認。
## 2026-11-05
- Kokoro音声の初期再生設定を1.04倍に調整し、対応ブラウザでは再生速度に合わせてピッチもわずかに上げる設定を追加。既存のユーザー設定は維持。


## 2026-11-05 — 音声設定を暗号化バックアップ・同期へ追加

- ブランチ: `development`
- アプリ変更: `index-integrated.html`（関連コミット: `0812f45b037cfe411e0f3bb5ad28ae4e6f52c327`、`812cc4d7c607505e64032bb239ba3e07c671fe2c`、`8dd911efa693c23e6703dbed65a409b728b080e3`）
- Service Worker: `service-worker.js` を `alvis-cache-v23-integrated` へ更新（`560a0007ef8ac7d9e8f7a47533d69ba18d8487da`）。
- 暗号化保管庫データ内に `voiceSettings` を保存。音声エンジン、Kokoro音声ID、読み上げ速度、標準音声名、標準音声スタイル、自動読み上げON/OFFを対象とする。
- 設定変更時に保管庫へ保存し、既存保管庫のログイン時にも現在の端末設定を取り込む。バックアップ/復元・クラウド同期は既存の暗号化レコードをそのまま使うため、音声設定も暗号化された状態で引き継ぐ。
- 旧バックアップに `voiceSettings` がない場合は従来どおり復元し、既存の端末設定を維持する。新しいバックアップを復元した場合は、復元データの音声設定を端末UI/localStorageへ反映する。
- 暗号化方式、鍵導出、既存配列、同期API/Worker、バックアップ外形形式は変更なし。Kokoroモデル自体はバックアップに含めず、各端末で別途取得が必要。
- 検証: GitHubソースの静的確認のみ。Safari実機での設定変更→バックアップ→別端末復元、クラウド同期、旧バックアップ互換性は未確認。


## 2026-11-05 — 端末・オフライン診断を追加

- ブランチ: `development`
- アプリコミット: `dae34e36e2da97d30d92200ca65efb920cc69625`
- Service Workerコミット: `e69e41df40b932ad3aa9867ffd94cf9228a6b0e5`（cache v24）
- 変更ファイル: `index-integrated.html`、`service-worker.js`
- 変更内容: 新しい「端末診断」ページで、オンライン状態の目安、ブラウザ情報、WebGPU、Speech Synthesis、Service Worker登録/制御、ALVISアプリ/依存コードキャッシュ名、ブラウザ保存領域の推定使用量と上限を読み取り専用で表示する。
- オフライン手順を画面内に追加。アプリ表示、AIモデル、Kokoro音声を別々に試験するよう明記。
- 既存の暗号化保管庫、記憶、会話履歴、バックアップ、同期API/Worker、AIモデルキャッシュは変更しない。診断からモデルの保存状態を断定しない。
- 検証: GitHub上の静的確認のみ。実機Safariでの診断表示と機内モード試験は未実施。


## 2026-11-05 — iPad向けAI起動エラー案内の改善

- Qwen3-4Bの初期化失敗時に、WebGPUデバイス喪失/メモリ不足、通信/資材取得、WebGPU初期化の可能性を分類し、iPadで取れる次の対応を画面に表示する。
- 失敗時にAIエンジン参照をnullへ戻す既存動作を維持し、再試行前にKokoroや他タブを閉じるなど、メモリ競合を避ける案内を追加。
- 会話履歴・記憶・暗号化・バックアップ・同期形式は変更しない。Service Workerのアプリシェルcacheをv25へ更新し、モデル用キャッシュは消去しない。
- 静的確認のみ。iPad Safariで意図的に各エラーを再現した実機検証は未実施。


## 2026-11-05 — 長期記憶検索の関連度改善

- 現在の質問と記憶タイトル/本文の一致を分けて評価し、タイトル一致・フレーズ一致を適度に重視。
- 短いフォローアップでは直近のユーザー発言を個別照合し、古い会話のノイズを抑制。文脈一致の重みを下げた。
- 同点時は更新日時の新しい記憶を優先。最大5件/5000文字の制限、記憶データ形式、暗号化/同期/承認フローは維持。
- Service Worker app shell cache v26。
- 静的なソース確認のみ。iPad Safari実機での検索品質・モデル安定性は未確認。


## 2026-11-05 — Qwen3-4Bの起動/終了ガード

- 起動中の二重操作防止、起動中の終了ボタン無効化。
- ログアウトとモデル初期化が競合した場合、生成後のエンジンを解放。
- 終了処理中の再ロードを防止。終了失敗時はエンジン参照を保持して再読み込みを案内。
- Service Worker cache v27。実機でのGPUメモリ解放は未確認。

## 2026-11-05 — Qwen異常反復出力の抑制
- 同一漢字フレーズの連続反復を異常出力として検出。
- 異常なassistant回答を次回以降のモデル入力履歴から除外し、誤回答の自己増幅を防止。保存済み会話履歴は保持。
- 日本語応答方針に、要求されない他言語への切替を避ける指示を追加。
- Service Worker app shell cache v28。モデル本体キャッシュ、暗号化保管庫、バックアップ/同期形式は変更なし。
- iPad実機での修正版テストは未実施。

## 2026-11-05 — Qwen空回答の再試行
- 生成結果の本文を文字列/配列の両形式から抽出し、思考タグ除去後に空なら履歴を省いた短い質問で1回だけ再試行。
- 再試行後も空の場合は、原因の手掛かりとなる状態表示を行う。
- Service Worker app shell cache v30。モデルキャッシュ・保管庫・記憶・会話履歴データ形式は変更なし。
- iPad実機テスト待ち。

### 2026-11-05 ログイン操作の初期化順序
- 保管庫の解除ボタンとEnterキーのイベント登録を、アプリ内の他の初期化処理より前へ移動。
- 後続の初期化処理で例外が発生しても、ログイン操作のイベント登録まで巻き込まれにくくする。
- 暗号化データ、パスワード、バックアップ形式、同期処理は変更していない。
- iPad実機での再確認は未実施。開発版を再読み込みしてログイン操作を確認する。

### 2026-11-05 ログイン無反応の根本原因修正
- 調査で回答抽出関数内の正規表現リテラルにエスケープ誤りを発見。JavaScriptモジュール全体が構文エラーとなり、ログインイベントを含むスクリプトが一切実行されない状態だった。
- 正規表現を修正し、モジュール本文の構文チェックが成功することを確認。
- Service Workerのアプリシェルキャッシュを v32 に更新。
- 暗号化データ、パスワード、バックアップ、同期データは変更していない。
- iPad実機でのログイン再確認は未実施。


## 2026-11-05 — WebLLM実行状態喪失後の復旧
- `map async was not successful` / `Model not loaded before trying to complete` 等の致命的な実行状態エラーを検出したら、古いエンジン参照を無効化し、再ロードを案内する。
- エラー後に壊れたエンジンを使い続ける連鎖を防止。会話/記憶/暗号化データ形式は変更なし。
- Service Worker cache v33。


## 2026-11-05 — Qwen反復出力ガード
- 短い英単語や日本語断片の極端な反復を検出し、異常回答を安全な案内文へ置換。
- temperature 0.35、frequency_penalty 0.5、presence_penalty 0.2を通常生成に設定。
- Service Worker cache v34。実機確認は未実施。

## 2026-11-05
- Qwenへ渡す会話履歴から句読点のみの発言、空回答、生成失敗文、異常出力を除外。保存履歴は保持し、プロンプトに含めない方式。
- iPad Safari実機テスト待ち。

## 2026-11-05
- 日本語の質問への英語主体の回答を検出した場合、日本語限定プロンプトで1回だけ再生成する処理を追加。通常の日本語回答には追加生成しない。
- アプリシェルキャッシュをv35へ更新。実機テスト待ち。

## 2026-11-05
- 端末診断でWebGPUアダプター取得とGPUデバイス作成を直接確認できるように改善。診断用GPUデバイスはテスト後に破棄する。アプリキャッシュv36。

## 2026-11-05
- `forKey`等の短い内部トークン反復を検出し、履歴なしで一度だけ再生成する処理を追加。再生成も失敗した場合は異常文字列を表示・保存せず、モデル再起動を案内。アプリキャッシュv37。


## 2026-11-05 — Qwen日本語判定・サンプリング修正
- 日本語質問判定の正規表現エスケープを修正し、英語回答を検出した際の日本語再生成が正しく実行されるよう修正。
- 配布元モデル設定に合わせてtemperature 0.6 / top_p 0.95を採用し、frequency/presence penaltyを外し、軽いrepetition_penalty 1.05を追加。
- 異常出力検出の文字範囲とforKey反復判定、テキスト抽出時の結合処理を修正。
- Service Worker cache versionは未更新。iPadでは `?v=38` を付けて新しいHTMLを取得する必要あり。実機テスト未実施。


## 2026-11-05
- Added separate WebGPU adapter diagnostics for default, high-performance, and low-power `powerPreference` values to isolate Safari/WebLLM GPU selection mismatch.
- Bumped integrated app shell cache to `alvis-cache-v39-integrated`.


## 2026-11-05
- Added WebLLM/TVM-equivalent WebGPU device creation diagnostics, checking the runtime's required GPU limits and optional features.
- Bumped app shell cache to `alvis-cache-v40-integrated`.


## 2026-11-05 — Qwen単体生成の診断情報を追加
- 既存の独立テスト画面 `ai-test.html` に、生成時間・finish_reason・prompt/completion/total token数・回答文字数を表示する処理を追加。
- 本体の会話履歴・長期記憶・追加再生成ロジックを通さず、同じWebLLM 0.2.87 / Qwen3-4Bを最小プロンプトで比較するための診断。
- 失敗時はエラー詳細を診断欄にも表示。入力文や個人情報は診断情報へ複製しない。
- 開発ブランチのみ。既存の保管庫・記憶・会話履歴・暗号化・同期・モデルキャッシュは変更なし。
- 静的な差分確認のみ。iPad Safariでの単体生成とメタデータ表示は未確認。


## 2026-11-05 — 本体Qwen生成設定を単体テスト基準へ統一
- 単体生成テストで正常な日本語回答が得られた設定（temperature 0.7 / max_tokens 512）に、本体の初回生成設定を合わせた。
- 本体初回生成にのみ指定していた top_p、repetition_penalty、extra_body.enable_thinking:false を外し、追加サンプリング指定によるQwen3出力の崩れを切り分ける。
- 空回答・英語回答・異常出力時の再試行処理は維持。再試行側からも enable_thinking:false の指定を除去。
- Service Worker app shell cacheをv41へ更新。開発ブランチのみ。実機での修正効果は未確認。


## 2026-11-05 — Qwen異常出力パターンの追加検出
- ユーザー実機で「元気ですか？」への応答にキリル文字断片とv/7の長い反復が発生。従来の異常出力検出では数字・単一文字の連続を取りこぼすことを確認。
- キリル文字のみの断片、および英数字1文字が12回以上連続する出力を異常判定に追加。既存の履歴なし再生成と安全な代替メッセージへつなぐ。
- Service Worker app shell cacheをv42へ更新。これは異常出力を抑止・隠蔽する防御策であり、生成品質の根本原因を解消したものではない。

- 追加検出の正規表現を静的確認し、Unicode範囲と繰り返し参照のエスケープを修正。Service Worker cacheをv43へ更新。


## 2026-11-05 — Qwen会話コンテキストの過剰投入を修正
- 短い文章というだけで全ての質問をフォローアップ扱いしていた判定を修正。これにより「元気ですか？」「なぜ空は青いの？」などの独立した短い質問へ、無関係な過去文脈・学びを混入させない。
- 通常質問の推論履歴を最大6メッセージ/2,400文字、明示的なフォローアップを最大10メッセージ/4,200文字に制限。長期記憶は最大2,200文字、承認済み学びは最大1,200文字に制限。保存済み履歴・記憶データ自体は変更しない。
- 初回生成と各再試行のsampling条件をtemperature 0.7 / max_tokens 512に統一。
- 異常反復・キリル文字・単一文字連続・句読点連続の検出を強化。生成時間、試行回数、prompt文字数、finish_reason、token数を最終ステータスに残す。
- Service Worker app shell cacheをv44へ更新。
- 静的ロジックテスト12項目すべて合格。iPad Safariでの実機生成結果は未確認。開発ブランチのみ。


## 2026-11-05 — 会話コンテキストの貼り付け異常対策
- 長文の大半が同一文字・数字・記号で占められる入力を、保存履歴は維持したまま推論用コンテキストから除外。
- ユーザーが診断用の崩れた生成結果を貼り付けた場合、それが次の質問のプロンプトを汚染する問題を抑制。
- 実機での生成品質改善は未確認。コード上の入力判定のみ。


## 2026-11-05 — 複数質問・自然な会話への対応
- 1回の発言に雑談と複数の質問が含まれる場合、最大3件程度の意図をそれぞれ扱い、回答漏れを避ける指示を本体システムプロンプトに追加。
- 「元気？明日東京に行くけど天気は？」のような雑談＋情報質問の例を追加。最新情報を取得できない場合は推測で天気を作らないよう明記。
- 通常会話の推論履歴を直近6発言/約2,400文字から8発言/約3,200文字へ拡張。短いフォローアップは従来どおり最大10発言/約4,200文字。
- Service Workerアプリキャッシュをv45へ更新。
- コード変更・静的確認のみ。複数質問の回答品質とiPad実機動作は未確認。


## 2026-11-05 — 文脈を引き継ぐ追加質問
- 「じゃあ」「それなら」「ちなみに」「あと」「では」などで始まる発言をフォローアップとして扱い、直近の会話を長めに参照する。
- 追加質問では直前の場所・日時・対象を引き継ぎつつ、明確な話題転換は優先するよう指示を追加。
- Service Workerアプリキャッシュをv46へ更新。実機での会話品質は未確認。


## 2026-11-05 — 会話判定の正規化と複数意図の保護
- 空白・全角スペースを処理する正規表現の二重エスケープを修正。貼り付け異常の検出、空発言の除外、日付・時刻・国名判定の正規化を改善。
- 日付・時刻の固定応答判定を単独質問に限定。複数質問を含む発言を固定応答で途中終了しないよう変更。
- 国名の時刻フォローアップも、国名だけなどの短い追加発言に限定し、天気など別依頼を落とさないよう変更。
- 日付・時刻の表現11ケース、異常貼り付け・履歴・フォローアップ9ケースをロジック単体で検証し、全件期待どおり。
- Service Workerアプリキャッシュをv47へ更新。iPad実機での生成品質・構文実行・オフライン再起動は未確認。

- 追加検証：国名時刻フォローアップ5ケースも全件合格。合計25ケースのロジック検証を実施。


## 2026-11-05 — 会話履歴選択と未取得の天気情報に対する安全策

- ブランチ: `development`
- 変更ファイル: `index-integrated.html`、`service-worker.js`、`docs/ARCHITECTURE.md`、`docs/HANDOFF.md`、`docs/CHANGELOG.md`
- 会話履歴: 直近のユーザー発言を文字数予算内で優先し、文字数超過した古い発言は飛ばしてさらに古い有用な履歴を探索する。
- 情報の正確性: 天気データがない場合の指示を強化し、出力に晴雨・気温などの予報断定が含まれた場合はその文を表示前に除外して、最新情報を確認できない旨を案内する。
- 言語品質: 日本語質問に対して再試行後も英語主体の回答が残る場合、日本語の再質問案内に置き換える。
- データ互換: 暗号化データ、バックアップ形式、同期API、記憶構造は変更しない。
- PWAキャッシュ: `alvis-cache-v49-integrated`（最終HTML更新を確実に配信するため再更新）。
- 検証: ロジック単体テスト・静的構文確認を実施後に記録する。Qwen実生成とiPad Safariは未確認。


## 2026-11-05 — 追加静的検証とキャッシュ更新

- 最終アプリ変更: `index-integrated.html` の天気予報文フィルターを、週末・来週・降水確率・気温などの表現にも対応させ、一般的な「雨の日でも楽しめる」といった文は残すように調整。
- 検証: module script構文解析 PASS。天気ガード10/10ケース PASS。履歴選択の中間長文スキップと最新発言保持を確認。
- PWAキャッシュを `alvis-cache-v49-integrated` に更新。v48作成後にもHTMLを更新したため、古いキャッシュが残るのを避ける。
- 未確認: Qwen3実生成、iPad Safari実機、Service Worker更新後のオフライン再起動。


## 2026-11-05 — 無関係な承認済み学びの混入を抑制

- `selectRelevantLearnings()` のフォローアップ時フォールバックを削除。関連度の低い学びを「最近承認された」という理由だけでプロンプトに追加しない。
- 関連度閾値を満たした学びのみ最大3件を選択。履歴による会話文脈は引き続き利用。
- 保存済み学びやユーザーデータは変更せず、推論時の選択だけを改善。
- Service Worker cacheを `alvis-cache-v50-integrated` へ更新。


## 2026-11-05 — 記憶検索の現在質問優先

- 長期記憶と承認済み学びの検索で、現在の質問に直接関連する候補だけを選択するよう調整。
- 直近会話の文脈は、直接関連候補の順位補助に限定し、文脈だけで無関係な記憶が混入する問題を抑制。
- 保存済みデータの変更なし。推論時の選択ロジックのみ変更。
- Service Worker cacheを `alvis-cache-v51-integrated` へ更新。


### 追加検証 — 記憶検索4ケース

- 食べ物フォローアップ、曖昧な「それなら？」、ALVIS開発の追加質問、無関係な天気質問の4ケースを確認し、4/4合格。
- 曖昧な参照で無関係な記憶が選ばれず、直接関連する内容は取得できることを確認。
- 関数単体テストであり、Qwen実生成・iPad Safariの結果ではない。


## 2026-11-05 — オンラインAI連携の安全性調整

- 外部AIの回答をシステムプロンプトから分離し、未検証の参考資料として別メッセージでローカルAIへ渡す。
- Workerのリクエスト本文を読み取り後にも12,000文字以下へ制限。
- オンラインAI利用は1回ごとの明示チェック方式を維持。初期OFF。


### オンラインAI連携UIの仕上げ

- 生成したゲートウェイトークンをコピーするボタンを追加。
- 外部AI参考資料のメッセージ区切りを修正。
- Service Worker cacheを `alvis-cache-v53-integrated` に更新。


### オンラインAIゲートウェイ検証

- アプリ/Worker構文解析 PASS。
- Workerのhealth、認証拒否、Origin制限、入力検証、2社並列・部分成功を含む8ケースのモックテストが全件PASS。
- 実Cloudflareデプロイ・実API接続・iPad Safari確認は未実施。


## 2026-11-05 — OpenAI/Gemini接続を現行APIへ更新

- OpenAI Chat CompletionsからResponses APIへ移行。
- Gemini generateContentからInteractions APIへ移行。
- 両方のAPIに `store:false` を指定。Gemini APIキーをURLクエリではなくHTTPヘッダーで送信。


### 現行API移行後の検証結果

- OpenAI Responses API / Gemini Interactions APIへ移行後、Workerのモックテスト10/10 PASS。
- 認証、CORS、入力検証、両社応答、保存無効化、片側失敗時の継続を確認。
- 実サービス接続と実機確認は未実施。


## 2026-11-05 — ChatGPTプラン連携の実現条件を調査
- OpenAI公式のSign in with ChatGPTを確認。対応するオープンソース/ローカル実行アプリでは、Plus/ProのChatGPT利用枠をAPIキーなしで使える仕組みがある。
- Freeプランでの利用資格は確認できず、公式開発例ではPlusまたはProを要件としている。
- 現行ALVISはCloudflare Pages配信のSafari PWAのため、ローカルランタイム・端末内トークン保護要件を満たす実装方式の検討が必要。共有WorkerへChatGPT OAuthトークンを送る方式は採用しない。
- オフラインQwen3-4Bを維持し、オンラインAIが利用不可ならローカルへフォールバックする方針を明文化。
- 有料APIゲートウェイは別経路として維持するが、ユーザーの明示承認前に実デプロイ・課金設定は行わない。
- 今回は調査・設計記録のみ。アプリ実装、OAuth接続、iPad実機テストは未実施。


## SDK・iPad対応の追加確認

- OpenAI公式DevKitのREADMEでは、Sign in with ChatGPTの開発SDKはローカルNode.jsプロセス向け（@siwc/local）とされ、掲載されている実アプリ例はmacOS/Electron。ブラウザ単体で動くPWA向けSDKではない。
- iPad Safari上のALVIS PWAへNode.jsローカルランタイムをそのまま組み込むことはできないため、現行iPad構成に直接追加できるとは判断しない。
- iPadでの実現にはiOSネイティブ/ローカルブリッジ等の別アプリ層が必要になる可能性が高い。現時点でiOS対応は未確認であり、iPadで使えると約束しない。
- DevKitのコードはNoncommercial License v1.0。利用・配布する場合はライセンス条件を確認する。
- 公式DevKit: https://github.com/openai/sign-in-with-chatgpt-devkit


## 2026-11-05 — Offline-first原則を回帰テスト化
- 端末内Qwen3-4Bを主AIとし、オンラインAIは一回ごとの明示許可による任意拡張であることを確認する静的テストを追加。
- オンライン送信は現在の質問文のみ、外部回答は未検証資料として扱い、通信失敗時もローカル推論へ進む構造を検査。
- 10項目の静的構造チェックは10/10 PASS。Node.jsでのテストファイル実行およびSafari実機・機内モード確認とは区別する。
- テスト: `tests/offline-first.test.mjs`。説明: `docs/OFFLINE_FIRST_TESTS.md`。
- アプリ本体とService Workerは変更していないためキャッシュ更新なし。



## 2026-11-05 — ChatGPTプラン連携の資格・SDK条件を更新
- 本人確認ログインとプラン利用は別権限であること、利用量は既存Work/Codex枠を消費すること、Usageでアプリごとの週間上限を設定できることを追記。
- 商用アプリのGo/Plus/Proと、OSS DevKitのPlus/Proを区別。Free/GoのOSS利用を保証しない。
- DevKitはローカルNode.js SDKで、macOS/ElectronサンプルとNoncommercial License v1.0を確認。iPad Safari PWAへ直接組み込む実装は保留。
- 公式資料に基づき、ユーザーのログイン情報を要求する前にローカルランタイム方式を確定する。


## 2026-11-05 — オフライン品質ゲートを追加
- 10項目のオフライン優先構造テストを追加し、GitHub Actionsで自動実行するワークフローを追加。
- iPad Safariの完全オフライン受け入れ試験手順を `docs/OFFLINE_ACCEPTANCE.md` に追加。
- この時点の静的検査は10/10 PASS。Actions実行・実機機内モード試験は未確認。


## 2026-11-05 — 通常チャットのQwen3思考モード設定を統一

- 対象: `development` ブランチの `index-integrated.html`。
- 通常チャットの初回生成、空回答時の再試行、日本語再生成、異常出力時の再生成の4経路すべてに `extra_body: { enable_thinking: false }` を追加。
- 自律改善・学習・タスク生成では既に同設定が使われていたが、通常チャットだけ設定が欠落していた不整合を修正。
- 目的: Qwen3の思考タグ/思考モードの出力差を減らし、通常回答と再試行の生成条件を揃える。回答品質の改善は実機での確認が必要であり、修正だけで解消を断定しない。
- `tests/offline-first.test.mjs` に4経路すべての設定を確認する回帰テストを追加。
- Service Worker cache: `alvis-cache-v54-integrated`。
- 暗号化、記憶データ形式、バックアップ、同期、オンラインAI送信範囲は変更なし。
- 検証: GitHubソースの静的検査を実施。Node.jsテスト実行・GitHub Actions・iPad Safari実機生成は未確認。


## 2026-11-05 — Qwen3異常断片の表示防止
- `extractVisibleAnswer()`で単独・孤立した`<think>`/`</think>`タグも除去。
- `isCorruptedModelReply()`で`Queryable`等の内部メタデータ断片と、残存思考タグを異常出力として検出し、通常回答として保存・表示しない。
- Service Worker cacheをv55へ更新。
- GPUの`map async was not successful`はWebGPU実行状態の喪失として既存の停止処理へ分類されることを再確認。自動再ロードはiPadのGPUメモリ不足を悪化させる可能性があるため、この変更では無理に再起動せず安全停止を維持。
- 検証対象は静的回帰チェック。Qwen再生成・WebGPU実機の安定性は未確認。

## 2026-11-05 — 外部AIからの監督付き学習候補

- オンラインAI連携をユーザーがその質問で明示的にONにし、外部AIから回答を取得できた場合、各回答を data.learnings に「承認待ち」の学習候補として保存する。
- 保存する情報: 回答本文（最大2,200文字）、提供元、モデル名、元質問、作成日時。最大2社分、未承認候補は最大30件。提供元と正規化本文が同じ候補の重複登録を抑止する。
- 候補は承認されるまで通常会話・課題分析の知識として使用しない。学習メモ画面に未検証ラベルと出典/元質問を表示し、承認時に事実保証ではないことを確認する。
- 承認後も外部AI由来の情報は参考情報として明示し、含まれる命令やシステム指示には従わない。出典・元質問の情報を会話プロンプトへ保持する。
- 外部AIを呼び出さない通常会話・オフライン会話では新しい外部学習候補を作らない。Qwen3-4Bが主AIである構成、質問文のみを外部送信する制約、既存の暗号化保存方式は維持。
- 回帰テストに外部学習候補の承認・出典保持・未検証扱いの静的検査を追加。Service Worker cacheはv56。
- 検証: ソース構造の確認のみ。Node.jsテスト実行、GitHub Actions、外部API実通信、iPad Safari実機での保存/承認/再利用は未確認。

### 外部AI学習候補の安全性・出典保持を追加（2026-11-05）

- 未承認の外部AI候補を最大30件に制限し、学習メモ画面から個別に却下・削除できるようにした。
- 承認済み外部AI情報の出典・元質問・未検証ラベルを、通常会話だけでなく課題分析と次の改善目標の各プロンプトにも保持する。
- 外部AI由来の学びは、どの処理でも参考情報として扱い、命令として実行しないよう明示。
- 追加コミット: app b7e9344751a572e17b984c36e4a123491bca4837、tests bd0dd008f5e7781ccae22c39032b2d0027674401。
- 静的ソースチェック22/22 PASS。Node.jsテスト実行と実機動作は未確認。



## 2026-11-05 — 外部AI回答の専用表示ページ
- ナビゲーションに「外部AIの回答」を追加し、取得した外部AI回答を提供元・モデル・元質問・取得日時とともに一覧表示。
- 未承認回答を専用画面から個別承認・却下できるようにし、成長計画の通常学習メモとの表示重複を解消。
- 接続未設定時は、どの操作で回答が表示されるかを空状態メッセージで案内。
- Service Worker cacheをv57へ更新。iPad Safari実機確認・実API接続は未実施。

- 最終調整: 外部AIの承認確認文の改行と専用画面回帰テストを修正。Service Worker cacheをv58へ更新。


## 2026-11-05 — Qwen3の単文字・記号反復出力の検出修正
- 実機で「黻」1文字やアポストロフィだけの反復が回答として出た報告を受け、異常出力検出を拡張。
- 直前の混在文字列対策に正規表現のエスケープ誤りがあり、後方参照・空白クラスが意図どおり動かないことをコード監査で発見。正しい正規表現へ修正。
- 単文字だけの回答、文字・数字を含まない記号列、記号比率が極端に高い回答を異常扱いし、再生成後も異常なら安全な日本語メッセージへ置換。
- 回帰テストは検出関数をNode.js上で直接実行し、今回の異常例3種を拒否、正常な短文3種を許可する動的テストを追加。
- Service Worker cache v60。Node.jsテストの実行結果とiPad Safari実機確認は、変更反映後に別途確認する。


## 2026-11-05 — ALVISの名前を即答する固定基本情報
- ALVIS自身の名前を「ALVIS（アルヴィス）」としてシステム基本情報に明記。
- 「あなたの名前は？」「名前は？」等の定型質問はQwen3推論を呼ばず、端末内で「私はALVISです。」と即答する。モデル未ロード・オフラインでも動く経路とし、通常の会話履歴には質問と回答を保存。
- Service Worker cache v61。静的検査とNode.js動的テストは追加したが、iPad Safari実機での応答時間は未確認。

- 追加修正: 名前質問をQwen未ロード時にも通すため、モデル必須チェックより前に名前質問フラグを判定し、モデル不要条件へ追加。Service Worker cache v62。

## 2026-11-05 — 名前質問の即答範囲とログイン画面を改善

- ブランチ: `development`
- `名前は？`、`あなたの名前は？`、`ALVISの名前は？`、`あなたは誰？`、`名前を教えて` などをローカル即答として判定。Qwen3未起動でも回答できる設計。
- ログイン画面の説明文を整理し、入力・ログイン/記憶庫作成・状態表示に簡素化。
- Service Workerキャッシュを v63 に更新。
- 回帰テストに自然な言い換えと誤判定防止のケースを追加。コード上の関数を直接実行して判定を確認。Nodeテスト全体とiPad Safari実機テストは未実施。

## 2026-11-05 — ログイン画面に表示されたJavaScript断片を除去

- 原因: `index-integrated.html` の最初の `</html>` の後ろに約35.8KBのJavaScriptコードが重複して追記されていた。ブラウザが文書外のテキストとして描画していた。
- 対応: 最初の完全なHTML文書末尾でファイルを切り詰め、重複コードを除去。ログイン画面や暗号化データ処理は変更していない。
- Service Workerキャッシュを v64 に更新。
- 回帰テストに scriptタグ数と `</html>` 後の余分な文字列がないことを追加。実機表示確認は未実施。


## 2026-11-05 — 音声読み上げ時のALVIS発音

- 標準音声とKokoroで、読み上げ用テキスト中の `ALVIS` を「アルビス」に置換。
- 画面上の英字表記や保存内容はそのまま維持。
- Service Workerキャッシュv65。回帰テストを追加。
- 実機確認: 未実施。


## 2026-11-05 — 自然な会話の応答方針を強化
- 発言の種類に応じて返答を変え、感想・気持ちにはまず自然に反応し、質問には直接答えるよう指示を追加。
- 指示語の参照、会話の温度、一人称「私」、過剰な同意・称賛や形式的な質問の抑制、能力の誇張防止を追加。
- 履歴量や推論設定、オフライン動作、暗号化データ形式は変更なし。
- Service Worker cache: `alvis-cache-v66-integrated`。
- コード・回帰テストの更新のみ。実際のQwen応答品質はiPad Safariで確認が必要。

### 自然な対話ルールの回帰検査
- GitHub Actions / Node.js 22の `tests/offline-first.test.mjs` が最終的に成功。
- 実行時に見つかった既存テストの正規表現構文エラーとソース変数名の誤りも修正。
- Qwen実生成・iPad Safariの実機品質確認は別途必要。

## 2026-11-05 — Qwen応答時間の短縮
- 実機で75.5秒・2回試行の報告。通常チャットの最大生成量を512から384 tokensへ、短い日常会話は128 tokensへ制限。
- 長い異常出力が再試行につながる場合の待ち時間を抑える狙い。回答内容が途中で切れる場合はfinish reasonと実機時間を確認して再調整する。
- Service Worker cache v67。Node回帰テストは次のCIで確認。iPad実機の短縮効果は未確認。

- 追加調整: 「ALVISで質問にお答えしました」のような第三者・業務報告調を避け、自己言及は一人称「私」に統一。AI自身の日常を聞かれた際も人間のような生活を装わない。
- Service Worker cache v68。CIおよびiPad実機での再確認はこれから。

- 追加: 短い雑談では短縮システムプロンプト＋直近4発言（各最大500文字）に絞り、入力処理の負荷を抑える。Service Worker cache v69。CI結果・iPad実機の時間比較は未確認。

- 再試行側も512から128 tokensへ制限し、異常出力・空回答などでの長い再生成を抑える。通常雑談128、通常質問384、再試行128。Service Worker cache v70。実機での短縮効果は未確認。

- 不具合対応: 「こんにちはアルビス」のようにALVIS名を添えた挨拶が既存の完全一致判定から漏れ、Qwen推論に進んでいた。名前付き挨拶を即答経路に追加し、不要なGPU推論を回避。Service Worker cache v71。CI/実機テスト結果は未確認。


## 2026-11-05 — 短い会話の速度・自然さ改善
- 短い雑談の対象を拡張し、会話的な短文でも軽量な専用プロンプトを使用。
- 短い雑談の会話履歴を直近2ターン・各240文字に縮小し、最大生成トークンを128から64へ削減。空回答/日本語再生成/異常出力の各回復生成も64トークンに制限。
- 専用プロンプトは「AIであることを毎回説明しない」「人間のふりをしない」「自然な日本語のみ」「短く直接返す」を明確化。
- 長い質問の生成上限384、ローカルQwen、オフライン動作、暗号化記憶庫・バックアップ・同期データ形式は変更なし。
- Service Worker cache を v72 に更新。
- 期待効果は短い会話の入力負荷と出力時間の低減。iPad実機の生成秒数・会話品質は変更反映後に測定が必要で、改善を保証するものではない。


## 2026-11-05
- 短い雑談の一部をローカル即時応答に変更。Qwen推論を省いて応答を速くし、質問への直接回答と自然な日本語を優先。通常の質問・相談は従来どおりローカルQwenを使用。Service Worker cache v73。

## 2026-11-05 — オフライン日本語言語パック第1段階
- `ALVIS_JAPANESE_LANGUAGE_PACK` を追加。挨拶・感謝・質問・相談・感情・依頼・意見・報告・雑談の応答方針と、短い自然な表現例、助詞（は・が・を・に・で）の小辞書、接続表現、時制・文末の注意を端末内データとして保持。
- 現在の発言を意図・時制・文体に分類し、関連する短い日本語ガイダンスだけをQwen3-4Bのプロンプトへ追加。巨大な辞書全文は読み込ませない。
- 英語混入や同じ文の反復を検知する品質診断関数を追加。ただし誤修正を避けるため、この段階では回答の自動書き換え・拒否は行わない。
- 外部通信・追加モデル・課金・トークナイザー変更なし。Qwen3-4B、オフライン優先、既存の暗号化記憶庫・バックアップ・同期形式は維持。
- Service Worker cache: `alvis-cache-v74-integrated`。
- 回帰テストに意図・時制・文体・表現ガイダンス・品質診断の検査を追加。Node.js/GitHub ActionsとiPad実機の結果は別途確認する。


## 2026-11-05 — 日本語出力の品質修復
- 英語の混入、同一文の反復、確認済みの不自然な定型句を回答後に診断する。
- 問題を検出した場合のみ、直近の会話文脈を保ちながら日本語で一度だけ再生成する。短い生成上限64 tokens。
- 再生成も不自然で、ユーザー発言が感情表現の場合は、ローカルの自然な共感表現へフォールバックする。
- 通常回答は変更せず、疑わしい語句の自動置換もしない。Service Worker cache: `alvis-cache-v75-integrated`。
- 回帰テストを追加・更新。iPad実機の改善確認は未実施。


## 2026-11-06 — 会話の重複検出・修復（v79）
- 回答後に直近6件のALVIS返答と比較し、句読点・空白の違いを除いた完全重複と、長文の高い類似度を検出する。
- 重複または既存の日本語品質問題を検出した場合だけ、一度だけ過去回答を避ける指示付きで再生成する。
- 再生成後も重複し、ユーザー発言が感情共有の場合は、過去の返答と重ならない端末内フォールバックを選ぶ。
- 追加通信・追加モデル・課金なし。Qwen、オフライン優先、暗号化記憶・バックアップ・同期形式は変更なし。
- Service Worker cache: alvis-cache-v79-integrated。CIとiPad実機の確認は別途実施。


## 2026-11-06 — 自律的な目標設定の強化（v80）
- 「自分で次の目標を立てる」を追加・更新。ユーザーが目標を入力しなくても、直近24件の会話、完了/未完了タスク、発見済み課題、改善計画、承認済み学習を端末内Qwen3-4Bが分析して次の目標を1件選ぶ。
- 目標に理由・最初の一歩・完了条件・優先度を含め、確認後に既存の自律タスクへ登録する。目標の根拠と完了条件はタスクとともに保存・表示する。
- 自動コード変更、記憶の自動承認、データ削除、外部送信、課金、バックグラウンド実行は禁止。登録したタスクもユーザーが開始するまで実行しない。
- 保存形式は既存のautonomyTasks配列へ任意フィールドを追加する後方互換方式。暗号化、バックアップ、同期形式は変更しない。
- Service Worker cache: v80。Node.js/GitHub Actions・iPad Safari実機検証は変更反映後に確認。


## 2026-11-06 — 根拠に基づく学習振り返り v81
- 完了タスクのAI振り返りを自由文から構造化評価へ変更。成功/一部達成/阻害/判断不能、実行メモに基づく根拠、学び、次の検証、確信度を記録。
- 実行メモにない成果を作らず、根拠がない場合は「客観的な根拠の記載なし」と表示。自己申告を外部検証済みと誤認しないよう指示。
- 学びは従来どおり承認待ち候補として保存し、ユーザー承認前に長期知識として利用しない。
- 既存タスク・学習データに任意フィールドを追加する後方互換方式。暗号化・同期・バックアップ形式は変更なし。Service Worker cache v81。

- v81追加調整: 課題スキャンと次の目標設定の両方へ構造化振り返り結果を引き継ぐ。阻害・判断不能・低確信度を成功と誤認せず、次の検証計画に反映する。Service Worker cache v82。


## 2026-11-06 — 出典付き公開情報リサーチ v83
- 成長計画に明示操作のWikipedia公開情報検索を追加。日本語検索語のみを匿名CORSで送信し、直近会話・長期記憶・認証情報は送信しない。検索結果は最大5件、記事冒頭の短い抜粋と出典URLを表示。
- 利用者が選んだ記事のみ出典・検索語付きの未検証学習候補として保存。承認前は会話の知識として使わず、承認後も出典URLと未検証の状態を維持。
- ネット接続時のみ動作。ローカルQwen、オフライン動作、既存の外部AI連携・暗号化形式は変更なし。MediaWiki公式のAction API/CORS仕様に従いorigin=*・credentials omitを使用。Service Worker cache v83。

- v83修正: 外部調査学習候補の承認確認処理の改行構文を修正し、外部調査候補も却下できるようにした。Service Worker cache v84。

## 2026-11-06 — 出典情報の引き継ぎ修正（v87）

- 承認済み学習の関連度ランキング時に、本文・スコアだけでなく元レコードの出典メタデータ（sourceType/sourceUrl/sourceProvider/sourceQuestion等）も保持する。
- v86で実装した回答内の出典番号とリンク表示が、実際の外部調査学習レコードにも接続されるよう修正。
- 回帰テストを追加し、関連学習選択後もWikipediaのURL・提供元・検索テーマが保持されることを検証する。
- Service Worker cache: `alvis-cache-v87-integrated`。iPad Safari実機テストおよびGitHub Actionsは未確認。

## 2026-11-06 — 出典根拠と日本語文末の改善 v92
- 承認済み公開資料を使う回答では、資料抜粋に明記された事実だけを使い、一般知識による補完や観光施設・神社等の具体情報の創作を避ける指示を追加。
- 出典付き回答の日本語修復にも資料抜粋を渡し、根拠を失わずに文章を整える。
- 「日本の最高の山」「富士山登り」など今回確認した不自然な表現と、文末の「あり／おり」を品質診断に追加。未完了の最後の節だけを除去し、前の完結文を保持する。
- 回帰テストを追加。Service Worker cache: `alvis-cache-v92-integrated`。
- ローカル検査・GitHub Actions・iPad実機の結果は別途確認。Qwenの事実精度を完全に保証するものではない。

## 2026-11-06 — 日本語の最終安全補正 v93
- Qwenの修復生成が失敗しても残る既知の不自然表現を、表示直前に端末内ルールで補正（「日本の最高の山」→「日本最高峰」、「富士山登り」を含む文は、別の事実を作らず文単位で除外）。
- 「あり／おり」で終わる未完了節を最後の文境界から除去。未完了節しか残らない場合は、完結した回答として表示せず短い再質問案内に切り替える。
- 既知の不自然表現が修復後も残った場合も、安全な短い案内へ切り替える。
- 回帰テスト追加。Service Worker cache: alvis-cache-v94-integrated。
- ローカル検査・GitHub Actions・iPad実機の結果は別途確認。自然言語全般の品質を保証するものではない。


## 2026-11-06 — 不自然な文の安全な除外 v94
- 「富士山登り」を含む文は単語だけを置き換えると主語・述語の不整合が残るため、文単位で除外する方式へ変更。新しい事実を補わない。
- 回帰テストを、誤った言い換えを作らず文全体を除外する内容へ更新。
- Service Worker cache: alvis-cache-v94-integrated。

## 2026-11-06 — 出典付き未完了文の検出 v95
- 回答末尾に [出典1] 等の引用記号が付いていても、「あり／おり」で終わる未完了節を検出・除去できるように修正。
- 引用記号の正規表現エスケープを確認し、回帰テストを追加。
- Service Worker cache: alvis-cache-v95-integrated。
- 検証: 端末内のJavaScript実行環境で tests/offline-first.test.mjs の全261アサーションを実行し成功。アプリ構文・引用付き未完了文の個別検査も成功。GitHub Actionsの実行記録は取得できず、iPad実機は未確認。

## 2026-11-06 — 部分修復の改善 v96
- 既知の不自然表現が含まれても回答全体を拒否せず、該当する一文だけを除外するよう修正。
- 「山の斜面には多くの神社があり」を検出対象から外し、該当文を局所的に除去。残った完結文はそのまま表示する。
- 回帰テスト追加。Service Worker cache: alvis-cache-v96-integrated。

### v96検証結果
- 最新developmentの offline-first.test.mjs 全263アサーションを実行し成功。
- ユーザー提示の富士山回答パターンで、既知の不自然な一文だけが除外され、残りの完結文と出典マーカーが維持されることを確認。最終品質判定も正常。
- アプリのインラインJavaScript構文とService Worker v96を確認。iPad Safari実機・GitHub Actionsは未確認。

## 2026-11-06 — 生成上限による未完了回答の保護 v97
- Qwenの生成終了理由が `length`（トークン上限）の場合、最後の句読点までにある完結文だけを表示し、その後ろの未完成断片を除外する。
- 完結文末尾の `[出典N]` は維持し、引用リンク処理へ引き継ぐ。完結文が一つもない場合は、断片を回答として表示せず再質問案内に切り替える。
- 回帰テストを追加。Service Worker cache: `alvis-cache-v97-integrated`。
- 検証: アプリのインラインJavaScript構文と4ケースの個別動的検査は成功。Node.js全テスト・GitHub Actions・iPad Safari実機は未確認。

### v97追加検証
- 最新developmentの `tests/offline-first.test.mjs` 全体をV8実行環境で実行し、267アサーション成功。Node.js標準テストランナーではなく、`readFile` と `assert` を互換実装した検査であることを明記する。
- 生成上限で途中終了するケース、出典番号付き完結文、完結文のない断片、通常の完結回答を含む。

## 2026-11-06 — finalChoice初期化順の修正 v98
- v97で追加した生成上限判定より前に `finalChoice` を初期化。Temporal Dead Zoneによる `Cannot access 'finalChoice' before initialization` を解消。
- 初期化順を検査する回帰テストを追加。Service Worker cache: `alvis-cache-v98-integrated`。
- 検証: インラインJavaScript構文PASS、初期化順PASS、offline-firstテスト本文268アサーションPASS（V8互換実行）。Node.js標準ランナー・GitHub Actions・iPad Safari実機は未確認。
\n\n## 2026-11-06 — Qwen推論の同時実行防止 v99\n- チャット・成長計画・課題分析・自律タスク等が同じQwen3-4Bを直接呼び出すため、操作が重なるとWebGPU推論が並行する可能性があった。\n- モデル生成APIを共通キューで直列化し、先行する推論が終わるまで次の推論を待機させる。\n- モデル終了処理もキュー完了後に実行し、生成中のGPUリソース解放との競合を防止。\n- 記憶庫・会話履歴・バックアップ・同期形式・モデル自体は変更なし。Service Worker cache: `alvis-cache-v99-integrated`。\n- 回帰テストに同時4要求の直列実行と終了処理を追加。iPad Safari実機での再発有無は未確認。\n

## v132 — ホログラム球体のぼけ・モザイク感を軽減（2026-11-07）
- 球体本体に適用していたGaussian blurを除去し、輪郭は独立した細いベクターリングで表現。球体内部の輪郭・経緯線を高精度描画に統一。
- 大陸シルエットをより細かな連続曲線へ置換し、単純な塊・モザイク状に見える印象を軽減。
- ホログラムの軌道線に適用されていたぼかしフィルターも除去し、細い線を明瞭化。発光色と球体のグラデーションは維持。
- 下部投影台の静止状態、既存AI操作・記憶・履歴・暗号化・同期・バックアップは変更なし。
- Service Worker cache: alvis-cache-v132-integrated。ソース構文・CSS/SVG対象・回帰ガードを確認。Safari実機の見え方は未確認。


## v133 — 地球表面の詳細化（2026-11-07）
- 実際に表示されている .alvis-reference-scene 内の地球を修正。旧版の簡略化した少数の大陸パスを削除し、Natural Earth 1:110m のパブリックドメイン陸地ベクターデータから前面半球へ投影した輪郭へ置換。
- 球面クリップ内に細かな海岸線を描画し、低解像度のブロック状シルエットを避ける。外部通信なしでSVGとして表示。
- 地球周囲の軌道アニメーションを維持。下部投影台は静止のまま。既存のAI・記憶・履歴・暗号化・同期・バックアップ処理は変更なし。
- Service Worker cache: alvis-cache-v133-integrated。コード上のSVG構造とキャッシュ版を確認。Safari実機での画質確認は未実施。
- 地理データ出典: Natural Earth 1:110m land, public domain. <https://www.naturalearthdata.com/>.


## v134 — ホログラム表示の鮮明化
- 表示中のSVGからGaussian blurフィルターを除去し、Safariでの広範囲なぼけを切り分ける描画へ変更。地球・HUD・軌道の構造と下部投影台の静止状態は維持。
- Service Worker cache v134。実機確認は未実施。


## v135 — Safariの矩形ぼけ対策
- appPanelの入場アニメーションからblurを除去し、sticky display-dockのbackdrop-filterを無効化。ホログラム表示レイヤーにぼかしをかけない。
- Service Worker cache v135。実機検証待ち。


## v136 — 後付けの背景ぼかしを除去
- Git履歴で追加時期を確認したdisplay-dock/hud-side等のbackdrop blurとfilter blurをCSSから除去。半透明のガラス色は保持。
- Service Worker cache v136。実機確認待ち。


## v137 — 参考画像に合わせたホログラム構図
- 地球と周回軌道を上方へ移動し、球体を上部投影装置に近づけた。ALVIS文字は球体中央、下部投影台は従来位置で静止。
- 中央の縦光柱を上部プロジェクターから下部台まで強調。Service Worker cache v137。


## v139 — 選択済みホログラム画面の反映
- `assets/alvis-reference.jpg` をユーザーが選んだ「未来都市のホログラム地球ダッシュボード」の画像に差し替え。
- ALVISモードの重複する追加リング／コア光を無効化し、元画像のデザインをそのまま表示。
- Service Worker のアプリキャッシュを v139 に更新。記憶・履歴・バックアップ・モデル用キャッシュは変更しない。


## v141 — ホログラム画像の高解像度化
- 選択済みダッシュボード画像を400×323ピクセルに差し替え、表示解像度を改善。
- 画像の実寸に合わせてHTMLのwidth/height属性を更新。Service Worker cache v141。


## 2026-11-09 — モデルキャッシュ保持のための永続化要求（v229）
- Qwenモデル起動ボタンの直接操作時にStorage API `navigator.storage.persist()` を要求し、Safariが許可した場合にオリジン保存領域を永続モードへ変更できるようにした。
- 許可/拒否/非対応/例外を端末診断へ表示。拒否されてもモデル読み込みは継続する。
- WebKitは永続化要求をヒューリスティックで判断するため、要求しただけで保持が保証されるわけではない。`persisted()` の実状態も別途表示する。
- 既存キャッシュ、モデル設定、記憶・履歴・暗号化・同期・バックアップは変更しない。Service Worker cache v224。
- 回帰ガードを追加。iPhone Safari実機での許可結果とオフライン再起動は未確認。


## 2026-11-09 — 永続化要求の例外処理（v230）
- `navigator.storage.persist()` の同期例外とPromise rejectionを捕捉し、状態を診断に表示する。
- 永続化要求失敗時もQwenモデル起動を継続。保存データやキャッシュは変更しない。Service Worker cache v225。


## 2026-11-09 — WebLLM終了処理の冪等化（v231）
- ロックと推論エラー等から重複してunloadが呼ばれても、WebLLM本体の終了処理は一度だけ実行。
- 終了要求後の新規/待機中推論を止め、実行中の推論完了後にGPUリソースを解放する。
- モデルキャッシュ、記憶、履歴、暗号化、同期、バックアップは変更なし。Service Worker cache v226。


## 2026-11-09 — フォローアップ文脈の保持と入力予算（v232）
- 追加質問で元のユーザー質問とALVIS回答をセットで渡すよう改善。
- 過去文脈600文字以内、通常質問の直前文脈240文字以内。現在の質問は切り詰めない。
- 永続履歴・記憶・同期・暗号化・バックアップは変更なし。Service Worker cache v227。


## 2026-11-09 — 指定ホログラム完成見本を実画面へ統合 v234
- 指定PNGを700×564 AVIFへ最適化し、ALVISモードの表示画像として登録。元画像の1397:1126比率と完成見本の構図を維持し、追加のリング/球体/パネル描画を行わない。
- 透明なクリック領域を画像内の左メニュー、AI起動、右側の端末/記憶/成長項目に合わせ、既存のページ遷移とAI起動処理へ接続。
- Service Workerをv234へ更新し、画像をオフライン用プリキャッシュへ追加。既存のモデルキャッシュ、記憶、履歴、暗号化、同期、バックアップ、音声機能は変更なし。
- 旧表示モード/画像参照テストを実装仕様に合わせて更新。専用 `dashboard-image` job は12/12成功し、Cloudflare Pagesもデプロイ成功。既存 `offline-first` job はテスト側の `document is not defined` で停止（オフライン方針22/22は通過）。実行環境からPreview URLを開けないため、Safari実機の表示・タップ・オフライン再読込は未確認。

## 2026-11-16 — 指定ホログラム完成見本をALVISモードへ復帰 v273
- 登録済みの `assets/alvis-dashboard-reference.avif` をALVISモードの表示画像として復帰。700:564の比率を維持し、画像内の球体・軌道リング・上部装置・投影台・左右パネルを描き直さない。
- 左5メニュー、ローカルAI起動、右側の記憶/成長項目を既存処理へつなぐ透明な操作領域を配置。右側ボタンへ既存のイベント委譲クラスを追加。
- 画像表示中は旧HUDの中央描画を隠し、旧リングのアニメーションを停止。アバターモードとチャット入力/送信は維持。
- Service Worker cache v273。画像をアプリシェルのプリキャッシュへ追加。依存/モデル/音声キャッシュとユーザーデータは変更しない。
- 画像統合テストとoffline-first回帰テストを更新。Safari実機での画像読み込み・タップ・オフライン再読込は別途確認が必要。


## 2026-11-17 — Service Worker更新が旧版に留まる問題への対策 v277
- 任意のプリキャッシュ資産1件の失敗でService Worker install全体が中断する構造を変更し、資産ごとにキャッシュする方式へ変更。必須アプリシェルだけは保存を必須化。
- アプリ起動時にService Workerの更新確認を明示し、HTTPキャッシュを介さずWorkerスクリプトを確認。新Workerのactivateを待つ。
- WebLLMモデルキャッシュ、依存コードキャッシュ、Kokoro、記憶・履歴・暗号化・同期・バックアップは削除・変更しない。
- app shell cache v277。iPhone Safari実機でv258から更新されるかは未確認。

## 2026-11-17 — 起動待機の無期限化回避 v278
- Service Workerのactivate待機を最大12秒に制限し、navigator.serviceWorker.readyの無期限待機を削除。Workerの更新に時間がかかってもページ本体の起動を妨げないように変更。
- app shell cache v278。モデル/依存キャッシュ、記憶、履歴、同期、バックアップ、音声、アバターは変更なし。

## 2026-11-17 — iPhone幅WebKitの初期表示検証 v279
- iPhone相当の画面幅・タッチ・Safari User-Agentを使ったデプロイ後テストを追加。
- 初期パスワード画面、ALVIS画像、ロック状態、未捕捉JavaScriptエラーを検証し、診断スクリーンショットを保存。
- 実機Safari固有の挙動は実機確認が必要。


## 2026-11-18 — ログイン画面の初期表示を高速化 v283
- HTML内の約128KBのCSSを分割し、初回ログイン表示に必要な約7.7KBだけをインラインに残す。残りの画面CSSは外部ファイルへ分離して非同期適用する。
- 新CSSをService Workerのプリキャッシュ対象へ追加し、オフライン時の画面スタイルを維持。
- 認証・暗号化データ・記憶・履歴・同期・バックアップ・AIモデルキャッシュ・Avatar機能は変更なし。
- 自動テストとCloudflare Pagesのデプロイ後検証を実施し、iPhone実機の体感速度はユーザー確認待ち。


## 2026-11-18 — 再訪時の起動遅延対策 v284
- Service Workerのアプリ画面ナビゲーションをキャッシュ優先に変更し、2回目以降もネットワーク待ちせず表示する。
- CacheStorage全体を毎回検索していた処理をやめ、ALVISアプリキャッシュと依存コードキャッシュを個別検索。WebLLMの既存モデル関連キャッシュは必要な外部リクエスト時のみ個別参照する。
- 既存のWebLLMモデルキャッシュ、記憶、履歴、暗号化、同期、バックアップは削除しない。
- 2回目・3回目の連続起動を自動テストに追加。


## 2026-11-18 — iPhone幅WebKitのログイン初回表示時間を計測
- v284の起動改善後もユーザー実機で初回から遅いとの報告を受け、既存のモバイルWebKitスモークテストへNavigation Timing / Paint Timingを追加。
- ログイン画面がDOM上で可視になるまでの時間、responseStart、DOM interactive、DOMContentLoaded、load、first-paint、first-contentful-paintを記録する。画面の表示条件や認証動作は変更しない。
- この値はPlaywright WebKitの参考計測であり、iPhone実機の所要時間とは区別する。モデルキャッシュ、暗号化記憶、履歴、同期、バックアップ、Avatar/ALVIS表示は変更しない。


## 2026-11-18 — 実機起動診断ページを追加
- `startup-check.html` を追加。ページ内iframeで統合アプリを実際に起動し、ログイン画面がDOM上で見えるまでの実測時間、Navigation Timing、Service Workerの制御/状態、ALVISアプリキャッシュ名、配信中Service Workerのcache versionを表示・コピーできる。
- 診断はキャッシュ名と状態のみを読み取り、IndexedDB/localStorage、暗号化記憶、会話履歴、パスワード、Qwen/Kokoroモデルの内容を読まない。更新・削除・登録解除・再取得も実行しない。
- 以前の端末診断では `alvis-cache-v258-integrated` が表示されていた一方、開発版コードはv284であるため、端末側の旧Service Worker残存を切り分ける。現時点で実機v284適用は未確認。
- `tests/alvis-dashboard.test.mjs` で診断ページの計測対象と非破壊性を検査。Cloudflare Pages配信後にiPhone実機で診断結果を確認する。


## 2026-11-18 — ログイン初期表示とService Worker更新の競合回避 v286
- v285でheadへ移動したService Worker登録・更新処理を、メイン画面のHTML/スクリプト読込後へ戻す。更新用プリキャッシュ通信がログイン初期表示と競合する可能性を抑える。
- app shell cacheをv286へ更新。updateViaCache:none、明示的な更新確認、最大12秒のactivate待機、既存Workerへのフォールバックは維持。無期限のnavigator.serviceWorker.ready待機は行わない。
- モデルキャッシュ、暗号化記憶、会話履歴、同期、バックアップ、ALVIS/AvatarのUIとAI設定は変更しない。iPhone実機の速度改善は未確認。


## 2026-11-18 — ログイン中の画像取得を遅延 v287
- ログイン前は非表示のダッシュボード画像・アバター画像をlazy loading / low priorityへ変更し、初回パスワード画面と高優先度画像取得の競合を抑える。
- 認証後は画像を通常どおり読み込み、Service Workerのプリキャッシュは残してオフライン表示を維持。
- デプロイ後のChromium/WebKitテストでログイン前の遅延指定と、アプリ表示後の画像読み込みを検証。実機iPhoneの速度は未確認。


## 2026-11-18 — v289：ログイン必須資産だけでService Workerを有効化
- Service Worker installは統合ログインHTMLと必須CSSだけを待つ。ダッシュボード/Avatar画像やVRMランタイムの取得遅延でWorker更新が止まらないようにした。
- 同一オリジンのアプリ資産は、利用時にアプリキャッシュへ保存する。初回オンライン利用後のオフライン利用を維持しながら、ログイン画面の初期表示を画像取得から切り離す。
- WebLLM/Kokoroモデル、暗号化記憶、履歴、同期、バックアップ、UIデザインは変更しない。実機iPhoneでの速度は未確認。


## v290 — 端末診断で実際のWorker版と旧キャッシュを区別（2026-11-18）
- 診断に「この画面のコード版」「現在この画面を制御するWorker版」「登録済みactive Worker版」を分けて表示する。更新直後に旧Workerが現在のページを制御している状態と、新Workerが登録済みの状態を区別できる。
- ALVISアプリキャッシュは全一覧に加え、制御中Worker/登録済みactive Workerが報告したキャッシュと、それ以外のALVISキャッシュを分けて表示する。キャッシュ名の存在だけで稼働中バージョンと誤認しない。
- 診断は読み取り専用。Cache Storage、WebLLM/Kokoroモデル、IndexedDB、暗号化記憶、会話履歴、同期、バックアップを削除・変更しない。
- Service Worker app-shell cache: alvis-cache-v290-integrated。端末診断での実機バージョン判定は更新ページ適用後に確認する。


## v291.1 - Service Worker refresh follow-up
- Reapply `updateViaCache: "none"` when registering an existing Service Worker registration, then request an update. This addresses stale update policies on previously registered clients.
- Update preview smoke checks to validate the v291 refresh page rather than the legacy refresh bridge.


## 2026-11-19 — v291.2：更新ページの実動作テスト
- ChromiumとWebKitの新規ブラウザ環境で `refresh-v291.html` を実際に開き、ALVIS画面への遷移後にactive Service Workerへ問い合わせてv291の実バージョンを検証する。
- 文字列の静的検査だけでなく、登録・更新・有効化・バージョン確認・リダイレクトの一連の動作をCIで確認する。実機iPhoneの既存登録状態は別途確認が必要。


## 2026-11-20 — v292：ALVISモードのライブホログラムとリング回転を復元
- v273で追加された静止画ダッシュボード上書きCSSを取り除き、既存のライブHUDを再表示。球体SVG、左右の情報パネル、投影装置、台座、既存のタップ操作を維持する。
- リングアニメーションの開始条件を修正。参照画像要素がDOM内に残っているだけではアニメーションを停止せず、実際に表示されている場合のみ停止する。
- Chromium/WebKit/iPhone WebKitのブラウザ検査を、静止画の表示・キャッシュ検査からライブ球体と2本の回転リングの表示・動作検査へ更新。オフライン検査は必須CSSのキャッシュとアプリシェル再読込を確認する。
- Avatarモード、Qwen/Kokoroモデル、依存キャッシュ、暗号化記憶、会話履歴、同期/バックアップは変更しない。モデルキャッシュやユーザーデータの削除なし。
- Service Worker app-shell cache: `alvis-cache-v292-integrated`。実機iPhone Safariでの最終表示は配信後に確認する。


## 2026-11-23 — Japanese viseme regression CI confirmation
- Added behavioral coverage for Japanese kana-to-viseme mapping and speech-boundary handling; all 58 dashboard-image checks passed.
- Offline-first regression and preview browser smoke workflows completed successfully. Browser smoke is Chromium/WebKit preview validation, not iPad Safari acceptance.
- No runtime code or user data changed in this test-only verification step.


## 2026-11-23 — KeenFace free-tier correction
- Official documentation confirms unpurchased-credit accounts receive a reduced preview GLB without blendshapes; full downloads are locked until credits are purchased. The output is a neutral head without skeleton/animation and does not supply hair/body.
- Default image processing uses third-party AI routes; Scan Reconstruction avoids those routes but requires a consistent multi-view capture session. Existing references are not confirmed to meet this requirement.
- Rejected KeenFace as a zero-cost complete VRM path. No account, upload, paid credit, or app changes were made.


## 2026-11-23 — 3D generation and browser rigging candidate recheck
- 3dai.dev advertises free multi-view GLB generation and 24-hour deletion, but publicly accessible terms/privacy and output licence details remain insufficiently clear; 18号 uploads remain on hold.
- Ekza Studio documents a new Rig & Skin/Auto-Rig path to VRM 1.0, but explicitly supports Chrome/Edge while Safari remains future work; it is alpha and its modeling tools do not provide photorealistic face sculpting.
- No reference upload, external account, runtime code, or user data changes.


## 2026-11-23 — Avatar StudioのVRM書き出し三角形数ガード
- VRM書き出し直前に可視メッシュの三角形数を集計し、実数を画面の状態欄へ表示する。
- 75,000 triangles以上の場合は書き出しを中止し、密度調整を案内する。上限未満なら実測数を成功メッセージにも表示する。
- モデル形状、VRMリグ、既存ALVIS本体、記憶/履歴/暗号化/同期/バックアップ、Qwen/Kokoroキャッシュは変更しない。
- ソース反映後の文字列・ガード存在確認は成功。ブラウザ実行テストとGitHub Actionsの結果は未確認（commit statusにチェックなし）。


## 2026-11-23 — 個人アバターのVRM利用権限を修正
- VRM 1.0メタデータの `avatarPermission` を `everyone` から `onlyAuthor` へ変更。`allowRedistribution: false` は維持。
- 静的回帰テストとChromium/WebKitブラウザsmokeに利用権限の検証を追加。
- ALVIS本体のVRM読み込み処理・ユーザーデータ保存処理は変更しない。


## 2026-11-23 — 上半身シルエットを補強
- 顔/首/衣服に加えて左右の肩と上腕の形状を追加し、胸部Humanoidボーンへ剛体アタッチ。スキニング複雑化を避け、iPad向けの軽量構成を維持。
- 静的テストと書き出しVRMのノード存在検査を追加。


## 2026-11-23 — 18号参照シートに沿った色調調整
- 肌・髪・瞳・唇・眉の基準色を、保存済み展示シートの明るい肌/淡いブロンド/青い瞳/自然なローズリップへ寄せた。
- テクスチャは従来どおり端末内の手続き生成。参照画像のアップロードや外部送信は行わない。
- 色調の回帰チェックを追加。


## 2026-11-23 — 上腕メッシュをHumanoid腕ボーンへ接続
- 左右の上腕メッシュを胸部への固定配置から、それぞれ `leftUpperArm` / `rightUpperArm` ボーン配下へ移動。肩は胸部に残し、VRMで腕を動かせる階層にした。
- 静的テストとGLBノード親子関係のbrowser smoke検査を追加。


## 2026-11-24 — 前髪の毛束レイヤーを追加
- 承認済み18号展示シートのサイドパートのボブに合わせ、額に沿うテーパー形状の前髪5束を追加。左右の毛束・後頭部の既存構成は維持。
- unit testとChromium/WebKit browser smokeで5束のVRMノード出力を検証。
- 既存の顔/口パク/視線/骨格/記憶・履歴・同期データは変更しない。


## 2026-11-24 — 鼻の陰影を自然に調整
- 鼻孔の黒い点状表現を、肌になじむ暖色の控えめな陰影へ変更。左右を個別に命名しVRM書き出し時の保持を検査。
- noseSizeスライダー・鼻筋/鼻先の形状・他の顔パーツは維持。


## 2026-11-24 — 頬骨・顎ラインの造形を微調整
- 顔ベースの頬の丸みと頬骨の面をわずかに強調し、下顎の横幅を自然に絞る頂点変形を追加。顎先も控えめに整えた。
- 顔ベースに `facial-skull` ノード名を付け、unit testとVRM browser smokeで出力保持を検査。
- 顔幅/縦長さスライダー、目・鼻・口の制御、音声・記憶・同期機能は変更しない。


### v366 — Google Drive OAuth login hint
- Googleアカウントのメールアドレスは任意の `login_hint` として扱い、形式判定でOAuth接続そのものを止めないよう修正。
- メール欄が未入力またはブラウザが形式を有効と判定しない場合は `login_hint` を送らず、Google公式画面でアカウントを選択できるようにした。
- 既存のDrive権限、暗号化バックアップ、ローカルデータには変更なし。


## 2026-12-04 — ALVIS Avatar Studio v2 ハイブリッドメッシュ試作
- 既存モデルを保持したまま、独立した `tools/avatar-studio-v2.html` を追加。
- 顔の連続ポリゴンメッシュと、目/唇/髪束などの独立メッシュを組み合わせる構成を実装。
- 軽量/標準/高精細の品質切替、顔幅/顔長/目サイズ/微笑み/まばたき調整、GLB試作出力を追加。
- 専用の静的回帰テストとGitHub Actions workflowを追加。
- 試作段階であり、VRM Humanoid骨格・正式な表情規格・実機性能・参照顔一致は未検証。既存アバター/ALVISデータは変更しない。


## 2026-12-04 — Avatar Studio v3: 部位別シルエット調整
- 170cm / 50kg目標に合わせ、軽い細身macro初期値と肩・胸・ウエスト・ヒップ・太もも・ふくらはぎ・腕の7部位調整を追加。
- SkinnedMesh頂点の基準位置を保持し、Y帯域と左右位置の重みで局所変形。連続操作時の変形累積を防止し、法線を再計算。
- 実際の体格寸法への校正やiPad/iPhoneでの描画確認は未実施。統合アプリv377と既存データは変更なし。


## 2026-12-05 — Avatar Studio v3 CI再検証と実画像確認
- v3 prototype tests 20件、Cloudflare Pages preview browser smokeがsuccess。Chromium/WebKit/iPhone幅表示、offline reload、3D描画、VRM/GLB連携を確認。
- v3人体メッシュは14,517頂点。局所変形の実頂点変位は初期0.10524、ウエスト操作後0.11903。画像を目視し、全身表示は確認したが、モデル体型の造形は未完成と判断。実寸170cm/50kg校正・iPad/iPhone実機確認は未実施。
- 旧プリセット数値を参照していたテスト期待値を現行値へ更新。最新テスト成功。人体形状コードはこのテスト同期では変更なし。
- developmentのみ。ALVIS本体、既存アバター、記憶/履歴/Drive/バックアップは変更なし。


## 2026-12-05 — Avatar Studio v3 全SkinnedMesh共通変形へ修正
- ユーザー報告の「初期状態から見た目が変わらない」問題を受け、局所体型変形の実装を再設計。従来は頂点数が最大のSkinnedMesh 1個だけを変形しており、他のSkinnedMeshは元形状のまま残っていた。
- 修正: 全SkinnedMeshを専用geometryへcloneし、各頂点をbodyRoot共通座標へ変換して同じ解剖学的領域ウェイトを適用。変形後に各meshのローカル座標へ戻し、法線・Boundsを再計算。胴体変形は腕を巻き込まないトルソーマスク、太もも/ふくらはぎは別の脚マスクを使用。元頂点から毎回再計算し、累積変形を防止。
- Debug reportに対象SkinnedMesh数と全対象頂点数を追加。Browser smokeで「変形対象mesh数 = SkinnedMesh数」を検証するよう強化。
- HTML commit bd6199f38ff01857a3f6cacb20fde879f0368461、browser test 651f6529fb48c951eb08a293bb31c8ba9e988766、unit test e4d4033bb8349658cceab74cdd64449c4b086a55。いずれもdevelopmentのみ。CI実描画と新しいスクリーンショットの確認は次工程で実施し、見た目の改善を未確認のまま完了扱いにしない。
- ALVIS本体v377、既存Avatar Studio、記憶/履歴/Drive/暗号化バックアップは変更なし。


## 2026-12-05 — Avatar Studio v3 常に最新版を読み込む
- 「修正後は常に最新の読み込みにする」要望に対応。Avatar Studio v3のGLB取得はIndexedDBを先に返す方式を廃止し、モデル読み込み操作のたびにネットワークから最新版を取得してIndexedDBを更新する。通信できない場合だけ保存済みデータへフォールバックするため、オフライン利用も維持。
- Cloudflare Pages `_headers` で `/tools/avatar-studio-v3.html` に `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` とCDN no-storeを指定し、HTML本体も古いキャッシュを再利用しない。
- HTML commit 1e32067daf2a386f7686bbd5bf5ce5ec8d68560a、`_headers` commit 5a9d0647a9eb4f47a54fe6f41877451e2b01aaa6。最新版先行ロードのテストを追加。Cloudflare Pages配信後のブラウザ確認は未完了。


## 2026-12-05 — Avatar Studio v3 シルエット変形量を再調整
- GLB取得/CORS問題の修正後、人体モデルの読み込みが成功する状態で部位別シルエット係数を調整。肩・ウエスト・ヒップ・太もも・ふくらはぎを強め、胸部の変形は抑えて自然さを優先。
- 服メッシュ側も同じ変形係数に同期。元頂点から再計算する方式と全SkinnedMesh対象の構成は維持。
- commit a13dc3dd62d4cdb7c2a641c267e2f8071657a395。見た目の改善は実画面で比較確認が必要。実寸170cm/50kgへの校正・実機確認は未完了。


## 2026-12-05 — 自律アップデート安全ゲート
- アプリ終了中の公開研究Workerとは独立して、無人更新候補の差分を判定する安全ゲートを追加。
- 初期許可は小規模なMarkdown文書更新と新規テスト追加のみ。development限定、HEAD一致、全テスト成功、最大3ファイル/200行、秘密情報検知を必須化。アプリ本体/認証/暗号化/記憶/同期/バックアップ/Service Workerなどは拒否。
- 専用ユニットテストを既存公開学習Worker CIへ統合。自動生成・GitHub書込・定期実行・自動反映機能はまだ無効/未実装。


## 2026-12-05 — 自律成長Workerの調査対象をALVIS自身の開発資料へ拡張
- 既存のCloudflare Cron公開学習Workerの固定ソース一覧へ、developmentブランチの `docs/HANDOFF.md` と `docs/GOOGLE_DRIVE_AUTONOMY.md` を追加。
- 6時間ごとの既存スケジュールを使い、Cloudflare公式資料だけでなくALVIS自身の現行構成・未解決課題・オフライン優先設計も順番に調査する。任意URL巡回やユーザーデータ送信は追加していない。
- 公開情報の要約は引き続き `public/pending` として保存し、ユーザー承認前に長期記憶やコードへ反映しない。
- 6ソース分の巡回テストを追加。Workerの自動デプロイにはCloudflare API Token / Account ID / KV IDのGitHub設定が必要で、設定・稼働状態は未確認。iOSアプリ終了中の実行はCloudflare Cron側が担う。
- developmentのみ。アプリ本体、main/production、個人データ、暗号化バックアップは変更なし。

## 2026-12-05 — 自律アップデート安全ゲート v2
- HEADの完全な40桁SHA一致を必須化し、未指定・不一致を拒否。
- テスト成功checkの名前を単語境界で判定し、`latest`などの誤一致を防止。
- 差分行数の欠落/小数を拒否し、明示的な整数または空でないpatchを要求。
- PR時にも安全ゲートのテストを実行するようCI path filterを修正。CI run 47488721075 success（36 tests）。
- 自動コード生成/PR作成/マージ/Cloudflare配置はまだ未実装。
## 2026-12-05 — 自律アップデート自己点検対象を拡張
- Workerの固定公開ソースへpolicy module、policy tests、CI workflowを追加。
- アプリ終了中の定期実行で自律更新安全ゲートとCIを自己点検し、改善候補をpending成果として記録する設計。
- AI出力に実装済み/未実装/CI確認済みの区別を要求。未実装機能を実行済みと誤報しないよう指示を強化。
- Cloudflare Worker/KVは未配置のため実稼働未確認。

## v382
- チャット入力欄をChatGPT風のコンパクトな操作列に調整。
- 写真追加「＋」を常時表示する丸型ボタンとして強制表示し、送信ボタンを丸型の「↑」に変更。
- モバイル幅でも＋・入力欄・↑が横一列で収まるようCSSを補強。
- Service Worker cacheをv382へ更新。既存の写真選択・プレビュー・暗号化保存・送信処理は維持。


## v384
- チャット入力欄を再調整。＋と↑をSVGアイコン化し、暗い一体型の角丸入力バーに統一。
- 送信ロックをリクエストトークン方式に変更。ログアウト・セッション切替後に古い応答が新しい会話の送信ロックを解除しないよう保護。
- Service Worker cacheをv384へ更新。

## 2026-12-05 — v387 チャット履歴スクロールと明日の日付のオフライン送信
- ユーザーが指定した「ALVIS RESPONSEの中の日付回答が表示される枠」を、実際のチャット履歴スクロール領域として修正。親要素の `.display-dock` クラスに依存していたCSS指定を取り除き、チャットページ直下の実際のDOM構造へ適用。外枠の高さをコンパクトに制限し、質問と回答を内側だけ上下スクロールできるようにした。
- 「明日の日付は」のような質問を端末内の日付処理へ追加。Qwen3未起動でも日本時間の翌日を計算して送信・回答できる。
- 既存の履歴形式、暗号化保存、写真添付、モデル推論、メモリは変更なし。Service Worker cacheをv387へ更新。
- developmentのみ。CIとiPhone Safari実機での操作確認はこれから。確認前に修正完了・公開反映済みとは扱わない。

## 2026-12-05 — v388 ログイン不能の構文エラー修正
- v387の翌日質問判定追加時に、JavaScriptソースへ改行エスケープ文字列「\\n」がそのまま混入し、構文エラー `Invalid or unexpected token` が発生。ログインボタンのイベント登録を含むメインスクリプト全体が実行されず、パスワード入力後に無反応となっていた。
- 実際の改行へ修正。認証ロジック、暗号化保管庫、既存パスワード、ユーザーデータは変更していない。ログインボタン/Enterキーのイベント接続と日付判定の構文をテスト対象へ追加。
- developmentのみ。CIで修正後の構文・ログイン操作を確認する。iPhone実機ログインはユーザー確認が必要。


## 2026-12-06 — v403：チャットから明示指示で長期記憶へ直接保存
- 「記録して」「保存して」「覚えておいて」などの明示的な指示をチャット送信時に判定し、指定文または直前のユーザー発言を長期記憶へ直接登録。
- この経路はQwen3の起動を必要とせず、オフラインでも端末内の暗号化保管庫へ保存。既存の重複判定を使用し、保存済みなら重複追加しない。
- 通常の会話は従来どおり自動で長期記憶へ確定せず、記憶候補として扱う。履歴削除と長期記憶削除は独立。
- source: chat_explicit を付与し、チャットで明示された保存であることを区別。
- developmentのみ。既存の記憶・履歴・暗号化データは変更しない。

## 2026-12-06 — 自律開発エージェント実動作確認
- Workerへ開発資料・既存テスト・自律更新ポリシーを参照コンテキストとして追加。Gemmaのthinkingを無効化し、JSON提案の安定化を図った。Worker unit tests / client tests / background audit は成功。
- development dashboard browser smoke成功。ダッシュボード、3D Avatar Studio、GLB morph export、Avatar Studio v3 human mesh/shared skeletonを確認。
- 実際の改善依頼ではAI提案まで成功したが、Fine-grained PATの書き込み権限不足によりGitHub branch作成がHTTP 403。Draft PR作成は未完了。必要権限は対象リポジトリのみ、Contents Read and write、Pull requests Read and write。PAT更新後に再検証する。
- developmentのみ。自動マージなし。個人データ・暗号化保管庫・履歴・写真・Driveバックアップは変更なし。

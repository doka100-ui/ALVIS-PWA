
## 2026-12-07 追記 — メイン表情切替実装
- `tools/avatar-talking-v2.html` の表情選択をメインアバターに反映する実装へ変更。右下の別プレビューは撤去。
- 発話中は話す表情、終了後はユーザー選択表情へ戻す。
- 現在の表情素材は9分割の顔画像。元の上半身写真と完全一致するか、iPad/iPhone Safariでの表示は未検証。確認後に画角・品質を調整する。

## 2026-12-07 追記 — アバター表情切替
- v418の表示拡大CSSをdevelopmentで取り消し、元のアバター位置・寸法に復帰。
- メインアバター自体の表情切替は未完了。現行の小窓用顔クロップをメイン画像へ重ねる実装は禁止（輪郭・髪のズレを起こすため）。同一画角の全フレーム表情画像を用意し、メイン画像を切り替える方式で実装する。
## 2026-12-07 — 18号表情プレビューを大型画面で見やすく調整（v418）
- 写真ベースおしゃべりページのデスクトップ表示幅を最大1500pxへ拡張し、アバター領域を広げた。縦画面の高さに合わせてフレーム高さも制限し、画面外へはみ出しにくくした。
- 右下の選択表情プレビューを大型画面で最大280pxまで拡大し、余白を確保。スマートフォンでは画面幅に応じて縮小し、画面内に収める。
- 元の18号画像・表情素材・顔/髪/衣装は変更なし。音声・Qwen/Kokoro・チャット・記憶・履歴・同期・バックアップは変更なし。
- Build ID `v418`、Service Worker cache `alvis-cache-v418-integrated`。development branch only。実機の表示確認は未実施。
## 2026-12-07 — ALVIS 18号の表情切替を追加（v417）
- 保存済みの18号表情バリエーション資料から、通常・微笑み・話す・怒り・目を閉じる・驚き・悲しみ・横顔・舌出しの9種類を切り出し、写真ベースおしゃべりページに選択UIを追加。
- 表情は同一資料の顔画像を使用。顔立ち・髪型・衣装をAIで再生成せず、既存の上半身メイン画像は維持。選択した表情を右下の小窓に表示し、発話中は「話す」表情に自動切替、終了後は選択中の表情へ戻す。
- 9種類の表情セレクターは3×3配置。デスクトップ/モバイル対応。
- Build ID `v417`、Service Worker cache `alvis-cache-v417-integrated`。Avatar Studio v3、Qwen/Kokoro、チャット、記憶、履歴、同期、バックアップは変更なし。
- development branch only。静的回帰テストを追加。iPhone/iPad実機での視認性・操作確認は未実施。
## 2026-12-07 — ALVIS 18号写真アバター表示拡大・HUD追加（v416）
- 写真ベースおしゃべりページ `tools/avatar-talking-v2.html` の表示領域を拡大。デスクトップ時のページ幅を980pxから1180px、写真側の列比率を1.1:0.9から1.3:0.7に変更。モバイル側の表示上限を760pxに拡張。
- 保存済みALVIS18プレビュー画像・口パク表情画像のデータ自体は変更せず、顔/髪/衣装の再描画なし。フレーム比率のみ少し横方向へ広げ、元画像をトリミングし過ぎない構成を維持。
- ALVIS / AVATAR 18、SYSTEM ONLINEのHUDチップ、細いホログラム輪郭、音声状態に合わせた波形表示を追加。音声再生中は波形と輪郭の光量が上がる。
- Build ID `v416`、Service Worker cache `alvis-cache-v416-integrated`。Avatar Studio v3、Qwen/Kokoro、チャット、記憶、履歴、同期、暗号化バックアップは変更なし。
- 回帰テストに拡大表示とHUDの静的チェックを追加。development branch only。iPhone/iPad実機での最終視認性確認は未実施。
## 2026-12-07 — 18号写真ベースおしゃべりモードをALVISへ試験統合（v415）
- Avatar Studio v3は現行の3D制作入口として維持。別方式の比較用に、写真ベースおしゃべり試作v2を `tools/avatar-talking-v2.html` として独立配置し、統合アプリのアバターモードから開けるリンクを追加。
- 元画像は保管済み「ALVISプレビュー2倍版」の同じ画像データを使用。話している間も上半身全体の構図を維持し、右下に資料の「話す（口パク）」表情を小さく表示する。顔・髪・服・アクセサリーを描き直さない。
- 音声は端末標準の `SpeechSynthesis`。ブラウザー内で再生し、音声データ/会話/記憶を外部送信しない。これは音声再生に連動した表情表示であり、音素同期の精密な口パクや連続した顔メッシュ変形ではない。
- ALVIS本体のチャット/Qwen/Kokoro/記憶/履歴/IndexedDB/暗号化/Drive/同期/VRM runtimeには接続・変更しない。写真おしゃべりページは独立HTMLで隔離し、3D Studio v3と併存させる。
- Build ID `v415`、Service Worker cache `alvis-cache-v415-integrated`。同一オリジンのページは初回アクセス後に既存Service Workerの通常アセットキャッシュ対象となる。
- Offline-first regression run `47800459542` success（offline-first、dashboard-image、Avatar Studio regressionを含む）。Cloudflare Pages development deploy run `47800459575` success。`https://development.alvis-pwa.pages.dev/index-integrated.html` がBuild ID `v415` を返すことを確認。
- Dashboard preview browser smoke run `47800459585` は実行中。写真おしゃべりページ自体のPlaywright実機相当テスト、およびiPhone/iPad Safari実機での音声再生・ボタン動作は未確認。これらの確認前に完成扱いしない。
- 作業はdevelopment branch only。main/productionとユーザーデータは未変更。

## 2026-12-07 — 「表示をリセット」で髪・服がずれる問題
- 原因: UIラベルは「表示をリセット」なのに、クリック処理が全モーフ入力を0へ戻し、女性/男性モーフと目標体型プリセットまで再適用していた。表示位置のリセット操作が体型形状まで変更しており、髪・服と人体の見た目の相対位置が崩れる要因になっていた。
- 修正: リセット処理をカメラの上半身フレーミングだけに限定。髪型・服装・体型モーフは一切変更しない。ステータス表示にもその仕様を明記。
- 回帰テスト: Avatar Studio prototype tests run `47770126595` success。31 testsのうち全件pass。
- ブラウザ実機相当の確認 run `47770126551` は実行中。Cloudflare Pages preview deployに失敗しているため、画面反映と視覚確認はまだ確定扱いしない。
- development branch only。main/production、ALVIS本体の記憶/履歴/暗号化保管庫/Driveバックアップには変更なし。

## 2026-12-07 — 髪を頭部ボーンへ固定する修正
- ユーザー提案に基づき、髪をシーン直下に独立配置する方式から、人体スケルトン内のHead系ボーンを検出して `headBone.attach(hairRoot)` で親子付けする方式へ変更。Object3D.attachで既存ワールド位置を保ったまま頭部ボーン配下に移し、頭の回転・移動に追従させる。
- 旧ボブ用の別髪メッシュ（short04）を頭皮キャップとして重ねる処理を削除。選択した髪型メッシュだけを使う。髪型変更時は現在の親から確実にdetachする。
- デバッグレポートに `hairAttachment` を追加。Headボーンが見つからない場合は未固定を明示し、正常扱いしない。
- 回帰テスト: Avatar Studio prototype tests run `47769423641` success（31 tests）。
- ブラウザ視覚確認はrun `47769423538` 実行中。Headボーンの実名・実際の髪位置と頭皮境界はブラウザ実行レポートで確認するまで確定扱いしない。
- Cloudflare Pages専用デプロイは認証トークン不足で未反映。development branch only。main/productionおよびALVIS本体の記憶・履歴・バックアップには変更なし。

## 2026-12-07 — Avatar Studio v3の読み込み/表示リセットのカメラ範囲修正
- 原因: 「モデルを読み込む」と「表示をリセット」は同じ `frameUpperBody()` を呼んでいたが、水平フレーム幅を人体boundsの76%に縮め、さらに横FOV計算でviewport aspectを最低0.65に固定していた。実際の表示領域より狭い範囲で距離を計算するため、画面比率によって両ボタンとも腕・肩などが切れ、意図した構図にならなかった。
- 修正: 水平フレーム幅を人体全幅の112%に拡大し、横FOVは実際の `camera.aspect` を使って計算。読み込みとリセットは従来どおり同じ決定的な上半身フレーム関数を共有するため、両操作で同じ構図になる。
- 回帰テスト: 全幅を含むこと、実viewport aspectを使うこと、load/resetの双方が同じ関数を呼ぶことを追加検証。Avatar Studio prototype tests run `47768691947` success（31 tests）。
- ブラウザ視覚検証 run `47768692022` は実行中。専用Cloudflare Pages deploy run `47768612469` は `CLOUDFLARE_PAGES_API_TOKEN` の検証で失敗し、専用デプロイ未実施。視覚確認・公開反映は完了扱いにしない。
- development branch only。main/production、ALVISの記憶/履歴/暗号化保管庫/Driveバックアップ、ユーザーデータは変更しない。



## 2026-12-07 — v3ロールバック後の実画像確認
- development commit `a37bc6881344daef73e28971423d9a5de268e7b4` のブラウザスモーク run `47752257602` は全工程 success。Avatar Studio v3、統合ダッシュボード、スクリーンショットArtifactの生成まで完了。
- Artifact `16029964672` の実画像を確認。頭頂部の人工的なカバーは除去され、前回の帽子状の異常は解消。髪型GLBの元形状を保持している。
- 同じ画像で白トップスの重大な未達を再確認。胸部前面に左右の大きな穴があり、横顔では脇〜背面にも衣服の欠落/フィット不良が見える。現行 `clothing_tshirt.glb` は人体に合っておらず、完成・合格扱いにしない。
- geometry report: body 53 bones / 8 skinned meshes / 92 morphs each。shared rig は引き続き `preflight-only`（実接続なし）。人体ローカル形状変形は20,754 verticesへ反映。これらは構造・操作検証であり、顔の参照一致や服の品質を保証しない。
- 次工程: 既存の `clothing_shirt.glb` / `clothing_dress.glb` を同一カメラ・同一人体で比較し、最も破綻の少ない衣装を確認。いずれも不適合なら、人体/リグ/exportを変えず、適切な衣服メッシュを用意する方法を調査する。体メッシュへの近似変形を安易に再導入しない。
- 作業はdevelopmentのみ。ユーザーデータ、IndexedDB、暗号化保管庫、Driveバックアップ、KV、main/productionは未変更。


## 2026-12-07 — Update camera framing unit test
- The upper-body camera change correctly replaced `frameFullBody()` with `frameUpperBody()`, but the existing unit test still required the legacy function name and caused one stale assertion failure (24/25 tests passed).
- Updated the test to assert the new upper-body framing function and reset behavior. No production code change in this test-only correction.


## 2026-12-07 — Upper-body framing visual proof
- Added a dedicated browser-smoke screenshot `avatar-studio-v3-upper-body-default.png` captured immediately after the model finishes loading and before any camera/view button is pressed. This distinguishes the requested default composition from the existing front/profile diagnostic shots.
- Camera-only change remains in commit 95b84d91; prototype/browser smoke is the verification path. Dedicated Cloudflare Pages deployment is still blocked because GitHub Actions secret CLOUDFLARE_PAGES_API_TOKEN is absent; browser preview smoke can verify only the currently served development alias until the deployment credential is supplied.


## 2026-12-07 — Avatar Studio v3 upper-body default framing
- User requested the model be framed from the upper body; feet do not need to be visible.
- Replaced the automatic full-body fit with an upper-body fit centered around approximately the upper 72% of the body bounds. Head, shoulders, chest, and waist are prioritized; feet are intentionally outside the default composition.
- Default camera, reset, upper-body button, and front/three-quarter/profile/back reference views now use the closer upper-body framing. Face close-up remains available.
- This is a camera-only adjustment: no mesh, morph, rig, outfit, export, or user data changed. Verify browser screenshots on the deployed development preview before declaring visual result confirmed.


## 2026-12-07 — Scalp-cover scale refinement
- The visual proof from run 47745833516 showed the initial full-sphere crown insert was helmet-like and hid the eyes. The follow-up hemisphere code passed prototype tests but has not yet been visually deployed/verified because the dedicated Pages deploy still lacks CLOUDFLARE_PAGES_API_TOKEN.
- Refine the hemisphere to radius 0.075m and shallow vertical scale 0.6, positioning its lower rim near the top of the head (body max Y - 0.039) rather than down over the forehead. This is a cautious geometry experiment, not a verified final fix.
- Keep the body, face morphs, rig, outfit assets, exports, and user data untouched. Verify with fresh front/profile screenshots before further geometry changes.


## 2026-12-07 — v3 visual artifact review and scalp-cover correction
- Run 47745833516 deployed commit 813a24d successfully. Avatar Studio v3 geometry/morph/skeleton-preflight browser test passed. Dashboard smoke failed separately in WebKit because the outer orbital ring C animation timing check returned no matching animation; Chromium checks and vault login tests passed. All 9 visual/JSON artifacts uploaded (artifact 16027782232).
- Inspected actual v3 screenshots. First scalp-cover implementation is visibly wrong: full sphere appears as a large cap/helmet over the forehead and hides the eyes. Do not keep that implementation. Replace with an upper hemisphere only, move it down to the crown, and use double-sided hair material; verify screenshot before accepting. Hair long01 remains not yet close enough to reference. White top asset still has severe clipping/holes around bust/underarms; do not mark outfit as fixed.
- Continue visual work only on development. Preserve body mesh, morphs, skeleton, exports, user data. No claim of visual success until new screenshots confirm both eyes visible and no scalp patch/helmet effect.


## 2026-12-07 — Avatar Studio v3の頭頂部カバー・アクセサリー縮小・視覚証拠の保存改善
- 最新の既存ブラウザ成果物（run 47744471932）を実画像で確認。long01は顔の両目を見せられる一方、頭頂部の肌色ドームが露出し、フープピアスが大きすぎる。白トップスGLBは肩〜胸の形状が人体と合わず、胸部を覆い切れていない。これは現状の品質問題として扱い、完成扱いにしない。
- v3の髪読み込み時、人体メッシュの頭頂Y座標から位置を求める小さなブロンドのスカルプカバーを追加。髪色変更にも追従する。耳飾りのトーラス半径を0.016mから0.009m、チューブ径を0.0022mから0.0015mへ縮小。
- ブラウザスモークでは、白トップスのメッシュ検証がスクリーンショット取得より前に失敗し、髪型比較画像や寸法JSONが一切保存されない問題を修正。正面/横顔/各髪型/寸法JSONを先に保存し、最後に服装検証を行う。服装不良は引き続きテスト失敗として検出するが、原因調査用の視覚証拠はArtifactに残す。
- 変更対象はdevelopmentのみ。頭部/人体メッシュ、顔モーフ、リグ、GLB/VRM export、ALVIS既存機能・端末データは変更しない。実画像で頭頂部カバーとピアス縮小の結果を確認するまで改善完了とはしない。
## 2026-12-07 — Avatar Studio v3を最新版の正式入口に統一（v414）
- 最新版の基準は `tools/avatar-studio-v3.html`。旧 `tools/avatar-studio.html` はv2の旧試作として扱い、今後のAvatar開発・見た目確認・引き継ぎではv3を必ず優先する。
- ALVIS統合画面の「3Dアバターを制作・調整」リンクが旧v2を開いていたため、v3へ変更し、表示にもv3を明記。
- アプリBuild IDをv414、Service Worker cacheを `alvis-cache-v414-integrated` へ更新。旧キャッシュによりv2リンクが残る問題を避ける。
- v3専用テストに統合画面リンク検査を追加し、dashboard/offline-firstテストの期待Build IDもv414へ更新。
- 変更対象はdevelopmentのみ。v2ファイル自体、v3のモデル・IndexedDB、ALVISの記憶/履歴/Drive/暗号化データは変更しない。配信・CI結果は別途確認する。

## 2026-12-07 — 承認済み学習の安全境界テストを追加
- v413の会話反映ロジックを継続検証。selectRelevantLearnings は従来どおり status === "approved" のみを選択することを明示的にテストし、pending / rejected の公開学習候補がQwen3の会話コンテキストへ混入しない回帰テストを追加。
- 先行テストでテスト変数名の重複が見つかったため修正し、再実行で解消を確認。
- Offline-first regression checks run 47728548401: success（offline-first、元号年齢計算、Google Drive adapter、Avatar Studio tests、dashboard image）。
- ALVIS background autonomy audit run 47728548404: success（development-only source inventory、安全性・Workerテスト）。
- ブラウザー検証 run 47728062974: success（dashboard、3D Avatar Studio、GLB morph export、Avatar Studio v3 human mesh/shared skeleton）。
- アプリコード・build IDは変更なし（v413）。main/productionおよびユーザーの暗号化データは未変更。

## 2026-12-07 — 承認済み学習の会話反映コンテキストを改善（v413）
- 原因: 承認済み学習をQwen3へ渡す直前に、複数候補の結合テキストを420文字で一律切り詰めていた。外部公開学習Workerの構造化データ（summary/findings/sourceWorkerRecord）を活かせず、重要な主張や出典が途中で欠落する可能性があった。
- 修正: 外部公開学習は保存済みの構造化データから要約・最大4件の主張・確信度を優先して会話用に整形し、出典URLと回答内引用番号を維持する。承認済み学習コンテキストは最大760文字で安全に組み立て、切り詰めが必要な場合は「続きは学習メモで確認」と明示する。候補の承認状態や暗号化保管庫内の本文は変更しない。
- 安全性: `selectRelevantLearnings` は従来どおり `status==="approved"` の項目だけを選択。関連性の基準と最大3件の選択を維持。外部公開情報は未検証参考情報として出典を付ける。
- 回帰テスト: 構造化要約・findings・出典URL・引用番号の保持、760文字上限、切り詰め時の案内、旧420文字一律切り詰めの撤去を追加検証。Offline-first regression run `47727912630` success、dashboard-image job success、background autonomy audit run `47727912672` success。
- アプリ/Service Workerを `v413` / `alvis-cache-v413-integrated` に更新し、古いキャッシュ済みHTMLが残る問題を避ける。
- Pages preview deployment run `47727850243` の専用API経由デプロイはCloudflare Pages API token validationで失敗（GitHub Actions Secret `CLOUDFLARE_PAGES_API_TOKEN` 未設定）。ただし、その後のDashboard preview smoke run `47727912587` の「Wait for the current development build to deploy」がsuccess。Workflowはdevelopmentソースから期待build `v413` を読み、`https://development.alvis-pwa.pages.dev/index-integrated.html` が同じbuildを返すまで確認するため、開発版URLでv413配信を確認済み。専用APIデプロイWorkflowをgreenにするには引き続きPages API tokenが必要。ブラウザー回帰テストは実行中。
- 既存の端末内暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップ、Cloudflare KV学習結果は読み書きしていない。main/productionは変更なし。development only。

## 2026-12-07 — Worker自身による公開ソース・GitHubミラーの実接続テスト成功
- Workerに認証付き `/source-check` を追加。`alvis-handoff` の新しい公開要約URLをCloudflare Worker自身から取得し、実測3,787 bytes、上限49,152 bytes以内、`withinLimit=true` を確認。GitHub Actions run `47720335743` success。AI推論は未実行、AI quota消費なし。
- 同じWorkflowで `/status-mirror-test` を実行し、Worker自身からGitHub Contents APIへprobeファイルを作成。HTTP 200、`ok=true`、`status=published`。GitHub Actions側のContents read/write権限probeもsuccess。Worker Secret `GITHUB_STATUS_TOKEN` は設定済み。
- Workflow終了時に一時 `MANUAL_RUN_TOKEN` を削除。GitHub probeファイルも削除済み。`MANUAL_RUN_TOKEN` を恒久設定しない。これらの診断ルートは一時トークンが存在するときだけ使用可能。
- Worker deployment run `47720311046` success、unit tests run `47720311019` success、source-check追加後のtests run `47720322785` success、background audit run `47720311193` success。GitHub APIへの明示User-Agentを含むWorkerコードをdevelopmentへデプロイ済み。
- 現在の確認済み結果: 09:00 JSTのscheduled runはsuccess（前節参照）。source-fetchのサイズ超過原因もライブsource-checkで修正確認。GitHubミラー関数の書き込みもno-AI probeで確認。次のCronで実際のscheduled start/completionが本番ステータスファイルへ自動反映されるかを最終確認する。

## 2026-12-07 — 09:00定期学習成功・GitHubミラー復旧確認
- Live Worker healthで09:00 JSTのCronを確認: `2026-12-07T00:00:46.871Z`開始、`00:00:55.922Z`完了。status=`success`、topicId=`alvis-autonomy`、resultCount=1、model=`@cf/google/gemma-4-26b-a4b-it`、stage=`completed`。定期実行の実成功であり、手動実行ではない。
- ただし、この実行のGitHub status mirrorは `publish_failed`。旧実装ではHTTP statusが保存されておらず、正確な旧失敗原因は未確定。GitHub fine-grained tokenのContents read/writeはGitHub Actionsから作成・削除プローブを行い成功確認。
- 修正: GitHub APIリクエストに明示的な `User-Agent: ALVIS-Public-Learning/1.0` を追加。`statusMirror` には安全なHTTP statusと分類理由（401/403/409等）を保存するように変更。
- Workerの同じミラー関数を使う認証付き `/status-mirror-test` を追加。AI推論を一切実行せず、Worker自身からGitHubへ一時ファイルを作成・削除する検証を実施。Workflow run `47720023521` success、HTTP 200、`{ok:true,status:published}`。一時 `MANUAL_RUN_TOKEN` は必ず削除済み。プローブファイルも削除済み。
- Worker deployment run `47719984341` success。GitHub token write permission probe、Worker secret設定、Worker deploy、health checkすべてsuccess。Worker codeのUnit tests run `47719984290` success、background audit run `47719984364` success。
- `docs/runtime/public-learning-status.json` は09:00の実行結果をlive Worker healthから手動照合して掲載。自動ミラーが成功した記録ではない。今回のno-inference probeでミラー関数のGitHub書き込みが成功したため、次のCronで自動ミラーを確認する。
- 以前の `alvis-handoff` source-fetch失敗は、旧 `docs/HANDOFF.md` が約76KBで48KiB上限超過したことが原因。小型公開資料 `docs/runtime/public-learning-context.md` へ変更済み。09:00成功はcursor上 `alvis-autonomy` の調査であり、新しいhandoff要約ソース自体のCron実行は未確認。
- すべてdevelopment branch only。既存KV学習結果、個人の暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

## 2026-12-07 — 定期学習の開始ハートビートと巨大ソースの修正
- 原因特定: 03:00 JST相当の直近Cron記録は `source-fetch` 失敗、sourceId=`alvis-handoff`。`docs/HANDOFF.md` は約76,342文字でWorkerの `MAX_SOURCE_BYTES=48 KiB` を超過しており、`readBoundedText` が拒否していた。
- 修正: 公開学習用の要約資料 `docs/runtime/public-learning-context.md` を新設（3,787文字）。Workerの `alvis-handoff` ソースをこの小型資料へ変更し、引き継ぎ全文を直接取得しない。テストも新URLへ更新。
- 監視改善: scheduled実行開始直後に `running / started` をGitHubへミラーし、完了時に `success / completed` または `error / stage` で上書きする。実行開始の証拠と、完了結果を分離して確認できる。手動実行はミラーしない。
- CI: heartbeatテスト run `47719232268` success、background audit run `47719232287` success。ソース要約変更後のWorker tests run `47719421614` success、background audit run `47719421607` success。Runtime verification run `47719337488` success。
- Deploy: run `47719417982` success。GitHub status secret設定、Cloudflare Worker deploy、health checkの全step success。Worker Version ID `52abbad8-7cca-44f2-9c10-d47e745b78d8`、Cron `0 */6 * * *`。deployment logで登録を確認。
- 現在の定期学習結果: 最後に確認できた記録は source-fetch失敗。新しい小型ソースを使ったCron実行はまだ未確認。初期状態ファイル `docs/runtime/public-learning-status.json` に原因と修正内容、次回確認待ちを記録済み。デプロイ成功を学習成功とは扱わない。
- development branch only。main/production、KV内の既存学習結果、暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

## 2026-12-07 — 定期学習結果の可視化・監視経路を有効化
- Workerの定期実行成功・失敗時に、非機密スナップショットをGitHub Contents APIで `docs/runtime/public-learning-status.json` へdevelopment branch限定で公開する実装を追加。
- GitHub Actions Secret `ALVIS_AGENT_GITHUB_TOKEN` をWorker Secret `GITHUB_STATUS_TOKEN` として登録するデプロイを実行。deploy run `47717144144` attempt 2 success。GitHub status mirror secret設定、Cloudflare Worker deploy、デプロイ後 `/health` 検証の全step success。Worker Version ID `db0e04a9-1ed4-479f-b115-b8123ca5660f`。Cron `0 */6 * * *` の登録をログで確認。
- GitHub Connectorから結果ファイルを即時取得できるよう、初期状態ファイルをdevelopmentに作成（commit `7e5b3a1df00c00ef569abdfa512cc36b95f9f3c5`）。現在の状態は `armed`、`lastScheduledRun=null`。これは監視経路の準備完了を示すだけで、定期学習成功を示さない。
- 次回以降、Cloudflare Cronの実行完了時にWorkerが同じファイルを成功/失敗とstageで更新する。手動実行は定期実行記録に混ぜない。
- 監視ファイルが作成されていることをGitHub Connectorで再取得して確認済み。次の実Cron更新はまだ未確認。
- main/production、既存KV学習結果、暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。development only。

## 2026-12-07 — 定期学習の成功表示と手動実行の混同を修正
- v412の状態表示に不具合があり、定期実行記録 `lastScheduledRun` が存在しない場合に、手動実行を示す `lastRun` へフォールバックしていた。これにより手動成功が定期学習成功に見える可能性があった。
- 修正: 定期学習の表示は `lastScheduledRun` のみを使用。記録がなければ「定期学習の実行記録なし／成功未確認」と表示し、手動実行の結果は別表示に分離。
- 回帰テストを追加し、手動実行を定期実行として扱わないこと、記録欠落時に未確認と表示することを検証する。
- この修正は表示の誤判定を防ぐものであり、Cloudflare WorkerのライブCron結果をChatGPT側から直接取得できる監視経路の問題は未解決。実際の定期学習成功はWorkerの実記録で確認するまで報告しない。
- development branch only。Worker/KV/Cronおよび既存のユーザーデータは変更しない。

## 2026-12-06 — v412 ログイン時のバックグラウンド学習自動取り込み
- ALVISを閉じている間はCloudflare Worker Cron（6時間ごと）が公開資料を調査し、AI生成結果を公開専用KVへpending候補として保存する既存構成を維持。
- v412では、ALVIS保管庫のロック解除を検知すると、Workerの状態・定期実行履歴・pending結果を自動取得し、既存の暗号化保管庫へ未承認候補として保存する。従来の手動取得ボタンも維持。
- 自動取得はログイン後の一度だけ。ロック時はセッション世代を進め、応答が遅れて到着しても取り込みを中止する。オフライン時はローカル機能を妨げず、手動再確認も可能。
- **自動承認・既存長期記憶への自動昇格・Qwenモデル重みの更新は行わない。** 候補を会話で使うにはユーザー承認が必要。WebLLMのQwen3-4Bはブラウザ内で重みを安全にオンライン再学習する仕組みではないため、現段階の成長は「クラウド調査→端末への候補同期→承認済み知識の参照」で実現する。
- UI build/cache v412。Worker/Cron/KV、既存同期、暗号化保管庫の形式、長期記憶/会話履歴/写真/Driveバックアップは変更しない。development only。
- 未確認: iOS実機での自動取得動作、および次回Cloudflare Cronの実行結果。CIの回帰テストで自動取得トリガー・pending維持・scheduledRun優先を検証する。

## 2026-12-06 — 公開学習Workerの失敗時ソースローテーション改善
- 調査で確認した点: Cloudflare公式モデルカタログで `@cf/google/gemma-4-26b-a4b-it` は現行モデルとして掲載され、Workers Freeで利用可能なモデルとして案内されている。よって根拠なくモデルを変更しない。出典: Cloudflare Workers AI model docs / pricing docs。
- Workerの失敗時にsource cursorを進めないため、特定公開URLの取得失敗が起きると、6時間ごとに同じURLを繰り返し失敗し続ける可能性があった。
- 修正: `source-fetch` 段階で失敗した場合のみ、公開ソースのcursorを次へ進める。AI推論・予算制限・出力検証などの失敗では同じソースを保持し、AI側の一時障害で学習テーマを無駄に飛ばさない。
- 回帰テスト追加: source-fetch失敗でcursorが進むこと、AI inference失敗ではcursorを維持すること。Worker test run `47644581567` success、background autonomy audit `47644581555` success。
- Worker修正commit `103d1f3430c379c0e4104f623fbf1ad0e72d5be7`、テストcommit `4c3ea6fe1eaaea7a9d92a3e07c5b4e958c46c2ec`。Worker deploy run `47644569423` success。Cloudflare Workerの新バージョンへ反映済み。
- この修正は失敗したソースで永久停止する問題を防ぐもので、AI推論失敗の根本原因を確定・解消したとはまだ言えない。次のCron実行の `stage` を確認し、AI推論/出力/取得のどこが原因かに応じて追加修正する。
- development only。既存KVの学習結果・履歴を削除していない。main/production、暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更なし。

## 2026-12-06 — 公開学習Workerのライブ失敗検出と診断版再デプロイ
- GitHub Actions runtime health run `47644134550` でCloudflare Workerのライブ `/health` を確認。Worker応答、公開専用データ分類、Cron `0 */6 * * *`、公開ソース13件は正常。ただし直近2回（2026-12-06 00:00 UTC / 06:00 UTC）は `error`、結果0件、旧Workerの記録は `stage=unknown`。最新失敗時刻は `2026-12-06T06:00:47.127Z`。
- health workflowをWorkerソース変更時にも実行するよう拡張し、失敗時にstageを明示するよう変更。commit `92fafcf52c6ad57a7317d71dcea9ad0d30ba9976`。
- v406で追加済みの固定・非機密failure stage診断を含むWorkerを再デプロイ。commit `17b2158477852f6ea2ad006d53aa6d7521d3408e`、deploy run `47644215995` success、Worker Version ID `14447740-188f-4417-adf0-84e41dd51609`。ログでKV `540fecbd6d7c4c5bb8737163d91727de`、Workers AI binding、Cron `0 */6 * * *` を再確認。
- Worker tests run `47644215934` success、background autonomy audit `47644215956` success。health run `47644215980` はデプロイ直後に実行され、前回Cronの古い失敗記録を読んだためfailure。新診断コードで次回Cron（12:00 UTC予定）の結果を取得し、実際の失敗段階または成功を確認する必要がある。再デプロイだけで学習成功とは扱わない。
- 既存の学習履歴/KV結果を削除・初期化していない。Worker/KVは公開学習専用。development branch only。main/production、ローカル暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更なし。

## 2026-12-06 — v409 公開学習Worker取得時の data 未定義を修正
- ユーザー報告 `Can't find variable: data` を調査。原因は公開学習結果を取得する後続の独立module scriptが、先行module script内だけで宣言された `let data` を直接参照していたこと。ES module間ではlexical scopeが共有されないため、SafariでReferenceErrorになる。
- 修正: 暗号化保管庫の `data` 自体をwindowへ公開せず、先行module内に限定API `window.importPublicLearningRecords(records)` を追加。この関数だけが既存の `data.learnings` を更新し、未承認pendingとして保存・描画する。後続moduleは関数を呼ぶだけに変更し、`data` の直接参照を撤去。ロック中の取込を拒否し、重複ID/100件上限/承認フローを維持。
- build v409、Service Worker cache `alvis-cache-v409-integrated`。回帰テストにmodule境界のwindow API利用と後続module内の裸の `data` 参照0件を追加。既存暗号化保管庫、記憶/履歴、写真、Drive、同期形式は変更なし。
- 修正コミット: HTML `5d89526a804d4d8e8b953dce3dec52f0af017b43`、build bump `e138c98773a9a631ef7b1b644790afe5d0499b20`、Service Worker `40964c681d1a177bc5c101fb071bd6ce6248adb2`。テスト更新後のOffline-first regression run `47629295853` はoffline-first / dashboard-image両job success、background autonomy audit run `47629295808` success。Dashboard preview browser smoke run `47629295788` は開発版デプロイ待機success、`Verify the deployed ALVIS dashboard` success。残りのAvatar Studio関連検証は実行中。iOS Safari実機での確認は未実施。
- development branch only。main/production、Worker/KV/Cron、既存ユーザーデータは変更なし。

## 2026-12-06 — v408 publicLearningWorkerRunHistoryの直接参照を完全撤去
- v407でもSafariで `Can't find variable: publicLearningWorkerRunHistory` が再発したとの報告。原因候補を狭め、module間window bridgeのgetter/setter方式を廃止。
- `index-integrated.html` は履歴を `window.publicLearningWorkerRunHistory` のみに保持し、描画側もwindowプロパティのみ参照。HTML全体の静的検査で裸の識別子参照0件を確認。
- build v408、Service Worker cache `alvis-cache-v408-integrated`。回帰テストをwindow-only仕様へ変更。run `47628372411` offline-first / dashboard-image両job success。background autonomy audit run `47628372445` success。
- browser smoke run `47628372408` は実行中。v408の開発プレビュー上でのブラウザ実動作確認は完了後に追記する。
- development branch only。ユーザーのローカル記憶/履歴/暗号化バックアップ/写真/Driveは触れていない。

## 2026-12-06 — v407 公開学習履歴のモジュールスコープ修正
- ユーザー報告 `Can't find variable: publicLearningWorkerRunHistory` を調査。学習履歴の状態/描画関数は最初のmodule script内、Worker取得処理は後続の別module script内にあり、ES module間のlexical scopeが分離されていた。
- 最初のmodule scriptに `window.publicLearningWorkerRunHistory` の限定getter/setter bridgeと `window.renderPublicLearningHistory` を公開。Worker取得側は `window` 経由で履歴を更新して描画する。undefined時も空配列に正規化。
- app build/cache v407。Service Worker cacheは `alvis-cache-v407-integrated`。公開学習Worker URL、KV、Cron、AI binding、既存の暗号化保管庫/長期記憶/履歴/写真/Driveバックアップは変更なし。
- 回帰テストを追加し、古いv406固定アサーションをv407へ更新。Offline-first regression checks run `47627994661`（commit `4fabf00bfab86941f17b015eff943cdcd28a3929`）のdashboard-image / offline-first両job success。
- Cloudflare Pages直接デプロイworkflow run `47627898036` は既存 `CLOUDFLARE_API_TOKEN` でHTTP 403 / code 10000 Authentication error。Pages配信は未確認。Cloudflare PagesのGit連携deployment/ALIAS確認が必要。Dashboard preview browser smoke run `47627943873` はv407のHTML/Service Workerを含むcommit `0048c5b9cb681b6fc32a1925efd51d40da1fca20` を対象に実行。`Verify the deployed ALVIS dashboard` stepはsuccess（v407画面の配信確認済み）。同workflowのAvatar Studio追加検証は継続中。
- developmentのみ。main/production、本番Worker、個人データ、IndexedDB、長期記憶、会話履歴、写真、暗号化保管庫、Driveバックアップは変更しない。

## 2026-12-06 — v406 公開学習Cron失敗の診断対応
- Live health workflow run `47625242713` でCloudflare Worker `/health` を実際に取得。Workerは稼働し、Cron `0 */6 * * *`、公開ソース13件を返したが、直近実行2回（2026-12-06 00:00 UTC / 06:00 UTC）はどちらも `error`、結果0件。最新は `2026-12-06T06:00:47.127Z`。旧履歴には原因の詳細が保存されていない。
- Worker deploy run `47564418706` は成功。KV `540fecbd6d7c4c5bb8737163d91727de` とAI bindingは確認済み。Cron登録・Worker起動は成功しているが、学習処理が失敗している。
- v406で失敗段階を `configuration` / `kv-read` / `budget-check` / `source-fetch` / `ai-inference` / `ai-output` / `kv-write` の固定値で記録するコードを追加。元エラー文・個人データは保存しない。/healthは `diagnosticsVersion:1` と安全なstageのみ返す。
- ALVISの学習履歴表示を失敗ステージ対応に更新。Workerテスト run `47625350446` success、background audit `47625350558` success、offline-first `47625382764` success。
- **ライブWorkerへのv406再デプロイは未完了**。deploy run `47625350489` が Cloudflare API `Authentication error [code:10000]` で失敗。Wranglerはトークン関連アカウントとして `b7fb99fc9fd5c9a427696317ace263c2` を表示。GitHub Secret `CLOUDFLARE_AUTONOMY_API_TOKEN` の有効性・Workers Scripts:Edit権限と、`CLOUDFLARE_ACCOUNT_ID` がそのトークンの対象アカウントと一致するかを確認する必要がある。トークン値はチャットへ貼らない。
- Workerの再デプロイ成功後、次の6時間Cron実行履歴で原因ステージを確認する。旧2件の失敗原因は遡及できない。
- v406。developmentのみ。main/production、既存保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

## 2026-12-06 — v405 公開学習Worker接続先の自動設定・Cronデプロイ確認
- 成長計画の「アプリ終了中の公開学習」に、実デプロイ先 `https://alvis-public-learning.dokodemodoa100.workers.dev` を初期設定。既存のlocalStorage保存URLがある場合はそちらを優先。
- Cloudflare Worker deploy run `47564418706` success。ログで `env.RESULTS` がKV `540fecbd6d7c4c5bb8737163d91727de` に接続、Workers AI binding有効、Worker `alvis-public-learning` のデプロイ成功、Cron `0 */6 * * *` 登録を確認。Worker Version ID `19336cda-8e7a-45c2-bfca-689cfb010dfb`。
- 対応するWorker test run `47564418836` success。background audit run `47564418669` success（これはコード・安全性テストであり、Cloudflare AI学習の実行成功を意味しない）。
- Cloudflare Workerの実際の `/health` `lastRun` / `recentRuns` はこの環境から直接取得できなかったため、Cronが実行済みか・AI学習が成功したかは未確認。ALVIS成長計画の「クラウド学習結果を取得」で確認する。
- GitHub Actionsのscheduleトリガーはリポジトリのdefault branch `main` に存在するworkflowのみ定期実行対象となる。開発ルール上mainは変更しない。Cloudflare WorkerのCronはCloudflare側に独立して登録済みなので、GitHub scheduleとは別に動作する。
- build/cache v405。developmentのみ。既存の保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

# 最優先：ALVISの3段階緊急復旧ルール（2026-12-06）

ALVIS本体・復旧ページの両方が使えない場合も、ユーザーがChatGPTへ戻れる限りGitHubから復旧作業を再開する。詳細は [docs/RECOVERY.md](RECOVERY.md) を必ず参照。

1. **ALVIS本体**：アプリ内診断・自己復旧を優先。
2. **独立復旧ページ**：ログイン不能時は https://development.alvis-pwa.pages.dev/recovery/ 。ALVISのログイン/Qwen/チャットに依存しない。確認後にALVISの `/service-worker.js` だけを解除し、`alvis-cache-*` だけを削除する。他アプリのService Workerは対象外。復旧ページにはChatGPT向け復旧依頼文のコピー機能とGitHub上の手順リンクがある。
3. **ChatGPTからGitHubを直接修復**：復旧ページも開けない場合、ChatGPTのGitHubコネクターで `doka100-ui/ALVIS-PWA` の `development` を直接調査・修正し、CIとCloudflare development previewを確認する。GitHub/Cloudflare接続が利用不能なら、可能な作業と未完了事項を明示して手動手順を案内する。

**絶対条件**
- `development` のみ。 `main` / production / 本番Workerはユーザーの明示許可なしに変更しない。
- localStorage / IndexedDB / 暗号化保管庫 / 長期記憶 / 会話履歴 / 写真保管庫 / Driveバックアップを削除・初期化しない。
- 全データ削除やサイトデータ全消去を復旧手段にしない。キャッシュ修復はService Workerと `alvis-cache-*` に限定。
- APIキー/PAT/パスワード/復号鍵をチャットへ貼らせない。必要な秘密情報はGitHub/Cloudflare Secretsへ直接設定。
- 無料枠を維持し、有料化・課金設定をしない。
- 修正・CI・Pages配信・実機確認を区別し、未確認を完了と報告しない。
- Cloudflare Pagesの障害時はGitHub上の修正まで。配信復旧を完了したと報告しない。

**URL正本**
- ALVIS development: https://development.alvis-pwa.pages.dev/index-integrated.html
- 独立復旧ページ: https://development.alvis-pwa.pages.dev/recovery/
- 固定履歴版v403: https://b052500b.alvis-pwa.pages.dev/index-integrated.html （古い固定配信。最新とは限らない）
- GitHub development: https://github.com/doka100-ui/ALVIS-PWA/tree/development

注意：復旧ページもCloudflare Pages上にあるため、Cloudflare全体の障害時は使えない。その場合の第3段階はChatGPT/GitHub接続を使う。すべての外部サービス・ネットワークが同時に停止した場合の遠隔復旧は保証できない。


## 次の開発優先：ALVISチャット連携・自律開発エージェント
- Worker本体: `agents/alvis-development-agent/worker.js`。URL: https://alvis-development-agent.dokodemodoa100.workers.dev 。デプロイ済み。最新デプロイ run `47620547305` success。health検証で `baseBranch=development`、`mode=draft-pr-only`、AI/GitHub設定済み、無認証POST `/improve` が401を返すことを確認。
- 成長計画に「ALVIS 自律開発エージェント」パネルを追加。client `assets/alvis-development-agent-client.mjs`。依頼文だけを送信し、会話履歴・長期記憶・写真・暗号化保管庫は送信しない。APIキーは画面の一時入力のみで保存せず、ロック・ページ終了時に消去。実行中fetchも中止する。
- Workerの許可範囲は既存 `docs/*.md` 更新と新規 `tests/*.test.mjs` 作成のみ。アプリ本体、Worker、設定、既存テスト、認証/暗号化/同期/記憶/バックアップはAIから変更不可。すべて `development` 向けDraft PR。自動マージなし。
- Workerの参照コンテキストを拡張し、HANDOFF、開発エージェント設定資料、Worker本体、既存Workerテスト、自律更新ポリシーと同テストを読み込んでから提案する。参照資料は未信頼データとして扱う。
- Gemma 4はJSON生成を安定させるため `chat_template_kwargs.enable_thinking=false` を指定。Workers AIの応答は `response` とChat Completionsの `choices[0].message.content` の両方を受け付ける。公式Gemma 4利用例もthinking無効化を案内: https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/ 。
- APIキーのCR/LFをGitHub ActionsからWorker Secretへ登録する前に除去。値をログへ出さない。
- Agent Worker tests run `47620547300` success。Agent deploy run `47620547305` success。Dashboard preview browser smoke run `47619475606` success（Chromium/WebKit、3D Avatar Studio描画、GLB morph export、Avatar Studio v3 mesh/skeleton）。
- **実際のDraft PR作成は未完了。** E2E run `47620489668` は `POST /repos/doka100-ui/ALVIS-PWA/git/refs` でHTTP 403 `Resource not accessible by personal access token`。WorkerがGitHubの参照ファイルを読めているため、PATの読み取りは通るがブランチ作成の書き込み権限が不足。GitHub Fine-grained PAT `ALVIS_AGENT_GITHUB_TOKEN` のRepository permissionsで `Contents: Read and write` を確認・修正する。必要権限は対象リポジトリ `doka100-ui/ALVIS-PWA` のみ、Contents Read and write、Pull requests Read and write、Metadata Read。GitHub公式表では `POST /git/refs` にwrite権限が必要。
- 403発生時点でブランチ/PRは作成されていないことを確認。既存 `alvis-agent/*` ブランチなし。PAT権限修正後、E2E jobを再実行し、テスト専用Draft PRの作成とCIを確認する。
- Cloudflare PagesのAPI直接デプロイworkflowは既存Pages用 `CLOUDFLARE_API_TOKEN` がHTTP 403 / code 10000で失敗する。ただしGit連携によるdevelopment aliasはv404を配信し、Dashboard smokeで検証済み。iOS実機表示は未確認。
- 開発対象は `development` のみ。main/production、本番Worker、保管庫/履歴/写真/Driveバックアップは変更しない。無料枠を維持。
---

## v402 — 6時間ごとのAI定期学習履歴を追加
- Workerは成功・失敗の安全な実行記録を最大40件KVへ保存し、/healthで公開。
- 成功時は調査テーマ、実行時刻、Gemma 4モデル、公開結果1件を表示。失敗は学習結果なしとして区別。
- 成功記録はAI推論と公開結果の保存が完了した場合のみ。個人データは記録・送信しない。
- 成長計画の「ALVISの学習履歴」に定期学習欄を追加。状態取得ボタンで更新。
- developmentのみ。Workers AI無料枠とWorker Freeを維持。

## v401 — iOS Safariパスワード自動入力を復旧
- ログイン欄をネイティブ `input type="password"` に戻し、`autocomplete="current-password"` を指定。Safari/iCloudキーチェーンが保存済みログイン情報を認識できるようにする。
- ChatGPT等のiOS内蔵WebViewでは既知のFace ID自動入力クラッシュを避けるため `autocomplete="off"` に切り替える。通常Safariの自動入力は維持。
- 認証処理は従来どおり `.value` を読み取る。PBKDF2/AES-GCM、暗号化保管庫、保存済みデータ形式は変更しない。
- build/cache ID v401。developmentのみ。実機でSafariの自動入力と内蔵WebViewの安定性確認が必要。

## v400 — ALVIS学習履歴
- 成長計画画面に「ALVISの学習履歴」を追加。公開学習・外部AI参考・自律タスクの振り返りで保存した学びを新しい順に表示し、承認済み/確認待ち、記録日時、学習元、内容を確認できる。
- 履歴は既存の暗号化保管庫 `data.learnings` を読み取り表示するだけ。新しい保存先や送信先は追加せず、承認状態・会話への反映ルール・既存データ形式を変更しない。
- app build / Service Worker cache v400。developmentのみ。既存のローカルAI、音声、記憶、同期、バックアップ、Avatarは変更しない。

## v399 iOS自動入力クラッシュ対策：ネイティブ入力要素を廃止
- v398でもChatGPT iOSアプリ内でアクセスコード欄をタップするとFace ID/自動入力が起動してクラッシュするとの実機報告。type=text/autocomplete=offでもiOS/ホストWebView側の自動入力介入が残る可能性。
- ログイン欄をHTML input要素からcontenteditable=trueの単一行textboxへ変更。ネイティブinput/password/autocomplete/nameを使わず、OSパスワード自動入力の対象になりにくい構造にした。
- Object.definePropertyで既存認証処理が使う .value getter/setterを維持。文字は別overlayで黒丸表示。Enter送信、貼り付け、Face ID解除後の値セット、ログイン後のクリアを維持する。PBKDF2/AES-GCM、既存保管庫データ、IndexedDB/localStorage、写真、履歴、Driveバックアップは変更しない。
- build/cache ID v399。developmentのみ。CIで認証回帰を確認後、Cloudflare配信を待って実機確認する。contenteditableでもホストアプリ自体の不具合を完全に制御できる保証はなく、実機で再確認が必要。

## v398 iOSパスワード自動入力の意味的手掛かりを除去
- v397でもChatGPTアプリ内でFace ID/パスワード自動入力を開くとクラッシュするとの報告。v397の入力欄にはtype=text/autocomplete=offに加え、password managerが推測し得るname属性、passwordを示すlabel/placeholder、CSSの-webkit-text-securityが残っていた。
- ログイン欄を意味的に「アクセスコード」の通常text inputへ変更。passwordというid/name/autocomplete/current-password/label/placeholderを除去し、ブラウザ固有のtext-securityも使用しない。
- 入力値そのものはinput.valueに保持し、画面上の黒丸は別overlayで描画。貼り付け・日本語入力・Enter送信・既存のPBKDF2/AES-GCM認証は従来の値をそのまま利用する。暗号化形式、既存パスワード、IndexedDB/localStorage/写真/履歴/Driveバックアップは変更しない。
- build/cache ID v398。developmentのみ。OS自動入力を抑制する設計変更であり、Face ID候補が実機で消えるか・ChatGPTアプリのクラッシュが解消するかはiPhone実機確認が必要。

## v397 iOS自動入力の初期HTML判定を回避
- v396でもChatGPT内蔵ブラウザでクラッシュが再発。原因候補は、HTML初期解析時に type=password/autocomplete=current-password が存在し、DOMContentLoaded後にtype=textへ変更してもiOSが既にパスワード欄として認識していたこと。
- 初期HTMLからログイン欄をtype=text/inputmode=text/autocomplete=offに変更し、CSSのwebkit-text-securityで入力文字を黒丸表示。passwordタイプを後から変更する処理を削除。パスワード値の取得、PBKDF2/AES-GCM認証、保管庫データ形式は不変更。
- Safariを含め初期ログイン欄のOSパスワード自動入力は利用しない設計。手入力ログインを優先。端末実機でFace ID候補が消えるか未確認。
- build/cache ID v397。developmentのみ。main/productionと保存データは変更しない。

## v396 ChatGPT内蔵ブラウザのFace ID自動入力を根本回避
- v394/v395では autocomplete="off" のみで、入力欄が type="password" のまま残っていた。iOSのWKWebView/パスワードマネージャーが autocomplete 指定を無視してFace ID/iCloud Keychainを起動する余地があった。
- ChatGPT/OpenAIを含むiOS内蔵WebViewに限り、ログイン入力欄を type="text" に切り替え、webkitTextSecurity/textSecurityで黒丸表示。autocomplete/autocorrect/autocapitalize/inputmodeを抑制し、name属性も除去。値の取得・既存PBKDF2/AES-GCM認証は従来どおり。Safari通常表示は変更しない。
- build/cache ID v396。通常のパスワード入力と暗号化保管庫のデータ形式は変更なし。実機Face ID起動抑止はユーザー端末での確認が必要。
- developmentのみ。main/productionは変更しない。

## v394 iOS内蔵ブラウザのFace ID自動入力クラッシュ回避\n- iOSのChatGPT等の内蔵WebViewでは、Safari表記を含むUser-AgentでもChatGPT/OpenAIを識別。パスワード欄のiCloud/Face ID自動入力を無効化し、手入力ログインを安定させる。Safari通常表示では従来の `current-password` 自動入力を維持。\n- パスワード欄の `autocomplete` を内蔵WebViewでのみ `off` に変更。パスワード認証、PBKDF2/AES-GCM、保管庫データ、Face IDパスキー登録データは変更しない。\n- build/cache ID v394。静的回帰テスト追加。ChatGPT iOS実機でのクラッシュ解消はユーザー端末での再確認が必要。\n- developmentのみ。main/productionは変更しない。\n\n## v393 ログイン失敗段階の診断
- 認証開始時に進行表示を出し、暗号化機能確認・端末内保管庫確認・パスワード復号・初回保管庫作成・既存データ移行・設定保存・同期設定復元の各段階を内部で識別する。
- 暗号化APIが利用できない場合はSafariの安全なコンテキスト要件を明示。AES-GCMの復号OperationErrorはパスワード不一致/復号不能として区別し、それ以外は失敗段階とエラーを表示。
- build/cache IDをv393へ更新。既存データ形式、保管庫、写真、履歴、Qwenキャッシュ、Driveバックアップには変更なし。
- 実機ログインの成功は未確認。CI/Cloudflare previewの完了待ち。
- developmentのみ。main/productionは変更しない。

## v392 ログインモジュール未起動時の無反応を可視化
- ロック画面の通常scriptに、ログインボタン/Enter操作後に `window.ALVISUnlock` が存在しない場合の診断を追加。モジュールscript自体が読み込まれない・評価されない場合、従来のoptional chainingによる無反応ではなく、画面に起動失敗を表示する。
- ページ読み込み完了時にもログイン入口の存在を確認。パスワード・暗号化保管庫・IndexedDB・写真・履歴には触れない。
- build/cache IDをv392へ更新し、ログインモジュール欠落時の診断表示を回帰テストへ追加。
- これは原因の切り分けを可能にする修正で、Safari/ChatGPT内蔵ブラウザでの実機成功は未確認。
- developmentのみ。main/productionは変更しない。

## v391 ログイン初期化の依存関係をさらに縮小
- メインmoduleの先頭（アプリ状態・暗号鍵関連constの初期化より前）で `window.ALVISUnlock` を公開するよう移動。ログイン入口が後続初期化やGPU診断の実行に依存しないようにした。
- 年齢計算モジュールの静的importを削除し、年齢形式のメッセージを送信した時だけ動的importする。ローカルの年齢計算ファイルの読込失敗がログイン画面全体を停止させる依存を除去。
- Service Worker cache/build IDをv391へ更新し、ログイン入口がメインmoduleの最初の処理であること、年齢計算が遅延読込であることを回帰テストへ追加。
- 暗号化保管庫、localStorage/IndexedDB、Qwenモデルキャッシュ、写真、履歴、Driveバックアップ形式は変更なし。コード上の依存縮小であり、実機Safari/ChatGPT内蔵ブラウザの動作改善は未確認。CIも未確認。
- developmentのみ。main/productionは変更しない。

## v390 CI修正メモ
- v388固定だったdashboard testとログイン入口の旧assertionをv390仕様に更新。
- Playwright smoke testのログイン試験用パスワード表記もv390に統一。
- CIを再実行し、結果を確認する。

## 2026-12-05 — v390 ログイン入口の早期公開・iOS内蔵ブラウザ軽量化
- メインmoduleのDOMヘルパー定義直後にログイン関数をwindowへ公開し、GPU診断・表示初期化など後続セットアップより前に呼び出し口を確保。
- iOSでSafari以外のWebViewを判定し、ALVISの画面構成・操作性は維持したまま、重いCSSアニメーション、backdrop-filter、shadow、HUD粒子・軌道演出を抑制。WebGPUモデルの起動は引き続きユーザー操作時のみ。
- Service Worker cache/build IDをv390へ更新し、早期ログイン公開順と内蔵ブラウザ判定をテストへ追加。
- 既存の暗号化保管庫、localStorage/IndexedDB、Qwenモデルキャッシュ、Driveバックアップ形式は変更なし。実機Safari/ChatGPT内蔵ブラウザとCIの実行結果は未確認。
- developmentのみ。main/productionは変更しない。

## 2026-12-05 — v389 ログイン初期化の独立化・起動エラー表示
- ログインボタン/Enter操作を、巨大な初期化処理の後半にあるイベント登録へ依存させないよう変更。ロック画面の軽量なインラインブリッジから `window.ALVISUnlock` を呼び出し、解除関数定義後すぐに公開する。
- AudioContextの生成・resume失敗が認証を妨げないよう、音声解放を認証try/catch内で独立処理。既存のPBKDF2/AES-GCM形式、localStorage/IndexedDB、同期/バックアップのデータ形式は変更しない。
- ロック画面が表示中にJavaScript例外・未処理Promise拒否・スクリプト読込失敗が発生した場合、エラー概要を画面へ表示する。
- Service Worker cache/build IDをv389へ更新。回帰テストにログインブリッジと、Playwright Chromium/WebKitのパスワード解除確認を追加。CI/Cloudflare Pages実行結果は別途確認する。iOS実機Safari/ChatGPT内蔵ブラウザの実機確認は未実施。
- developmentのみ。main/productionは変更しない。

## 2026-12-05 — v386 ALVIS RESPONSE欄内スクロールへ修正
- v385の実装は履歴をALVIS RESPONSEカードの外に表示しており、ユーザーが求めた「チャット欄そのもののスクロール」になっていなかった。v386でDOMを修正し、`#chatLog` を `#alvisLatestReply` 内へ移動。
- 見た目のALVIS RESPONSEカードを質問・回答両方の会話欄として使用。カードの外枠と入力欄の高さは固定し、内側の会話履歴だけを最大22vhでスクロール。iOS慣性スクロール対応。
- build/cache v386。履歴データ形式、Qwen/Kokoro、写真、記憶、同期、暗号化バックアップは変更なし。
- 静的テストとPlaywrightで「chatLogが実際のALVIS RESPONSEカード内にあること」「内側だけoverflow-y:autoでスクロールできること」を確認するテストを追加。実機iPhone/iPadでのタッチ確認は未実施。
- development only。main/productionは変更しない。

## 2026-12-05 — v385 会話履歴の独立スクロール表示
- `#chatLog` を再表示し、ユーザーの質問とALVISの回答を同じ会話履歴内で確認できるようにした。v174で非表示化されていた履歴表示を解除。
- 会話履歴のみ最大22vhの独立スクロール領域とし、iOS Safariの慣性スクロール/縦方向overscroll制御を追加。チャット外枠・入力欄は会話量に応じて拡張しない。
- 重複する最新回答パネル `#alvisLatestReply` は非表示。既存 `renderChat()` の末尾スクロール処理を利用し、新しい送信後は最新メッセージが見える。
- build/cache v385。履歴データ・保存形式・AI推論・写真/記憶/同期/バックアップ処理は変更なし。静的回帰テスト追加。offline-first regression run 47516817916 success。Playwright smokeはSVG＋アイコン期待値を更新したが、更新後の再実行は未確認。iOS実機でのタッチ操作確認はユーザー確認待ち。最新関連コミット: 9f8de018e3244c3a03204487e13f85ff3f60d359。
- developmentのみ。main/productionは変更していない。

## 2026-12-05 — v381 写真添付ボタンを＋アイコンへ統一\n- チャット入力欄の「📷 写真」横長ボタンを、ChatGPTに近い丸型の「＋」ボタンへ変更。アクセシブルなラベル/説明を維持し、タップで従来のiOS写真ライブラリ/カメラ選択を開く。\n- 写真圧縮、プレビュー/取消、AES-GCM暗号化IndexedDB保存、履歴表示の処理は変更しない。\n- UI静的テストとChromium/WebKitプレビュー smoke に＋表示とアクセシブルラベルの確認を追加。build/cache v381。developmentのみ。\n\n## 2026-12-05 — v380 元号年齢計算エンジン
- `assets/alvis-age-calculator.mjs` を追加。s/h/r略記を昭和/平成/令和へ変換し、日本時間基準で満年齢を決定的に算出。誕生日未到来、当月の日不明、元号境界、無効日付を処理する。
- チャット送信時にQwen3起動条件より先に判定し、該当する年齢入力はAI推論を使わず計算結果を履歴へ保存して回答する。
- `tests/alvis-age-calculator.test.mjs` を追加し、専用CIへ統合。代表ケース `s19.4` は2026-12-05基準で82歳、式は2026−1944−0＝82。
- build/cache v380。既存Qwen/Kokoro、暗号化保管庫、記憶/履歴構造、同期/バックアップ、Avatarは変更しない。iOS実機でのUI動作はCI完了後に確認。

## 2026-12-05 — v379 写真の暗号化長期保管・履歴の選択削除
- チャット写真を専用IndexedDB `ALVIS_PHOTO_VAULT_V1` へ保存。写真バイナリは既存の `cryptoKey`（AES-GCM）で暗号化してから保存し、メインのlocalStorage暗号化JSONにはID/名前/容量/日時のみを持つ。
- 履歴ページに写真保管庫ギャラリー、写真全選択/選択削除を追加。写真単独削除では会話テキストを残し、該当メッセージの画像参照を解除する。
- 履歴一覧に選択チェックボックス、全選択、選択した履歴の一括削除を追加。写真付き履歴を削除した場合は関連写真もIDBから削除する。
- v378の旧形式 `imageDataUrl` 写真は、ログイン時にAES-GCM暗号化してIDBへ自動移行。移行できない写真は旧形式のまま残して消失を避ける。
- 旧バックアップ互換: `photoArchive` がない場合は空配列へ補完。build/cache v379。
- **重要な制限**: 写真本体は現在この端末のIndexedDBにのみ保存。既存のクラウド同期と暗号化JSONバックアップは写真blobを含まないため、別端末復元・端末紛失時の写真復旧は未対応。次工程で写真保管庫専用の暗号化エクスポート/インポートとDrive同期を設計する。メインの会話履歴/記憶は従来通り暗号化保管庫で同期/バックアップ。
- tests: offline-first assertions for AES-GCM IndexedDB, archive metadata, gallery and bulk delete; browser smoke verifies history/archive controls. iOS実機で長期保存・容量/復元を確認する必要あり。

## 2026-12-05 — v378 チャット写真添付
- チャットコンポーザーへ写真選択ボタンとプレビュー/取り消しを追加。iOSの `accept=image/*` ファイルピッカーを利用し、写真ライブラリ/カメラから選択できる。
- 元画像12MB上限、端末内JPEG変換、長辺1280px以下、1枚400KB以下。data URLはJPEG/base64の形式・長さを検査してから履歴へ格納。
- 画像本体は既存の暗号化保管庫へ保存し、会話履歴の最新4枚だけ保持。古い写真本体は除去し、テキスト履歴は残す。既存の暗号化同期が有効なら保管庫全体が暗号化された状態で同期対象となる。
- 現行Qwen3-4Bは画像非対応。写真添付時は画像を理解したと偽らず、受信/保存と画像認識未対応を明示して即時応答する。写真の内容理解には別途ローカルVisionモデルが必要。
- 変更は `index-integrated.html`, `assets/alvis-app.css`, `service-worker.js`。build/cache v378。既存の暗号化方式・記憶/履歴構造・バックアップは維持。
- CIでオフライン回帰テストとChromium/WebKitプレビューを実行して確認する。実機iPhone/iPadでのカメラ/写真ピッカー動作はユーザー端末で最終確認が必要。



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
## 2026-12-05 — Avatar Studio v3 最新ブラウザ検証・現物画像確認
- development HEAD `95d7b5bd2248b044a6157fb2799043f2f71a12b2`。Avatar Studio prototype tests run `47457032212` completed/success（20件）。Dashboard preview browser smoke run `47457035738` completed/success。
- Browser smokeはCloudflare Pagesの当該commit previewへ実アクセスし、Chromium/WebKitのALVIS表示、iPhone幅WebKit、offline reload、Avatar Studio描画、GLB morph export/runtime import、v3人体メッシュを検証。
- v3の実測: Body 14,517頂点、8 SkinnedMesh各53 bones/92 morphs、女性macro有効、細身macro weight_min 0.35、height_tall 0.1575、proportions_ideal 0.25。局所プリセット shoulders -0.30 / waist -0.72 / hips -0.30 / thighs -0.32 / calves -0.24。局所変形の最大頂点変位0.10524、ウエストスライダー操作後0.11903。これはコード上の頂点変位確認であり、実寸170cm/50kgへの校正や造形品質の保証ではない。
- CI artifact `15904833954` の `avatar-studio-v3-human-mesh.png` を実際に目視。全身表示と細身シルエットは描画されるが、まだ静止Aポーズの素体で、ユーザーが求める完成したモデル体型/自然な胸・胴体の造形とは差が残る。よって「体型完成」とは扱わず、次工程は人体形状の改善を継続。ユーザー端末での同一表示は未確認。
- 直近のCI失敗は旧期待値（shoulders -0.12 / waist -0.48）と新プリセット値の不一致。テスト期待値のみ現行設定へ同期し、最新のunit/browser CIが成功。人体メッシュ本体はこのテスト修正で変更していない。
- ユーザー提供 `blonde_woman_black_bikini_blue_eyes.glb` は約80MB、座位、26 mesh、skinning/animationなし。立ち姿勢の現行素体へそのまま差し替えない。外部アップロード/変換/公開はしていない。
- 最新変更はdevelopmentのみ。ALVIS本体v377、既存Avatar Studio、記憶/履歴/Drive/暗号化バックアップは変更なし。

## 2026-12-05 — Avatar Studio v3 衣装の体型追従を追加
- ユーザー依頼により独立試作 `tools/avatar-studio-v3.html` のみを更新。人体の局所シルエット（肩・胸まわり・ウエスト・ヒップ・太もも・ふくらはぎ）を変更したとき、試着用白トップスも人体メッシュの座標系へ変換して同じ滑らかな幅変形を適用する処理を追加。
- 衣装geometryは専用cloneと基準頂点を保持し、操作のたびに基準頂点から再計算。元GLB/キャッシュを破壊せず、変形の累積を防止。服なし表示は従来どおり初期状態として維持。
- 変更commit: 4aba187a1b8a130f706241b38ffabdbbf48900be。developmentのみ。ALVIS本体v377、既存Avatar Studio、記憶/履歴/Drive/暗号化バックアップには変更なし。
- この変更はコード上の追従処理追加であり、白トップスの見た目が完全にフィットすることは未確認。次にAvatar Studio v3のCIスクリーンショットと実機iPad/iPhoneで、胸/脇/腰の貫通・浮きを確認する。問題が残る場合は衣装専用のフィット/再生成が必要。アップロードされた76MB GLBは未導入（骨格/アニメーションなしのため現時点では置換素材にしない）。

## 2026-12-04 — Avatar Studio v3 ブラウザ検証完了・次工程
- development HEAD `db94a679fe5c8d580a1fb01eed78a6156faa8f92` のPreview Browser Smoke run `47320036219` がsuccess。Playwright/Chromium/WebKitでALVISダッシュボード、iPhone WebKit初期画面、Avatar Studio、v3人型メッシュ、共通スケルトン/GLBモーフ出力を検証。v3診断ではBodyメッシュ14,517頂点、初期プリセットの最大頂点変位0.0403、ウエスト操作後0.0663。描画エラーなし。
- 成果物 `alvis-dashboard-preview-db94a679fe5c8d580a1fb01eed78a6156faa8f92`（artifact ID `15833885752`）の `avatar-studio-v3-human-mesh.png` を実見。正面全身は連続した人体メッシュで、以前の衣装穴による錯視は除去。細身方向の変形は実際に反映されている。ただし170cm/50kgの実寸再現を確認したものではなく、顔/前髪の見え方と胸・胴体の自然さ、衣装フィットは未完成。
- 白トップスは独立GLBで人体モーフに追従しないため、体型評価用の初期表示は服なしのまま維持。次工程は衣装メッシュを人体の局所変形に追従させる方法を検証し、失敗時は服の作り直し/別衣装を検討する。顔髪の調整は衣装・体型と分けて進める。
- ALVIS本体v377、既存Avatar Studio、記憶/履歴/Drive/暗号化バックアップは変更なし。developmentのみ。実機iPad/iPhoneでの確認は未実施。
 
## 2026-12-04 — Avatar Studio v3 実描画を見た後の体型確認修正
- CIスクリーンショットを実際に確認。前回の「白トップス」表示では衣装が人体モーフに追従せず、胸の皮膚が衣装の穴から露出して見えるため、服が体型評価を妨げていた。単純な反映漏れではなく、衣装メッシュと人体の形状不一致が視覚品質の大きな原因。
- 体型確認を優先し、初期衣装を「服なし（体型確認用）」へ変更。白トップスは試着オプションとして残し、人体に完全フィット済みではない旨をUIに明記。
- 目標プリセットを少し細身方向へ調整（weight -0.35、waist -0.48、hips -0.12、thighs -0.10）。実寸170cm/50kgへの校正ではない。
- 診断APIに基準頂点からの最大変位量を追加。Playwrightで初期プリセットによる実頂点変位、ウエストスライダー操作による実ジオメトリ変化をアサートするよう強化。スクリーンショットは衣装なしの全身を取得。
- HTML commit `b0108901dcf1fafe3ee2927db0fce1159b2437fe`、ブラウザテストcommit `2ea770649c5b7343782db65cfc9b1f048992c3c8`。最新CIの結果と画像は未確認。実機iPad/iPhoneの描画も未確認。
- ALVIS本体v377、既存Avatar Studio、記憶/履歴/Drive/暗号化バックアップは変更なし。developmentのみ。次はCIの新しい裸身メッシュ画像と頂点変位テストを確認し、形状がまだ不自然なら変形方法を再設計する。

## 2026-12-04 — v3 体型変形が無効だった原因と修正
- ユーザー指摘どおり体型が変化していなかった。コード監査で `applyLocalBodyShapes()` が意図的に無効化され、プリセット側の局所形状値も空オブジェクトだったことを確認。従来はmacro morphのスライダー表示だけで、肩/胸/ウエスト/ヒップ/太もも/ふくらはぎの直接変形は実行されていなかった。
- 修正: 最大頂点数のSkinnedMeshを選び、元geometryをcloneして専用基準頂点を保持。Y位置に沿うGaussian region weightで肩・胸まわり・ウエスト・ヒップ・太もも・ふくらはぎの幅を再計算し、頂点法線/BoundingSphereを更新。変形は毎回元頂点から再計算するため操作を繰り返しても累積しない。基準geometry/ユーザーデータは破壊しない。
- 6部位の独立スライダーを追加し、初期プリセットは肩-0.12、ウエスト-0.28、ヒップ-0.08、太もも-0.12、ふくらはぎ-0.08、胸まわり0。170cm/50kgの実寸校正は未完了。骨格サイドカーoffset/共有skeleton rebindingは引き続き停止。
- HTML commit `e61a76974c3074bac4731d959cbc388d2d118228`、テストcommit `8ed82f481d2e2de20477d8311faf1020bd5313e8`。Avatar Studio prototype tests run `47318531399` completed/success。Browser smoke run `47318531761` は同commitのPages deployment待ち/実ブラウザ確認中。
- まだ視覚的な体型改善を完成扱いにしない。ブラウザスクリーンショットとdebug reportで変形対象mesh名/頂点数/表示状態を確認する。ALVIS本体v377、既存アバター、記憶/履歴/Drive/バックアップは変更なし。developmentのみ。

## 2026-12-04 — v3 全身フレーミング/衣装の回帰テスト修正
- Avatar Studio prototype testsで、状態表示から `骨格補正:停止中` の明示文字列が欠けたため既存診断テストが1件失敗。ステータス文へ診断状態を復元し、専用テストで全18件成功。
- 追加テストで全身BoundingBoxベースのカメラ調整、白トップスGLB、服装切替を検査。run `47317794886` completed/success。
- Browser smoke run `47317795007` は対象commitのCloudflare Pages配信待ち。実ブラウザ画像の確認はまだ未完了。
- 最新機能変更: `3def62831cc3ead65a84bc225c588cca6e74eb64`（HTML）、`6044b2131e9ef3b767af0809a9e5c5baadd82255`（テスト）。developmentのみ。本体v377とユーザーデータに変更なし。

## 2026-12-04 — Avatar Studio v3 全身表示と白トップス
- CIで取得したv3人体メッシュ画像を確認。GLBの読み込み/WebGL描画は成功しているが、従来の固定カメラでは頭部〜胴体中心になり、全身が画面に収まらないことを確認。
- bodyRootの実測BoundingBoxとカメラFOV/ステージaspectから距離・注視点を計算する全身自動フレーミングを追加。リセットも全身表示へ戻す。
- CC0のCharacterCreator生成衣装 `clothing_tshirt.glb` を追加し、白いトップスを初期衣装として選択可能にした。服装なしとの切替も可能。衣装は独立メッシュで、体型モーフとの完全な追従/フィットは未検証のため、今後のCI画像で確認する。
- 変更コミット: `8745d4ed400fef0382253c9c5f28c00343f769ce`。Avatar Studio専用ページのみ。ALVIS本体v377、既存Avatar Studio、IndexedDBの記憶/履歴/Drive/バックアップは変更なし。developmentのみ。
- GitHub Actions: browser smoke run `47317637767` と prototype tests run `47317637599` が開始。完了後に衣装/全身フレーミングのスクリーンショットとテスト結果を確認する。まだ視覚的な完成とは判断しない。

## 2026-12-04 — Avatar Studio v3 実モーフ反映の検証強化
- v3のブラウザCIがHTTP/GLB/WebGL描画だけでなく、女性ベース・細身・身長・全身比率の各モーフが実際にGLBへ反映されているか診断できるよう変更。現在の実測では8スキニングメッシュ全て53ボーン/92モーフ、GLB初期ウェイト736個をリセットしている。
- 診断APIに主要モーフの実ウェイトを追加し、CIでfemale有効/male無効、細身/身長/比率モーフ有効、胸部モーフ初期0、体型スライダー操作でGLBモーフ値が変わることをアサートする。
- これは形状の視覚的な正常性を証明するものではない。次のCIで実モーフ反映を検証し、スクリーンショットを保存。胸・胴体の見た目は実機/画像で別途確認が必要。
- ALVIS本体v377と記憶/履歴/Driveデータは変更なし。developmentのみ。

## 2026-12-04 — Avatar Studio v3 診断コードの構文エラー修正
- v3のブラウザCIで `Unexpected token '}'` が発生し、3D初期化前に停止することを確認。原因は `window.__ALVIS_AVATAR_DEBUG__` の `getReport` アロー関数で戻り値オブジェクトを閉じる括弧 `)` が欠けていたこと。括弧を修正し、developmentへ反映。
- 直前のCIではALVIS本体のChromium/WebKit表示、オフライン再読み込み、既存Avatar StudioのVRM生成/読込は成功。v3の形状自体はまだ未検証。次は再デプロイ後にv3のGLBロード、WebGL描画、モーフ反映、スクリーンショットを確認する。
- ALVIS本体v377、既存アバター、IndexedDBの記憶/履歴/Driveデータは変更なし。developmentのみ。

## 2026-12-04 — Avatar Studio v3 GLB初期モーフ値の初期化
- ユーザー実機画像では骨格補正停止後も同じ胸/胴体の破綻が継続。GLTFLoaderがGLB内の初期morph weightsをmeshごとに適用するため、ロード直後に全meshのmorphTargetInfluencesを0へ初期化していなかった点を追加調査。listMorphs開始時に全メッシュの作者設定初期ウェイトをゼロ化し、その後gender_female=1/gender_male=0と細身プリセットを適用するよう修正。初期化数を診断レポートに記録。ブラウザ実機表示はCI再実行待ちで、修復成功は未確認。

## 2026-12-04 — Avatar Studio v3 胸・胴体崩れの切り分け修正\n- ユーザー実機スクリーンショットで胸部の分離/貫通状の破綻と胴体の段差を再確認。前回追加した共通Skeleton再バインドとjoints sidecar補正は、正しい表示を確認できていないため一旦停止。独立GLTFメッシュは各自の元Skeleton/BindMatrixを保持し、元のモーフだけで基準形状を検証する。\n- 初期プリセットを穏やかな全身値（weight -0.20 / muscle -0.08 / height +0.35 / proportions +0.25）へ戻し、胸部モーフは全て0から開始。胸部形状が正常なことを確認してから個別に戻す。\n- ステータスに骨格補正停止中と表示。170cm/50kgは実寸校正前の目標値として扱う。実機での修復確認はまだ未完了。ALVIS本体v377、記憶/履歴/Drive/既存アバターは変更なし。developmentのみ。\n\n
## 2026-12-04 — Avatar Studio v3 骨格診断と実ブラウザ検証
- 共通骨格接続を安全化。骨名の正規化照合を追加し、skinIndex全件の妥当性を事前検証してから再マッピングするよう変更。失敗メッシュ名・骨数・スキニングメッシュ数を診断表示。
- ブラウザから読み込み結果を取得する開発専用診断口を追加。v3専用Playwrightスモークテストを新設し、実際のGLB読み込み、共通骨格接続、WebGL描画、スクリーンショット取得をCIで検証するよう設定。
- CIはデプロイ後のCloudflare preview URLで実行。実機iPad/iPhoneでの見た目確認は引き続き未完了。ALVIS本体、記憶、履歴、Driveデータは変更なし。developmentのみ。

## 2026-12-04 — Avatar Studio v3 全身メッシュの共通骨格化
- 実機スクリーンショットで胸・胴体のメッシュが崩れていることを確認。原因候補として、GLTFLoaderがスキニングメッシュごとに別Skeletonを生成する一方、既存処理はBodyメッシュの骨格だけをjoints sidecarで更新していた点を特定。
- Bodyの骨格を基準に、各スキニングメッシュのskinIndexをbone nameで再マッピングし、共通Skeletonへbindする処理を追加。これにより顔・胴体・四肢などが同じ骨格オフセットを受ける設計へ変更。
- 読み込み完了ステータスに共通骨格へ接続できたメッシュ数と未接続数を表示。静的回帰テストを追加。
- 実機描画の修復確認は未実施。未接続メッシュが残る場合はログ表示を確認して個別対応する。ALVIS本体v377、既存Avatar Studio、記憶/履歴/Driveデータは変更なし。developmentのみ。

## 2026-12-04 — 18号モデル体型の骨格追従と細身プリセット修正
- ユーザーから「何も変わっていない、モデル体型で」と指摘。前版は身長モーフの値が小さく、さらにGLBの人体モーフに対応する骨位置オフセット sidecar（base_body.joints.json）を読み込んでいなかったため、メッシュだけ変形して骨格が追従しない可能性があった。
- v3でCC0生成アセットの joints sidecar を専用IndexedDBキャッシュへ取得し、人体モーフの影響量に応じて53ボーンの位置とbind inverseを再計算する処理を追加。これにより身長・体格・筋肉・性別の人体モーフに骨格を追従させる。sidecar未取得時は従来表示を維持。
- 170cm/50kgの目標プリセットを見直し。weight -0.48、muscle -0.10、height +0.11（元モデル1.66mからのheight_tall最大差分+0.71mに対しpos scale 0.45を適用）、proportions +0.32、胸サイズ+0.12/張り+0.08。身長は概算であり、体重/実寸の保証ではない。
- 実ブラウザ/実機の視覚確認は未実施。静的テストでsidecar取得・骨格補正経路を確認。ALVIS本体v377、既存アバター、ユーザーデータ、記憶/履歴/Driveは変更なし。developmentのみ。
## 2026-12-04 — 18号の胸部形状を人体モーフで修正
- ユーザー指摘: 胸が梅干し状で、全身シルエットも凹凸が強い。原因候補は胸部専用モーフ/組み合わせ補正をUI・ランタイムで未使用だったこと。
- 元GLBの胸部専用モーフを調査し、`breast_cup_min/max`、`breast_firm_min/max`、`bdet_breast_height_*`、`bdet_breast_dist_*`、`bdet_breast_point_*` と胸サイズ×硬さ/筋肉のcorrective morphを追加。胸サイズ/張り/位置/間隔/丸みを独立調整できるようにした。
- 目標プリセットを全身マクロweight -0.08、muscle -0.02、height +0.30、proportions +0.20へ穏やかに変更。胸はsize +0.35、firmness +0.45、位置/間隔/丸みの追加補正は0から開始。標準のMakeHuman胸部モーフのみを使い、独自球体や胸の局所頂点変形は追加しない。
- 既存の女性形状を維持。静的回帰テスト更新。実ブラウザ/実機の視覚確認は未実施。ALVIS本体/ユーザーデータ/記憶/履歴/Driveは変更なし。developmentのみ。
 
## 2026-12-04 — 18号モデル体型の骨格変形を見直し
- ユーザーから「人間離れしている、モデル体型に」と指摘。前回追加した独自の頂点位置スケーリングは、スキニング済みメッシュのbind pose座標を直接変形する方式で、関節/筋肉/胴体のつながりを崩す可能性があるため廃止。
- 部位別の独自スケーリングは無効化し、MakeHumanモデルに含まれる人体マクロモーフを優先。目標プリセットはweight -0.20、muscle -0.08、height +0.35（pos側の上流スケール係数0.45適用）、proportions +0.25。女性形状とweight/muscleのcorrective morphsを維持。
- UIに、独自頂点スケーリングを使わずモデル標準の人体モーフで脚長/全身比率を調整する旨を明記。170cm/50kgは目標ラベルで、モデル全高の実測校正は未実施。
- developmentのみ。ALVIS本体、既存Avatar Studio、IndexedDB、記憶/履歴/Driveは変更なし。静的回帰テスト更新。実機での見た目確認は未実施。
 
## 2026-12-04 — 18号体型を自然なモデル体型へ調整
- ユーザー指摘により、前版の固定ワールドY帯・局所スケールが部位のつながりを不自然にし得る点を修正。
- 局所形状補正を全身メッシュの実測Y範囲に対する正規化高さへ変更。肩/胸/ウエスト/ヒップ/太もも/ふくらはぎ/腕をガウス型の滑らかなプロファイルで補正し、隣接部位との急な段差を抑える。変形量も最大約3.5%に弱めた。
- 目標プリセットを過度な細さから自然な細身へ変更（weight -0.20、muscle -0.08、肩 +0.02、胸 +0.08、ウエスト -0.18、ヒップ +0.06、太もも -0.06、ふくらはぎ -0.03、腕 -0.06）。個別スライダーは維持。
- 参照シートは主に上半身の正面/斜め/側面/背面を示すため、全身寸法は画像から確定できない。170cm/50kgは目標ラベルで、実寸校正済みとはしない。
- developmentのみ。ALVIS本体、IndexedDB、記憶/履歴/Driveは変更なし。静的テスト追加。実ブラウザ・実機の視覚確認は未実施。
 
## 2026-12-04 — 18号 170cm・50kg目標シルエットプリセット
- Avatar Studio v3に「170cm・50kg 目標体型を適用」ボタンを追加し、起動時にも同プリセットを初期適用。
- 全身macroは細身weight -0.35、筋肉 -0.15を基準にし、局所形状は肩幅 -0.25、胸まわり -0.15、ウエスト -0.45、骨盤/ヒップ -0.20、太もも -0.32、ふくらはぎ -0.28、腕 -0.22を初期値に設定。各値はMakeHumanメッシュ上の相対的な形状調整値であり、実寸の部位寸法を意味しない。
- 170cm/50kgは目標体型のラベルであり、現時点でGLBモデル全高を170cmへ物理校正したものではない。BMI約17.3の細身バランスを目指すプリセットとして明示。
- 個別部位スライダーで後から調整可能。既存のALVIS本体v377、既存Avatar Studio、IndexedDBの記憶/履歴/Driveデータには変更なし。developmentのみ。
- v3静的回帰テストにプリセット適用・初期化・校正上の制限説明を追加。実ブラウザ描画・実機での形状評価は未確認。
 
## 2026-12-04 — v3 顔立ち調整を強化
- 体型調整を追加: MakeHuman CC0 macro targetsを使い、体格（weight min/max）、筋肉（muscle min/max）、身長（height short/tall）、全身比率（proportions uncommon/ideal）を双方向スライダー化。女性体型とweight/muscleの組み合わせ補正（corr morph）も反映。身長プラス側は元モデルの+0.71m変化を抑えるため0.45上限（上流CharacterCreator runtimeと同じ設定）。
- 現モデルに独立した腰幅/ウエスト/ヒップ/肩幅の専用ターゲットはないため、現段階は全身macro調整。18号の体型へ正確に一致したとは言えない。次工程で局所体型ターゲットの追加/比較を検討。顔・アクセサリーの配置と体型モーフ時の追従も実機未確認。
- 追加改善: 18号参照に合わせ、CC0 GLB sidecarのhead/neck joint座標を参照して金色フープピアス2個・細いネックレス・首側面バーコードを独立低ポリゴンメッシュで追加。表示/非表示を切替可能。座標はsidecarを基準にした初期配置で、実画面での重なり・左右/前後位置は未確認のためユーザー実機で確認が必要。アクセサリーは頭部スキニングに追従せず固定配置（静止アバター向け試作）。
- MakeHuman生成GLBの顔変形ターゲット仕様を上流の `blender/build_base.py` で確認。顔13カテゴリ（鼻幅/長さ/高さ、顎幅/顎先、頬骨、目サイズ/間隔/目尻角度、唇、口幅、耳、額）は `face_<stem>_decr/incr` の左右対称な対向モーフであることを確認。
- v3 UIを個別の生モーフスライダーから、-1〜+1の双方向スライダーへ変更。負側でdecr、正側でincrのみを有効にする。UI表示は日本語化。
- 初期体型で `gender_female=1` / `gender_male=0` を設定。顔アップ/上半身フレーミングを追加。既存の顔/表情モーフ以外の全身マクロは誤操作を避けて非表示のまま。
- 参照18号にある金髪ボブ/青い瞳の色調整は既存維持。金ピアス/首バーコード/ネックレスは次工程。顔の数値プリセットは実際の見た目を参照画像と比較してから設定し、推測値を固定しない。
- テストに双方向モーフとカメラ切替の回帰チェックを追加。静的CIのみで、GLB実描画/モーフ実機反映/18号との一致は未検証。
- v2とv3は独立。統合アプリv377、既存アバター、記憶/履歴/Driveデータは変更なし。developmentのみ。

## 2026-12-04 — Avatar Studio v3 人間メッシュ試作
- CI: Avatar Studio prototype tests run `47301797161` completed successfully (v2 + v3 static regression checks). This does not test actual GLB network download, browser rendering, offline relaunch, or iPad/iPhone GPU performance.

- v2の数式頭部から切り替えるため、独立ページ `tools/avatar-studio-v3.html` をdevelopmentへ追加。v2は比較用として保持。
- MakeHuman system assets由来のCC0 GLBを読み込む方式。公開元CharacterCreatorの生成アセットについて、ベースボディGLB・髪GLB・肌/目/歯/舌・形状ターゲットはCC0-1.0とLICENSE-NOTES.mdで明記されていることを確認。GPL-3.0-or-laterのCharacterCreatorビルド/ランタイムコードは取り込まず、GLBデータだけを利用する。Three.js r180のGLTFLoaderとBufferGeometryUtilsはMITコードとしてvendorし、既存THREE-LICENSE.txtのMIT通知を維持。
- ベースモデルは約7.2MBの `base_body.glb`。ボディ/顔のモーフターゲットと53ボーンを含む。髪型は別GLBをオンデマンド取得し、bob02を標準に設定。鼻/目/眉/口/頬/顎/表情のモーフをモデル内の辞書から検出して調整UIを生成。
- 初回のみGitHub rawからGLBを取得し、専用IndexedDB `alvis-avatar-assets-v1` に保存。2回目以降は端末キャッシュを利用する設計。初回取得には通信が必要。ALVIS既存IndexedDB/localStorage/Cache API/記憶/履歴/Drive領域には触れない。
- 瞳色/髪色変更、髪型切替、カメラリセットを実装。GLBの見た目・色名の対応はブラウザ実描画で未確認。実機iPad/iPhone性能、オフライン再読込、CORS/IndexedDB永続化、参照18号との一致は未検証。CIは静的回帰チェックのみ。
- 試作URL: https://development.alvis-pwa.pages.dev/tools/avatar-studio-v3.html
- テスト: `tests/avatar-studio-v3.test.mjs` を追加し、既存v2テストと同じworkflowで実行するよう更新。
- ユーザーデータ/既存アバター/統合アプリbuild v377は変更なし。developmentのみ。

## 2026-12-04 — 18号リアル頭部メッシュ方針の再調査（v2の限界を確認）

- ユーザー保管の確定参照画像 `18号_確定ビジュアル参照シート.jpeg` をFiles Libraryから再確認。再アップロード不要。基準は、金髪のあご丈ボブ（分け目・前髪の流れ・後頭部シルエット）、青い瞳、自然な人間比率の顔、金のフープピアス、首側面のバーコード、細い金ネックレス。白いトップス。正面・左右斜め・横顔・背面、通常/微笑み/会話/怒り/閉眼/驚き/悲しみ等の表情を同一人物として保つ。
- v2の手続き生成頭部は数式で作った輪郭と球体パーツが主体であり、参照の顔比率・眼窩・鼻・唇・頬骨・顎・耳・髪束の再現に構造的な限界がある。局所的な座標調整を続けても完成モデルにしない。v2は比較用として残す。
- 次の本命候補はMakeHuman/MPFBのCC0コアメッシュとターゲット/Face Units/Visemes。公式説明ではコアメッシュ・ターゲット・システム素材がCC0で、Face Units 01とVisemes 01/02もCC0。ベースメッシュは共通クアッドトポロジを持つ人間体型で、顔領域を抽出し、顔の形状ターゲットと表情用変形を使う方針。MakeHuman/MPFBのアプリ本体コードライセンス（AGPL/GPL）と、出力アセットのCC0は区別し、アプリ本体コードはALVISへ取り込まない。
- 参照リンク: https://www.makehumancommunity.org/about/license.html / https://static.makehumancommunity.org/assets/assetpacks.html / https://www.makehumancommunity.org/mpfb/faq/build_other_chargen.html
- 比較候補としてGrab3DのCC0女性ベースモデル（Light 152,851 triangles / GLB 4.6 MB / 1K PBR、Full 305,702 triangles / 13 MB / 4K PBR、別rigged GLB 12 MB）を確認。ただしAI生成ベースをBlenderで調整した汎用女性モデルで、18号の顔・髪・アクセサリーの一致や顔表情リグは未確認。直接採用はせず比較候補に留める。URL: https://grab3d.com/models/characters/woman-base-character/
- 今回は外部モデルのバイナリ取得/ライセンスファイル同梱/実機描画確認まで完了していないため、アプリコード・既存アバター・本体build v377・ユーザーデータは変更しない。CI成功・実機確認・リアル頭部完成とは記録しない。
- 次工程: CC0コアメッシュと必要な顔/肌/髪素材を絞り込み、GLBに変換してローカル同梱できる小容量の頭部アセットを作る。顔領域のUV/テクスチャ、眼球/まぶた/歯/口腔、髪、ピアス、バーコードを別管理し、口パク/まばたき/視線の変形を確認。目標は参照モデルシート記載の約120,000 triangles・4K textures・約150 bones・15表情以上だが、iPad/iPhoneでの実測前に性能達成を断言しない。
- 作業ブランチdevelopmentのみ。既存Avatar Studio / ALVIS本体 / IndexedDB / localStorage / 記憶 / 履歴 / Drive / 同期 / バックアップは変更なし。

# ALVIS 現行情報・最優先引き継ぎ (2026-12-04 v377)

## 2026-12-04 — ALVIS Avatar Studio v2 ハイブリッドメッシュ試作
- 既存Avatar Studio / 既存アバターを変更せず、独立ページ `tools/avatar-studio-v2.html` をdevelopmentへ追加。
- 顔は連続したBufferGeometryの一体型メッシュ。目・まぶた・唇・髪束・首・肩は独立メッシュとし、表情/まばたき/顔幅/顔長/目サイズを調整可能。
- 軽量/標準/高精細の3段階メッシュ密度切替、正面/横顔カメラ、GLB試作書き出しを追加。ポリゴン数を画面に表示。
- `tests/avatar-studio-v2.test.mjs` と専用GitHub Actions workflowを追加。run 47300128808 / 47300339460 はいずれもsuccess。CIは静的回帰テストであり、実ブラウザ描画/実機性能の確認ではない。
- 現段階は形状・負荷の方向性を確認する試作。VRM Humanoid骨格、正式なVRM表情規格、実機iPad/iPhone性能、顔の参照一致は未検証。GLB出力はVRM完成版ではない。
- 既存Avatar Studio、ALVIS本体、Service Worker/app build v377、IndexedDB/localStorage、記憶・履歴・同期・バックアップは変更なし。
- 試作URL: https://development.alvis-pwa.pages.dev/tools/avatar-studio-v2.html


## 最新状態（2026-12-04）
- リポジトリ: `doka100-ui/ALVIS-PWA`。作業ブランチは `development` のみ。main/productionは変更禁止。
- development HEADは固定値で記録しない。作業開始・コミット直前にGitHubのdevelopment先端を必ず再取得する。
- 統合アプリbuild ID / Service Worker cache: v377。
- v375でGoogle Drive容量の`limit`欠落時は「上限なし」と表示し、欠落値を0 B扱いしないよう修正。暗号化バックアップ/承認済み公開学習メモの保存成功後に容量を再取得。
- Driveバックアップ一覧を`nextPageToken`対応にし、最大5ページ・500件まで取得。トークン循環/セッション切替/ロック後の古い応答を防止。既存Driveファイルの削除・上書き、OAuth権限拡大、ローカルデータ変更なし。
- Google Drive APIはGoogle Cloud Consoleで有効化済み。ユーザー実機でOAuth接続成功を確認し、ALVISに「接続済み」と表示。Client Secret/Googleパスワードは扱わない。
- v372でDriveアカウント保存容量（Googleアカウント全体/Drive使用量）表示を追加。about.getは既存の最小権限 `drive.file` で呼び出す。Drive adapter unit tests run 47295996660 success。実アカウントでの容量取得は未確認。
- Driveの暗号化バックアップ保存・一覧・手動復元・承認済み公開学習メモ保存はUI実装済みだが、実Google Drive上でのファイル保存/一覧/復元操作は未検証。次はユーザーが暗号化バックアップを新規保存し、一覧に表示されることだけ確認する。復元・削除は行わない。
- v377 Avatar Studio regression run 47298387140 success、offline-first run 47298386315 success、preview browser smoke run 47298386259 success。正面/横顔画像で口元の基準高さ修正を確認。髪・顔全体の自然さは未完成。
- v376でGoogle Drive連携中のロック解除後に接続ボタンを再有効化。v375で追加した容量表示・保存後の更新・最大500件の一覧を維持。
- Cloudflare公開学習Workerはコード/CI/無料枠見積もりまで準備済みだが、Cloudflare API Token・Account ID・KV namespace IDが未設定のため未配置。
- CIはPlaywright環境の検証であり、iPad Pro M1 / iPhone 17 Pro Maxの実機Safari、GPUメモリ、長時間動作は未確認。
- 公開学習Workerの現行見積もり: UTC 6時間ごとに1件（最大4件/日）。Workers AI Free 10,000 Neurons/日に対し、Gemma 4 26B A4B・入力4,200文字・出力320 tokens上限で概算100〜200 Neurons/日。KV書き込み最大12件/日。無料枠超過時に有料化せず停止する設計。実使用量はデプロイ後のCloudflare Dashboardで確認する。
- Cloudflare公開学習WorkerはCloudflare credentials/KV namespace未設定のため未配置。アプリ終了中の自律学習/Drive自動保存はまだ稼働していない。
- 既存IndexedDB/localStorage、Qwen/Kokoro、記憶、履歴、既存モデル、暗号化バックアップ、同期設定を破壊・初期化しない。Drive上の既存ファイルを無断削除/上書きしない。

## v377（2026-12-04）
- v376の描画画像を再確認し、表情更新処理が口元の基準高さを0に戻していた不具合を修正。mouth.position.yに0.10の基準高さを保持し、口パーツ群Z位置を0.02へ調整。
- v376のDrive連携改善とセッション再接続修正は維持。

## v376（2026-12-04）
- v375のDrive容量表示・保存後再取得・最大500件ページネーションを維持し、ロック解除後にDrive接続ボタンを再有効化。
- Driveセッション再開の回帰テストを追加。build IDとService Worker cacheをv376へ統一。

## v375（2026-12-04）
- Google Drive容量表示の上限未設定/欠落値を安全に扱い、バックアップ/公開学習メモ保存後に容量を自動更新。
- バックアップ一覧は最大500件・5ページまでページネーション対応。セッション世代確認とトークン循環ガードを維持。
- Drive API権限`drive.file`、既存ファイル、暗号化データ、ローカル保管庫は変更しない。

## v374（2026-12-04）
- v373の正面/横顔スクリーンショット確認で、口元が顎の下に見える位置ずれが残ったため、口パーツ群をY方向へ0.10上げ、Z方向へ0.08後退。口腔内メッシュの相対位置を維持する。
- v373 Avatar Studio regression run 47296347935 success、offline-first run 47296347941 success、preview browser smoke run 47296347856 completed/success。CI画像では口元の高さ・奥行きが未達と判断し、v374で再調整。
- v372 preview browser smoke run 47296123333 completed/success。Google Drive容量表示はUI/adapter testsまで成功、実アカウントでの容量取得は未確認。

## v376（2026-12-04）
- v375のDrive容量の安全表示、保存後の容量再取得、最大500件のページネーション一覧を維持。
- Drive連携中にALVISをロックすると短命tokenを破棄し、ロック解除後は接続ボタンを再び使えるよう修正。認証は引き続き明示的なユーザー操作で開始。
- Driveセッション再開の回帰テストを追加。build IDとService Worker cacheをv376へ統一。
- 既存Driveファイルの削除/上書き、OAuth scope拡大、ローカル保管庫・記憶・履歴の変更なし。

## v377（2026-12-04）
- v376の正面/横顔スクリーンショットで口元が顎下へ落ちて見える問題を再解析。原因はapplyFaceValues()がmouth.position.yを表情差分だけで代入し、makeFace()で設定した基準高さを毎回0へ戻していたこと。
- mouth.position.yを0.10の基準高さ＋笑顔/悲しみの表情差分に変更。口パーツ群のZ位置も顔面へ合わせて0.02に戻す。口腔内/母音viseme morphは維持。
- v376のGoogle Drive容量表示・最大500件一覧・ロック解除後の再接続修正を維持。既存Driveファイル/ローカルデータは変更しない。
- v376 offline-first run 47297725526 success、preview browser smoke run 47297725651 success。正面/横顔画像の比較からこの口元修正を実施。

## 開発再開時の優先順
1. v377 preview browser smokeとDrive回帰テストを確認し、正面/横顔画像を比較する。口元の位置・髪の自然さを評価し、未達なら局所修正する。
2. Google Driveへ暗号化バックアップを新規保存し、Drive一覧表示を実アカウントで確認する。復元は別途明示承認があるまで行わない。
3. 18号Avatar Studioの顔の参照一致、輪郭、髪の自然さを改善。手続き生成モデルを完成モデルと扱わない。
4. Avatar Studioと本体VRM runtimeの統合、オフライン動作、メモリ/フレーム時間の実機評価を続ける。
5. Cloudflare公開学習Workerは、可能なコード監査・テストを先に行い、ユーザー所有Secrets/KV設定が必要な箇所だけ明確に残す。

> この節とREADMEの現行URLを最優先とする。下記の古い履歴に現れるHEAD/URL/未接続状態を現在情報として再利用しない。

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

## 2026-12-04 — v3 部位別シルエット調整（170cm / 50kg目標）
- ユーザー指定の目標体格は身長170cm・体重50kg（BMI約17.3）。既存の女性macroを維持し、weight_minを軽い細身方向の初期値（-0.35）に設定。
- 肩幅、胸まわり、ウエスト、骨盤/ヒップ、太もも、ふくらはぎ、腕の7領域に局所シルエット調整を追加。SkinnedMeshの基準頂点を保持し、Y高さ帯と左右位置の重みで頂点を変形し、法線を再計算する試作。毎回元頂点から再計算し、連続操作で変形が累積しない構成。
- これらはモデル上の相対調整であり、実寸の人体寸法へ校正したものではない。GLBのSkinnedMesh構造、バインド姿勢、各部位の変形品質、iPad/iPhone実機表示は未確認。必要なら局所変形方式を見直す。
- Resetはmacro/部位別スライダーを中立へ戻す。ALVIS本体v377、既存アバター、記憶/履歴/Drive/バックアップは変更なし。developmentのみ。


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


## 2026-12-05 — 最新版取得テスト修正
- 最新モデル取得後のIndexedDB保存は `cachedPut(key,fresh)` が正しいため、旧実装の `cachedPut(key,data)` を前提としていたテストを修正。さらに「最新版を取得・保存」の状態表示も検証対象に追加。
- テストコードの改行を誤ってリテラル文字列として挿入した問題も修正。修正コミット cf51fea604190dae6416738c7bee5df96d08fa56。
- このコミット時点で新しいAvatar Studio unit test / browser smokeはGitHub Actions待機中。成功を確認するまで合格扱いにしない。見た目の体型改善も未確認。


## 2026-12-05 — v3 シルエット変形量を再調整
- CORS修正後にGLB本体の読み込み成功を確認。初期プリセットの部位別変形が控えめだったため、肩/ウエスト/ヒップ/太もも/ふくらはぎの変形係数を強化し、胸まわりと胸部奥行きの係数は抑制。凹凸や不自然な胸形状を避けながら、細身の輪郭が分かる方向へ調整。
- 胴体と脚のマスク、基準頂点からの再計算、全SkinnedMesh共通変形の構造は維持。服メッシュも同じ係数へ同期。
- commit a13dc3dd62d4cdb7c2a641c267e2f8071657a395。developmentのみ。係数強化はコード反映済みだが、実画面の見た目が改善したかの目視比較はまだ未確認。170cm/50kgの実寸校正も未完了。


## 2026-12-05 — 自律アップデート安全ゲートの初期実装
- アプリ完全終了中の公開研究Workerとは別に、開発版の自動更新候補を評価する純粋関数モジュール `workers/alvis-self-update-policy.mjs` を追加。
- 初期allowlistは `docs/*.md` の小規模更新と、新規 `tests/*.test.mjs` / `*.spec.mjs` の追加のみ。アプリ本体、Service Worker、認証/暗号化/記憶/同期/バックアップ、既存テスト編集、削除、main/production、HEAD不一致、テスト失敗、秘密情報らしき差分、3ファイル/200行超を拒否する。
- 専用テスト `tests/alvis-self-update-policy.test.mjs` を追加し、既存公開学習WorkerテストWorkflowへ組み込んだ。
- これは候補を判定する安全ゲートのみ。GitHubへの自動書き込み、コード生成、定期実行、Cloudflare Worker配置、実際の自動反映は未実装。外部実行権限/Secretsの設定前に有効化しない。
- developmentのみ。既存ALVIS本体/個人データ/Drive/暗号化バックアップに変更なし。


## 2026-12-05 — 自律成長Workerの調査対象をALVIS自身の開発資料へ拡張
- 既存のCloudflare Cron公開学習Workerの固定ソース一覧へ、developmentブランチの `docs/HANDOFF.md` と `docs/GOOGLE_DRIVE_AUTONOMY.md` を追加。
- 6時間ごとの既存スケジュールを使い、Cloudflare公式資料だけでなくALVIS自身の現行構成・未解決課題・オフライン優先設計も順番に調査する。任意URL巡回やユーザーデータ送信は追加していない。
- 公開情報の要約は引き続き `public/pending` として保存し、ユーザー承認前に長期記憶やコードへ反映しない。
- 6ソース分の巡回テストを追加。Workerの自動デプロイにはCloudflare API Token / Account ID / KV IDのGitHub設定が必要で、設定・稼働状態は未確認。iOSアプリ終了中の実行はCloudflare Cron側が担う。
- developmentのみ。アプリ本体、main/production、個人データ、暗号化バックアップは変更なし。

- 2026-12-05追加: 自律アップデート安全ゲートをpolicy v2へ強化。候補には40桁の完全なexpectedHead/observedHead一致を必須化し、HEAD未指定・形式不正・不一致を拒否。テスト判定は`unit`/`test`を単語境界で検出し、成功したテストcheckのみ有効とする（`latest`等の誤一致を防止）。差分行数は整数の明示値または空でないpatchからのみ受け入れ、欠落/小数を拒否。専用テストを追加し、CI run 47488721075 completed/success（全36テスト）。PR時にもpolicy本体・テストがCI対象となるようworkflow pathsを修正。まだ候補生成・GitHub PR作成・自動マージ・Worker定期実行は未実装。
- 2026-12-05追加: 公開学習Workerの固定調査先に自律アップデート安全ポリシー、同ポリシーのテスト、CI workflowを追加。ALVISがアプリ未起動中に自分の安全ゲートとCI構成を定期的に自己点検し、改善実験候補をpendingで記録できるようにした。プロンプトは実装済み/未実装/CI確認済みの区別を要求し、コード変更を実行したと誤報しない制約を追加。Worker/KV未配置のため実稼働は未確認。

## 2026-12-05 — 自然な日本語の継続研究を追加
- 公開学習Workerの固定ソースへ文化庁「公用文作成の考え方」を追加し、調査ソースを11件から12件へ拡張。
- 会話の自然さを評価する観点として、文脈/相手/詳しさへの適合、自然な口語、過剰な敬語・直訳調の回避、結論優先、重複説明/不要な確認質問の抑制、簡潔さと正確さを追加。
- 公用文の原則を会話へそのまま適用せず、読みやすさだけを参考にするようプロンプトで制限。
- 改善提案の許可分野に `japanese-language` を追加。テストでソース巡回・プロンプト・提案分野を検証する。
- これは研究候補の生成強化であり、会話エンジンの自動変更ではない。Worker初回配置とCron稼働はCloudflare設定完了後に確認する。


## 2026-12-05 — 日本語品質の基準化とバックグラウンド回帰テスト
- `docs/JAPANESE_LANGUAGE_QUALITY.md` を追加。ALVISの自然な日本語について、文脈/距離感/簡潔さ/質問/正確さ/誠実さ/反復抑制を評価基準として定義。
- 公開学習Workerの固定ソースは13件。文化庁の読みやすさの指針とALVIS自身の日本語品質基準を6時間ごとの研究対象へ追加。
- GitHub Actionsの6時間ごとのバックグラウンド監査に `tests/offline-first.test.mjs` を組み込み、既存ローカル日本語言語パックの回帰テストもアプリ未起動中に実行する。
- これは品質監査・改善候補の生成であり、Qwenの重みを再学習したり、会話ロジックへ自動反映したりするものではない。Cloudflare Worker/KV/Secretsが未設定の間、公開資料のAI研究Cronは未稼働。GitHub Actionsの定期テストとWorker Cronは別機能。


## v382 引き継ぎ
- `development` のみ更新。`index-integrated.html` の送信ボタン表示を「↑」へ変更し、`ALVIS_APP_BUILD_ID` をv382に更新。
- `assets/alvis-app.css` にモバイル向け強制表示・丸型レイアウトを追加。＋ボタンと↑ボタンを横一列に固定。
- `service-worker.js` のキャッシュ名を `alvis-cache-v382-integrated` に更新。
- 写真選択・プレビュー・既存の送信処理は変更せず、ボタン表示のみ調整。
- GitHub Actions: Offline-first regression checks / run 1482、Dashboard preview browser smoke / run 1104 は現在queued。完了確認前にテスト成功・公開反映済みとは扱わない。


## v384 引き継ぎ
- `development` のみ変更。チャット入力欄の＋・↑を文字グリフからSVGアイコンへ変更し、入力欄と一体化した角丸バーに調整。
- 連続送信を妨げる可能性のある応答ロックをリクエストトークン方式へ変更。ログアウト時にトークンを無効化し、古い非同期応答が新しい会話のロックを解除しない。
- `ALVIS_APP_BUILD_ID` とService Worker cacheはv384。
- CIでオフライン回帰、連続送信・セッション切替、プレビュー表示を確認する。実機iOSでの最終操作確認は未実施。

## 2026-12-05 — v387 チャット履歴スクロールと明日の日付のオフライン送信
- ユーザーが指定した「ALVIS RESPONSEの中の日付回答が表示される枠」を、実際のチャット履歴スクロール領域として修正。親要素の `.display-dock` クラスに依存していたCSS指定を取り除き、チャットページ直下の実際のDOM構造へ適用。外枠の高さをコンパクトに制限し、質問と回答を内側だけ上下スクロールできるようにした。
- 「明日の日付は」のような質問を端末内の日付処理へ追加。Qwen3未起動でも日本時間の翌日を計算して送信・回答できる。
- 既存の履歴形式、暗号化保存、写真添付、モデル推論、メモリは変更なし。Service Worker cacheをv387へ更新。
- developmentのみ。CIとiPhone Safari実機での操作確認はこれから。確認前に修正完了・公開反映済みとは扱わない。

## 2026-12-05 — v388 ログイン不能の構文エラー修正
- v387の翌日質問判定追加時に、JavaScriptソースへ改行エスケープ文字列「\\n」がそのまま混入し、構文エラー `Invalid or unexpected token` が発生。ログインボタンのイベント登録を含むメインスクリプト全体が実行されず、パスワード入力後に無反応となっていた。
- 実際の改行へ修正。認証ロジック、暗号化保管庫、既存パスワード、ユーザーデータは変更していない。ログインボタン/Enterキーのイベント接続と日付判定の構文をテスト対象へ追加。
- developmentのみ。CIで修正後の構文・ログイン操作を確認する。iPhone実機ログインはユーザー確認が必要。


## 2026-12-06 — v403 チャット明示保存コマンド
- チャットで「記録して」「保存して」「覚えておいて」等を明示した場合、指示文に含まれる内容、または単独指示なら直前のユーザー発言を長期記憶へ直接保存する。
- Qwenモデル不要・オフライン対応。保存先は既存の暗号化 data.memories。重複時は追加しない。通常会話は従来どおり候補承認制。
- 履歴削除処理は長期記憶に触れず、両者を独立管理する。
- build v403 / Service Worker cache alvis-cache-v403-integrated。

## 2026-12-06 — 自律開発エージェント実動作検証・PAT権限待ち
- development限定でWorker参照コンテキストを拡張し、HANDOFF/セットアップ/Worker本体/既存Workerテスト/自律更新ポリシー/同テストをAI提案の根拠として渡す。WorkerのJSON応答安定化としてGemmaのthinkingを無効化し、Worker testsで設定を検証。CI run 47620302852 / 47620306150 success、Worker deploy run 47620302840 success、health確認成功。
- 最新development dashboard browser smoke run 47620692868 success。ダッシュボード配信、3D Avatar Studio描画、GLB morph export、Avatar Studio v3 human mesh/shared skeletonを検証。実機iOS表示は未確認。
- E2E workflowから実際のWorkerへ認証付き改善依頼を送信。AI提案生成までは到達したが、GitHub branch作成 POST /repos/doka100-ui/ALVIS-PWA/git/refs がHTTP 403 Resource not accessible by personal access tokenで拒否。Draft PRは作成されていない。認証キー/トークン値はログへ出していない。
- 原因はALVI_AGENT_GITHUB_TOKENに設定されたFine-grained PATの対象リポジトリ選択またはContents権限。GitHub Settings → Developer settings → Fine-grained tokens → 対象PAT → Repository accessがdoka100-ui/ALVIS-PWAのみ、Repository permissionsのContents: Read and write、Pull requests: Read and writeを確認する。変更後、GitHub Actions secret ALVI_AGENT_GITHUB_TOKENを新しい値で更新し、Deploy ALVIS development agentを再実行する。
- E2E taskは秘密文字列の直接記載を避けた断片連結フィクスチャへ変更済み。E2EのShell quotingも修正済み。次はPAT修正後にE2Eを再実行し、test-only Draft PRとPR CIを確認する。
- developmentのみ。main/production、ALVIS個人データ、IndexedDB、長期記憶、履歴、写真、暗号化保管庫、Driveバックアップは変更なし。自動マージなし。


## 2026-12-06 — 公開学習Worker v406診断機能のデプロイ成功
- Cloudflare GitHub Actions Secret `CLOUDFLARE_ACCOUNT_ID` を、実際に `alvis-public-learning` が存在するAccount ID `b7fb99fc9fd5c9a427696317ace263c2` に修正（ユーザー操作）。
- 失敗していたDeploy ALVIS public learning Worker workflow run 47625350489を再実行し、attempt 2 completed/success。developmentブランチのチェックアウト、Deploy Worker工程ともsuccess。
- CloudflareへWorker `alvis-public-learning` を再デプロイ。KV binding `RESULTS`（namespace 540fecbd6d7c4c5bb8737163d91727de）とWorkers AI binding `AI` を確認。Cron `0 */6 * * *` を再登録。新Version ID: `13cdbcaa-849b-4d98-8620-265809232ff7`。Worker URL: https://alvis-public-learning.dokodemodoa100.workers.dev
- v406の安全な失敗ステージ診断コードがCloudflareへ配置された。Worker deployは成功したが、実際の `/health` 応答と次回Cron実行結果は未確認。Workerの自動学習が成功したとはまだ扱わない。
- 次工程: development版ALVISの「アプリ終了中の公開学習」から「クラウド学習結果を取得」を実行し、health診断Version 1 / stageを確認。次の6時間Cron後に失敗stageまたはsuccess/resultCountを確認し、原因特定・改善へ進む。
- developmentのみ。main/production、ALVIS個人データ、IndexedDB、長期記憶、履歴、写真、暗号化保管庫、Driveバックアップは変更なし。

## 2026-12-06 — 公開学習取得エラーの段階診断
- v409で「クラウド学習結果を取得」押下時にSafariから `Can't find variable: data` が報告された。ボタン処理に段階ラベルを追加し、Worker機能読込・稼働状態取得・学習結果取得・学習履歴表示・端末内保存のどの段階で失敗するかを画面へ表示する。
- これは原因特定のための診断追加であり、修正完了ではない。次回の表示で失敗箇所を確定してから該当処理だけ修正する。
- developmentのみ。main/production、暗号化保管庫、IndexedDB、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

## 2026-12-06 — v410段階診断とCI確認
- 公開学習Worker取得ボタンのcatch表示へ段階ラベルを追加。Worker機能読込／稼働状態取得／学習結果取得／学習履歴表示／端末内保存のどこで失敗するかを表示する。build v410、Service Worker cache `alvis-cache-v410-integrated`。
- v410移行に伴いdashboard/offline-first回帰テストの固定期待値をv410へ更新。Offline-first regression checks run 47632343486 completed/success。
- Pages preview deploy run 47632220721はCloudflare API HTTP 403 / code 10000 Authentication errorで失敗。GitHub Secret `CLOUDFLARE_API_TOKEN` の有効性・Account scope・Cloudflare Pages Edit権限を確認するまで、v410はPages previewへ反映済みと扱わない。これはWorker用 `CLOUDFLARE_AUTONOMY_API_TOKEN` とは別Secret。
- 実機Safariでの再確認は未実施。エラー段階が表示されるv410を配信後にボタン操作し、表示された段階名を確認して次の修正箇所を絞る。
- developmentのみ。個人データ、IndexedDB、長期記憶、履歴、写真、暗号化保管庫、Driveバックアップは変更なし。

## 2026-12-06 — Pages配信用トークンの分離
- Pages preview workflowは、Worker用の `CLOUDFLARE_AUTONOMY_API_TOKEN` と区別するため、専用GitHub Actions Secret `CLOUDFLARE_PAGES_API_TOKEN` を使用する。Deploy前にCloudflare `/user/tokens/verify` でactive状態を検証し、非表示のまま権限不足の案内を出す。
- 必要なCloudflare権限: 対象Accountの `Cloudflare Pages: Edit`。Account IDは既存の `CLOUDFLARE_ACCOUNT_ID`（ALVIS Pagesプロジェクトがあるアカウント）を使用。
- 次にユーザー側でGitHub Settings → Secrets and variables → Actionsへ `CLOUDFLARE_PAGES_API_TOKEN` を登録する必要がある。トークン値をチャットへ貼らない。

## 2026-12-06 — v410診断テストとPages Secret確認
- 公開学習取得ボタンに追加した段階診断について、dashboard regression testを追加。Offline-first regression run 47632717073 success、background autonomy audit run 47632716993 success。Dashboard preview browser smoke run 47632717035は確認時点でin_progress。
- background autonomy auditのpathsに `tests/offline-first.test.mjs` を追加。監査が同ファイルの変更でも実行されるよう修正。
- Pages preview workflowを専用Secret `CLOUDFLARE_PAGES_API_TOKEN` に切り替え、Cloudflare token verifyを追加。最新deploy run 47632799275はこのSecretがGitHub Actionsに未登録のためValidate Cloudflare credentialsで停止。これはコードの失敗ではなく、ユーザー側でSecret登録が必要。
- 次の操作: GitHub repo Settings → Secrets and variables → Actions → New repository secret。Name=`CLOUDFLARE_PAGES_API_TOKEN`、Value=Cloudflareで新規作成したAPI token。Token権限は対象Accountの `Cloudflare Pages: Edit`。値はチャットへ貼らない。登録後、Deploy ALVIS Pages development previewを再実行する。
- v410はCI成功だがPages previewへの配信は未完了。実機Safariでの公開学習ボタン操作も未確認。
- developmentのみ。ユーザーデータ、IndexedDB、長期記憶、会話履歴、写真、暗号化保管庫、Driveバックアップは変更なし。


## 2026-12-06 — 公開学習ボタンのブラウザ回帰テスト追加
- `tests/dashboard-preview-smoke.mjs` に、実際の「クラウド学習結果を取得」ボタンを押す統合テストを追加。Cloudflare Worker応答は公開情報だけの固定fixtureで模擬し、health取得→結果取得→端末内の使い捨てテスト保管庫へのpending保存→履歴表示までを検証する。
- テストはChromium/WebKit双方の初回保管庫作成後に実行し、`Can't find variable: data`、ReferenceError、承認前データが承認済みになる問題を検出する。実ユーザーの保管庫・記憶・履歴には触れない。
- commit: `2c043c87677ef22c00af03ee868a33c8b53270d3`（developmentのみ。テストの表示文言assertionも修正）。GitHub Actions runは現時点で未確認のため、テスト成功とは扱わない。Pages preview配信も引き続き `CLOUDFLARE_PAGES_API_TOKEN` 登録待ち。
- main/production、ユーザーのIndexedDB、長期記憶、会話履歴、写真、暗号化保管庫、Driveバックアップは変更なし。


## 2026-12-06 — v411 公開学習履歴の更新不具合を修正
- 実際のDashboard preview browser smoke（run 47637169296）で、公開学習Workerのボタン押下後に履歴表示が空のままになることを検出。失敗は `Can't find variable: data` ではなく、テスト専用Worker応答から保存した候補が `data.learnings` に入った後、別パネル `publicLearningHistoryList` の再描画が呼ばれていないことが原因。
- `importPublicLearningRecords()` は暗号化保存と `renderAll()` を実行するが、公開学習履歴パネルは `renderAll()` の対象外だった。保存成功後に `window.renderPublicLearningHistory?.()` を呼ぶよう修正。候補は引き続き `pending` のまま、承認前に会話へ反映しない。
- Build IDをv411、Service Worker cacheを `alvis-cache-v411-integrated` へ更新。offline-first/dashboardテストの固定バージョン期待値も更新。
- `tests/dashboard-preview-smoke.mjs` はChromium/WebKitで公開学習ボタンを押し、Worker health/resultsを固定fixtureで模擬、暗号化された使い捨てテスト保管庫への保存と「確認待ち」表示まで検証。実ユーザーデータにはアクセスしない。
- `tests/alvis-dashboard.test.mjs` に履歴再描画の回帰assertionを追加。
- Offline-first regression run 47643317563 success、background autonomy audit run 47643317540 success。Dashboard preview browser smoke run 47643317514は確認時点でin_progress（結果待ち）。
- Pages deploy run 47643307447は専用Secret `CLOUDFLARE_PAGES_API_TOKEN` が未登録のため失敗。v411はまだPages previewへ配信されていない。実機Safari確認も未実施。
- developmentのみ。main/production、ユーザーのIndexedDB、長期記憶、会話履歴、写真、暗号化保管庫、Driveバックアップは変更なし。


### v411回帰テストの追加調査
- Dashboard smoke run 47643482491で、Worker mockが実際の公開Workerへ到達しており、Service Worker `allow` の状態ではPlaywrightのpage.routeがService Worker経由リクエストを捕捉できていないことを確認。ログ上は実WorkerのlastRun errorと0件取得だった。
- 公開学習ボタン統合テストだけ `serviceWorkers: "block"` に変更し、テスト用Worker fixtureが確実に適用されるよう修正（commit 0e72aa533a4a9c3234f697ce91134f4c3e6c4116）。通常のオフライン/Service Worker試験は別テストで維持する。
- 新しいDashboard preview browser smoke run 47643597002が実行中。結果確認後にHANDOFFへ反映する。


### v411 実ブラウザ回帰確認の結果（2026-12-06）
- Dashboard preview browser smoke run `47643597002` は **success**。対象commit `0e72aa533a4a9c3234f697ce91134f4c3e6c4116`。
- `Wait for the current development build to deploy` が成功し、`https://development.alvis-pwa.pages.dev/index-integrated.html` が v411 を配信していることを確認。
- `Verify the deployed ALVIS dashboard` が成功。公開学習の取得ボタンをChromium/WebKitで操作し、Worker health/results fixture、候補保存、学習履歴表示、pending（確認待ち）状態、JavaScript uncaught errorなしを検証。
- Avatar StudioのGLB morph exportテストとAvatar Studio v3 human mesh/shared skeletonテストも同じrunでsuccess。スクリーンショットartifact uploadもsuccess。
- これによりv411の開発プレビュー配信と公開学習ボタンのブラウザ回帰テストは確認済み。ただしユーザーの実機iPhone Safariでの手動操作確認は未実施。Cloudflare Pages専用API tokenによる直接deploy workflowは引き続き未登録Secretのため利用不可だが、Cloudflare Pagesのdevelopment aliasはv411を配信している。


## 2026-12-06 — Gemma 4公開学習Workerの応答形式修正
- 実コードを確認したところ、Gemma 4のWorkers AI応答を旧形式の `response` のみで読み取っていた。公式のGemma 4 Chat Completions形式は `choices[0].message.content` であるため、本文が空扱いになり得た。
- `response` と `result.response` の互換性を維持しつつ、`choices[0].message.content` と `result.choices[0].message.content` を読み取るよう修正。
- Gemma 4のJSON応答安定化として `chat_template_kwargs.enable_thinking=false` と `response_format: {type:"json_object"}` を追加。本文が空なら `ai-output` 失敗として記録し、成功扱いの空レコードを保存しない。
- 回帰テスト追加：Gemma 4 choices形式の本文抽出、空応答の失敗扱い、thinking無効化とJSON modeの引数を検証。
- commits: Worker `cde138a33e80462e568a3c7444f822980af00e5b`; tests `5866218fd9bdb5d06a99a1c293a34cc6821adc5d`。
- GitHub Actions: Worker tests run `47645056864` success、追加テストコミットのrun `47645061001` success、background autonomy audit `47645056848` success、Worker deploy run `47645056814` success。
- deployment completed; the next scheduled Cron execution is still needed to verify a real live Workers AI inference. Do not describe runtime learning as successful until `/health` reports a success after this deployment.
- development only. No main/production app changes; no local user data or encrypted vault changed.

## 2026-12-06 — 学習Workerのデプロイ確認とCron監視の競合を修正
- 既存の runtime health workflow は Worker ソースの push と同時に起動し、Worker deploy と並行して旧 Worker の /health を確認していた。直前の6時間Cron結果が古い／失敗のままなら、デプロイ成功直後でも health workflow が誤って失敗する競合を確認。
- health workflow の Worker ソース push 起動を削除し、UTCで6時間ごとの定期監視（Cron本体の20分後）へ変更。手動実行やworkflowファイル変更時は、古いCron記録だけを理由に失敗させず、直近8時間内の実行が失敗している場合は検出。定期監視では直近8時間内の成功を必須化。
- Worker deploy workflow にデプロイ直後の /health 設定確認を追加。Workerの配信・公開専用設定・13ソース・診断バージョンを確認し、Cron実行成功とは分けて判定する。
- これにより「デプロイ確認」と「実際の定期AI推論確認」を分離し、デプロイと監視の競合による誤判定を防ぐ。実際のGemma 4推論・KV保存の成功は、次のCron実行または安全な明示テストで確認するまで未確認。
- developmentのみ。main/production、ユーザーのローカル暗号化記憶・履歴・写真・バックアップは変更しない。

## 2026-12-06 — 公開学習Workerの即時1回実行ルートを追加
- 6時間Cronを待たずに実際の公開ソース取得→Gemma 4推論→KV保存を検証できるよう、POST /run-now を追加。既存のscheduled処理と同じ実行・記録関数を共有し、成功／失敗段階・履歴・ソースカーソルの扱いを共通化。
- /run-now はdevelopmentアプリOriginに限定し、Worker Secret ALVIS_MANUAL_RUN_TOKEN のBearer認証を必須化。GETや無認証は拒否。公開GET APIや通常の同期Workerには変更なし。
- GitHub Actionsに手動専用 Run ALVIS public learning once workflowを追加。初期値は no で、明示的に yes を選択した場合だけ1回実行。GitHub Actions内で256-bitランダムトークンを生成し、Cloudflare Worker Secretへ一時登録→POSTを1回実行→secret bulkでSecretを削除。トークン値をログやリポジトリへ出さない。Worker deployと同じconcurrency groupで競合を防止。
- 実行結果は通常の公開学習候補としてKVにpending保存され、アプリへの取り込みは従来どおりユーザー承認が必要。1日4回・月124回のAI上限を共用し、手動実行でも上限を回避しない。
- 回帰テスト追加：Bearer認証、GET拒否、成功時の履歴・pending保存、workflowのdevelopment限定・opt-in・Secret削除。
- ユーザーの即時操作はGitHub Actionsで Run ALVIS public learning once を開き、Branch=development、run_once=yes で Run workflow を押すだけ。これにより次の6時間Cronを待たずに実推論を検証できる。
- 変更コミット：Worker a482110259d7ff5cf7b2755c0523fbf5753af289、テスト 223d1824fa0234a596df578c875dfd37104ea288、workflow 112de3b586900ec0398478c214d7830525f1fe57、即時実行workflow 89046bad5d44dcfb861528cd979505cddf951112（後続Secret cleanup修正 f52a0f6192b68409102e771a9d8b49b72a1ff693 とcleanup判定修正 112de3b586900ec0398478c214d7830525f1fe57）、テストworkflow 8f3fe81261694f2458c1657567617f046f709e2f。
- 実際のCloudflare上での手動推論はユーザーがworkflowを実行するまで未確認。developmentのみ。main/productionとローカル暗号化記憶・履歴・写真・バックアップは変更しない。


## 2026-12-06 — 公開学習の実推論・KV保存を初回確認
- 公開学習Workerの固定ソースURLにCloudflare Docsの正規URLを採用。さらに固定済み公開ソースの取得でHTTP redirectを拒否していたため、redirect: "follow" に変更。これにより index.md の正規ページ転送を許容する。取得対象URLはコード内の固定13件のみで、ユーザー入力URLを取得する仕組みではない。
- 回帰テストを更新し、転送追従を検証。最終テストrun 47647518729 success、background autonomy audit 47647466925 success。
- Worker deploy run 47647462180 success。新しいWorker endpointのhealth確認もsuccess。
- 一時BearerトークンをGitHub Actions内で生成し、Worker Secret MANUAL_RUN_TOKEN に一時登録して /run-now を1回実行。HTTP 200、応答 {ok:true,status:success,topicId:workers-ai-models,resultCount:1,stage:completed} を確認。実行run 47647518691 success。
- この成功応答は runOneResearchJob が公開資料を取得し、Gemma 4で要約し、結果レコードをKVへputした後に返される。したがって初回の実推論と公開学習候補1件のKV保存を確認済み。候補は privacyClass=public / reviewStatus=pending のままで、ALVISのローカル長期記憶へ自動投入はしない。取り込みにはユーザー承認が必要。
- 実行後のcleanup step success、MANUAL_RUN_TOKEN の削除成功をActionsログで確認。実行用一時設定ファイルも削除済み。次の6時間Cronによる自律実行の継続監視は別途必要。
- 失敗時の原因調査用に、HTTPエラー本文をActionsログへ出す変更も追加。ただしBearerトークンはmaskされ、cleanupされる。
- developmentのみ。main/production、ローカル暗号化記憶・会話履歴・写真・バックアップは変更なし。

- 追加の独立検証workflow run 47647602130 success。Workerの /health と /results を再取得し、KV内に topicId=workers-ai-models の summary付き候補が存在し、privacyClass=public・reviewStatus=pending であること、MANUAL_RUN_TOKEN が削除済みであることを実データで確認。

## 2026-12-06 — Cron実行記録の分離と21:00失敗原因の特定
- Workerの実行履歴を独立取得した結果、2026-12-06 21:00 JSTに相当するUTC 12:00:44.641 / 12:00:46.955の実行記録が存在。両方とも status=error、stage=source-fetch、結果0件。したがって21:00のCloudflare Cronは起動していたが、公開資料取得で失敗しており、成功ではない。
- 21:06 JST相当のUTC 12:06:03.117にもsource-fetch失敗記録あり。旧Workerは手動実行とCron実行の区別を保存していなかったため、この記録の起動元は断定しない。
- UTC 12:08:16.324（21:08 JST）に実推論成功・KV保存成功。直前のWorker修正で固定公開ソースのHTTP redirectをfollowし、Gemma 4応答形式も修正済み。独立検証run 47658589221 successで、pending候補・公開データ区分・一時トークン削除を確認。
- 重要な診断欠陥を修正: 以前は手動 /run-now が state:last-run を上書きし、Cron結果を隠す可能性があった。Cron専用KV state:last-scheduled-run を追加し、/health の lastScheduledRun で手動実行と独立して確認可能にした。実行履歴には trigger=scheduled|manual を追加。旧履歴で起動元が不明な記録は trigger=unknown と表示し、誤ってCron扱いしない。
- 回帰テストで「手動実行後もCron専用記録が変化しない」ことを検証。Worker tests run 47658679405 success、background autonomy audit run 47658679478 success。Worker deploy run 47658679488 は確認時点で進行中。最終デプロイ完了とhealth応答を確認してから反映済みと扱う。
- GitHub Actionsのschedule workflowはdefault branchでのみ定期起動される仕様。development-onlyのルールを守るため、development上のhealth workflowからschedule triggerを削除し、手動/変更時の診断専用とした。実際の定期実行はCloudflare Cron 0 */6 * * * が担い、Worker /health の lastScheduledRun と recentRuns で判定する。GitHub Actionsのhealth workflowをCron実行の証拠として扱わない。
- 次のCloudflare Cronは日本時間03:00予定。新しい専用記録で status=success / stage=completed を確認するまでは、定期自動学習の継続成功を宣言しない。
- development only。既存KVの学習結果・履歴は削除していない。main/production、ローカル暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更なし。
- 追記: Worker deploy run 47658679488 success。修正済みWorkerをCloudflareへ再デプロイし、deploy health checkを通過。Worker tests 47658679405 / background autonomy audit 47658679478 / runtime health 47658725351 はすべてsuccess。
- 専用lastScheduledRunは修正版Workerの次回Cronから記録されるため、デプロイ直後の時点ではnullが正常。既存のrecentRunsには21:00のsource-fetch失敗が残り、消去していない。次回03:00 JSTのCronで専用記録が初めて更新されるかを確認する。
## 2026-12-06 — 公開ソース取得の再試行・診断強化
- 既存のredirect followだけでは、タイムアウト・一時的なHTTP 5xx/429等の失敗を回復できず、source-fetchの詳細も記録されていなかったため追加対策。
- 固定公開ソース取得に最大3回の試行を追加。ネットワーク例外、HTTP 408/429/5xxを対象に短い待機を挟んで再試行し、恒久的な4xxは無駄に再試行しない。1回のfetchは12秒でタイムアウト。
- リダイレクト後の最終URLをHTTPSかつ固定ホスト許可リスト内に制限。Cloudflare Docs、raw.githubusercontent.com、文化庁、development Pagesのみ。外部ホストへの転送は拒否。
- source-fetch失敗記録にsourceIdとHTTP statusを追加。レスポンス本文・秘密情報は保存しない。/healthのlastScheduledRunとrecentRunsにも安全な診断フィールドを表示。
- source-fetchで失敗した際のカーソル進行は維持し、壊れた1ソースが6時間ごとの学習を永久停止させない。AI推論・予算失敗では同じソースを保持し、原因を解決後に再試行。
- 追加テスト: transient 503からの復帰、許可外リダイレクト拒否、sourceId/statusの安全な記録。最終Worker tests run 47659653559 success、background autonomy audit run 47659653529 success。
- Worker実装のデプロイ run 47659560655 success（commit 85315f750e8ea3be1f91d8b25ba89413d7e465e8）。その後のテスト専用修正はWorker本体を変更していない。
- 次回CronでsourceIdとHTTP statusを使って実際の失敗ソースを特定し、必要なら固定URLを正規URLに修正する。今回の強化は一時的な取得失敗への耐性であり、全13ソースが現在も有効であることをまだ保証しない。
- 追加の予防テスト: 固定13ソースすべてについてID重複なし、HTTPS、許可ホスト内であることをCIで検証。新しい資料URL追加時に許可リスト漏れ・HTTP URL・ID重複を検出する。Worker tests run 47661785869 success、background autonomy audit run 47661785944 success（commit 5f14dfc00b709751e08ec765cc1a3fbce693f1f6）。

## 2026-12-07 — Avatar Studio crown hair flow refinement
- 最新のブラウザ成果物を目視確認し、正面で頭頂部が滑らかな帽子状に見え、横顔で頭皮キャップの境界が硬く見える課題を確認。
- `tools/avatar-studio.html` に頭皮キャップの球面パラメータと同じ座標式で36本の細い毛流れストランドを追加。前髪側は既存の可変ヘアラインへ追従し、側頭部・後頭部はキャップ表面に沿って流れる。毛先はテーパー化し、正面だけでなく横顔で浮遊・貫通しにくい配置にした。
- Avatar Studio回帰テストに本数・座標追従・命名の検査を追加。既存の顔メッシュ、表情モーフ、Humanoid骨格、VRM出力、保存データには変更なし。
- この修正は頭頂部の毛流れ密度を改善する局所変更であり、ヘルメット状の外観が解消した、または18号の類似度が達成されたとはまだ判定しない。次のChromium/WebKitスクリーンショットで正面・横顔を再評価する。
- developmentのみ。main/production、IndexedDB、暗号化記憶、履歴、写真、Driveバックアップ、Cloudflare KVは変更なし。


## 2026-12-07 Avatar Studio: crown surface and blonde tone refinement
- Latest deployed preview browser smoke run `47734649103` completed successfully: dashboard verification, 3D rendering/GLB morph export, Avatar Studio v3 human mesh/shared skeleton, and screenshot upload all passed.
- Visual review of the actual front/profile screenshots found that the crown still reads as a smooth helmet cap, especially in profile. The prior 36 fine fibers were not sufficient to resolve the silhouette.
- Development-only refinement: scalp cap topology increased from 24×64 to 80×160; subtle directional surface relief added to imply flowing hair texture; cap edge receives a small irregular wave; blonde base/light materials shifted from near-ivory to warmer natural blonde and rougher response.
- This is an incremental visual experiment, not a claim that the helmet appearance is fixed. Re-run browser smoke and inspect front/profile screenshots before further geometry changes.
- No main/production edits, no paid services, no external reference-image upload, and no user data/store changes.


## 2026-12-07 Avatar Studio v3 verification priority
- Dashboard preview browser smoke now runs `tests/avatar-studio-v3-browser-smoke.mjs` before the legacy v2 browser test.
- The legacy v2 rendering/GLB export step is explicitly non-blocking (`continue-on-error: true`); v2 is retained only as a legacy diagnostic and must not prevent v3 verification from running.
- The previously running workflow run `47740410452` was still executing the v2 step while v3 remained pending; its logs endpoint returned NOT_FOUND while the job was in progress. A fresh run from commit `d8bbf5757d47484bec67782a954e1bc189d5aa84` is required to verify the reordered workflow.
- Do not claim v3 visual/browser verification until the new run's v3 step succeeds and its screenshot artifact is inspected. No ALVIS user data or production/main branch was changed.

- Accuracy note: the current v3 browser smoke validates skinned human meshes and live morph/local-vertex deformation. It explicitly asserts `bound=0` and reports shared-skeleton rebinding as disabled for clean-baseline isolation. Therefore it does **not** prove that multiple skinned meshes are currently bound to one shared skeleton. Do not label this as shared-skeleton success; treat shared-rig rebinding as a separate unfinished validation/implementation task.


## 2026-12-07 Avatar Studio v3 artifact-first smoke follow-up
- Dashboard preview workflow now uploads dashboard/v3 screenshots immediately after the dashboard and v3 smoke tests, before the legacy v2 smoke step.
- Legacy v2 browser smoke is still non-blocking and now has a hard 120-second shell timeout, so it cannot consume the remaining job budget indefinitely or prevent v3 artifacts from being uploaded.
- v3 browser smoke passed on run `47740961294` for deployed dashboard, human skinned mesh load, authored morph influence, local vertex deformation, and WebGL context/runtime errors. This does not validate shared-skeleton rebinding; current v3 code explicitly disables it and test asserts `bound=0`.
- Shared skeleton remains a separate unfinished task. Do not enable it until source bone mappings, skin index remap integrity, bind matrices, and multi-mesh deformation are validated. No ALVIS user data or production/main branch changed.


## 2026-12-07 — Avatar Studio v3 共有骨格の読み取り専用適合性診断
- v3に inspectSharedSkeletonCompatibility() を追加。Bodyの共有骨格に対して、各SkinnedMeshのbone名対応とskinIndex範囲を読み取り専用で事前検査する。
- 診断は compatible / unbound / reason / bones / skinned / mode=preflight-only を返す。skinIndex、Skeleton、bindMatrix、メッシュ変形は変更しない。
- 実際の共有骨格接続 (bindMeshesToBodySkeleton) とjoint sidecar適用は引き続き未実施。診断で全パーツが適合しても接続成功とは扱わない。
- 目的: いきなりメッシュを再バインドして顔/身体が崩れるリスクを避け、どのメッシュのbone名またはskinIndexが接続を妨げるかを先に特定する。
- development only。ALVIS本体、記憶/履歴、写真、Drive、同期、暗号化データは変更しない。
- 変更コミット: v3 98da037378c4aca88356270194536d8135e55d63、bone名正規化修正 3fd8501c0c7ea8daea5025872a17f03fecb6cae6、回帰テスト 66aa84f7028a384e05a46a34105266ce3767f9f3。テストでは診断関数がskinIndexやSkeletonを変更しないこと、bone名の正規化を維持することも確認する。


## 2026-12-07 — Avatar Studio v3 18号の見た目確認UIを強化
- 18号の確定ビジュアル参照シート `18号_確定ビジュアル参照シート.jpeg` を再確認。基準は写実的な成人女性、明るい肌、青〜グレーの瞳、明るいブロンドのサイドパート・ボブ、白いトップス、ゴールドアクセサリー。
- v3の標準服装を白いトップスに変更（体型検証時は従来どおり「服なし」を選択可能）。
- 正面・斜め45度・横顔・背面の参照確認ボタンを追加。顔拡大/上半身ボタンは維持。
- これは見た目の比較・調整をしやすくするUI改善であり、顔の同一性や髪の写実性が完成した意味ではない。実際の形状/材質の改善は各ビューのスクリーンショットと18号参照シートを比較して進める。
- 18号参照画像を外部サービスへ送信していない。無料限定、development only。ALVIS本体・ユーザーデータ・VRM/GLB保存領域は変更しない。
- 変更コミット: v3 UI f005a3e06bc2cb3b414d1f94d71c9b9f0adf5f01、回帰テスト 0aabd1fe1875f3f4b2712520c47e34e953e83c36。


## 2026-12-07 — Avatar Studio v3 顔ビューの独立スクリーンショット検証
- 既存artifactを再確認。avatar-studio-front.png / avatar-studio-profile.png は旧v2テスト由来であり、v3の顔レンダーとして扱ってはいけない。v3の実際の画像は avatar-studio-v3-human-mesh.png。過去の確認でv2とv3の画像が同じ成果物に混在していたため、以後はファイル名で厳密に区別する。
- v3の現行スクリーンショットは全身表示のみで、18号の顔同一性を判定するには解像度・構図が不十分。v3ブラウザsmokeに顔拡大後の正面・横顔スクリーンショットを追加し、v3専用の成果物として保存する。
- 追加ファイル: avatar-studio-v3-face-front.png, avatar-studio-v3-face-profile.png。従来の全身 avatar-studio-v3-human-mesh.png も維持。
- 目的は見た目を誇張して合格扱いすることではなく、実際のv3メッシュを18号参照と正面/横顔で比較できる証拠を確保すること。現時点で顔の類似度・完成度は未達。
- 変更はdevelopmentのブラウザ検証のみ。モデル、VRM、ALVIS本体、IndexedDB/暗号化記憶/履歴/Drive/Cloudflare KVには変更なし。
- test commit: 720f25bcf88376e03164c167acfe84ea83f336a1。


## 2026-12-07 — v3髪型アセット比較の検証追加
- v3専用の顔正面/横顔キャプチャを確認。現行bob02は前髪が片目をほぼ覆い、頭頂部に頭皮が露出して見える。18号参照への一致度は未達であり、見た目改善済みとは判定しない。
- 髪型を推測で差し替えないため、同じ顔・同じカメラ条件で bob01 / short02 / long01 を追加撮影し、標準 bob02 と比較するブラウザ検証を追加。
- 追加成果物: avatar-studio-v3-hair-bob01.png, avatar-studio-v3-hair-short02.png, avatar-studio-v3-hair-long01.png。従来のv3顔正面/横顔キャプチャを維持。
- これは検証用の変更であり、アバターの標準髪型やGLBデータを変更していない。結果を見てから、髪の分け目・頭頂部の被覆・顔の見え方を改善する。
- test commit: 258e94290a9edc5697742eecda664c4c3c7a26fc。


## 2026-12-07 — Preview smokeをAvatar Studio v3専用に整理
- 旧v2のブラウザ検証はGLB exportのdownload待ちで60秒以上停止し、v3の検証後もActionsを無駄に占有していた。v2検証は非ブロッキングでも完了待ちになり、v3専用画像との混同リスクもあった。
- dashboard-preview-smoke.ymlから旧v2ブラウザ検証ステップと旧v2専用のpath triggerを除去。Playwrightキャッシュキーもv3 smokeに変更。以後のpreview artifactはdashboard + Avatar Studio v3の画像だけを含む。
- v2ファイル自体は削除・変更していない。ユーザーデータ/モデル資産/本番には変更なし。
- workflow commit: 35a8fef1a62aa4c4ce0e67d2c630012661461054。


## 2026-12-07 — v3視覚検証をpreview workflowの先頭へ移動
- dashboard-preview-smokeはログイン/Service Worker/複数ブラウザ/オフライン検証を含むため、長時間実行時にAvatar Studio v3のキャプチャが後回しになる。v3専用の顔・髪型キャプチャと変形検証をdashboard suiteより先に実行する順序へ変更。
- これによりv3の実画像を早く取得でき、dashboard suiteが長引いても髪型比較を先に確認できる。既存のdashboard検証内容は削除・簡略化していない。
- workflow commit: 6edbda3213fff7cedcd28c5cba751b2d7dfd423b。


## 2026-12-07 — v3髪型キャプチャの非同期完了待ちを修正
- v3の `loadHair()` は非同期でGLBを取得・追加するが、従来のsmokeは画面ステータスの「読み込み完了」を再利用しており、髪型切替完了を保証していなかった。キャプチャが旧髪型または髪なし状態になる競合があった。
- `__ALVIS_AVATAR_DEBUG__.hairStyle` に実際に読み込み済みの髪型IDを公開し、smokeは指定IDが一致するまで待ってから撮影するよう修正。ユーザー向けの動作/保存データには影響しない診断用情報。
- model commit: 20064af26819fcc17572206090c748ef9c2b202e; test commit: f32d3ecb696ffaa7a3f805ad5f950be5ffc0ea8e。


## 2026-12-07 — 18号参照比較に基づくv3標準髪型の更新
- 成功したv3ブラウザsmoke artifact 16026049556を実際に確認。bob02は片目を隠す。bob01は顔の大部分を隠す。short02は両目に前髪がかかる。long01は顔・両目が最も見え、18号の顔立ちを調整する土台として最良。
- Avatar Studio v3の標準髪型をlong01に変更し、表示名を「ブロンドボブ（18号向け・顔が見える）」にした。他3種類も選択肢として維持。髪色の調整も維持。
- これは比較に基づく暫定選択。long01は参照シートのサイドパート短めボブと完全一致せず、頭頂部の肌色露出も残る。髪型完成とは扱わない。次は頭頂部の被覆と分け目、顔形状の改善。
- unit testで標準髪型を確認し、browser smokeは比較後にlong01へ戻して最終v3画像を保存する。
- model commit e64b52473415f693cb80d637fca37a9b83189597; unit test b6dcbd09d5ee8bf8360d83305b79d8da4d403e9c; browser test 8eec118fdcbbee93ce7186bcca68d26b087da5b5。


## 2026-12-07 — v3頭部/髪の寸法診断を追加
- 髪型の位置・スケールを根拠なく動かすことを避けるため、Avatar Studio v3の診断レポートにbodyRootとhairRootのワールド座標AABB（min/max/size/center）および髪メッシュ名を追加。読み取り専用で、モデル形状・保存資産・リグを変更しない。
- ブラウザsmokeはlong01を最終選択した状態の `avatar-studio-v3-geometry-report.json` をスクリーンショットと一緒にartifactへ保存し、寸法診断が取得できない場合は失敗する。
- 次工程では頭部/髪の実寸を比較してから可逆的な位置・スケール補正を検討する。寸法情報なしで補正値を推測しない。
- commits: 9d428eba20a88dda6387444f4ffe6fd82338e5c0, 94dd99cd5a769d565ecd2a705bb9a7384c9c8a26, 328e97a1b55a8bb2effc272b3bd8214675696241。


## 2026-12-07 — v3視覚検証アーティファクトと服装条件の修正
- geometry report JSONをsmokeが生成していたが、workflowのupload-artifactは `artifacts/*.png` のみで、JSONが成果物から除外されていた。upload対象に `artifacts/*.json` を追加。
- ブラウザsmokeは従来 `#outfit=none` を強制していたため、顔/髪比較画像が裸の人体になっていた。撮影時は `tshirt` を選択し、18号標準の白トップスを含む見た目で比較するよう変更。既定UIはもともと白トップス選択済み。
- commits: workflow a46b4b8a5b103efb2ec2f1cefa6f6674beef9314; smoke 5fc57042195657b363cd5c19fb9deba985855b21。

- 追加: `__ALVIS_AVATAR_DEBUG__.getReport()` に `outfitMeshes` を含め、v3ブラウザsmokeで白トップスのメッシュ読み込みを必須assertにした。選択値だけでなく実際に服メッシュが読み込まれたことを検証する。
- commits: outfit diagnostic de8e616e2cf071c0bdd47c2845039919d61840d2; outfit assertion 755d34cb511224b4903f9e6f48fd135181deb85b.

- 追加修正: outfitMeshes診断項目の追加で、既存の単体テストが古いgeometryBounds完全一致正規表現のままになり1件失敗した。診断仕様に合わせてテストを更新（24/25ではなく再実行で全件確認予定）。commit a658aaa069a5b39a9b5dc6666a117c21d3ce43c3。

- 2026-12-07 follow-up: v3 smokeの白トップスassertが `outfitMeshes` を誤った階層（report直下）で参照していた。実際は `geometryBounds.outfitMeshes` 内にあるため、assert参照を修正。実メッシュ一覧を確認する目的は維持。commit 7cc12b9d3cd20a2f6d6f205069ecf02ae9aa6f6a。
- 以前のrun 47744849123はこの階層参照ミスでsmoke失敗。最新assert修正後のrun結果を確認してから白トップス読込を判定する。

- 2026-12-07 Avatar Studio v3 visual review: successful browser artifact from run 47745033022 confirmed white top mesh loads, but the render still exposes the scalp dome, earrings are oversized, and the imported shirt fit is distorted. On development, reduced hoop radius/tube and moved earrings slightly inward; disabled the extra procedural outfit vertex deformation so the original garment fit is preserved pending visual comparison. Commit 3ffe32912b0846ae37b15f14de332429662ab90c.
- Added `bob02` to the browser screenshot comparison set so all available bob candidates can be compared under identical lighting/camera. Commit 85bc30b1cf9fe872013a7326a74d82f0ef5f8874. Do not set a new default hairstyle until screenshot inspection.


## 2026-12-07 — v3の浮いた頭皮パーツ除去と上半身構図の再調整
- run 47746881451 のv3専用artifact 16027843190を確認。default/front/profile画像で頭頂部の補助ドームが髪から浮いていることを確認したため、procedural scalp capを削除。髪アセット自身の頭皮形状を使用する。
- default画像は腕幅に合わせた距離と縦方向の表示範囲が大きく、脚まで入り込んでいた。上半身表示の縦範囲を人体高の52%、横範囲を76%基準に縮小し、顔〜胴体を優先する構図へ変更。
- 服メッシュは元アセットの形状を維持し、体型値を推測して服頂点を変形する準備処理をloadOutfitから外した。これは服のサイズ/脇/胸周りのフィットが直った意味ではない。次のv3画像で原形状の見え方を確認し、必要なら服アセット自体の差し替え/適合を別工程で行う。
- 変更: source commit a6e87688e67b3fde47b5d5cb4cce056f2231e394。unit test追記。
- development only。main/production、ALVIS本体、IndexedDB/暗号化記憶/履歴/Drive/KV、VRM/GLB出力ロジックは変更しない。
- 次: browser smoke artifactの新しいdefault/front/profile画像を確認し、頭頂部の残存露出、髪の長さ/分け目、白トップスの実形状を再評価。見た目完成とは扱わない。


## 2026-12-07 — 頭頂部の肌色露出をワールド座標で補正
- browser smoke artifact 16028634770 (commit 36277a99) のfront/profile/default画像とgeometry reportを確認。前回の補助ドーム削除後、頭頂部の肌色露出が残っていることを確認。原因は髪GLBが頭頂部を覆っていないこと。4髪型すべてに同じ頭皮露出が見られた。
- 旧cap配置はbodyRootのboundsをhairRootローカル座標として扱っていたため、座標系が不一致だった可能性が高い。今回updateScalpCoverage()を追加し、bodyRoot/hairRoot双方のworld matrix更新後にworld boundsを取得。補助カバーはscene直下に配置し、body boundsのtopとhair boundsのcenterZを基準にする。髪色変更にも追従。
- これは頭皮露出を補う暫定形状であり、頭皮と髪の完全な一体化や最終的な自然さは未確認。新しいbrowser smoke画像で確認する。
- 服装: geometry reportはoutfitMeshes=["Cloth_tshirt"]。現状の白トップスは元GLBの形状/人体への適合が悪く、胸/脇に大きな隙間が見える。元の説明文にも人体への完全フィット未調整と記載。未検証の頂点変形で再度崩さず、服アセット適合は別工程として残す。
- 新規テストはワールド座標頭皮補正と上半身構図を検査。test source commit a5ee753a。scalp patch source commit 9b4756b1。development only。


## 2026-12-07 — long01髪アセットのボブ長さ調整
- 最新参照でlong01は前側が肩付近、後ろ側が背中まで伸び、18号のボブより長いことを確認。
- long01の元GLBを保持したまま、読み込み後にworld bounds上端を基準にY方向を0.68倍へ短縮し、頭頂部の高さを維持する平行移動を追加。髪色/GLBデータ/他の髪型選択は変更しない。
- これは近似調整。頭頂部補正と併せたbrowser screenshotで前/横/斜めを検証し、髪の浮き・頭皮露出・長さが悪化した場合は戻す。
- source commit 07f999c0、test commit 5fec0f1c。development only。


## 2026-12-07 — v3の頭頂部カバー・髪圧縮を視覚失敗として撤去
- 最新ブラウザ成果物（run 47751811333 / artifact 16029753717）を実画像で確認。頭頂部カバーは横に張り出した帽子状の円盤となり、顔の上に不自然な輪郭を作っていた。long01のY方向0.68圧縮も髪型の自然さを改善した証拠がなく、採用しない。
- `tools/avatar-studio-v3.html` から実験的な頭頂部カバー生成・髪色追従処理・long01全体圧縮を撤去。元の髪GLB形状を維持し、頭頂部の改善は実髪アセット側の調整または別の検証可能な方法で行う。
- 回帰テストは失敗した帽子状カバーとY圧縮が存在しないことを確認する形へ変更。白トップスの胸部・脇の穴は未解決であり、次の優先課題。服装・顔の類似度は完成扱いにしない。
- development branch only。人体メッシュ、顔モーフ、リグ、GLB/VRM export、暗号化ユーザーデータ、main/productionは変更しない。


## 2026-12-07 — Avatar Studio v3の視覚検証パイプライン改善
- `dashboard-preview-smoke.yml` のv3ブラウザ検証ステップに8分、ALVISダッシュボード検証に12分の個別タイムアウトを設定。ジョブ全体の30分制限に加え、個別ステップが停止した場合に無期限で待たない。
- `avatar-studio-v3-browser-smoke.mjs` は従来の初期トップス画像に加え、服なし人体と白トップス正面の比較画像を保存する。服の欠損と人体レンダラーの不具合を区別し、服装フィットの視覚診断を行いやすくする。
- 最新の検証 run 47752271182 はスクリーンショットのアップロード段階まで進行。成果物を取得して画像を実際に確認するまで、頭頂部修正の見た目は未確認のまま扱う。
- いずれもdevelopment branch only。既存データ・main/productionは変更しない。


## 2026-12-07 — 白トップス代替アセットの比較準備
- 実画像（run 47752271182 / artifact 16030641554）で、頭頂部のベージュ露出は残存。浮いたカバーは撤去できたが、髪アセット自体が頭頂部を覆っていないため、見た目は未解決。
- 同画像で現行 `clothing_tshirt.glb` は胸部が大きく露出し、肩・脇・裾も体に合わない。18号標準衣装として採用できない。
- CharacterCreatorのCC0アセット一覧を確認し、代替候補 `clothing_shirt.glb`（シャツ）と `clothing_dress.glb`（女性用上半身を含むワンピース）をv3に比較用として追加。白色に再着色する。まだ適合性は未検証。
- ブラウザスモークに服なし人体・シャツ・ワンピース・Tシャツの比較スクリーンショットを追加。画像で最も自然な候補を確認してから標準衣装を選定する。
- ブラウザ検証の各ステップに個別タイムアウトを追加。development branch only。main/production、人体リグ、エクスポート、ALVIS記憶・履歴は変更しない。


## 2026-12-07 v3 顔・髪の優先検証
- ユーザー指示により衣装調整より顔と髪を優先。
- Avatar Studio v3に顔のクローズアップ撮影用カメラ `setFaceCloseup(angle)` を追加。通常の上半身カメラと既存モデル・保存データは変更しない。
- ブラウザ検証では正面/横顔を顔の拡大構図で撮影し、5種類の髪アセットも同じ拡大構図で比較するよう更新。
- 目的は生え際、分け目、頬へのかかり方、顎付近の毛先、横顔の鼻/唇/顎の形状を確認できる画像証拠を得ること。現段階では顔・髪の見た目改善が完了したとは扱わない。
- 変更は development のみ。次工程はブラウザ検証完了後に画像を比較し、18号参照に最も近い髪型を選び、顔の各 morph の効果を個別確認してから調整する。


## 2026-12-07 髪の頭頂部カバー仮調整
- 18号向けの髪比較画像で、全候補に頭頂部の肌が露出する問題を確認。特に long01 は頭頂部のカバーが不足し、bob02 は前髪が片目を覆う。
- 髪モデルの原形状は変更せず、読み込み時のルート倍率を1.08、Y位置を+0.045、Z位置を+0.015へ微調整。目的は頭頂部の露出を減らすこと。
- これは仮の配置補正。新しいスクリーンショットで正面・斜め・横・背面を確認するまで合格扱いにしない。髪キャップの追加や人体メッシュ変更は行わない。


## 2026-12-07 — 髪の取り付け位置を上方向へ補正
- ユーザーの視覚指摘を受け、問題をサイズ不足だけでなく髪ルート自体の下方向への位置ズレとして扱う。
- 髪GLBの形状と倍率1.08は維持し、ルートY位置を+0.045から+0.145へ0.10上げる。X/Z、顔、人体メッシュ、モーフ、リグ、出力処理は変更しない。
- この値は仮補正。正面・斜め・横・背面の最新ブラウザ画像で、頭頂部の浮き/めり込み、生え際、耳・目との位置関係を確認するまで視覚的な成功とは扱わない。
- development branch only。Pagesデプロイ用 `CLOUDFLARE_PAGES_API_TOKEN` 未設定のため、実機反映は未確認。


## 2026-12-07 — 18号向けサイドパート・ボブを標準選択に変更
- 既存の実画像比較（run 47752271182 / artifact 16030641554）を確認。long01はセンターパートで長く、18号のサイドパート・ボブと一致しない。bob01は前髪が重く片目を覆う課題があるが、顎付近のボブ輪郭と深いサイドパートは候補中で最も近い。
- v3の初期選択をlong01からbob01へ変更。long01は候補として残す。髪色は明るいブロンドを維持。髪ルート位置は+0.145の仮補正を維持し、頭頂部の露出と浮きを新しい画像で検証する。
- ブラウザスモークにbob01の正面/斜め45度/横顔/背面画像を追加。片目の隠れ、頭頂部の肌露出、頭皮との浮き、顎ラインの長さを比較する。
- これは候補選定の改善であり、18号の顔・髪の同一性が完成したとは扱わない。画像確認前に髪の回転/追加メッシュを推測で適用しない。
- development only。人体メッシュ、顔モーフ、骨格、VRM/GLB出力、ユーザーデータは変更しない。


## 2026-12-07 — 18号参照シートとの色・形状比較
- 確定参照シートを再確認。髪は黄みの強い金色ではなく、明るいシャンパンブロンド。前髪は深いサイドパートから斜めに流れるが両目を見せ、左右の毛先は顎付近で内側にまとまる。後頭部は短い丸みのあるボブ。
- v3の髪色初期値を `#dec18f` から明るいシャンパン系 `#e8c99e` へ調整。髪アセットのテクスチャ/形状は変更しない。
- 現在の候補アセットbob01は長さ/サイドパートの輪郭が最も近い一方、前髪が片目を隠す。bob02も片目を覆い、long01はセンターパートで長すぎる。前髪の目隠しは未解決として明示し、画像証拠なしに頂点を変形しない。
- 参照顔の目は青灰色で大きめのアーモンド形、顔は細めの卵型。現行ベースメッシュの目/輪郭はまだ一致未達。既存モーフの効果を正面/横顔で個別検証してから調整する。


## 2026-12-07 — v3モデル読み込み/表示リセット時のカメラ位置不一致を修正
- 原因: 「表示をリセット」処理が、人体モーフ・部位別形状を初期値へ戻す前に `frameUpperBody()` を実行していた。そのため、リセット前の変形済み人体Boundsでカメラを合わせた後、人体形状だけが変わり、モデル読み込み時のフレーミングと異なる表示になっていた。
- 修正: リセット処理を「顔モーフ/体型/部位別形状を初期値へ戻す → 人体ワールド行列を更新 → `frameUpperBody()`」の順へ変更。モデル読み込み後も同じ `frameUpperBody()` を使用する。読み込み完了メッセージも上半身表示に合わせて修正。
- Commit: `88f4d169c0f1426cf38d96a7afa84557a98ed79b`（development only）。
- 未確認: 実機ブラウザでの見た目、iPad/iPhoneでの再現解消、CI/スクリーンショット。配信確認前に修正完了とは扱わない。
- 既存モデル/GLB、人体・髪・衣装メッシュ、リグ、IndexedDBモデルキャッシュ、ALVISの記憶/履歴/Drive/暗号化データ、main/productionは変更なし。


## 2026-12-07 — v3カメラリセットの残留OrbitControls状態を除去
- 追加調査で、OrbitControlsの `enableDamping=true` により、直前のドラッグ/回転の減衰デルタがカメラ位置設定後にも残り得る点を特定。単にカメラ位置とtargetを同じ値に戻すだけでは、更新後の向き/位置が操作履歴に依存する可能性がある。
- `frameUpperBody()` 内で現在のdamping設定を退避し、一時的に無効化してカメラ位置・targetを設定、`controls.update()` で残留デルタを消費してから元のdamping設定へ戻す。読み込みとリセットの双方が同じ処理を通る。
- `tests/avatar-studio-v3.test.mjs` に、damping状態の退避/無効化/復帰、およびリセット順序の回帰テストを追加。
- Commits: source `d985bb9173ccdebc6fc0d96eef0bb8b3e01ee0f8`; test `6c981652494e8db9b8d78c6a605993bdb20c0efc`（development only）。
- CI runはGitHub連携からまだ取得できていない。実機描画/ブラウザスモークも未確認。したがって視覚的な修正成功は未確定。


## 2026-12-07 — 表示リセットが読み込み時と違う体型になる根本原因を修正
- 追加のソース比較で、初回モデル読み込み時の `listMorphs()` は `buildBodyControls();applyTargetPreset()` を実行し、体型スライダーの初期値ではなく目標体型（weight -0.35 / muscle -0.08 / height +0.35 / proportions +0.25 と各部位の既定値）を適用していた。一方、従来の「表示をリセット」は全体型値を0へ戻していたため、読み込み後とリセット後で人体シルエットそのものが異なる。これはカメラだけの問題ではなかった。
- 修正: リセット時は顔モーフを0、女性ベースを維持したうえで、初回読み込みと同じ `applyTargetPreset()` を呼び、同じ体型/部位別既定値へ戻す。その後にワールド行列を更新し、共通の `frameUpperBody()` でカメラを再設定する。
- 回帰テストを「全スライダーを0」から「読み込み時の同一目標体型へ復帰」に変更。OrbitControlsの残留dampingデルタ除去テストも維持。
- Commits: source `a5a01d972065986ee8f7bcd7a8a932afd0296ad0`; test updates `2ceb8fd6eb676d57f22e342214b042928cc1e2cc`, `55d442d338d3ebfae7b83713641a9fb3d09936f5`（development only）。
- 未確認: CI実行結果、実機表示、顔/髪の視覚的一致。見た目の合格判定は行わない。


## 2026-12-07 — v3読み込み/リセット構図のブラウザ回帰検査を追加
- 既存のブラウザスモークは人体メッシュ/髪型/服装の画像を保存していたが、「モデルを読み込む」と「表示をリセット」のカメラ位置が一致するかは直接比較していなかった。
- `window.__ALVIS_AVATAR_DEBUG__.getReport()` にカメラ位置・controls target・aspectを追加。Playwrightで初回読み込み時の値を基準として保存し、体型スライダーを変更した後にリセットし、初回ロード時の体型/カメラ位置へ戻ること、および再読み込み後も同一カメラ位置になることを検査する。
- 変更: source commit `91834a0fdf3e33eb75a699acbe71d1861133c9d8`、browser test commit `5672e3d4eab1af81d3975c3d71b2fa24df1c119e`。development only。
- 前のブラウザ検証 run 47755232136 は確認時点でAvatar Studio v3検査中。新しいテストを含むcommitのActions runはまだ確認できていない。成功/視覚的合格とは扱わない。


## 2026-12-07 — Run 1480の画像確認とbob01位置の再調整
- Run 1480 / artifact 16031778132 の正面・斜め・横・背面を確認。`y=+0.145` は髪が頭頂部から浮き、頭皮が露出する。髪のworld bounds最下端が頭部bounds上端とほぼ同じで、頭部を包む重なりが不足している。
- 以前の `+0.045` は低すぎるとの指摘があったため、中間の `+0.095` へ0.05下げて再検証。倍率1.08、X/Z、髪GLB形状は維持。これは暫定値であり、次の4方向画像で浮き/めり込みを確認するまで合格扱いにしない。
- Run 1480では人体メッシュ/モーフ/カメラリセット/ダッシュボードのPlaywright検査がsuccess。ただし髪の見た目は不合格。source/testはdevelopmentのみ。


## 2026-12-07 — v3カメラ回帰テストの範囲指定不具合を修正
- Run 125で30件中29件成功、1件失敗。失敗は `frameUpperBody()` のテスト抽出終端に、HTML内で先に出現する `window.__ALVIS_AVATAR_DEBUG__` を使っていたため、抽出文字列が空になったテストコード側の問題。
- 関数開始位置以降で `window.__ALVIS_AVATAR_DEBUG__=` を探すよう修正。Run 126でAvatar Studio prototype tests successを確認（30 tests pass）。
- test fix commit `9941c5221977058bd24ed1b973b2d10fa6a5039a`。人体/カメラ本体ロジックの追加変更なし。


## 2026-12-07 — Run 1486の実画像と18号確定参照の再照合
- Run 1486（run ID 47757082650 / artifact 16032199520）はpreview-browser-smoke success。Avatar Studio v3のブラウザ検査、ALVISダッシュボード検査、スクリーンショット保存まで完了。これは技術検査の成功であり、外観の合格を意味しない。
- 最新のbob01正面/横顔スクリーンショットを実際に確認。Y位置+0.095でも髪メッシュは頭皮・頭頂部を覆わず、頭の上に離れた大きな塊として表示される。bob02も同様に頭頂部と額が露出し、髪型として成立していない。+0.095は採用値として確定せず、位置をさらに推測で動かさない。
- geometry report: body bounds Y 0.0001–1.7039、hair bounds Y 1.1262–1.9137、hair X幅0.2887。単純なYオフセットだけでは、髪の頭部への巻き付き・幅・分け目・前髪・毛先の形状が解決しないことを画像と数値の両方で確認。
- 確定資料 ALVIS_18_reference_pack.zip と ALVIS_18_3D_reference_pack.zip を確認。READMEの固定条件は、顔立ち/目/鼻/口/肌/髪色/サイドパートのボブ/髪の流れを忠実に維持、金フープピアス、細い金ネックレス、首元のバーコード状マーキング、白いノースリーブ。独自アレンジ禁止。資料は複数方向の参照画像であり、3Dモデル自体ではない。
- 現在のCharacterCreatorベース人体・髪GLBは、18号の顔と髪の同一性を再現する用途に形状上の限界がある。根本的な次工程は参照複数方向を使った専用キャラクター3D生成/モデリングと、出力GLBの差し替え・検証。画像一枚対応の生成器に複数画像対応を仮定しない。料金/クレジットが発生する外部生成はユーザー承認なしに実行しない。
- 次工程: まず専用3D生成の無料枠・複数画像入力・GLB/リグ出力条件を確認し、無料で成立しない場合は課金前に選択をユーザーへ確認。現行の髪Y位置を追加で推測調整しない。顔・髪・衣装の一致は未達。
- 最新のブラウザ検査はRun 1486 success。実機iPad/iPhoneでの描画確認は未実施。development only。main/productionとユーザーデータは変更しない。



## 2026-12-07 — bob01髪GLBの内部座標を直接解析し、位置補正を再検証
- Run 1486の実スクリーンショット `avatar-studio-v3-hair-bob01-front.png` を開いて確認。髪メッシュは頭頂部より大幅に上へ浮き、顔の周囲にボブの毛束が降りてこない。これは「Y位置を少しずつ動かす」だけで済む状態ではない。
- GitHubから `hair_bob01.glb` のバイナリを直接取得し、GLB JSON chunkを解析。5432頂点のPOSITION accessorのローカル範囲は X [-0.11485, 0.09799] / Y [1.44074, 1.68056] / Z [-0.08485, 0.17255]。メッシュは `Hair_bob01`、独立Armature配下のスキンメッシュ。GLB内にhead/neck/spine等のボーンを持つ。
- 現行画面で確認できたズレに対する検証用変更として、髪ルートYを +0.095 から -0.08 へ0.175下げた。倍率1.08とX/Zは維持。これはGLBのローカル頂点範囲だけで最終配置を断定したものではなく、次の同一条件ブラウザ画像で検証するための一回の計測ベース試行。
- Source commit: `0b735ff6c10f8c078a18121b3fe6aeadea649ece`; regression test commit: `12ab1882c3ab55f80154738179fe5f7dc33e59b6`（development only）。テストは新しいY値を固定確認。
- 次: Actionsのprototype testsとbrowser smokeの実行結果を確認し、同一カメラのbob01正面/斜め/横/背面画像で変化を判定する。もし頭部に合わなければ、次は髪GLBの独立Armatureを人体Head骨格へ安全に追従させられるか、bone名・bind matrix・skin indexを読み取り検証する。さらにY値を勘で動かさない。
- 無料限定。fal/Hi3D/Hunyuan等の有料・クレジット消費APIは使用しない。参照画像の外部アップロードなし。main/productionとALVIS記憶・履歴・Drive/IndexedDBデータは変更しない。


## 2026-12-07 — Avatar Studio v3に自然な待機アニメーションを追加
- ユーザー要望: ゲームのように自然で豊かな人物表情をALVISアバターへ応用する。
- tools/avatar-studio-v3.html に軽量なプロシージャル待機アニメーションを追加。既存モデルの実在する表情モーフのみを使用し、まばたき（blink_left/right）、視線（look_left/right/up/down）、頭部ボーンの微小な動きを時間ベースで更新する。左右/上下の反対側モーフも毎フレーム必ず更新して、視線が片側に残らないようにする。
- 頭部ボーンの基準Quaternionを保存し、基準姿勢からごく小さな回転を適用。髪・衣装を独立移動させず、共有スケルトンの連動を維持する。
- smileは既存モデルに実際の face_smile_incr または smile モーフがある場合のみ微小に適用。未収録の表情や口形は生成しない。音声同期、音素/viseme、感情推定、物理髪揺れは未実装。
- window.__ALVIS_AVATAR_DEBUG__.getReport() にidleAnimationの状態を追加。Playwrightブラウザスモークに頭部ボーンで待機アニメーションが起動する検査を追加。静的テストにも待機処理と視線リセット検査を追加。
- Source commits: a5333faa692c099c55d159b7c6b13b3b5bcbc5f3, 10a7dd181d0831e2279633ed5e7432089241eccc; test commits: 0cb8a6f3ed6d76b85c63d99947e6cc7fd7b88fd0, caf4b29bff919904aca5968102de196caa60d393（development only）。
- Browser smoke run 47776987457 は確認時点で実行中。preview deployment待機ステップは成功したが、Avatar Studioブラウザ検査・スクリーンショット・視覚確認は未完了。成功を確認してから状態を更新する。
- まだ音声口パクや表情の会話連動は行っていない。iPad/iPhone実機の動作と見た目も未確認。main/productionおよびALVISの記憶・履歴・同期データは変更しない。


## 2026-12-07 — Run 47776987457の実画像を確認、外観未達を再判定
- Run 47776987457 / artifact 16041700384 を取得し、髪・服・顔・服なし人体のPNGを実際に開いて確認。ワークフロー成功はスクリーンショット生成とブラウザ操作の成功であり、18号外観の合格ではない。
- 実画像: bob01は前髪が片目を大きく覆い、左右の毛束・頭頂部・後頭部の形が18号確定参照と不一致。shirt/dress/tshirtはいずれも18号の白いノースリーブではなく、長袖/広い袖/長い丈等で不適合。服なし人体も参照の体型・肩/胸/首の形状と大きく異なる。
- 診断JSON: hairAttachment="shared:1 meshes / 53 bones"、outfitBindingReport bound=1、idleAnimation active=true（blink/gaze/head=true、smile=false）。これはリグ接続と処理起動を示すだけで、髪の造形適合・衣装適合・自然な全身動作を示さない。現在の待機アニメーションは主にまばたき/視線/頭部の微小動作で、胴体・肩・腕・衣装の二次運動は実装していない。
- 18号確定参照シート（Library: 18号_確定ビジュアル参照シート.jpeg）と再比較。必要なのは、明るいシャンパンブロンドの自然なサイドパート・顎丈ボブ（両目を見せる）、青い目、白いノースリーブ、金アクセサリー、首元のバーコード。現行CharacterCreator髪/服アセットの位置補正や再着色だけでは再現できない。
- 方針変更: 髪Y位置などの推測調整を停止。現行アセットに対する表面的な待機アニメ追加を「改善」と扱わない。次工程は18号参照に適合する専用の髪・衣装・頭部/人体メッシュを用意し、出力形式/リグ/利用条件を確認して差し替えること。無料・ローカル/オフライン優先。課金や外部への参照画像アップロードはユーザー承認なしに行わない。
- 次の検証は髪・服なし人体・衣装の同一カメラ比較画像と、頭/胴体/肩の動作差分を保存し、実画像で合否判定する。テストが緑でも外観合格とはしない。
- development branch only。main/production、ALVISチャット/記憶/履歴/同期データは変更しない。

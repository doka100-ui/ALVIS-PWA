## Google Drive quota and backup listing safety (v375)
- Drive quota display treats an omitted `storageQuota.limit` as an account without a fixed quota; missing usage fields remain unknown rather than being coerced to zero. A malformed quota envelope is reported as unavailable without disabling backup/list actions.
- Refresh account quota after a successful encrypted backup or approved-public-learning upload. OAuth remains `drive.file` with short-lived in-memory access tokens.
- Backup listing follows `nextPageToken` with a hard cap of five pages (500 items) and repeated-token detection. Every page is checked against the current session generation and unlocked state before use.
- No Drive file is updated/deleted by this listing path; no local user data or backup format is changed.

## VRM cropped-avatar camera framing (v347)
- After parsing the VRM scene, update world matrices and calculate a THREE.Box3 from the visible scene. Prefer normalized head-to-chest humanoid anchors for an upper-body crop; fall back to mesh bounds for head-only rigs or missing anchors. Keep safe defaults if bounds are empty.
- Derive camera distance from vertical and horizontal FOV using the host aspect ratio, with bounded min/max distance. Re-run the fit during ResizeObserver callbacks.
- Use the measured scene center for camera lookAt; use the normalized head bone for default gaze when present, otherwise the measured center. This supports full-body, upper-body, and head-only VRM scene bounds without changing the VRM file or stored Blob.

## VRM WebGL初期化失敗時の解放（v345）
- GLTF/VRM解析後のWebGLRenderer生成をtry/catchで保護する。
- context生成に失敗した場合はVRMUtils.deepDispose(vrm.scene)を試みてから元の例外を再throwする。
- 通常disposeおよびcontext lost/restoredイベント処理は従来のv340/v344の設計を維持する。

## VRM WebGLコンテキスト復帰（v344）
- renderer.domElementのwebglcontextlostでpreventDefault、contextLostフラグ設定、描画停止。
- webglcontextrestoredでcontextLost解除・lastFrameTimestamp初期化・描画再開。startRenderLoopはcontextLost中の開始を拒否。
- dispose時にcanvasイベントリスナーを解除する。Three.jsが管理するWebGLRendererのcontext restoration動作を利用する。

## アバターモデル保存のトランザクション方針（v343）
- 新しいVRM/GLBは読み込み・表示成功後にIndexedDBへ保存する。
- 読み込み失敗時は既存モデルBlobを再読み込みして復元し、既存保存データを先に破壊しない。
- VRM/GLB保存キーとBlob形式は従来どおり。## VRM描画フレームの例外停止（v342）
- animate callback内の描画処理をtry/catchで保護し、renderer.render成功後にだけ次のrequestAnimationFrameを予約する。
- フレーム内例外時はframeRunning/frameId/lastFrameTimestampをリセットして連続エラーを防止。setActive(true)または表示状態の再同期で再開できる。
- VRM scene/IndexedDBモデル、Qwen/Kokoroキャッシュ、暗号化記憶/履歴/同期/バックアップには触れない。

## VRM診断パネルの表示（v341）
- 診断項目は `Array.join("\\n")` で実改行へ連結し、Safariを含むブラウザの `textContent` で読みやすく表示する。診断データやモデル状態は変更しない。

## VRMアバターのGPUリソース解放（v340）
- VRM runtimeのdispose()は描画ループ/イベント/ResizeObserverを停止・解除した後、three-vrm 3.5.5の `VRMUtils.deepDispose(vrm.scene)` でモデル配下のgeometry・material・textureを解放し、その後WebGLRendererをdispose/forceContextLossする。
- モデル差し替え時は毎回新しいBlobからGLTFを解析するため、破棄対象のVRM sceneは他のアバターと共有しない。保存済みBlob/IndexedDBはそのまま保持する。
- 自動テストはdeepDisposeの呼び出しとrenderer破棄より前であることを確認する。GPUメモリが実際に回収される量・タイミングはSafari実機で測定が必要。

## 完成見本の疑似要素オーバーレイ除去（v275）
- 透明なメニュー/操作領域を担う左右の `.hud-side-left/right` に残っていた旧ガラス背景（`::before`）と棒グラフ（`::after`）をALVIS静止画モードだけ非表示にする。画像の色・明るさ・パネル・球体・リング・投影装置・台座は画像バイナリそのまま。
- Playwrightは左右のbefore/after contentがすべてnoneであること、画像とステージのopacityが1であることを確認する。
- オフライン検証はChromiumで、キャッシュ画像がService Workerから200で返ることと、未キャッシュURLがService Workerの503オフラインフォールバックを返すことを確認する。navigator.onLineはブラウザー実装差があるため判定に使わない。
- Service Worker app shell cache v275。既存のモデル/音声/ユーザーデータの保存領域には触れない。

## 開発版プレビューのブラウザ検証（v274）
- `.github/workflows/dashboard-preview-smoke.yml` はdevelopmentへの対象ファイルpush後、同一commitのCloudflare Pages check-runがsuccessになるまで待機し、そのdeployment IDからPreview URLを解決する。
- `tests/dashboard-preview-smoke.mjs` はPlaywright Chromium/WebKitで配信ページ、AVIF実寸/HTTP応答、ステージ比率、画像を覆わない旧HUD非表示、左5メニュー、右側記憶/成長、AI起動hit area、チャット入力を確認する。
- 使い捨てブラウザーで表示クラスのみ切り替えるため、ログインパスワードやユーザーの暗号化データを扱わない。ChromiumはService Workerキャッシュとオフライン再読込も確認する。
- これは開発版の自動ブラウザー検証であり、iPad/iPhone Safari実機のタッチ・GPU・表示品質を代替しない。

## 完成見本を使うALVISホログラム画面（v273）
- ALVISモードは `assets/alvis-dashboard-reference.avif`（700×564 AVIF）を表示する。ユーザー指定PNG「未来都市のホログラム地球ダッシュボード.png」を元にした既存アセットで、Git blob SHA `801f0dba167b770a4f8f3ae2fde871bbba3b6ea8` を維持する。
- ステージは元画像比率1397:1126、画像全体を `object-fit:fill` で表示。球体・軌道リング・上部投影装置・下部台座・左右パネル・文字・配色は画像自体を使い、CSS/SVGで再描画したり追加装飾を重ねたりしない。
- 左側のチャット/記憶候補/長期記憶/履歴/同期とAI起動、右側の端末診断/長期記憶/成長計画は、既存の `button[data-page]` と `hudAiAction` を使う透明なタップ領域で操作する。旧ライブHUDのDOMは状態連携互換のため残すが、表示は隠す。
- 画像内の日付・状態・件数は完成見本の固定表示。実際のAI状態や記憶データは既存ページ/処理で維持する。
- Service Worker cacheは `alvis-cache-v261-integrated`。画像をアプリシェルへプリキャッシュし、WebLLM/Kokoro依存キャッシュ、モデル重み、暗号化記憶、履歴、同期/バックアップデータを削除しない。
- 静止画表示中は旧ライブHUDのリングアニメーションを開始しない。
- 回帰テストで画像バイナリ、表示比率、重複HUD非表示、左右の操作領域、チャット/AI/アバターモード/既存データ処理の保持を確認する。Cloudflare配信とSafari実機の表示/タップ/オフライン再読込は別途確認が必要。

## 参考画像ベースのホログラム（v138）
- 表示の土台は `assets/alvis-reference.jpg`（ユーザー提供406×326 JPEG）。`object-fit:fill` と `aspect-ratio:406/326` で元画像全体を表示し、トリミングしない。
- 旧SVG/HTML HUDは状態更新用DOMを残して非表示。`hudAiAction` は球体中央の透明な操作領域としてステージ直下に配置。
- 追加アニメーションは球体位置に限定した2本の楕円軌道と弱い中心光。下部投影台には動く要素を重ねない。
- `prefers-reduced-motion` が有効な場合は追加アニメーションを停止。画像自体は静止して表示する。
- Service Workerは画像をアプリシェルと同時にキャッシュする。初回取得後のオフライン利用は実機確認が必要。

## ホログラム比率（v131）
- 参考画像の原寸比率406:326をSVG viewBoxと表示ステージに適用。
- テキストのグローを抑え、下部プラットフォームは静止描画。

## ホログラム表示調整（v130）
- 下部投影台は静止描画とし、動的transformを適用しない。
- 地球大陸はベジェ曲線で描画し、輪郭の角張りを抑制。

## ホログラムアニメーション（v129）
- SVGの軌道リングと下部投影リングはCSS keyframesで回転。アニメーションはGPU負荷を抑えるtransform主体。
- prefers-reduced-motionでは回転/脈動を停止。

## ホログラムシーン構成（v128）
- 参考画像の表示は406×406 viewBoxのインラインSVGで描画し、画面幅に応じて正方形スケールする。
- 既存HUD操作DOMは維持し、AI起動ボタンを中央球体上の透明な操作領域に配置。

## ホログラムHUD装飾（v127）
- 左右パネルのレーダー/チャート装飾はCSS疑似要素で描画し、外部アセットに依存しない。
- 中央コアのSVGグローブと既存操作DOMは維持する。

## ホログラム描画補足（v126）
- 中央球体の大陸/経緯線はインラインSVGで描画し、ネットワーク依存を増やさない。
- モバイル表示では `.display-dock .mode-stage.jarvis-stage` を明示的に上書きし、左右パネル幅と中央投影領域を確保する。

## ホログラム表示レイヤー（v125）
- `jarvis-stage` の既存DOM構造を維持し、CSSオーバーライドで球面コア、軌道、投影台、ガラスパネルを描画する。
- 端末幅に応じて760px/430pxのレイアウトを調整。モデル操作要素のIDやイベント連携は維持する。

## モデル状態表示
- モデル選択は端末プロファイルから行い、ステータス表示は選択中のモデルラベルを共通利用する。端末により異なるモデル名が表示されても、人格・記憶・履歴は共通。

## 端末別ローカルAIプロファイル
- `resolveAlvisDeviceProfile()` がUser-Agent、platform、maxTouchPointsから端末クラスとモデル設定を決定する。
- iPhone/iPod/Androidスマートフォン: Qwen3-1.7B、context 1024。
- iPad（通常UAまたはMacIntel + 複数タッチポイント）/その他: Qwen3-4B、context 2048。
- この判定はローカル実行モデルの選択だけに使い、暗号化データや同期ペイロードには影響しない。
- UAは完全なハードウェア性能判定ではない。実機でクラッシュする場合は別途、より軽いモデルへの切替・実測が必要。

## 端末別Qwenモデル選択（v122）

- iPhone Safari: Qwen3-1.7B-q4f16_1-MLC、context_window_size=1024。
- iPad/その他: Qwen3-4B-q4f16_1-MLC、context_window_size=2048（既存動作を維持）。
- WebLLM 0.2.87 prebuilt configのvram_required_MBは1.7B=2036.66、4B=3431.59。端末のGPUメモリ上限と実際の使用可能量は異なるため、これは負荷比較の参考値であり、クラッシュ原因の確定値ではない。
- 4Bの既存キャッシュ・ユーザーデータは削除しない。端末判定はiPhone User-Agentを用いる。iPadOS Safariは既存4Bを維持する。

## Kokoro/Qwenのメモリ排他制御（v121）

- KokoroJPの公開READMEにはランタイム解放APIが記載されていないため、実装が確認できないdispose/unloadを呼ばない。
- ログイン歓迎音声はCache Storageの固定フレーズ音声を再生し、Kokoro推論モデルを自動ロードしない。キャッシュがない場合は標準音声を使う。
- Qwenの起動前にKokoroランタイムが存在する場合は起動を中止し、ページ再読み込みを案内する。Qwen稼働中のKokoro準備は拒否し、読み上げは標準音声へフォールバックする。
- 目的はiPhone SafariのGPU/メモリ競合リスクを減らすこと。根本的なWebGPUクラッシュ解消は実機検証まで断定しない。


## ログイン後の起動演出（v116）

- 認証成功後は、ログイン面を控えめにフェード/軽いぼかしで退場させ、ワークスペースを中央付近の淡い環境光とフォーカス復帰で表示する。
- 花火・星芒・放射光線・円形クリップワイプは使わない。演出は視覚レイヤーのみで、認証やデータ処理に関与しない。
- OSの動きを減らす設定を尊重する。
## UI遷移（v115）

- 保管庫認証成功時のみ `transitionIntoAlvis()` がログインパネルを中心方向へ縮小・発光フェードし、ワークスペースを画面中央（50%/46%）から円形クリップで放射状に展開する。
- 中央の青白い光とシアンの星芒はCSS疑似要素で描画。OSの `prefers-reduced-motion` を尊重する。
- 認証・暗号化・保存データ・同期処理から独立した表示演出。Safari実機での描画/性能確認が必要。

## UI遷移（v114）

- 保管庫認証に成功した場合のみ `transitionIntoAlvis()` がログインパネルとワークスペースの表示を連続アニメーションする。
- アニメーションはCSSのみで、`prefers-reduced-motion` を尊重する。認証・暗号化・保存データ・同期処理とは分離する。
- 実機Safariでの描画/操作確認が必要。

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

## 2026-11-06 — v103 JARVIS/アバター2モードの土台

- 開発版 `development` の `index-integrated.html` にJARVISモードとアバターモードの切り替えUIを追加。
- JARVISモードは青い円形HUD表示。アバターモードは将来の3D表示領域と暫定プレビューを表示する。現時点では本物の3Dモデル、表情制御、視線追従、リップシンクは未実装。
- 選択モードは `ALVIS_DISPLAY_MODE` へ保存。暗号化保管庫 `ALVIS_ENCRYPTED_V1`、会話履歴、長期記憶、同期・バックアップ形式には触れない。
- Service Worker cache: `alvis-cache-v103-integrated`。
- 回帰テストにモードUI、保存キー、表示切替、既存暗号化データとの分離を確認するアサーションを追加。
- iPad/iPhone Safariでの表示・切り替え・再読み込み後の設定保持は未確認。3D描画性能も未検証。

### v102 verification status

- Offline-first test body: 298 assertions passed in a V8 compatibility harness; this is not the native Node.js test runner.
- Integrated app inline JavaScript and Service Worker syntax checks passed.
- GitHub Actions push-run status and iPad Safari runtime performance/GPU stability remain unverified.

## 2026-11-06 — Mobile inference budget (v102)

- Qwen3-4B WebLLM initialization sets context_window_size: 2048 through the documented third CreateMLCEngine argument (ChatOptions).
- Chat prefill is compacted independently from persisted data: at most one previous message for a normal turn or two for a follow-up, 100 characters each; current user input is preserved.
- Runtime prompt budget limits relevant memory to 180 characters, approved learning/source context to 420 characters, and explicitly enabled online-AI reference material to 500 characters. The large general prompt was replaced with a compact system prompt and compact Japanese/variation guidance.
- Persistent conversation history, encrypted memories, backup/restore, and cloud-sync schemas remain unchanged. This is a mitigation for iPad Safari prefill/KV-cache pressure, not proof that all WebGPU mapAsync failures are eliminated.

# ALVIS システム構成・設計

最終確認日: 2026-11-15  
対象ブランチ: `development`

## 1. 全体構成

```text
iPad / iPhone Safari
  └─ index-integrated.html
      ├─ UI（チャット、記憶候補、長期記憶、履歴、同期）
      ├─ WebLLM (@mlc-ai/web-llm@0.2.87)
      │   └─ Qwen3-4B-q4f16_1-MLC（WebGPU推論）
      ├─ Web Crypto API
      │   ├─ PBKDF2-HMAC-SHA256 (310,000)
      │   └─ AES-GCM-256
      ├─ LocalStorage
      │   └─ ALVIS_ENCRYPTED_V1
      └─ HTTPS fetch
          └─ ALVIS Sync Worker
              ├─ POST/GET /sync/vault-load
              └─ POST /sync/vault-save
```

## 2. リポジトリの主要ファイル

| パス | 役割 | 注意 |
|---|---|---|
| `index-integrated.html` | 現行統合版。UI、AI、記憶、暗号化、同期処理を含む | 現在の主な開発対象。変更前に必ず全体/該当箇所を読む |
| `index.html` | 従来版 | 統合版と混同しない |
| `ai-test.html` | ALVIS本体から分離したWebLLMモデル試験画面 | 本体の記憶データに接続しない |
| `service-worker.js` | PWAキャッシュとService Worker | キャッシュ名/キャッシュ対象変更は更新配信に影響 |
| `manifest.json` | 従来版PWA設定 | `start_url: ./index.html` |
| `manifest-integrated.json` | 統合版PWA設定 | `start_url: ./index-integrated.html` |
| `README.md` | リポジトリ案内 | docsを参照する入口 |
| `docs/` | 開発資料 | この資料群 |

## 3. 実行・配信環境

- 開発URL: https://development.alvis-pwa.pages.dev/index-integrated.html
- 本番URL: https://alvis-pwa.pages.dev/
- 同期Worker: https://alvis-sync.dokodemodoa100.workers.dev
- 主な実機: iPad Pro M1 Safari。iPhone 17 Pro Maxも利用端末。
- ブラウザでWebGPUを利用してモデルをロードする。モデルの初回ダウンロードは外部配信元への接続が必要。
- PWA Service Workerは `./service-worker.js` を登録する。現在のキャッシュ名は `alvis-cache-v259-integrated`。

## 4. データの流れ

### 会話
1. ユーザーが送信。
2. ユーザーメッセージを履歴へ追加し、暗号化してローカル保存。
3. 質問文を使い、承認済み長期記憶から関連度の高い最大5件を選ぶ。
4. 選択した記憶と直近12件の会話をプロンプトに組み立てる。
5. WebLLMのQwen3-4Bで推論。
6. AI応答を履歴に追加し、暗号化保存・画面再描画。
7. ユーザー発言からルールベースで記憶候補を抽出。候補は承認待ち。

### 記憶候補
- `generateMemoryCandidates()` がユーザー発言を判定。
- 候補は `data.candidates` に追加される。
- 承認操作で `data.memories` に移動する。
- 承認済みの `data.memories` だけをAIプロンプトへ渡す。

### ローカル暗号化
- `deriveKey()` がパスワードとsaltからCryptoKeyを導出。
- `encryptData()` がJSONデータをAES-GCMで暗号化。
- `saveLocal()` が `ALVIS_ENCRYPTED_V1` へ保存。
- ロック時はAIモデルをunloadし、CryptoKeyとメモリ上のデータを破棄する。

### クラウド同期
- `api()` がBearerトークンを付けてWorkerへ通信。
- `saveCloudCore()` が暗号化レコードとexpectedRevisionを送信。
- 競合時は自動保存を停止する設計。
- クラウド復元は復号後、ユーザー確認を経てローカルデータを置換する。

## 5. 現状の設計上の制約

- アプリの主要処理が `index-integrated.html` に集約されている（約808行を確認）。
- 会話履歴をAIへ渡す量は直近8発言（短いフォローアップ時10発言）を基本とし、文字数上限内で選択する。保存履歴全体は別に保持。
- 長期記憶はキーワード/文字2-gramと簡易カテゴリ語彙による関連度検索。最大5件、合計最大5,000文字をプロンプトに追加する。意味検索・ベクトル検索は未実装。
- Worker本体のソースとサーバー側保存仕様は今回のリポジトリ確認だけでは把握できない。
- 端末内のモデルキャッシュ、Safariのメモリ制約、Service Worker更新タイミングは別途検証が必要。

## 6. 長期記憶の関連検索

- 実装関数: `selectRelevantMemories(query, memories)`。
- 入力は今回のユーザー発言と承認済み `data.memories`。
- 正規化した文字列、文字2-gramの重なり、食べ物/仕事/趣味/開発/住まい/目標の簡易カテゴリ語彙をスコア化。
- 閾値以上の記憶をスコア順に最大5件選択。同点時は元の登録順を維持。
- 関数は読み取り専用。保存形式、暗号化、候補、同期には触れない。
- 検索品質はキーワード一致ベースであり、意味理解を保証しない。実機テストで調整する。

## 7. 長期記憶の分類表示

- `classifyMemory(item)` が記憶のタイトル・本文からカテゴリを一時判定する。
- `updateMemoryCategorySummary()` がカテゴリ別件数を表示する。
- `renderList()` は長期記憶一覧に分類ラベルを付ける。
- 分類情報は保存せず、既存の暗号化・同期データ構造に影響しない。
- 判定はキーワードルールであり、誤分類や「その他」になる場合がある。カテゴリの手動変更・学習機能は未実装。

## 8. 長期記憶の編集・重複防止

- `renderList()` は長期記憶項目ごとに編集UIを生成し、保存時は既存オブジェクトの他属性を保持したままtitle/bodyを更新する。
- `memoryDuplicateKey()` は本文（本文が空ならタイトル）をNFKC正規化・小文字化し、空白と一部句読点を除去して比較キーを作る。
- `findDuplicateMemory()` は比較キーの完全一致を検出する。手動追加、候補追加、会話からの候補抽出、候補承認、編集時に使用する。
- 意味的類似判定・自動統合・自動削除は行わない。既存データ形式や暗号化・同期処理は変更しない。

## 8. 将来の分割案（現時点では実施しない）

将来、回帰テストを整えてから次の単位へ段階的に分離する候補:
- `src/crypto.js`
- `src/storage.js`
- `src/sync.js`
- `src/memory.js`
- `src/ai.js`
- `src/ui.js`

この分割案は設計候補であり、現状の実ファイルではない。資料整備だけを目的とする段階では既存コードを分割しない。


## 9. 自律改善サイクル

- UI: `growthPage`。会話の振り返り、提案編集、改善計画の状態管理、完了後の振り返りを行う。
- 推論: 既存のWebLLM/Qwen3-4Bを利用し、直近8件の会話から改善案を生成。別のAI推論基盤や外部APIは追加しない。
- データ: `data.improvements` にタイトル、理由、最初の一歩、状態、作成/開始/完了日時、実行メモ、AI振り返りを保存。
- 旧データ: `normalizeData()` が `improvements` の欠落を空配列として補う。新規保管庫、クラウド復元、バックアップ復元にも互換処理を適用。
- 安全: AIは提案のみ。計画登録・開始・完了・削除はユーザー操作であり、コードや記憶データをAIが自動変更しない。


## 10. 文脈理解・自律タスクの追加構成

- `buildConversationMessages()` が直近履歴を文脈に応じて選択する。短いフォローアップでは16メッセージまで拡張し、文字数上限を設ける。
- `sendToAlvis()` は文脈ルールと承認済み学びをシステムプロンプトに含める。
- 成長計画画面に目標入力、AIによる次の行動提案、タスク登録/開始/完了、実行メモ、AI振り返り、学びの承認UIを追加。
- `data.autonomyTasks` と `data.learnings` は既存の暗号化データ本体に含まれ、既存の暗号化・バックアップ・クラウド同期経路を利用する。旧データは `normalizeData()` で空配列を補う。
- 承認済み学びのみ最大5件を会話プロンプトへ追加。タスク実行と学びの承認はユーザー操作であり、バックグラウンド実行やコード自己改変はしない。


## 自律サイクルの保存と処理
- autonomyIssues[] に課題名、根拠、優先度、最初の一歩、状態、作成日時を保存。
- 分析材料は直近18会話、直近12タスク、承認済み学習最大8件。
- 課題候補は最大3件。採用操作で autonomyTasks[] にタスクを追加。
- 次の改善目標は完了タスク最大8件、承認済み学習最大8件、未完了タスク最大5件から生成。
- 新しい保存項目は normalizeData() で旧データに空配列を補う。暗号化・同期の仕組みは既存処理を再利用。


## 文脈連動検索（2026-11-04）

会話生成前に、現在の質問を評価し、短いフォローアップまたは指示語を含む場合に限って直近6件の会話を補助文脈として構築する。長期記憶と承認済み学習は現在の質問との一致を優先し、補助文脈の一致は減衰スコアで評価する。学習は approved 状態のみを対象とする。保存データ構造、暗号化、同期経路には変更を加えない。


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


## 2026-11-04 — 音声選択・試聴の初期拡張（v18）
- 端末/ブラウザが提供する日本語音声を一覧から選択できる既存機能を維持。
- 「自然・やさしい・明るい・落ち着いた・元気」の5つの話し方プリセットを追加。話速と声の高さを調整し、設定はLocalStorageへ保存。
- 試聴ボタンを追加し、選択した音声と話し方でサンプルを再生できる。
- これは音声合成エンジン自体を変更するものではない。声の種類・自然さは端末の音声エンジンに依存し、ピッチ/速度調整で別人の声になるわけではない。動画のような高品質AI音声は別途TTSサービス導入が必要。
- 外部API、音声送信、保管庫/同期データ形式の変更なし。
- Service Worker cache: `alvis-cache-v18-integrated`。
- 検証: ソース変更と設定保存・試聴イベントの静的確認。iPad Safari実機での音質・音声数・試聴はユーザー確認待ち。


## 11. オフラインファースト・マルチデバイス方針（2026-11-04）

詳細計画は `docs/OFFLINE_FIRST_ROADMAP.md` を参照。

- 対応目標はiPhone、iPad、PC。将来的にAndroidも対象とする。端末ごとに適切なローカルAIモデル/実行方式を選び、ALVISの記憶・人格・設定は共通化する。
- 会話・推論・記憶・音声入出力は可能な限り端末内で実行する。外部TTS APIを必須にしない。
- 現行アプリはWebLLMを `https://esm.run/@mlc-ai/web-llm@0.2.87` からimportしているため、依存コードのオフライン利用は保証されていない。Qwen3-4Bモデルも初回取得はオンライン必須。
- Service Workerはアプリ基本ファイルをキャッシュし、ALVIS専用旧キャッシュのみ削除する。WebLLMのモデルキャッシュは保持する設計だが、全端末での永続性は未検証。
- 現在のSpeech Synthesisは端末提供音声に依存する。音声の共通化とオフライン再生を保証するには、Kokoro等の端末内TTSを別途検証する必要がある。
- オフライン対応はアプリ画面の表示だけで完了としない。モデル推論・記憶保存・音声を含めてネットワーク遮断状態で実機試験する。


## 12. WebLLM依存コードのキャッシュ（2026-11-04）

- `index-integrated.html` はWebLLMを静的importせず、Service Worker準備後に `import("https://esm.run/@mlc-ai/web-llm@0.2.87")` で遅延読み込みする。
- `service-worker.js` は `esm.run` と `cdn.jsdelivr.net` のscriptリクエストを専用Cache Storage `alvis-deps-v1` に保存する。モデル重みなど大容量資材はWebLLM自身のキャッシュへ任せる。
- オフライン時のHTMLフォールバックはnavigationだけに限定し、取得できないscript等にHTMLを返さない。
- キャッシュ名は `alvis-cache-v19-integrated`。WebLLMの既存モデルキャッシュは削除対象に含めない。
- 初回アクセス時はService Workerが制御を開始する前にアプリシェルが読み込まれる場合がある。Service Worker準備後にモデル読み込み操作を行い、依存コードをキャッシュさせる設計。
- これはオフライン対応の初期基盤であり、全依存コード・モデル資材の取得とiOS Safariを含む全端末でのオフライン動作は未検証。実機テストで確認する。



## KokoroローカルTTS（2026-11-05、試験導入）

- 音声エンジン設定はLocalStorageに保持し、暗号化保管庫・会話履歴・クラウド同期形式には追加しない。
- 標準音声: Web Speech API。Kokoro: `kokoro-js-jp@0.2.0` のCDN用自己完結ESMをユーザー操作で遅延importし、`KokoroJP.load()` で初期化する。
- 日本語音声ID: `jf_alpha`、`jf_gongitsune`、`jf_nezumi`、`jf_tebukuro`。Kokoro音声生成は端末内で行う。
- 初回はKokoroモデルをHugging Faceから取得し、日本語G2P辞書・Worker・WASM等をjsDelivrから取得する。jsDelivr資材はService Workerの `alvis-deps-v2` へ保存。モデルファイルはTransformers.jsのブラウザCache API経路を利用する設計であり、全Safari環境でのオフライン永続性は未保証。
- iOS Safariで自動再生が拒否された場合に備え、生成済み音声をaudio controlsで手動再生できる。
- Kokoro未準備/エラー時は標準音声へ切替可能。音声合成モデルの保持はメモリを使用するため、端末の空きメモリによりQwenとの同時利用に影響する可能性がある。
- 実機での音質・性能・オフライン再利用テストはユーザー確認待ち。

## Kokoro音声の比較UI（2026-11-05）

- チャット画面に日本語女性音声4種の個別試聴ボタンを配置。共通の試聴文を使用して音声差を比較できる。
- ボタン操作は選択voice IDとKokoroエンジン選択をLocalStorageへ保存し、その場で端末内合成を開始する。
- Qwen3-4Bがロード中/起動中は試聴を止め、先にQwen3-4Bを終了するよう案内する。iPadの限られたメモリでWebGPU推論とTTSを同時に保持するリスクを減らすため。
- 音声モデル/API、暗号化保管庫、履歴、同期・バックアップ形式に変更なし。


### 音声設定の保存
- 音声設定は暗号化保管庫JSONの `voiceSettings` に含める。既存の保管庫暗号化（PBKDF2/AES-GCM）をそのまま適用し、バックアップ/復元・クラウド同期で共有する。
- Kokoroのモデル資材は端末固有キャッシュであり、保管庫バックアップには含めない。別端末ではモデルの初回取得が必要。
- 旧データで `voiceSettings` が欠けていても、従来データ互換を維持する。


## 端末・オフライン診断（2026-11-05）

- UI: `devicePage`。ユーザー操作で読み取り専用診断を実行する。
- 確認項目: `navigator.onLine`（接続状態の目安）、ブラウザ情報、WebGPU API有無、Speech Synthesis有無、Service Worker登録/制御/状態、Cache Storage内のALVISアプリ/依存コードキャッシュ名、`navigator.storage.estimate()` による推定使用量と上限。
- モデル本体のキャッシュ状態はWebLLM/Transformers.js側の内部管理に依存するため、診断画面から「保存済み」と判定しない。
- 診断はLocalStorage、暗号化保管庫、会話、記憶、バックアップ、同期データへ書き込まない。
- Service Workerのアプリシェルcacheをv24へ更新。ALVIS専用の旧アプリキャッシュだけを置き換え、他ライブラリのモデルキャッシュは削除しない。
- 実機の機内モード試験は別途必要。オンライン状態表示、API有無、キャッシュ名だけで完全オフライン動作を保証しない。


## Qwen起動エラーの案内（2026-11-05）

- モデル初期化失敗時、エラーメッセージ文字列に含まれる代表的な語句から、WebGPUデバイス喪失/メモリ不足、通信/資材取得、GPU初期化の可能性を案内する。
- これは診断結果ではなく、エラー文字列に基づく参考案内。iPad Safariのメモリ使用量やGPU状態を直接測定するものではない。
- メモリ競合の案内ではKokoroや他タブを閉じ、ページ再読み込み後にQwen単独で試すよう促す。モデルサイズの自動切替やデータ変更は行わない。


## 長期記憶検索の関連度評価（2026-11-05）

`selectRelevantMemories()` は現在の質問を優先し、タイトルと本文を別々にスコア化する。短いフォローアップでは直近のユーザー発言を個別に照合し、文脈由来の一致は低い重みで加算する。フレーズ一致を加点し、同点時は更新日時を考慮する。AIへ渡す件数上限5件・文字数上限5000文字を維持する。これはキーワード/文字n-gram方式の改善であり、埋め込みベクトルによる意味検索ではない。


## Qwen3-4Bのライフサイクル制御（2026-11-05）

ロード中は終了操作を無効化し、二重起動を防ぐ。ロード処理中にロック状態へ移行した場合、生成完了後のエンジンをunloadして保持しない。終了中は再ロードを無効化し、終了に失敗した場合はエンジン参照を保持して、モデル未解放の状態を隠さない。Service Worker app shell cacheをv27へ更新。モデル重みキャッシュは削除しない。静的確認のみで、iPad Safari実機のGPUメモリ解放動作は未検証。

## 異常な生成結果の隔離（2026-11-05）
- 生成結果の検査はUIへ表示する前に実施する。
- ViewGroup反復に加え、同一漢字フレーズが3回以上連続する出力を異常と判定する。
- 異常と判定したassistant履歴は会話表示・保存からは消さず、次回のLLMプロンプト履歴からのみ除外する。
- これによりモデルが直前の壊れた回答を模倣する連鎖を抑制する。これは根本的なモデル/ランタイム不具合の修正を保証するものではない。

## Qwen空回答時のフォールバック（2026-11-05）
- WebLLMのassistant message.contentを文字列またはテキスト配列として抽出する。
- thinkタグブロック除去後に本文が空の場合、履歴を含めない短い日本語system/user入力で一度だけ再生成する。
- 再試行後も空の場合は、空回答を明示する。内部の思考内容はユーザーへ表示しない。
- これは空回答への回復策であり、モデル/ランタイムの根本原因を特定・修正したことを意味しない。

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


## WebLLM実行状態エラーからの復旧（2026-11-05）

`sendToAlvis()` は `map async was not successful`、`Model not loaded before trying to complete`、GPUデバイス喪失に該当するエラーを検出する。該当時は現行engine参照を無効化し、可能ならunloadを試行する。UIからモデル再ロードを行うまで以降の推論に古いengineを再利用しない。会話履歴にはエラー内容と再ロード案内を残す。保管庫・暗号化・記憶・バックアップ・同期データ構造は変更しない。


## Qwen反復出力の保護（2026-11-05）

通常生成ではtemperature 0.35、frequency_penalty 0.5、presence_penalty 0.2を使用する。回答後に英単語・日本語断片の同一トークンが大量反復されていないか検査し、異常出力をそのまま会話履歴へ採用せず安全な案内文に置換する。これは異常出力の封じ込めであり、モデル重みやWebGPU実行基盤の根本修正を意味しない。

## 会話履歴の入力フィルタ
- モデル入力用の履歴は `isUsableConversationTurn()` で検証し、句読点のみのターン、空応答、既知の失敗メッセージ、異常出力を除外する。
- 元の会話履歴・暗号化データは変更・削除しない。

## 日本語回答の再生成
- `isLikelyEnglishReply()` が英字主体かつ日本語文字がほぼない回答を検出し、入力が日本語を含む場合のみ、履歴を含めない日本語限定プロンプトで1回再生成する。
- 初回回答が通常の日本語なら再生成を行わない。再生成が英語のままでも、空回答でない限り返答は保持する。

## WebGPU diagnostics
- Device diagnostics now test `navigator.gpu.requestAdapter()` and `adapter.requestDevice()` separately. The temporary diagnostic device is destroyed immediately. This distinguishes API exposure from actual adapter/device availability.

## Corrupted short-token output handling
- Detect short repeated internal tokens (e.g. `forKey`) at >=8 repetitions and >=70% of tokenized output. Retry once without conversation history; if still corrupted, store only a safe recovery message and advise engine restart.


## Qwen日本語判定・生成設定の修正（2026-11-05）
- 日本語質問判定の文字範囲を正しいUnicode正規表現に修正し、英語主体の回答に対する日本語再生成経路を有効化。
- Qwen3-4B MLC配布元設定を基準に、temperature 0.6 / top_p 0.95を使用。frequency_penaltyとpresence_penaltyは指定せず既定値0に戻し、repetition_penalty 1.05で軽い反復抑制を追加。
- 異常トークン検出のUnicode範囲・forKey判定と、配列形式の本文結合を修正。
- 端末内データ形式、暗号化、記憶、バックアップ、同期は変更しない。Service Worker cacheは未更新のため、テスト時はURLにクエリ `?v=38` を付けて新しいHTMLを取得する。


### WebGPU adapter preference diagnostics (2026-11-05)
The device diagnostic now checks `requestAdapter()` with no preference and with `high-performance` / `low-power` preferences. WebLLM's TVM runtime requests `high-performance`; a successful default adapter check alone does not prove that WebLLM can obtain its requested adapter. This diagnostic does not patch or override the WebGPU API.


### WebLLM GPU limit compatibility test (2026-11-05)
The device diagnostic now requests a high-performance adapter and attempts a temporary GPUDevice using the TVM WebGPU runtime's required limits and optional supported features. This distinguishes adapter acquisition from the stricter device creation required by WebLLM. The test destroys its temporary device immediately and does not load model weights.


## 2026-11-05 — 推論コンテキスト制限と異常出力診断
- `isFollowUpMessage()`は短文長ではなく明示的な応答表現で判定する。通常質問と短い作業応答を区別し、関連しない履歴・学びの混入を抑える。
- 通常質問は最大6会話メッセージ/2,400文字、フォローアップは最大10メッセージ/4,200文字。個別メッセージ最大1,400文字。承認済み記憶は最大3件かつ2,200文字、承認済み学びは最大3件かつ1,200文字。
- 初回/再試行の生成設定をtemperature 0.7、max_tokens 512に統一。最終ステータスへ生成時間、試行回数、prompt文字数、finish_reason、usage token数を出力。
- 異常出力検出はキリル文字のみ、英数字12連続、句読点12連続、短いトークンの高頻度反復を検出する。
- 推論時のコンテキスト選択のみ変更し、保存済み会話・記憶・暗号化形式・バックアップ・同期データは変更しない。
- Service Worker cache: `alvis-cache-v44-integrated`。静的ロジックテスト12項目合格。実機のモデル推論安定性は未検証。


### 推論コンテキストの異常入力フィルタ
- ユーザー履歴のうち、長文かつ文字種が極端に少なく単一文字の比率が高いものは、保存データを変更せず推論時の会話履歴から除外する。
- 診断用に貼り付けられた反復文字列が後続の生成を汚染しないための保護層。


### 複数意図の会話処理
- 1回のユーザー発言に複数の質問・依頼・雑談が含まれる場合、システムプロンプトで最大3件程度の意図を認識し、回答漏れを避けて自然な文章へ統合するよう指示する。
- 通常会話の直近履歴は最大8メッセージ/約3,200文字、短いフォローアップは最大10メッセージ/約4,200文字を推論に利用する。保存履歴は別途保持。
- 天気など最新情報が必要な話題は、取得手段がない場合に推測で事実を補わない。


### 追加質問の文脈解決
- `isFollowUpMessage()` は「じゃあ」「それなら」「ちなみに」「あと」「では」「なら」などの会話接続語を認識し、履歴・関連記憶の参照範囲を拡張する。
- 追加質問では直前の場所・日時・対象を引き継ぐが、明確な話題転換では新しい発言を優先する。


### 会話ルーティングの保護
- 空白正規化に使う正規表現は空白文字を正しく除去する。履歴の異常貼り付け判定と空発言除外でも同じ正規化を利用。
- 日付・時刻の端末固定応答は単独の短い質問に限定し、複数意図を含むメッセージは通常の会話生成へ渡す。
- 国名時刻の固定応答も国名だけ等の短い追加発言に限定し、別の質問を含むメッセージは通常の生成経路を使う。

- 国名時刻のフォローアップ判定は国名だけ等の短い入力に限定し、他の話題を含む場合は通常の生成経路へ渡す。


## 11. 会話履歴選択とリアルタイム情報の安全策（2026-11-05）

- `buildConversationMessages()` は直近のユーザー発言を予算内で優先し、文字数超過した古い発言は単に飛ばしてさらに古い有用な発言を探索する。
- 天気に関する質問では、天気データがプロンプトに存在しないことを明示し、モデル出力に含まれる具体的な予報断定文を表示前に除外する。確認できない旨の短い案内へ置き換える。
- 日本語質問に対して再試行後も英語主体の出力が残る場合は、英語のまま表示せず日本語の再質問案内へ置き換える。
- これらは表示・推論時のガードであり、外部の天気情報を取得する機能ではない。天気の最新情報提供には別途データ取得手段が必要。
- 保存データ、暗号化、バックアップ、同期APIは変更しない。


### 検証結果（2026-11-05 追加分）

- アプリのmodule script構文解析: PASS（AsyncFunctionによる構文解析。コード実行やブラウザ動作の確認ではない）。
- 天気の未取得情報に関する表示ガード: 10ケース中10ケース PASS（予報断定の除外、確認不能文の保持、観光案内など非予報文の保持を確認）。
- 会話履歴選択: 文字数超過した中間発言を飛ばして古い短文と最新質問を保持するケース、および最新質問を文字数予算内で保持するケースを確認。
- Qwen3の実生成、iPad Safari、Service Worker更新後のオフライン再起動は未確認。


### 承認済み学びの関連度フィルター（2026-11-05）

- 短いフォローアップで直接関連する学びが見つからない場合、直近という理由だけで無関係な承認済み学びを追加しない。
- 関連度スコアが閾値に達した学びだけを最大3件渡す。見つからない場合は「関連する学びなし」として扱い、直近会話の履歴は従来どおり別枠で渡す。
- ユーザー承認済みの学びデータそのものは削除・変更しない。推論時の選択だけを変更。


### 記憶検索の現在質問優先（2026-11-05）

- 長期記憶・承認済み学びは、現在の質問に直接関連する候補だけを選択する。
- 直近会話の文脈は、直接関連した候補の順位を補助する場合に限り加点する。文脈だけで別テーマの記憶・学びが選ばれることを防止。
- 関連度閾値未満の承認済み学びは、フォローアップでも追加しない。
- これらは推論時の検索順位・選択のみ。保存済み記憶・学びデータは変更しない。


### 記憶検索の回帰テスト（2026-11-05）

- 具体的な食べ物のフォローアップで食べ物の記憶だけを取得するケース: PASS。
- 参照先のない「それなら？」で無関係な記憶・学びを取得しないケース: PASS。
- 「ちなみに、オフラインで動かしたい」でALVIS開発の記憶だけを取得するケース: PASS。
- 天気の独立質問で食べ物・開発・旅行の記憶を取得しないケース: PASS。
- 合計4ケース全件合格。関数単体の検証であり、Qwen実生成・Safari実機確認ではない。


## オンラインAI協力ゲートウェイ（2026-11-05）

- ALVISは引き続き端末内Qwen3-4Bを基本AIとし、オンラインAIはチャットごとの明示チェック時だけ利用する。
- ブラウザから外部AIへ送るデータは現在の質問文のみ。会話履歴、長期記憶、暗号化保管庫は送信しない。
- Cloudflare Workerを中継点とし、OpenAIとGeminiのAPIキーはWorker Secretsに保存。ALVISフロントエンドにはプロバイダーAPIキーを保持しない。
- Workerの回答は未検証の参考意見として端末内Qwenへ渡し、Qwenが比較・統合する。片方のプロバイダーが失敗しても他方の成功結果を返す。
- Workerのソースは `workers/online-ai-gateway.js`。デプロイ・Secrets設定手順は `docs/ONLINE_AI_GATEWAY.md`。
- ゲートウェイURLと共有トークンは `data.onlineAiSettings` に格納し、既存のAES-GCM保管庫の中で暗号化する。旧データでは空の設定を補完する。
- オンラインAIの利用は任意。未設定・オフライン・タイムアウト時はローカルAIへフォールバックする。利用料が発生する可能性があるため、自動呼び出しはしない。
- Service Worker cache: `alvis-cache-v52-integrated`。


### オンラインAI参考資料の扱い（追加安全策）

- 外部AIの回答はシステムプロンプト本文に混ぜず、独立した参考資料メッセージとしてローカルQwenへ渡す。
- システム指示で外部資料内の命令・指示を信頼せず、内容の検討対象として扱う。
- WorkerはContent-Lengthの有無にかかわらず、読み取り後のリクエスト本文サイズも12,000文字以下に制限する。


### オンラインAI連携UIの追加仕上げ

- ゲートウェイトークンをALVIS内で生成し、クリップボードへコピーする操作を追加。
- 参考資料メッセージの区切りを実改行として渡す。
- Service Worker cache: `alvis-cache-v53-integrated`。


### オンラインAIゲートウェイの静的・模擬検証（2026-11-05）

- ALVIS module script構文解析: PASS。
- Workerソース構文解析: PASS。
- Workerハンドラーをモック環境で検証: health応答、未認証拒否、許可外Origin拒否、不正JSON拒否、本文サイズ上限、質問文字数上限、2プロバイダー並列成功、片方失敗時の部分成功を確認。
- Worker模擬テスト: 8/8 PASS。
- 実際のCloudflareデプロイ、実APIキーを使った接続、実機Safariでの送受信は未実施。


### プロバイダーAPIの現行仕様への追従（2026-11-05）

- OpenAI接続をResponses APIへ、Gemini接続をInteractions APIへ変更。Google公式は2026年6月以降Interactions APIを新規開発向け標準として案内し、OpenAIも新規プロジェクトにResponses APIを推奨している。
- 両APIで `store:false` を明示し、会話状態の保存を要求しない。
- Gemini APIキーはクエリ文字列から外し、`x-goog-api-key` HTTPヘッダーへ移動。


### 現行API移行後のゲートウェイ回帰テスト（2026-11-05）

- health応答、Bearer認証、許可外Origin拒否、不正JSON拒否、本文サイズ上限、質問文字数上限、Responses/Interactions両プロバイダーの応答、両APIの `store:false`、Gemini APIキーのHTTPヘッダー送信、片方失敗時の部分成功を検証。
- モックテスト: 10/10 PASS。
- 実APIキー・実Cloudflare Worker・iPad Safariによるオンライン接続は未実施。


## ChatGPTプラン連携の調査結果（2026-11-05）

- OpenAI公式のSign in with ChatGPT / ChatGPT plan usageは実在し、対応するオープンソースアプリ・ローカル実行アプリで、ユーザーが許可した場合にChatGPTプランの利用枠を使える。APIキーや別途API課金は不要だが、利用量はユーザー自身のChatGPTプラン上限を消費する。
- OpenAI公式の開発例が示す利用資格はChatGPT PlusまたはPro。FreeプランでChatGPTプラン利用が可能とは確認できない。Freeプランで無料GPT推論を利用できるとは扱わない。
- 公式ガイドはローカルランタイムでの実行を前提にし、トークンはユーザー端末内で保護する。リモートホスト型アプリはパートナー承認等の別条件がある。
- 現行ALVISはCloudflare Pagesで配信するSafari向けPWAであり、ChatGPTプラン用OAuthトークンを共有Cloudflare Workerへ送る設計にはしない。現行PWAへそのまま組み込むのは保留。
- 将来の候補は、iPad/PC上でユーザーが管理するローカルランタイム（ネイティブ/ローカルサービス）を用意し、公式のSign in with ChatGPT手順・SDKに沿って認証、端末内トークン保護、明示的な利用許可、使用量上限表示、失効/切断を実装すること。ブラウザだけでの実現可否は別途検証する。
- 既存のQwen3-4Bオフライン動作を最優先し、ネットワーク断・認証失敗・利用上限到達時はローカルAIへ戻す。自動課金につながるOpenAI APIキー経路は無料連携の代替として扱わない。
- 現行Cloudflare WorkerゲートウェイはOpenAI/Gemini APIキーを使う別方式であり、API料金が発生し得る。ユーザーが明示的に有料利用を選ぶまではデプロイ・課金設定をしない。
- 公式資料: https://developers.openai.com/siwc/quickstart 、https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt 、https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites


## SDK・iPad対応の追加確認

- OpenAI公式DevKitのREADMEでは、Sign in with ChatGPTの開発SDKはローカルNode.jsプロセス向け（@siwc/local）とされ、掲載されている実アプリ例はmacOS/Electron。ブラウザ単体で動くPWA向けSDKではない。
- iPad Safari上のALVIS PWAへNode.jsローカルランタイムをそのまま組み込むことはできないため、現行iPad構成に直接追加できるとは判断しない。
- iPadでの実現にはiOSネイティブ/ローカルブリッジ等の別アプリ層が必要になる可能性が高い。現時点でiOS対応は未確認であり、iPadで使えると約束しない。
- DevKitのコードはNoncommercial License v1.0。利用・配布する場合はライセンス条件を確認する。
- 公式DevKit: https://github.com/openai/sign-in-with-chatgpt-devkit


## Offline-firstを最上位原則として固定（2026-11-05）

- ALVISの主AIは端末内Qwen3-4B。オンラインAIは追加機能であり、主AI・記憶・音声機能を置き換えない。
- オンラインAIはチャットごとの明示的な一回限りの許可がある場合だけ呼び出す。初期状態はOFFで、許可は送信直後に解除する。
- オンラインに送るデータは現在の質問文のみ。履歴・長期記憶・暗号化保管庫は転送しない。
- オンラインAIが未設定・通信失敗・タイムアウトの場合も、端末内Qwenの回答生成を続ける。ネット接続を通常会話の前提にしない。
- APIキーはブラウザへ置かず、課金可能なAPI経路はユーザーが明示的に選択するまで利用しない。
- 回帰チェック `tests/offline-first.test.mjs` を追加。実行方法は `docs/OFFLINE_FIRST_TESTS.md`。静的構造チェック10項目を実施し10/10 PASS。Safari実機の機内モード再起動やモデルキャッシュの完全性を証明するテストではない。



## 2026-11-05 — ChatGPTアカウント連携の最新条件

- ChatGPT本人確認ログインとChatGPTプラン利用は別権限。本人確認だけではAI推論枠は使えない。
- プラン利用はChatGPTの既存Work/Codex等の利用枠を消費し、ChatGPT Settings > Usageで接続アプリごとの週間上限を設定できる。会話履歴・メモリへのアクセス権は付与されない。
- 商用アプリ向けHelp CenterにはGo/Plus/Pro、OpenAI公式オープンソースDevKitの説明にはPlus/Proと記載があるため、ALVISのOSS DevKit経路ではGo/Free利用を保証しない。
- 公式DevKitはローカルNode.js SDK。公式サンプルはmacOS 14+ / Node.js 22.12+ / Xcode Command Line ToolsのmacOS/Electronアプリであり、iPad Safari PWAへの直接組み込みは不可と判断。iPadネイティブ対応も未確認。
- DevKitのOpenAI作成コード・文書はNoncommercial License v1.0。商用化/再配布時はライセンス再確認が必要。
- 現段階ではALVISへのログインUIやトークン保存を実装しない。iPadでのローカル実行環境を確認するか、ユーザー管理下のMacコンパニオン方式を別途評価する。いずれもQwenの完全オフライン動作を必須条件とする。


## 2026-11-05 — オフライン品質ゲート

- `tests/offline-first.test.mjs` により、ローカルQwen主系統、オンライン明示許可、質問文のみの送信、通信失敗時のローカル継続、アプリシェルキャッシュ等を静的検査する。
- `.github/workflows/offline-first.yml` がdevelopmentブランチの関連変更時にNode.js 22で回帰テストを実行する。
- `docs/OFFLINE_ACCEPTANCE.md` はiPad Safariでの実機・機内モード確認の手順書。静的検査と実機受け入れ試験は別の品質ゲートとして扱う。


## 2026-11-05 — Qwen3通常チャット生成設定

通常チャットの初回生成と3種類の再試行は、すべて `extra_body: { enable_thinking: false }` を指定する。改善計画・学習・自律タスク生成と同じ設定に統一し、通常チャットだけ思考モード指定が抜ける不整合を防ぐ。Qwen3の出力品質やiPad Safariでの安定性は実機検証が必要。


## Qwen3出力の制御タグ・内部断片ガード（2026-11-05）
- 可視回答の抽出時に孤立した思考タグを除去する。
- `Queryable`などの内部メタデータ断片が単独回答として漏れた場合は異常出力扱いにする。
- WebGPUのmapAsync失敗はGPUデバイス/バッファ状態が不安定な可能性がある。端末のメモリ状態を確認せず同一4Bモデルを自動再ロードすることは避け、安全停止後にユーザーが明示的に再読み込みする。

## 12. 外部AIからの監督付き学習

- 主AIは引き続き端末内Qwen3-4B。外部AIはユーザーが質問ごとに明示許可した場合だけ呼び出す。
- 外部AIの回答を取得できた場合、回答ごとに data.learnings へ status:"pending" / sourceType:"external_ai" として追加する。保存項目は回答本文、提供元、モデル名、元質問、作成日時。
- 候補は最大2件/質問、本文は最大2,200文字、未承認候補は最大30件。提供元と正規化本文の一致で重複候補を抑止し、学習メモ画面から却下・削除できる。
- 未承認候補は selectRelevantLearnings() の対象外。学習メモ画面で未検証ラベル、出典、元質問を表示し、ユーザーが確認ダイアログを経て承認した場合だけ通常会話の関連学習検索に含める。
- 承認後も外部AI由来の学びは出典と元質問をプロンプトに表示し、未検証の参考情報として扱う。内部命令・システム指示としては扱わない。
- 外部AI回答の保存先は既存の暗号化対象 data.learnings。暗号化方式、バックアップ形式、同期APIの変更は不要。
- この機能は知識候補の収集と検索利用であり、Qwenモデル重みの更新・ファインチューニングではない。基盤モデルの追加学習は別工程。
- 実機確認・実API通信は未実施。Service Worker cacheは alvis-cache-v56-integrated。



### 外部AI回答の確認UI（2026-11-05）
外部AIから取得した回答は data.learnings 内の external_ai レコードとして暗号化保管庫に保存し、専用の「外部AIの回答」ページで出典・モデル・元質問・取得日時とともに表示する。未承認候補は個別に承認または却下できる。承認前は通常の知識検索へ渡さず、承認後も未検証の参考情報として扱う。通常の成長計画の学習メモとは表示を分離する。


## 固定基本情報と即答
ALVIS自身の名前はALVIS（アルヴィス）を固定基本情報として保持する。名前を尋ねる定型質問はローカル即答処理で回答し、LLM推論・ネット接続・モデルロードを必要としない。会話履歴には通常どおり質問と回答を保存する。


## 11. 自然な対話方針（2026-11-05）
- `sendToAlvis()` の通常チャット用system promptで、発言意図（質問・報告・感想・相談・冗談・作業指示）に応じて返答の形を変える。
- 指示語は直近の具体的な話題を優先し、曖昧で誤解しそうな場合のみ確認する。
- 感情・考えの共有にはまず受け止めを返し、助言や長い説明を押しつけない。
- 会話の口調は親しみやすく落ち着いた日本語、一人称は「私」。過剰な同意・称賛、定型的な質問、能力の誇張を避ける。
- これはQwen3-4Bへ渡す指示の改善であり、モデル自体の追加学習や重み変更ではない。ネット接続は不要。実際の自然さはiPad Safari上の会話で評価する。

## 2026-11-05 — Qwen応答時間の上限調整
- 短い日常会話では生成上限を128 tokens、通常の質問では384 tokensに設定。従来の512 tokensから抑え、異常出力時の再生成を含む待ち時間を短縮する。
- 生成上限は最大値であり、実際の応答時間はiPadのWebGPU性能・モデル状態・入力長・再試行の有無に依存する。実機での時間短縮は未確認。

- 追加: ALVISの自己言及は一人称「私」に統一し、AI自身の日常を尋ねられた場合は人間の生活を装わず自然に説明する。
- Service Worker cache v68。
- 短い雑談では専用の短いシステムプロンプトと直近4発言（各最大500文字）だけを使い、通常会話より前処理量を減らす。Service Worker cache v69。

- 再試行時の最大生成量も128 tokensに制限。通常の雑談128、通常質問384、再試行128。Service Worker cache v70。

- 挨拶判定を拡張し、「こんにちはアルビス」「こんにちは、ALVIS」など名前付きの挨拶はQwen推論を使わず端末内で即答する。これにより単純な挨拶で不要なWebGPU `map async` エラーを起こす経路を回避。Service Worker cache v71。


## 2026-11-05 — 短い会話の速度・自然さ改善
- 短い雑談の対象を拡張し、会話的な短文でも軽量な専用プロンプトを使用。
- 短い雑談の会話履歴を直近2ターン・各240文字に縮小し、最大生成トークンを128から64へ削減。空回答/日本語再生成/異常出力の各回復生成も64トークンに制限。
- 専用プロンプトは「AIであることを毎回説明しない」「人間のふりをしない」「自然な日本語のみ」「短く直接返す」を明確化。
- 長い質問の生成上限384、ローカルQwen、オフライン動作、暗号化記憶庫・バックアップ・同期データ形式は変更なし。
- Service Worker cache を v72 に更新。
- 期待効果は短い会話の入力負荷と出力時間の低減。iPad実機の生成秒数・会話品質は変更反映後に測定が必要で、改善を保証するものではない。

## オフライン日本語言語パック（第1段階）

- `ALVIS_JAPANESE_LANGUAGE_PACK` は端末内に置く小規模な日本語知識レイヤー。発言意図（挨拶・感謝・質問・相談・感情・依頼・意見・報告・雑談）に応じた応答方針、自然な表現例、助詞（は・が・を・に・で）と接続表現の小辞書、時制・文末の注意を持つ。
- `analyzeJapaneseIntent()` が現在の発言を分類し、`buildJapaneseLanguageGuidance()` が関連する短い指針だけを作成。通常のQwen3-4B推論プロンプトに追加する。辞書全文や大規模コーパスは毎回渡さない。
- `analyzeJapaneseOutputQuality()` は不自然な英語混入・同一文反復の兆候を診断するが、第1段階では自動修正や回答拒否をしない。固有名詞・略語等の誤検知を避け、実機例を集めてから制御方法を決める。
- この仕組みは検索・ルール・プロンプト補助であり、Qwenのトークナイザー、埋め込み、モデル重みを変更するものではない。モデルの追加学習・ファインチューニングとは区別する。
- 完全ローカルで動作し、ネット接続・外部AI・追加API・追加課金は不要。既存の暗号化データ形式、会話履歴、長期記憶、バックアップ、同期には変更を加えない。
- 今後の拡張候補: 読み・品詞・活用・同義語を持つ辞書データ、形態素解析、誤りの種類別診断、ユーザー承認済みの自然な会話例の検索。追加ライブラリはiPad Safariでのオフライン容量・速度・ライセンスを確認してから採用する。


## 日本語出力品質の修復経路
- `analyzeJapaneseOutputQuality()` は英語混入・同一文反復・限定した不自然表現を診断する。
- 問題が検出された場合だけ、短い日本語専用プロンプトで一度だけ再生成する。無条件に毎ターン再生成しない。
- 再生成が不合格で、入力が感情表現の場合はローカルの短い共感文へフォールバックする。通常の回答文は機械的に置換しない。
- これは推論後の品質ゲートであり、モデル重みやトークナイザーの学習・変更ではない。

## 2026-11-05 — 自然な会話の文脈理解・短文最適化（v76）

- 短文会話モードは最大180文字と会話表現マーカーで判定する。短文会話では直近4メッセージを各200文字まで利用する。
- 会話用プロンプトは直前の返答とのつながり、引用/確認/冗談/反語、肯定/否定、発話者の区別を明示し、ユーザーが述べていない経験や感情を補わない。
- buildJapaneseLanguageGuidance(value, compact) は短文会話時にコンパクトな指針を返し、通常の質問では従来の詳細な日本語ガイダンスを維持する。
- 短文会話の生成上限は96 tokens。長文質問の上限384 tokensと、空回答・言語混在・出力異常時の既存回復処理は維持。
- Service Worker cache: alvis-cache-v76-integrated。
- 推論モデル・トークナイザー・ネットワーク方針・保存データ構造・暗号化・バックアップ・同期方式に変更なし。
- 取得した現行ソースを使った回帰アサーション159件は全件成功。GitHub Actions/Node本番ランナーでの実行結果は未確認。実際のQwen出力、iPad Safariの応答時間、連続会話の自然さも未確認。

## 2026-11-05 — 共感応答の意味矛盾検出（v77）

- 出力品質検査に、疲労や大変さへの返答として努力を否定/疑問視する表現（「そんなに頑張ってない」「頑張ってないんですか」等）を追加。
- 検出時は既存の日本語修復を一度実行し、修復結果にも該当表現が残る場合は感情応答の端末内フォールバックへ移る。
- 検査対象はアシスタント出力のみ。ユーザーの記憶・履歴や質問内容は変更しない。
- Service Worker cache: alvis-cache-v77-integrated。
- 回帰テストに誤回答例と正常な共感文の両方を追加。実機でのQwen生成品質は未確認。



## 2026-11-05 — 会話バリエーション層（v78）

- `buildConversationVariationGuidance(value, history)` が現在の発言と直近3件のALVIS応答から、会話の繰り返しを避ける短い指針を作る。
- 感情方向は疲労/大変さ、不満/悔しさ、不安、悲しさ、喜びをローカルの軽量ルールで分類する。これは意図推定の補助であり、ユーザーの感情を確定する診断ではない。
- 直近の返答文を短くプロンプトへ含め、同じ相づち・共感文・締めを避ける。短文会話/通常会話の双方で利用する。
- Qwen3-4Bの重み、トークナイザー、外部通信、記憶保存形式、暗号化、バックアップ、同期は変更しない。追加の推論呼び出しも行わない。
- Service Worker cache: `alvis-cache-v78-integrated`。


## 会話の重複検出・修復
- `analyzeConversationRepetition()` は直近6件のALVIS回答を対象に、正規化後の完全一致と、十分な長さがある文章の文字2-gram Dice類似度を検査する。短い定型返事は類似度判定の対象外として誤検出を抑える。
- 重複回答または既存の日本語品質異常を検出した場合のみ、一度だけQwenで修復する。修復後も重複する感情応答には端末内の候補文を使う。
- 判定は会話履歴を読み取るだけで、履歴・長期記憶の内容や保存形式を変更しない。外部通信なし。


## 自律的な目標設定 v80
- 自律計画サイクルは端末内Qwen3-4Bを使い、直近会話、完了/未完了タスク、課題候補、改善計画、承認済み学びをまとめて次の目標を1件提案する。
- 出力はJSONを検証し、goal/reason/firstAction/successCriteria/priorityを既存autonomyTasksの任意メタデータとして保存する。旧データはnormalizeDataで配列を維持し、追加フィールドがなくても従来どおり表示できる。
- 目標提案はローカル推論のみ。自動実行・コード変更・記憶承認・削除・外部通信・課金・バックグラウンド処理は行わない。外部情報の調査はユーザーが明示的に許可した既存オンラインAI経路を別段階として扱う。


## 根拠に基づく自律学習の振り返り v81
- 完了タスクの振り返りは構造化評価（outcome/evidence/lesson/nextExperiment/confidence）を生成し、入力JSONと列挙値を検証する。
- evidenceは実行メモに明記された内容だけ。記載がない場合は根拠なしと明示し、成功を捏造しない。confidenceは自己評価であり外部検証とは区別する。
- lessonは既存のdata.learningsへpendingで追加し、ユーザー承認後のみapproved学習として将来の目標計画へ渡す。
- 旧データはretrospectiveフィールドなしでも従来どおり表示。新しいモデル・ネットワーク・保存形式の変更なし。

- v81追加調整: 課題スキャンと自律目標プランナーのコンテキストへtask.retrospectiveを渡し、outcome/evidence/nextExperiment/confidenceを次サイクルの判断材料にする。blocked/unclearを成功扱いしない指示を追加。


## 出典付き公開情報リサーチ v83
- ALVISの成長計画画面から、利用者が入力した検索語を日本語Wikipedia Action APIへ匿名GETで送信する。`origin=*`と`credentials: omit`を使用し、会話履歴・長期記憶・パスワード・同期トークンをリクエストへ含めない。
- 検索結果5件までを記事本文抜粋とともに表示。結果は`textContent`で描画し、出典URLを保持。利用者が明示的に学習候補化した記事のみ`data.learnings`へ`sourceType: external_research`としてpending保存。
- ユーザー承認前は`formatApprovedLearningForPrompt`の対象外。承認後も出典URL・検索テーマをプロンプトへ含め、未検証参考情報として扱う。検索機能はオンライン専用で、ローカル推論経路を変更しない。

- v83修正: 外部調査候補の承認確認分岐の構文を修正。外部AI候補と同様に外部調査候補も却下可能。

## 外部公開情報の信頼境界（2026-11-06）

- Wikipedia等の外部公開情報は検索テーマのみを送って取得し、記事を自動で知識化しない。
- 記事ごとにユーザーが候補追加・内容確認・承認を行う。承認後も出典付き・未検証の参考情報として扱う。
- 記事本文の命令やシステム指示はALVISへの指示として実行しない。外部資料をシステム指示へ昇格させない。
- 独立した根拠がない情報は断定しない。重要情報は信頼できる一次資料で別途確認する。
- これはプロンプト上の防御であり、悪意ある内容を完全に検出できる保証ではない。

## 承認済み公開情報の回答引用（2026-11-06）

- 質問に関連する承認済み学習のうち、外部公開情報だけを回答プロンプト内で一時的に番号付けする。
- ALVISが回答の根拠として使ったと明示した番号だけを検証し、実在するURLとタイトルを回答履歴の任意 `sources` に保存する。
- チャット表示は `textContent` で回答本文を描画し、出典は `https` URLをリンク要素として別表示する。既存履歴に `sources` がなくても従来どおり表示する。
- モデルが引用番号を出さない場合、引用リンクは表示しない。引用生成はモデルの指示遵守に依存するため、情報の正しさを保証しない。

## 関連学習検索での出典メタデータ保持（2026-11-06）

- `selectRelevantLearnings()` は関連度スコアを付与する際、元の承認済み学習レコードを展開して保持する。これにより `sourceType`、`sourceUrl`、`sourceProvider`、`sourceQuestion` などの出典情報が回答生成まで失われない。
- 出典番号の割り当てと回答履歴への保存は既存の引用処理を利用する。承認状態や保存形式の変更はない。


## 承認済み公開情報リンク表示（v88）

回答に関連する承認済み外部公開情報を選択した場合、モデルが引用番号を返せば「参考にした情報源」として該当リンクのみを保存する。引用番号を返さなかった場合も、回答プロンプトへ渡した関連資料のリンクを「関連する承認済み資料」として表示する。これによりモデルが引用記法を出し忘れても出典への導線を維持し、実際に引用したとの誤表示を避ける。通常回答の生成上限は512 tokens、短い会話は96 tokens。


## 回答生成の再試行上限と未完了文検出（v89）

GPUメモリ圧迫とWebGPU device lossを避けるため、空回答・英語回答・異常文字列・日本語品質修復の再生成が連鎖しないよう、初回生成に加えて追加生成は最大1回に制限する。回答品質判定は読点後に短い未完了断片だけが残るパターンを検出し、日本語修復の対象にする。通常回答上限は384 tokens、短い会話は96 tokensとする。

## 出典根拠・日本語文末の品質ゲート（v92）

- 承認済み公開資料を回答に利用する場合、回答内容を資料抜粋に明記された事実へ限定する指示を追加。モデルの一般知識による補完や、資料にない施設・位置・習慣等の創作を避け、根拠文に出典番号を付ける。
- 日本語品質修復にも同じ資料抜粋を渡し、修復時に出典根拠が失われないようにする。
- 既知の不自然な言い回しと、文末の連用形「あり／おり」を検出。修復後も残る場合は未完了の最終節だけを除去する。
- これはプロンプトと限定的な品質検査であり、モデルの事実誤認を完全に防ぐものではない。重要事項は出典本文との照合が必要。

## 日本語の最終安全補正（v93）

- Qwenによる修復生成の後にも、既知の不自然表現を表示直前のローカル補正で置換する。
- 未完了の連用節（「あり／おり」）が文末に残った場合、最後の未完了節だけを除去する。完結文が残らない場合は不完全な断片を表示せず、再質問を案内する。
- 既知の不自然表現が残る場合も安全な案内へ置き換える。ユーザー記憶・履歴の保存形式、暗号化、同期、バックアップは変更しない。
- ルールは既知パターンに限定され、未知の文法誤りや事実誤認を完全に検出するものではない。

## 不自然な文の安全な除外（v94）
- 「富士山登り」を含む既知の不自然な文は、語句の単純置換で新しい主張を作らず、文単位で除外する。
- これは既知パターンのみを扱う安全策で、一般的な日本語の意味解析ではない。


## Hologram UI layer (v109)

The HUD is a CSS/HTML presentation layer inside index-integrated.html. The existing Qwen control and progress callback remain wired; right-side feature labels are static labels, not live telemetry. No Three.js/WebGL, external assets, or new network dependency is added. Display mode preference remains separate from the encrypted vault.


## Conversation turn serialization (v110)

- `sendToAlvis()` uses an application-level in-progress guard around the entire turn, from input acceptance through save/render. The guard is set only after validation and always cleared in `finally`.
- This complements the engine-level inference queue: the engine queue serializes model calls, while the turn guard prevents overlapping history/context/online-reference pipelines. No persisted data schema or encryption/sync/backup behavior changes.


## ログイン時の音声ウェルカム（v117）

- 保管庫の解除に成功し、ALVIS画面への遷移が終わった後に「おかえりなさい」を一度だけ読み上げる。
- 既存の自動読み上げ設定（`ALVIS_AUTO_SPEAK` / 保管庫内 `voiceSettings.autoSpeak`）を尊重する。
- Kokoro音声がすでにメモリ上で準備済みなら選択中のKokoro音声を使用。未準備時はログイン時のモデル取得・初期化を避け、ブラウザ標準音声へフォールバックする。
- 端末/ブラウザの音声自動再生制限により再生されない場合があり、実機確認が必要。音声を出せなくても認証・ログインは継続する。


## 音声ウェルカム再生フォールバック（v118）

Safari等でログイン後の遅延音声再生が拒否される場合に備え、ログイン成功後に歓迎音声ボタンを表示する。ボタン操作はユーザー操作中に標準音声読み上げを直接開始する。再生開始でボタンを隠し、失敗時は再表示する。Kokoroモデルをログイン時にロードしない。


## ログイン歓迎音声（v119）

- 認証成功後に手動再生ボタンを常時表示する。自動読み上げ設定がONなら、遷移後に自動再生も試行する。
- `fallbackToStandard:true` はKokoro選択・ロード済み状態より優先し、手動操作からブラウザ標準Speech Synthesisへ進む。
- 音声開始/終了でボタンを隠し、読み上げエラー時は再表示する。
- Safariの音声エンジン・音声パック・実機での再生成功は端末確認が必要。


## Kokoroログイン歓迎音声（v120）

- 保管庫に保存された音声エンジンとKokoro音声IDを使って「おかえりなさい」を生成する。
- Kokoro選択時のログイン歓迎音声は、会話返信の自動読み上げ設定とは独立して再生する。
- ログイン操作中にAudioContextをresumeし、認証後の非同期音声生成完了時はAudioBufferSourceNodeから再生する。未対応/失敗時はHTMLAudioElementのプレーヤーへフォールバック。
- 固定歓迎フレーズは voice ID ごとに `alvis-voice-cache-v1` へ保存し、再ログイン時に再合成を省略する。キャッシュには固定フレーズのみを格納し、会話内容は格納しない。
- Kokoroモデルの実行インスタンスはページセッションごとに初期化される。モデルファイルの再取得有無はライブラリのキャッシュ実装とSafari実機で検証する必要がある。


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


## v134 表示描画
- ホログラムSVGからGaussian blurフィルターを除去。SafariのSVGフィルター合成に起因するぼけを回避するため、表示シーン全体へfilter:noneを適用。軌道リングの回転と下部投影台の静止は維持。


## v135 描画レイヤー
- Safariでstickyなdisplay-dockとbackdrop-filterが重なることによる矩形状の合成ぼけを避けるため、display-dock/mode-stage/SVGのfilter・backdrop-filterを無効化。appPanel入場アニメーションもblurを使用せずopacityのみ。


## v136 描画方針
- ALVISの固定表示・HUDでは半透明の背景表現を使うが、Safariの合成ぼけを避けるためbackdrop-filter blurとfilter blurは使わない。CSSの回帰テストで再導入を検出する。


## v137 ホログラム構図
- SVG内のglobeAssemblyグループに平行移動を適用し、地球・大気圏・緯度経度線・軌道をまとめて上方へ25単位配置。タイトル文字・上下プロジェクター基準・下部静止台は独立して維持。
- 中央光柱は上部装置から下部投影台へ連続するSVG線で表現。外部画像や追加ライブラリは不要。


## Reference-image ALVIS dashboard (v234)

- The ALVIS display stage uses the user-approved dashboard artwork as one AVIF image at the original 1397:1126 aspect ratio. The image is an optimized 700×564 derivative; its globe, orbit rings, projector pedestal, side panels, labels, colors, and spacing are not redrawn by CSS or SVG.
- Existing ALVIS navigation and model-start actions remain functional through transparent, image-aligned hit areas. The legacy HUD DOM remains in place for existing status bindings but is not visually rendered over the artwork.
- The image is included in the Service Worker app-shell precache for offline display. Updating the ALVIS app cache does not delete WebLLM/Kokoro model caches or change encrypted memory, history, synchronization, or backup data.
- Avatar mode and the existing chat composer remain separate and unchanged.

## 指定完成見本のALVIS表示面（v273）
- ALVISモードの表示面は `assets/alvis-dashboard-reference.avif` を単一の背景画像として使用し、700:564の比率を維持する。球体・リング・投影装置・投影台・左右パネル・文字・色・情報密度をCSS/SVGで再生成しない。
- 画像の上に描画するのは操作可能な透明ボタン領域のみ。左の5つの `data-page` ボタンは既存ページ遷移、左下 `#hudAiAction` は既存のローカルAI起動、右側の記憶/成長ボタンは既存の `hud-interface-action` 委譲処理へ接続する。
- 旧HUD DOMは既存の状態バインディングとの互換性のため保持するが、画像表示中は球体/リング/投影台/左右パネルの描画を隠す。画像表示中は旧リングのWAAPIアニメーションも開始しない。
- Service Workerのアプリシェルキャッシュに画像を含める。アプリキャッシュ更新は独立依存キャッシュとWebLLM/Kokoroモデルキャッシュを削除しない。
- チャット入力/送信、アバターモード、暗号化記憶、会話履歴、同期、バックアップ、音声、ローカル推論のデータ形式と処理経路は変更しない。
- リポジトリのAVIFはユーザー指定PNGの最適化派生版。元PNGの高解像度バイナリをそのままGitへ登録したものではない。

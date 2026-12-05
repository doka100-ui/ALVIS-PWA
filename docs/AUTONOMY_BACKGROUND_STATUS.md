# ALVISバックグラウンド自律運転の現状

更新: 2026-12-05
対象: developmentのみ。main/productionは変更しない。

## 追加したバックグラウンド監査

`.github/workflows/alvis-background-autonomy-audit.yml` を追加した。

- GitHub Actionsのscheduleで6時間ごとに実行する。手動実行も可能。
- checkoutは常にdevelopment固定。contents:read、認証情報の永続化なし。
- 公開学習Workerの固定ソース11件と重複の有無を検査する。
- 公開学習Worker、出力正規化、クライアント、デプロイ設定、自律更新ポリシーのNode.jsテストを実行する。
- 実行結果をActions Summaryへ出力する。
- 個人の会話、長期記憶、履歴、暗号化バックアップにはアクセスしない。
- この監査はコードを自動生成・変更・マージしない。テストと自己点検をバックグラウンドで継続するための第一段階。

## 現在の実装境界

| 機能 | 状態 |
|---|---|
| 端末を閉じた状態でGitHub側の定期監査 | workflow追加。初回スケジュール実行待ち |
| 公開情報のAI調査 | Worker実装済み。Cloudflare初回配置待ち |
| 調査結果の安全な整形・pending保存 | 実装済み・Nodeテスト対象 |
| 自律更新ポリシー | 実装済み。docs/新規テストのみ許可する保守的ゲート |
| AIによるコード修正案の生成 | 未実装 |
| 修正案を別ブランチ/PRで提示 | 未実装 |
| 自動マージ・本番反映 | 実装しない。ユーザー承認を前提にする |

## 稼働に必要な外部設定

公開学習Workerを実際に定期稼働させるには、Cloudflare側のKV namespace作成と、GitHub repository settingsへの以下の登録が必要。

- Actions secret: `CLOUDFLARE_API_TOKEN`
- Actions secret: `CLOUDFLARE_ACCOUNT_ID`
- Actions variable: `ALVIS_PUBLIC_LEARNING_KV_ID`

値はチャットやソースコードへ貼らず、GitHubのSettings → Secrets and variables → Actionsへ登録する。登録後、developmentのWorkerファイルに変更が入るとdeploy workflowが実行される。現在はこれらの設定が確認できていないため、Workerの稼働・Cron実行を成功済みとは扱わない。

## 次段階

1. Cloudflare Workerを配置し、/healthのschedule/sourceCursor/lastRunを確認する。
2. AIが公開資料から改善提案を生成する形式を固定する。
3. 提案の差分をdevelopment向けの別ブランチへ作成し、テスト成功後にDraft PRとして提示する仕組みを実装する。
4. まずdocsと新規テストだけを対象にし、アプリ本体・Service Worker・認証・暗号化・記憶・同期・バックアップは自動変更対象に含めない。
5. 自動マージは行わず、ユーザー確認を必須とする。


## 2026-12-05: 自己強化提案の生成レイヤー

- 公開資料の自己点検AIへ、改善提案（title/goal/rationale/validation/areas）を出力する形式を追加。
- 出力正規化で各項目の長さ・型・秘密情報を検査し、許可された改善分野だけを保持する。
- 根拠不足なら提案をnullにする。提案はpendingの公開学習レコードに保存され、実行可能コードとして扱わない。
- 提案には目的・理由・検証方法を必須化し、個人データや秘密情報を対象にしない。
- まだGitHubへのパッチ生成・PR作成・コード反映は行わない。次段階で提案を安全ポリシーに照合し、許可範囲だけDraft PRにする。


## 2026-12-05: 自然な日本語の継続研究

- 6時間ごとの公開研究ソースに、文化庁「公用文作成の考え方」を追加。固定ソース巡回は11件から12件へ拡張。
- 日本語品質の評価軸を追加: 文脈・相手の言葉遣い・求める詳しさへの適合、自然な口語、過剰な敬語/直訳調の回避、結論優先、重複説明や不要な確認質問の抑制、簡潔さと正確さの両立。
- 公用文資料をそのまま会話スタイルに転用しないよう明示。読みやすさの原則だけを参照し、会話は硬い役所文書調にしない。
- 改善提案の許可分野に `japanese-language` を追加。提案は引き続きpendingで、アプリの返答ロジックへ自動反映しない。
- 追加テスト: 12ソース巡回、/healthのソース数、日本語研究時のプロンプト基準、日本語改善分野の正規化。
- 現時点では研究・改善候補を作る層の追加。ALVISの実際の会話品質が自動で改善されたとは扱わない。Cloudflare Workerの初回配置/KV/Secrets設定が未完了なら、Worker Cronの実稼働も未確認。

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

# ALVIS Google Drive OAuth設定手順（development）

更新: 2026-12-04

この手順は、ALVISのGoogle Drive接続UIで使う **短命アクセストークン方式** の設定です。アプリ終了中のバックグラウンド接続やrefresh tokenの発行・保存は行いません。

## 事前に知っておくこと

- ALVISが要求する権限は 'https://www.googleapis.com/auth/drive.file' のみです。ALVISが作成したファイルにアクセスするための範囲で、Google Drive全体を読み取る権限は要求しません。
- Google OAuth Client IDは公開識別子です。ALVIS画面に入力して構いません。Googleアカウントのメールアドレスと公開OAuth Client IDは端末内に保存できますが、GoogleパスワードはALVISに入力・保存しません。
- Client Secret、refresh token、サービスアカウント秘密鍵はALVISにもGitHubにも入力・保存しません。チャットにも貼り付けないでください。
- この方式はGoogle Identity ServicesのToken modelを使用します。ユーザーが接続ボタンを押してGoogleの同意を行い、短命access tokenをメモリ内だけで使います。期限切れ後は再接続が必要です。
- 現在登録するoriginはdevelopmentのみ。本番originは追加しません。

## Google Cloud Consoleでの設定

1. [Google Cloud Console](https://console.cloud.google.com/)を開き、プロジェクトを新規作成するか、ALVIS用の既存プロジェクトを選択します。
2. APIライブラリから **Google Drive API** を有効にします。
3. Google Auth Platform / OAuth同意画面を設定します。アプリ名はALVIS、利用するアカウント種別は個人Googleアカウントで使う場合はExternalを選び、テスト中は自分のGoogleアカウントをTest usersへ追加します。
4. Data Access / Scopesには 'https://www.googleapis.com/auth/drive.file' だけを追加します。'drive' などDrive全体への権限は追加しません。
5. Clients / Create clientから **Web application** を選びます。
6. Authorized JavaScript originsに次のoriginを登録します（末尾にパスを付けません）。

   https://development.alvis-pwa.pages.dev

7. このToken modelのpopup flowではredirect URIを使用しません。別のOAuth flow用のredirect URIを推測で追加しないでください。
8. 作成されたOAuth Client ID（...apps.googleusercontent.com）をコピーします。Client Secretは使いません。

## ALVISで接続する

1. development版ALVISを開き、保管庫へログインします。
2. 「クラウド同期」ページで普段使っているGoogleアカウントのメールアドレスを入力します。
3. 初回だけ「初回設定」を開き、Google Cloudで発行したOAuth Client IDを入力します。これはGmailアドレスではありません。Client IDはこの端末に保存され、次回から入力不要です。
4. 「Google Driveに接続」を押します。初回は認証ライブラリの準備が完了した後、同じボタンをもう一度押すとGoogle公式ログイン画面が開きます。
5. Googleの公式画面でパスワード入力・2段階認証・権限確認を行います。パスワードはALVISへ入力・保存されません。メールアドレスはログイン候補としてGoogleへ渡されます。
6. 接続後に「接続テスト」を押すと、ALVIS専用フォルダ内に一時ファイルを作成・読取・削除します。
6. 「暗号化バックアップをDriveへ保存」は、ALVISログイン中にユーザーが押した場合だけ、端末内の暗号化レコードを復号せず新しい日時付きファイルとして保存します。
7. 「承認済み公開学習メモをDriveへ保存」は、ユーザーが承認したCloudflare公開研究だけを新しいJSONファイルとして保存します。編集可能な学習メモ本文、会話、長期記憶は含めません。自動アップロードや既存ファイルの上書きは行いません。
8. Driveバックアップを復元する場合は「Drive内バックアップ一覧」を押し、`ALVIS_BACKUP_...json` を選択して「選択したバックアップから復元」を押します。ALVISパスワード入力と端末データ置換の最終確認が必要です。元のDriveファイルは削除・変更しません。対象は最新100件、最大5MBです。

## 接続解除・権限の取り消し

- 「この端末で切断」は、ALVISとDrive client内部のaccess token参照を破棄し、進行中のDrive fetchを中断します。Drive上のALVISフォルダやファイルは削除しません。
- Googleアカウントから権限自体を取り消す場合は、[Googleアカウントのサードパーティ接続](https://myaccount.google.com/permissions)を開き、ALVISのアクセスを削除してください。
- ALVISをロックするかページを閉じると、access token参照をメモリから破棄し、進行中のDrive fetchをAbortControllerで中断します。Client IDとALVISフォルダID以外のOAuth tokenは保存しません。

## 現時点の制限

- Driveへの接続・テスト用ファイル操作、ユーザー操作による暗号化バックアップ保存、承認済み公開学習メモの手動保存、暗号化バックアップの一覧・手動復元に対応しています。学習成果の自動保存、既存同期Workerとの統合はまだ行いません。
- Drive一覧・復元はALVISを開いてログインし、Google Driveへ接続している間だけ使えます。アプリを完全終了した後の定期実行には使えません。GoogleのToken modelは短命access token方式で、バックエンドrefresh tokenを発行・保持しません。アプリ終了中のDrive保存は、継続OAuth権限とバックエンドSecret Storeについて別途説明・明示同意を得てから設計します。
- ALVISの既存 /sync/vault-load /sync/vault-save、AES-GCM保管庫、バックアップ/復元形式とは独立しています。

## 公式資料

- [Google Identity Services: Token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model?hl=ja)
- [Google Identity Services: Client ID setup](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid?hl=ja)
- [Google Identity Services: JavaScript reference](https://developers.google.com/identity/oauth2/web/reference/js-reference?hl=ja)

// ALVIS Commander task router — deterministic, local-only classification.
// This module never makes network requests, selects paid providers, or changes stored data.
const PATTERNS = Object.freeze({
  action: /(?:進めて|実装して|作って|直して|変更して|更新して|削除して|保存して|復元して|デプロイして|設定して|予約して|送って|購入して|実行して)/u,
  current: /(?:最新|現在|明日|昨日|今週|来週|ニュース|天気|気温|株価|為替|価格|料金|営業時間|開催|試合結果|スケジュール|今どうなって|今日の(?:天気|気温|ニュース|価格|料金|営業時間|予定|状況))/u,
  reasoning: /(?:なぜ|どうして|比較|違い|メリット|デメリット|原因|分析|検討|判断|戦略|設計|仕組み|可能性|最適|どちらが|どう思う|詳しく|深く)/u,
  personal: /(?:私|僕|自分|家族|仕事|体調|症状|薬|住所|予定|前に話した|覚えてる|覚えている|私の)/u
});

export function classifyAlvisTask(question, options = {}) {
  const text = String(question || "").normalize("NFKC").trim();
  const online = options.online === true;
  const hasImage = options.hasImage === true;
  const matches = {
    action: PATTERNS.action.test(text),
    current: PATTERNS.current.test(text),
    reasoning: PATTERNS.reasoning.test(text),
    personal: PATTERNS.personal.test(text)
  };

  let task = "conversation";
  let label = "通常会話";
  let reason = "通常の会話として端末内Qwen3へ渡す";
  if (hasImage) {
    task = "image_context";
    label = "画像を含む依頼";
    reason = "画像データを保持し、対応可能な端末内機能だけを使う";
  } else if (matches.action) {
    task = "action";
    label = "実行・変更";
    reason = "変更対象と安全条件を確認してから進める";
  } else if (matches.current) {
    task = "current_information";
    label = "最新情報が必要";
    reason = online
      ? "オンライン情報が利用可能か確認し、出典と取得時点を重視する"
      : "オフラインのため最新情報を断定せず、端末内知識で回答可能範囲を示す";
  } else if (matches.reasoning) {
    task = "deep_reasoning";
    label = "深い推論";
    reason = "論点・根拠・不確実性を分けて検討する";
  } else if (matches.personal) {
    task = "personal_context";
    label = "個人文脈";
    reason = "必要な承認済み記憶だけを選び、無関係な記憶を混ぜない";
  }

  return Object.freeze({
    task,
    label,
    reason,
    onlineAvailable: online,
    externalProvider: "none",
    paidProviderAllowed: false,
    matches: Object.freeze(matches)
  });
}


/**
 * Select the execution path without performing network or model operations.
 * External collaboration is never automatic: it requires a one-turn opt-in,
 * an online connection, and an already configured gateway.
 */
export function resolveAlvisExecutionRoute(question, options = {}) {
  const decision = classifyAlvisTask(question, options);
  const online = options.online === true;
  const hasImage = options.hasImage === true;
  const externalOptIn = options.externalOptIn === true;
  const gatewayConfigured = options.gatewayConfigured === true;

  if (hasImage) {
    return Object.freeze({
      ...decision,
      route: "local_image_archive",
      routeLabel: "端末内の画像保管",
      routeReason: "画像を暗号化保管し、画像認識を装わず端末内で処理する",
      externalCall: false,
      fallbackRoute: "local_only"
    });
  }

  if (externalOptIn && online && gatewayConfigured) {
    return Object.freeze({
      ...decision,
      route: "manual_external_assist",
      routeLabel: "外部AI参考意見＋端末内Qwen3統合",
      routeReason: "この1回だけ明示的に許可されたため、質問文のみをゲートウェイへ送り、最終回答は端末内Qwen3が統合する",
      externalCall: true,
      fallbackRoute: "local_model"
    });
  }

  const route = online ? "local_model_online" : "local_model_offline";
  const routeReason = decision.task === "current_information"
    ? (online
      ? "外部送信の明示許可がないため端末内Qwen3を使用し、最新情報は未確認として扱う"
      : "通信がないため端末内Qwen3を使用し、最新情報は断定しない")
    : "外部送信を行わず、端末内Qwen3と承認済みの端末内文脈を使用する";
  return Object.freeze({
    ...decision,
    route,
    routeLabel: online ? "端末内Qwen3" : "オフライン・端末内Qwen3",
    routeReason,
    externalCall: false,
    fallbackRoute: "local_model"
  });
}

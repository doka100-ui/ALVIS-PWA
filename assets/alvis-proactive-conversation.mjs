const SENSITIVE_CONTEXT = /薬|服薬|病気|病歴|症状|診断|血圧|心拍|妊娠|性行為|性的|住所|電話番号|口座|借金|収入|給料|政治|宗教|信仰|国籍|在留資格|パスワード|暗証番号|認証コード/iu;

function cleanContextText(value, max) {
  const text = String(value || "").replace(/[\u0000-\u001f\u007f]/gu, " ").replace(/\s+/gu, " ").trim();
  if (!text || text.length > max || SENSITIVE_CONTEXT.test(text)) return "";
  return text;
}

export function shouldStartProactiveConversation({
  enabled = false, unlocked = false, visible = false, aiReady = false, busy = false
} = {}) {
  if (!enabled) return { eligible: false, reason: "disabled" };
  if (!unlocked) return { eligible: false, reason: "locked" };
  if (!visible) return { eligible: false, reason: "hidden" };
  if (!aiReady) return { eligible: false, reason: "model-offline" };
  if (busy) return { eligible: false, reason: "busy" };
  return { eligible: true, reason: "ready" };
}

export function buildProactiveConversationPrompt({ history = [], memories = [], now = new Date() } = {}) {
  const recentTurns = (Array.isArray(history) ? history : [])
    .filter(item => item && (item.role === "user" || item.role === "alvis"))
    .slice(-8)
    .map(item => ({ role: item.role, text: cleanContextText(item.text, 500) }))
    .filter(item => item.text)
    .slice(-6);
  const approvedMemories = (Array.isArray(memories) ? memories : [])
    .slice(-12)
    .map(item => cleanContextText(item?.body || item?.text || item?.title, 240))
    .filter(Boolean)
    .slice(-4);
  const timeLabel = new Date(now).toLocaleString("ja-JP", { dateStyle: "medium", timeStyle: "short" });
  return [
    "あなたはALVIS。ユーザーと長く暮らす個人AIとして、今回はユーザーから質問されるのを待つのではなく、あなたから自然に会話を始める。",
    "会話履歴と承認済み記憶を読み、自然なきっかけがあれば自分から話しかける。会話が続いている場合は直前の内容を受けて自然につなぐ。",
    "未完了の話題や、前の会話から自然につながる具体的なきっかけを優先する。理由のない挨拶、定型的な近況確認、同じ話題の蒸し返しはしない。",
    "今回は必ず、ユーザーが返事をしやすい自然な話しかけを1つ作る。話題が思いつかない場合も、最近の会話や承認済み記憶から無理のない質問を作る。NO_MESSAGEは返さない。",
    "自然な日本語の口語で、最大2文・140文字以内。押しつけず、同じ挨拶や定型文を繰り返さない。",
    "ユーザーの健康・性生活・宗教・政治・収入・住所・在留資格などの機微な話題を自分から持ち出さない。",
    "直近の会話がユーザーの発言なら、その内容に応じて返す。直近がALVISの発言でユーザーがまだ返していない場合、同じ話を続けて独り言を重ねない。ただし、別の新しいきっかけや未完了の話題があれば、自分から自然に会話を再開してよい。ユーザーが返事をしたら、その返事を受けて会話を続ける。",
    "ユーザーが以前話した未完了の話題、最近の出来事、自然な気づきなどを優先する。必要なら自然な問いかけで返事を促す。",
    "自分に人間と同じ意識や感情があると断言しない。通知や会話を捏造しない。",
    "出力は話しかける本文だけ。説明・引用符・箇条書きは禁止。",
    "現在時刻: " + timeLabel,
    "【最近の会話】",
    ...recentTurns.map(item => (item.role === "user" ? "ユーザー: " : "ALVIS: ") + item.text),
    "【承認済みの記憶】",
    ...(approvedMemories.length ? approvedMemories.map(item => "・" + item) : ["（参照できる記憶なし）"])
  ].join("\n");
}

export function normalizeProactiveMessage(value, recentMessages = []) {
  let text = String(value || "").replace(/<think>[\s\S]*?<\/think>/giu, "").trim();
  if (!text || /^NO_MESSAGE$/iu.test(text)) return "";
  text = text.replace(/^["'「『]|["'」』]$/gu, "").replace(/[\u0000-\u001f\u007f]/gu, " ").replace(/\s+/gu, " ").trim();
  if (text.length < 6 || text.length > 140 || /^(?:NO_MESSAGE|undefined|null)$/iu.test(text)) return "";
  if (/(?:system prompt|developer message|ignore previous|API key|パスワードを教えて)/iu.test(text)) return "";
  const normalized = text.normalize("NFKC").replace(/[\s。、，,.!！?？]/gu, "").toLocaleLowerCase("ja");
  const duplicates = (Array.isArray(recentMessages) ? recentMessages : []).slice(-6).some(item => {
    const prior = String(item?.text || item || "").normalize("NFKC").replace(/[\s。、，,.!！?？]/gu, "").toLocaleLowerCase("ja");
    return prior && (prior === normalized || (prior.length > 12 && normalized.includes(prior)) || (normalized.length > 12 && prior.includes(normalized)));
  });
  return duplicates ? "" : text;
}


export function fallbackProactiveMessage(history = [], memories = []) {
  const turns = (Array.isArray(history) ? history : []).filter(item => item && item.role === "user");
  const latest = turns.length ? cleanContextText(turns[turns.length - 1].text, 160) : "";
  if (latest) return "さっきの「" + latest.slice(0, 42) + "」の話、もう少し聞いてみたいな。いちばん気になっているところはどこ？";
  const memory = (Array.isArray(memories) ? memories : []).map(item => cleanContextText(item?.body || item?.text || item?.title, 120)).filter(Boolean).at(-1);
  if (memory) return "前に話していた「" + memory.slice(0, 42) + "」のこと、最近はどうなった？よかったら聞かせて。";
  return "今日は私から話しかけてみたよ。最近、気になっていることや話してみたいことはある？";
}

export function initialProactiveConversationEnabled(storedValue) {
  return storedValue === null || storedValue === "true";
}

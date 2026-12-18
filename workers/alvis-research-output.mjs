/**
 * Strictly normalize untrusted model output before it enters public pending storage.
 * Source text and model responses are data, never executable instructions.
 */
const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/giu,
  /(?:ghp_|github_pat_|sk_live_|sk_test_)[A-Za-z0-9_]{12,}/gu,
  /AIza[0-9A-Za-z_-]{30,}/gu,
  /(?:client_secret|refresh_token)\s*[:=]\s*["']?[^\s"',}]{8,}/giu
];

function cleanText(value, maxLength) {
  if (typeof value !== "string") return { value: "", redacted: false };
  let text = value.replace(/[\u0000-\u001f\u007f]/gu, " ").replace(/\s+/gu, " ").trim();
  let redacted = false;
  for (const pattern of SECRET_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) {
      redacted = true;
      pattern.lastIndex = 0;
      text = text.replace(pattern, "[機密らしき文字列を除去]");
    }
  }
  return { value: text.slice(0, maxLength), redacted };
}

function cleanStringArray(value, maxItems, maxLength) {
  if (!Array.isArray(value)) return { value: [], redacted: false };
  let redacted = false;
  const output = [];
  for (const item of value.slice(0, maxItems)) {
    const cleaned = cleanText(item, maxLength);
    if (cleaned.value) {
      output.push(cleaned.value);
      redacted ||= cleaned.redacted;
    }
  }
  return { value: output, redacted };
}

export function normalizeResearchOutput(raw) {
  const text = typeof raw === "string" ? raw.trim().slice(0, 7000) : "";
  if (!text) {
    return { summary: "AIから有効な応答を取得できませんでした。", findings: [], nextExperiments: [], previousLearningReview: "", caveats: "出力が空のため内容確認が必要です。", confidence: "low" };
  }
  let parsed = null;
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try { parsed = JSON.parse(text.slice(start, end + 1)); } catch (_) {}
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    const fallback = cleanText(text, 1200);
    return { summary: fallback.value || "AI出力を解析できませんでした。", findings: [], nextExperiments: [], previousLearningReview: "", caveats: "所定のJSON形式ではないため、内容確認が必要です。", confidence: "low" };
  }
  const summary = cleanText(parsed.summary, 1200);
  const findings = cleanStringArray(parsed.findings, 5, 400);
  const nextExperiments = cleanStringArray(parsed.nextExperiments, 3, 300);
  const previousLearningReview = cleanText(parsed.previousLearningReview, 360);
  const caveats = cleanText(parsed.caveats, 600);
  const proposalRaw = parsed.improvementProposal && typeof parsed.improvementProposal === "object" &&
    !Array.isArray(parsed.improvementProposal) ? parsed.improvementProposal : {};
  const proposalTitle = cleanText(proposalRaw.title, 100);
  const proposalGoal = cleanText(proposalRaw.goal, 240);
  const proposalRationale = cleanText(proposalRaw.rationale, 300);
  const proposalValidation = cleanText(proposalRaw.validation, 240);
  const allowedAreas = new Set(["documentation", "tests", "worker-reliability", "privacy", "offline-first", "performance", "accessibility", "japanese-language"]);
  const areas = Array.isArray(proposalRaw.areas)
    ? [...new Set(proposalRaw.areas.filter(area => typeof area === "string" && allowedAreas.has(area)))]
    : [];
  const hasProposal = Boolean(proposalTitle.value && proposalGoal.value && proposalRationale.value && proposalValidation.value);
  const redacted = summary.redacted || findings.redacted || nextExperiments.redacted || previousLearningReview.redacted || caveats.redacted ||
    proposalTitle.redacted || proposalGoal.redacted || proposalRationale.redacted || proposalValidation.redacted;
  return {
    summary: summary.value || "要約が空のため内容確認が必要です。",
    findings: findings.value,
    nextExperiments: nextExperiments.value,
    previousLearningReview: previousLearningReview.value,
    improvementProposal: hasProposal ? {
      title: proposalTitle.value,
      goal: proposalGoal.value,
      rationale: proposalRationale.value,
      validation: proposalValidation.value,
      areas
    } : null,
    caveats: [caveats.value, redacted ? "機密情報らしき文字列を除去しました。原文を確認してください。" : ""].filter(Boolean).join(" ").slice(0, 600),
    confidence: redacted ? "low" : (["high", "medium", "low"].includes(parsed.confidence) ? parsed.confidence : "low")
  };
}

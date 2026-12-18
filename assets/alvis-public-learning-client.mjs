const MAX_RESPONSE_BYTES = 256 * 1024;
const SOURCE_HOSTS = new Set(["developers.cloudflare.com", "raw.githubusercontent.com", "www.bunka.go.jp"]);

function boundedText(value, max, label) {
  if (typeof value !== "string" || !value.trim() || value.length > max) {
    throw new TypeError("Invalid public learning " + label);
  }
  return value.trim();
}

function validSourceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && SOURCE_HOSTS.has(url.hostname) && !url.username && !url.password;
  } catch (_) {
    return false;
  }
}

export function normalizePublicLearningWorkerUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError("公開学習WorkerのURLを入力してください");
  }
  const url = new URL(value.trim());
  if (url.protocol !== "https:" || !url.hostname.endsWith(".workers.dev") ||
      url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new TypeError("HTTPSのCloudflare workers.dev URLを入力してください");
  }
  return url.origin;
}

async function readBoundedResponseText(response) {
  const declaredLength = Number(response.headers?.get?.("content-length") || 0);
  if (declaredLength > MAX_RESPONSE_BYTES) throw new Error("公開学習結果がサイズ上限を超えています");
  if (!response.body?.getReader) {
    const raw = await response.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_RESPONSE_BYTES) {
      throw new Error("公開学習結果がサイズ上限を超えています");
    }
    return raw;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error("公開学習結果がサイズ上限を超えています");
      }
      chunks.push(value);
    }
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

function normalizeRecord(record) {
  if (!record || typeof record !== "object" || Array.isArray(record) ||
      record.schemaVersion !== 1 || record.privacyClass !== "public" ||
      record.reviewStatus !== "pending") {
    throw new TypeError("公開学習データの形式または公開区分が不正です");
  }
  const id = boundedText(record.id, 200, "ID");
  const topic = boundedText(record.topic, 200, "topic");
  const summary = boundedText(record.summary, 1200, "summary");
  const confidence = ["high", "medium", "low"].includes(record.confidence) ? record.confidence : "low";
  const completedAt = boundedText(record.completedAt || record.createdAt, 40, "timestamp");
  if (!Number.isFinite(Date.parse(completedAt))) throw new TypeError("公開学習日時が不正です");
  if (!Array.isArray(record.sources) || record.sources.length < 1 || record.sources.length > 3) {
    throw new TypeError("公開学習の出典数が不正です");
  }
  const sources = record.sources.map(source => {
    const url = boundedText(source?.url, 500, "source URL");
    if (!validSourceUrl(url)) throw new TypeError("許可されていない公開学習の出典です");
    return {
      url,
      title: typeof source.title === "string" ? source.title.slice(0, 200) : topic,
      fetchedAt: typeof source.fetchedAt === "string" ? source.fetchedAt.slice(0, 40) : completedAt
    };
  });
  const findings = Array.isArray(record.findings)
    ? record.findings.slice(0, 5).map(item => {
        const claim = boundedText(item?.claim, 400, "finding");
        const evidenceUrl = boundedText(item?.evidenceUrl, 500, "evidence URL");
        if (!validSourceUrl(evidenceUrl)) throw new TypeError("許可されていない根拠URLです");
        return { claim, evidenceUrl };
      })
    : [];
  const nextExperiments = Array.isArray(record.nextExperiments)
    ? record.nextExperiments.slice(0, 3).map(item => boundedText(item, 300, "next experiment"))
    : [];
  return {
    id, topic, summary, confidence, completedAt, sources, findings,
    nextExperiments,
    previousLearningReview: typeof record.previousLearningReview === "string"
      ? record.previousLearningReview.replace(/[\\u0000-\\u001f\\u007f]/gu, " ").slice(0, 360)
      : "",
    caveats: typeof record.caveats === "string" ? record.caveats.slice(0, 600) : ""
  };
}

export function buildApprovedPublicLearningExport(learnings) {
  const records = [];
  for (const item of Array.isArray(learnings) ? learnings : []) {
    if (item?.sourceType !== "external_research" ||
        item?.sourceProvider !== "ALVIS公開学習Worker" ||
        item?.status !== "approved" ||
        typeof item?.sourceWorkerId !== "string" ||
        !item.sourceWorkerId ||
        !item.sourceWorkerRecord ||
        typeof item.sourceWorkerRecord !== "object") continue;
    try {
      const record = normalizeRecord({
        ...item.sourceWorkerRecord,
        schemaVersion: 1,
        privacyClass: "public",
        reviewStatus: "pending"
      });
      if (record.id !== item.sourceWorkerId) continue;
      records.push({ ...record, approvalStatus: "approved" });
    } catch (_) {
      // Skip altered or malformed local records rather than exporting unverified content.
    }
    if (records.length >= 50) break;
  }
  return records;
}

export async function fetchPendingPublicLearning({ workerUrl, fetchImpl } = {}) {
  const baseUrl = normalizePublicLearningWorkerUrl(workerUrl);
  const requestFetch = fetchImpl || globalThis.fetch;
  if (typeof requestFetch !== "function") throw new Error("Fetch API is unavailable");
  const response = await requestFetch(baseUrl + "/results?limit=10", {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });
  if (!response?.ok) throw new Error("公開学習結果を取得できませんでした (HTTP " + (response?.status || 0) + ")");
  const raw = await readBoundedResponseText(response);
  let payload;
  try { payload = JSON.parse(raw); }
  catch (_) { throw new Error("公開学習結果をJSONとして読み取れません"); }
  if (!payload || payload.schemaVersion !== 1 || payload.privacyClass !== "public" ||
      payload.reviewStatus !== "pending" || !Array.isArray(payload.results) || payload.results.length > 10) {
    throw new Error("公開学習結果の形式または公開区分が不正です");
  }
  return payload.results.map(normalizeRecord);
}


export async function fetchPublicLearningHealth({ workerUrl, fetchImpl } = {}) {
  const baseUrl = normalizePublicLearningWorkerUrl(workerUrl);
  const requestFetch = fetchImpl || globalThis.fetch;
  if (typeof requestFetch !== "function") throw new Error("Fetch API is unavailable");
  const response = await requestFetch(baseUrl + "/health", {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });
  if (!response?.ok) throw new Error("公開学習Workerの状態を取得できませんでした (HTTP " + (response?.status || 0) + ")");
  const raw = await readBoundedResponseText(response);
  let payload;
  try { payload = JSON.parse(raw); }
  catch (_) { throw new Error("公開学習Workerの状態をJSONとして読み取れません"); }
  if (!payload || payload.ok !== true || payload.service !== "alvis-public-learning" ||
      payload.dataClass !== "public-only") {
    throw new Error("公開学習Workerの状態形式が不正です");
  }
  const candidate = payload.lastRun;
  let lastRun = null;
  if (candidate && (candidate.status === "success" || candidate.status === "error") &&
      typeof candidate.startedAt === "string" && Number.isFinite(Date.parse(candidate.startedAt)) &&
      typeof candidate.completedAt === "string" && Number.isFinite(Date.parse(candidate.completedAt))) {
    lastRun = {
      status: candidate.status,
      startedAt: candidate.startedAt,
      completedAt: candidate.completedAt,
      topicId: typeof candidate.topicId === "string" && /^[a-z0-9-]{1,64}$/u.test(candidate.topicId)
        ? candidate.topicId
        : null,
      stage: ["completed","configuration","kv-read","budget-check","source-fetch","ai-inference","ai-output","kv-write","unknown"].includes(candidate.stage) ? candidate.stage : "unknown"
    };
  }
  const scheduledCandidate = payload.lastScheduledRun;
  let lastScheduledRun = null;
  if (scheduledCandidate && (scheduledCandidate.status === "success" || scheduledCandidate.status === "error") &&
      typeof scheduledCandidate.startedAt === "string" && Number.isFinite(Date.parse(scheduledCandidate.startedAt)) &&
      typeof scheduledCandidate.completedAt === "string" && Number.isFinite(Date.parse(scheduledCandidate.completedAt))) {
    lastScheduledRun = {
      status: scheduledCandidate.status,
      trigger: "scheduled",
      startedAt: scheduledCandidate.startedAt,
      completedAt: scheduledCandidate.completedAt,
      topicId: typeof scheduledCandidate.topicId === "string" && /^[a-z0-9-]{1,64}$/u.test(scheduledCandidate.topicId)
        ? scheduledCandidate.topicId : null,
      stage: ["completed","configuration","kv-read","budget-check","source-fetch","ai-inference","ai-output","kv-write","unknown"].includes(scheduledCandidate.stage)
        ? scheduledCandidate.stage : "unknown"
    };
  }
  const recentRuns = (Array.isArray(payload.recentRuns) ? payload.recentRuns : []).slice(0, 40).filter(item =>
    item && ["success", "error"].includes(item.status) &&
    typeof item.startedAt === "string" && Number.isFinite(Date.parse(item.startedAt)) &&
    typeof item.completedAt === "string" && Number.isFinite(Date.parse(item.completedAt))
  ).map(item => ({
    status: item.status, trigger: item.trigger === "scheduled" || item.trigger === "manual" ? item.trigger : "unknown", startedAt: item.startedAt, completedAt: item.completedAt,
    topicId: typeof item.topicId === "string" && /^[a-z0-9-]{1,64}$/u.test(item.topicId) ? item.topicId : null,
    resultCount: item.status === "success" && item.resultCount === 1 ? 1 : 0,
    modelId: item.status === "success" && item.modelId === "@cf/google/gemma-4-26b-a4b-it" ? item.modelId : null,
    stage: ["completed","configuration","kv-read","budget-check","source-fetch","ai-inference","ai-output","kv-write","unknown"].includes(item.stage) ? item.stage : "unknown"
  }));
  return { lastRun, lastScheduledRun, recentRuns };
}

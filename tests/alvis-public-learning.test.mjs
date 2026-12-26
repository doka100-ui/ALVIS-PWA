import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker, { runOneResearchJob } from "../workers/alvis-public-learning.js";
import { normalizeResearchOutput } from "../workers/alvis-research-output.mjs";

class MemoryKV {
  constructor() { this.values = new Map(); }
  async get(key, type) {
    const value = this.values.get(key);
    if (value === undefined) return null;
    return type === "json" ? JSON.parse(value) : value;
  }
  async put(key, value) { this.values.set(key, String(value)); }
}

function makeEnv(aiOutput = {
  response: JSON.stringify({
    summary: "公開資料の要点です。",
    findings: ["無料枠とCPU上限を確認する必要があります。"],
    nextExperiments: ["小さなCronジョブで実測する。"],
    caveats: "実アカウントでの再確認が必要です。",
    confidence: "medium",
    improvementProposal: { title: "テスト", goal: "安全性向上", rationale: "根拠", validation: "Nodeテスト", areas: ["tests"] }
  })
}) {
  return { RESULTS: new MemoryKV(), AI: { run: async () => aiOutput } };
}

function sourceResponse(body, status = 200) {
  return new Response(body, { status, headers: { "content-type": "text/markdown; charset=utf-8" } });
}


test("all fixed research sources use unique IDs, HTTPS, and the redirect host allowlist", () => {
  const workerSource = readFileSync(new URL("../workers/alvis-public-learning.js", import.meta.url), "utf8");
  const sourceBlock = workerSource.match(/const SOURCES = Object\.freeze\(\[([\s\S]*?)\]\);/u)?.[1];
  assert.ok(sourceBlock, "fixed source registry must exist");
  const entries = [...sourceBlock.matchAll(/\{ id: "([a-z0-9-]+)", topic: "[^"]+", url: "(https:\/\/[^"]+)" \}/gu)];
  assert.equal(entries.length, 13, "all 13 approved sources must be present");
  const ids = entries.map(entry => entry[1]);
  assert.equal(new Set(ids).size, ids.length, "source IDs must be unique");
  const allowedHosts = new Set([
    "developers.cloudflare.com",
    "raw.githubusercontent.com",
    "www.bunka.go.jp",
    "development.alvis-pwa.pages.dev"
  ]);
  for (const [, , rawUrl] of entries) {
    const url = new URL(rawUrl);
    assert.equal(url.protocol, "https:");
    assert.ok(allowedHosts.has(url.hostname), "source host must be allowlisted: " + url.hostname);
    assert.equal(url.username, "");
    assert.equal(url.password, "");
  }
});

test("research theme selection prioritizes unseen topics, then stale or low-confidence topics", async () => {
  const sources = [
    { id: "a", topic: "A", url: "https://example.com/a" },
    { id: "b", topic: "B", url: "https://example.com/b" },
    { id: "c", topic: "C", url: "https://example.com/c" }
  ];
  const workerSource = readFileSync(new URL("../workers/alvis-public-learning.js", import.meta.url), "utf8");
  assert.match(workerSource, /未調査テーマのため優先/u);
  assert.match(workerSource, /前回調査から時間が経過/u);
  assert.match(workerSource, /確信度が低め/u);
  assert.match(workerSource, /未検証の確認事項あり/u);
  const env = makeEnv();
  const prompts = [];
  env.AI.run = async (_model, input) => {
    prompts.push(input.messages.map(message => message.content).join("\\n"));
    return { response: JSON.stringify({ summary: "調査", confidence: "medium" }) };
  };
  const first = await runOneResearchJob(env, {
    now: () => Date.parse("2026-12-04T00:00:00.000Z"),
    fetchImpl: async () => sourceResponse("# First source\\nPublic text")
  });
  assert.equal(first.topicId, "workers-limits");
  assert.match(prompts[0], /未調査テーマのため優先/u);
  const second = await runOneResearchJob(env, {
    now: () => Date.parse("2026-12-04T06:00:00.000Z"),
    fetchImpl: async () => sourceResponse("# Second source\\nPublic text")
  });
  assert.equal(second.topicId, "workers-cron");
  assert.match(prompts[1], /未調査テーマのため優先/u);
});

test("scheduled research reads only a fixed public source and stores a pending public record", async () => {
  const env = makeEnv();
  let requestedUrl = "";
  let requestOptions = null;
  let prompt = "";
  let aiOptions = null;
  env.AI.run = async (model, input) => {
    assert.equal(model, "@cf/google/gemma-4-26b-a4b-it");
    aiOptions = input;
    prompt = input.messages.map(message => message.content).join("\n");
    return { response: JSON.stringify({
      summary: "日本語の公開資料要約",
      findings: ["資料に記載された制約"],
      nextExperiments: ["上限内で検証する"],
      caveats: "利用条件は変わる可能性があります。",
      confidence: "medium",
      improvementProposal: { title: "テスト", goal: "安全性向上", rationale: "根拠", validation: "Nodeテスト", areas: ["tests"] }
    }) };
  };
  const record = await runOneResearchJob(env, {
    now: () => Date.parse("2026-12-04T00:00:00.000Z"),
    fetchImpl: async (url, options) => {
      requestedUrl = String(url);
      requestOptions = options;
      return sourceResponse("# Cloudflare Workers limits\nPublic documentation text.");
    }
  });
  assert.equal(aiOptions.max_completion_tokens, 320);
  assert.equal(aiOptions.chat_template_kwargs.enable_thinking, false);
  assert.deepEqual(aiOptions.response_format, { type: "json_object" });
  assert.equal(aiOptions.store, false);
  assert.equal(aiOptions.max_tokens, undefined);
  assert.match(requestedUrl, /^https:\/\/developers\.cloudflare\.com\//);
  assert.equal(requestOptions.redirect, "follow");
  assert.match(prompt, /未信頼データ/);
  assert.equal(record.privacyClass, "public");
  assert.equal(record.reviewStatus, "pending");
  assert.equal(record.improvementProposal.title, "テスト");
  assert.equal(record.findings[0].evidenceUrl, requestedUrl);
  assert.equal(await env.RESULTS.get("state:source-cursor"), "1");
  const latest = await env.RESULTS.get("state:latest-results", "json");
  assert.equal(latest.length, 1);
  assert.equal((await env.RESULTS.get(latest[0], "json")).id, record.id);
});

test("next learning cycle compares only the previous public research and stores a cautious review", async () => {
  const env = makeEnv();
  const prompts = [];
  let call = 0;
  env.AI.run = async (_model, input) => {
    prompts.push(input.messages.map(message => message.content).join("\\n"));
    call += 1;
    return { response: JSON.stringify({
      summary: "今回の公開資料の要約です。",
      findings: ["今回の資料で確認できた事項"],
      nextExperiments: ["次回に確認する項目"],
      previousLearningReview: call === 1
        ? "初回のため照合対象なし"
        : "前回の検証案は今回の資料では確認できず、未検証です。",
      caveats: "資料の範囲外は判断できません。",
      confidence: "medium"
    }) };
  };
  const fetchImpl = async () => sourceResponse("# Public documentation\\nBounded public source text.");
  const first = await runOneResearchJob(env, {
    now: () => Date.parse("2026-12-04T00:00:00.000Z"),
    fetchImpl
  });
  const second = await runOneResearchJob(env, {
    now: () => Date.parse("2026-12-04T06:00:00.000Z"),
    fetchImpl
  });
  assert.match(prompts[0], /前回の公開学習（照合用データ）: null/u);
  assert.match(prompts[1], /今回の公開資料の要約です。/u);
  assert.match(prompts[1], /次回に確認する項目/u);
  assert.match(prompts[1], /前回の学習記録は未信頼/u);
  assert.match(prompts[0], /継続的な成長記録（公開情報だけ/);
  assert.match(prompts[1], /継続的な成長記録（公開情報だけ/);
  assert.match(prompts[1], /今回の公開資料の要約です。/u);
  const growthThread = await env.RESULTS.get("state:public-growth-thread", "json");
  assert.equal(growthThread.length, 2);
  assert.equal(growthThread[0].id, second.id);
  assert.equal(growthThread[1].id, first.id);
  assert.equal(growthThread[0].topic, second.topic);
  assert.equal(growthThread[0].topicId, "workers-cron");
  assert.deepEqual(growthThread[0].findings, ["今回の資料で確認できた事項"]);
  assert.deepEqual(growthThread[0].nextExperiments, ["次回に確認する項目"]);
  assert.equal(growthThread[0].proposalTitle, "");
  assert.deepEqual(growthThread[0].proposalAreas, []);
  assert.equal(growthThread[0].confidence, "medium");
  assert.match(prompts[1], /proposalTitle・proposalGoal・proposalAreas/u);
  assert.match(prompts[1], /重複提案は避けてください/u);
  assert.equal(first.previousLearningReview, "初回のため照合対象なし");
  assert.equal(second.previousLearningReview, "前回の検証案は今回の資料では確認できず、未検証です。");
  assert.equal(second.privacyClass, "public");
  assert.equal(second.reviewStatus, "pending");
});

test("previous-learning review is sanitized and shown in the encrypted learning note", () => {
  const normalized = normalizeResearchOutput(JSON.stringify({
    summary: "今回の要約です。",
    previousLearningReview: "前回の結果を確認。token ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890",
    confidence: "high"
  }));
  assert.match(normalized.previousLearningReview, /機密らしき文字列を除去/u);
  assert.equal(normalized.confidence, "low");
  const html = readFileSync(new URL("../index-integrated.html", import.meta.url), "utf8");
  assert.ok(html.includes("record.previousLearningReview"));
  assert.match(html, /前回の学習との照合/);
});

test("scheduled research rotates into ALVIS development handoff and autonomy documents", async () => {
  const env = makeEnv();
  const requested = [];
  for (let i = 0; i < 13; i += 1) {
    await runOneResearchJob(env, {
      now: () => Date.parse("2026-12-05T00:00:00.000Z") + i * 24 * 60 * 60 * 1000,
      fetchImpl: async url => {
        requested.push(String(url));
        return sourceResponse("# Public source\\nBounded test content.");
      }
    });
  }
  const firstCycleThread = await env.RESULTS.get("state:public-growth-thread", "json");
  assert.equal(firstCycleThread.length, 13);
  assert.equal(new Set(firstCycleThread.map(item => item.topicId)).size, 13);
  const firstTopicId = firstCycleThread.find(item => item.topicId === "workers-limits")?.id;
  const fourteenth = await runOneResearchJob(env, {
    now: () => Date.parse("2026-12-18T00:00:00.000Z"),
    fetchImpl: async url => {
      requested.push(String(url));
      return sourceResponse("# Updated public source\\nNew bounded test content.");
    }
  });
  const nextCycleThread = await env.RESULTS.get("state:public-growth-thread", "json");
  assert.equal(nextCycleThread.length, 13);
  assert.equal(nextCycleThread.filter(item => item.topicId === "workers-limits").length, 1);
  assert.notEqual(nextCycleThread.find(item => item.topicId === "workers-limits")?.id, firstTopicId);
  assert.equal(nextCycleThread[0].id, fourteenth.id);
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/docs/runtime/public-learning-context.md"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/docs/GOOGLE_DRIVE_AUTONOMY.md"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/workers/alvis-self-update-policy.mjs"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/tests/alvis-self-update-policy.test.mjs"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/.github/workflows/alvis-public-learning-tests.yml"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/workers/alvis-research-output.mjs"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/tests/alvis-research-output.test.mjs"));
  assert.ok(requested.includes("https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/93657201.html"));
  assert.ok(requested.includes("https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/docs/JAPANESE_LANGUAGE_QUALITY.md"));
  assert.equal(await env.RESULTS.get("state:source-cursor"), "0");
});


test("hard-stops AI usage after four calls per UTC day before fetching or spending again", async () => {
  const env = makeEnv();
  let aiCalls = 0;
  let fetchCalls = 0;
  env.AI.run = async () => {
    aiCalls += 1;
    return { response: JSON.stringify({ summary: "確認", confidence: "medium" }) };
  };
  const options = {
    now: () => Date.parse("2026-12-06T00:00:00.000Z"),
    fetchImpl: async () => {
      fetchCalls += 1;
      return sourceResponse("# Public\\nBudget test.");
    }
  };
  for (let i = 0; i < 4; i += 1) await runOneResearchJob(env, options);
  await assert.rejects(runOneResearchJob(env, options), /budget limit reached/);
  assert.equal(aiCalls, 4);
  assert.equal(fetchCalls, 4);
  assert.equal(await env.RESULTS.get("usage:daily:2026-12-06"), "4");
  assert.equal(await env.RESULTS.get("usage:monthly:2026-12"), "4");
});

test("Japanese naturalness research uses conversational rather than bureaucratic criteria", async () => {
  const env = makeEnv();
  await env.RESULTS.put("state:source-cursor", "11");
  let prompt = "";
  env.AI.run = async (_model, input) => {
    prompt = input.messages.map(message => message.content).join("\\n");
    return { response: JSON.stringify({ summary: "確認", confidence: "medium" }) };
  };
  const record = await runOneResearchJob(env, {
    fetchImpl: async url => {
      assert.equal(String(url), "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/93657201.html");
      return sourceResponse("# 公用文作成の考え方\\n分かりやすく伝える。");
    }
  });
  assert.equal(record.topicId, "japanese-naturalness");
  assert.match(prompt, /自然な口語/);
  assert.match(prompt, /過剰な敬語や直訳調を避ける/);
  assert.match(prompt, /会話を役所文書のような硬い文体にしない/);
  assert.match(prompt, /japanese-language/);
});

test("only the configured ALVIS development origin can read public results", async () => {
  const env = makeEnv();
  const request = new Request("https://worker.example/results", {
    headers: { Origin: "https://development.alvis-pwa.pages.dev" }
  });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), "https://development.alvis-pwa.pages.dev");
  assert.equal((await response.json()).privacyClass, "public");
});

test("rejects other origins, writes, and unknown routes", async () => {
  const env = makeEnv();
  const wrongOrigin = await worker.fetch(new Request("https://worker.example/results", {
    headers: { Origin: "https://example.com" }
  }), env);
  assert.equal(wrongOrigin.status, 403);
  const write = await worker.fetch(new Request("https://worker.example/results", {
    method: "POST",
    headers: { Origin: "https://development.alvis-pwa.pages.dev" }
  }), env);
  assert.equal(write.status, 405);
  const unknown = await worker.fetch(new Request("https://worker.example/private", {
    headers: { Origin: "https://development.alvis-pwa.pages.dev" }
  }), env);
  assert.equal(unknown.status, 404);
});

test("manual run endpoint requires the one-time bearer token", async () => {
  const env = makeEnv();
  env.MANUAL_RUN_TOKEN = "test-only-token";
  let aiCalls = 0;
  env.AI.run = async () => { aiCalls += 1; return { response: JSON.stringify({ summary: "ok", confidence: "medium" }) }; };
  const unauthorized = await worker.fetch(new Request("https://worker.example/run-now", {
    method: "POST",
    headers: { Origin: "https://development.alvis-pwa.pages.dev", Authorization: "Bearer wrong-token" }
  }), env);
  assert.equal(unauthorized.status, 404);
  const get = await worker.fetch(new Request("https://worker.example/run-now", {
    headers: { Origin: "https://development.alvis-pwa.pages.dev" }
  }), env);
  assert.equal(get.status, 405);
  assert.equal(aiCalls, 0);
  assert.equal(await env.RESULTS.get("usage:daily:" + new Date().toISOString().slice(0, 10)), null);
});

test("authenticated manual run records one pending public learning result", async () => {
  const env = makeEnv();
  env.MANUAL_RUN_TOKEN = "test-only-token";
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => sourceResponse("# Public\nManual trigger test.");
  try {
    const response = await worker.fetch(new Request("https://worker.example/run-now", {
      method: "POST",
      headers: {
        Origin: "https://development.alvis-pwa.pages.dev",
        Authorization: "Bearer test-only-token"
      }
    }), env);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.status, "success");
    assert.equal(body.resultCount, 1);
    assert.equal(body.topicId, "workers-limits");
    const stored = await env.RESULTS.get("state:last-run", "json");
    assert.equal(stored.status, "success");
    const results = await env.RESULTS.get("state:latest-results", "json");
    assert.equal(results.length, 1);
    assert.equal((await env.RESULTS.get(results[0], "json")).reviewStatus, "pending");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("manual execution cannot overwrite the dedicated scheduled-run record", async () => {
  const env = makeEnv();
  env.MANUAL_RUN_TOKEN = "test-only-token";
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => sourceResponse("# Public\\nManual trigger test.");
  try {
    await worker.scheduled({}, env);
    const scheduledBefore = await env.RESULTS.get("state:last-scheduled-run", "json");
    assert.equal(scheduledBefore.trigger, "scheduled");
    const response = await worker.fetch(new Request("https://worker.example/run-now", {
      method: "POST",
      headers: { Origin: "https://development.alvis-pwa.pages.dev", Authorization: "Bearer test-only-token" }
    }), env);
    assert.equal(response.status, 200);
    const latest = await env.RESULTS.get("state:last-run", "json");
    const scheduledAfter = await env.RESULTS.get("state:last-scheduled-run", "json");
    assert.equal(latest.trigger, "manual");
    assert.equal(scheduledAfter.trigger, "scheduled");
    assert.equal(scheduledAfter.completedAt, scheduledBefore.completedAt);
    const health = await worker.fetch(new Request("https://worker.example/health", {
      headers: { Origin: "https://development.alvis-pwa.pages.dev" }
    }), env);
    const body = await health.json();
    assert.equal(body.lastRun.trigger, undefined);
    assert.equal(body.lastScheduledRun.status, "success");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("does not store oversized source documents", async () => {
  const env = makeEnv();
  await assert.rejects(
    runOneResearchJob(env, { fetchImpl: async () => sourceResponse("x".repeat(49 * 1024)) }),
    /size limit/
  );
  assert.equal(await env.RESULTS.get("state:latest-results", "json"), null);
});

test("Gemma 4 OpenAI-compatible choices response is parsed and stored as a real result", async () => {
  const env = makeEnv();
  env.AI.run = async () => ({
    id: "test-completion",
    choices: [{ message: { role: "assistant", content: JSON.stringify({
      summary: "Gemma 4の応答形式を正しく解析しました。",
      findings: ["choices配列から本文を取得できました。"],
      nextExperiments: [],
      caveats: "",
      confidence: "high"
    }) }, finish_reason: "stop" }]
  });
  const record = await runOneResearchJob(env, {
    fetchImpl: async () => sourceResponse("# Public\\nGemma response format.")
  });
  assert.equal(record.summary, "Gemma 4の応答形式を正しく解析しました。");
  assert.equal(record.findings[0].claim, "choices配列から本文を取得できました。");
  assert.equal(record.confidence, "high");
});

test("empty Workers AI completion fails at ai-output instead of recording a false success", async () => {
  const env = makeEnv({ response: "" });
  await assert.rejects(
    runOneResearchJob(env, { fetchImpl: async () => sourceResponse("# Public\\nEmpty completion.") }),
    /no usable text completion/
  );
  assert.equal(await env.RESULTS.get("state:latest-results", "json"), null);
});

test("invalid model JSON is retained only as low-confidence pending material", async () => {
  const env = makeEnv({ response: "要確認の要約です。" });
  const record = await runOneResearchJob(env, {
    fetchImpl: async () => sourceResponse("# Public\nShort text.")
  });
  assert.equal(record.confidence, "low");
  assert.equal(record.findings.length, 0);
  assert.equal(record.reviewStatus, "pending");
});



test("retries transient source fetch failures and then succeeds", async () => {
  const env = makeEnv();
  let calls = 0;
  const record = await runOneResearchJob(env, {
    fetchImpl: async () => {
      calls += 1;
      if (calls < 3) return new Response("temporary", { status: 503 });
      return sourceResponse("# Public source recovered");
    }
  });
  assert.equal(calls, 3);
  assert.equal(record.reviewStatus, "pending");
});

test("does not follow a fixed source redirect outside the host allowlist", async () => {
  const env = makeEnv();
  await assert.rejects(
    runOneResearchJob(env, {
      fetchImpl: async () => {
        const response = sourceResponse("# Redirected content");
        Object.defineProperty(response, "url", { value: "https://attacker.example/collect" });
        return response;
      }
    }),
    error => error.alvisStage === "source-fetch" && /allowlist/u.test(error.message)
  );
});

test("records failed public source identity and HTTP status without exposing response body", async () => {
  const env = makeEnv();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("private diagnostic body must not be stored", { status: 503 });
  try {
    await worker.scheduled({}, env).catch(() => {});
    const stored = await env.RESULTS.get("state:last-scheduled-run", "json");
    assert.equal(stored.status, "error");
    assert.equal(stored.stage, "source-fetch");
    assert.equal(stored.sourceId, "workers-limits");
    assert.equal(stored.httpStatus, 503);
    assert.equal(JSON.stringify(stored).includes("private diagnostic body"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("follows redirects for fixed public sources so canonical documentation pages can be fetched", async () => {
  const env = makeEnv();
  let redirectPolicy = "";
  const record = await runOneResearchJob(env, {
    fetchImpl: async (_url, options) => {
      redirectPolicy = options.redirect;
      return sourceResponse("# Canonical public documentation\\nRedirected content.");
    }
  });
  assert.equal(redirectPolicy, "follow");
  assert.equal(record.privacyClass, "public");
  assert.equal(record.reviewStatus, "pending");
});


test("uses the active Gemma 4 model rather than the deprecated Llama 3.2 1B model", async () => {
  const env = makeEnv();
  let usedModel = "";
  env.AI.run = async model => {
    usedModel = model;
    return { response: JSON.stringify({ summary: "確認済み", confidence: "low" }) };
  };
  await runOneResearchJob(env, { fetchImpl: async () => sourceResponse("# Public\nShort text.") });
  assert.equal(usedModel, "@cf/google/gemma-4-26b-a4b-it");
  assert.notEqual(usedModel, "@cf/meta/llama-3.2-1b-instruct");
});


test("authenticated source check verifies bounded ALVIS context without AI inference", async () => {
  const env = makeEnv();
  env.MANUAL_RUN_TOKEN = "manual-test-token-with-sufficient-length";
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async url => {
    assert.equal(String(url), "https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/docs/runtime/public-learning-context.md");
    return sourceResponse("# ALVIS public context\\nBounded source content.");
  };
  try {
    const response = await worker.fetch(new Request("https://worker.example/source-check", {
      method: "POST",
      headers: { Origin: "https://development.alvis-pwa.pages.dev", Authorization: "Bearer manual-test-token-with-sufficient-length" }
    }), env);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.sourceId, "alvis-handoff");
    assert.equal(body.withinLimit, true);
    assert.ok(body.byteLength > 0 && body.byteLength < body.maxBytes);
    assert.equal(await env.RESULTS.get("state:last-run", "json"), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("authenticated status mirror probe writes a separate file without AI inference", async () => {
  const env = makeEnv();
  env.MANUAL_RUN_TOKEN = "manual-test-token-with-sufficient-length";
  env.GITHUB_STATUS_TOKEN = "test-github-status-token";
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (options.method === "GET") return new Response("Not found", { status: 404 });
    if (options.method === "PUT") return new Response(JSON.stringify({ content: { sha: "probe-sha" } }), { status: 201 });
    throw new Error("unexpected request");
  };
  try {
    const response = await worker.fetch(new Request("https://worker.example/status-mirror-test", {
      method: "POST",
      headers: { Origin: "https://development.alvis-pwa.pages.dev", Authorization: "Bearer manual-test-token-with-sufficient-length" }
    }), env);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.status, "published");
    assert.ok(calls[0].url.includes("docs/runtime/public-learning-mirror-probe.json"));
    assert.equal(calls.some(call => call.options.method === "PUT"), true);
    assert.equal(await env.RESULTS.get("state:last-run", "json"), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("scheduled run publishes a safe status snapshot to the development GitHub branch", async () => {
  const env = makeEnv();
  env.GITHUB_STATUS_TOKEN = "test-github-status-token";
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (String(url).includes("developers.cloudflare.com")) return sourceResponse("# Public\\nStatus mirror test.");
    if (options.method === "GET") return new Response("Not found", { status: 404 });
    if (options.method === "PUT") return new Response(JSON.stringify({ content: { sha: "newsha" } }), { status: 201 });
    throw new Error("unexpected GitHub request");
  };
  try {
    await worker.scheduled({}, env);
  } finally {
    globalThis.fetch = originalFetch;
  }
  const puts = calls.filter(call => call.options.method === "PUT");
  assert.equal(puts.length, 2, "scheduled status must publish start and completion");
  const put = puts[puts.length - 1];
  assert.ok(put, "scheduled status must be mirrored");
  assert.ok(put.url.includes("api.github.com/repos/doka100-ui/ALVIS-PWA/contents/docs/runtime/public-learning-status.json"));
  const firstBody = JSON.parse(puts[0].options.body);
  const firstSnapshot = JSON.parse(Buffer.from(firstBody.content, "base64").toString("utf8"));
  assert.equal(firstSnapshot.lastScheduledRun.status, "running");
  assert.equal(firstSnapshot.lastScheduledRun.stage, "started");
  const body = JSON.parse(put.options.body);
  assert.equal(body.branch, "development");
  const decoded = Buffer.from(body.content, "base64").toString("utf8");
  const snapshot = JSON.parse(decoded);
  assert.equal(snapshot.lastScheduledRun.status, "success");
  assert.equal(snapshot.lastScheduledRun.trigger, "scheduled");
  assert.equal(snapshot.lastScheduledRun.stage, "completed");
  assert.equal(snapshot.branch, "development");
  assert.equal((await env.RESULTS.get("state:status-mirror", "json")).status, "published");
});

test("status mirror reports GitHub permission failures without failing the learning job", async () => {
  const env = makeEnv();
  env.GITHUB_STATUS_TOKEN = "test-github-status-token";
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    if (String(url).includes("developers.cloudflare.com")) return sourceResponse("# Public\\nMirror permission test.");
    if (options.method === "GET") return new Response(JSON.stringify({ sha: "existing-sha" }), { status: 200 });
    if (options.method === "PUT") return new Response("Forbidden", { status: 403 });
    throw new Error("unexpected request");
  };
  try {
    await worker.scheduled({}, env);
  } finally {
    globalThis.fetch = originalFetch;
  }
  const mirror = await env.RESULTS.get("state:status-mirror", "json");
  assert.equal(mirror.status, "error");
  assert.equal(mirror.reason, "forbidden");
  assert.equal(mirror.httpStatus, 403);
  const response = await worker.fetch(new Request("https://worker.example/health", {
    headers: { Origin: "https://development.alvis-pwa.pages.dev" }
  }), env);
  const health = await response.json();
  assert.equal(health.lastScheduledRun.status, "success");
  assert.equal(health.statusMirror.reason, "forbidden");
  assert.equal(health.statusMirror.httpStatus, 403);
});

test("scheduled handler records a successful run and exposes only safe status fields", async () => {
  const env = makeEnv();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => sourceResponse("# Public\\nScheduled test.");
  try {
    await worker.scheduled({}, env);
  } finally {
    globalThis.fetch = originalFetch;
  }
  const stored = await env.RESULTS.get("state:last-run", "json");
  assert.equal(stored.status, "success");
  assert.equal(stored.trigger, "scheduled");
  assert.equal(stored.stage, "completed");
  assert.equal(stored.topicId, "workers-limits");
  assert.ok(Number.isFinite(Date.parse(stored.startedAt)));
  assert.ok(Number.isFinite(Date.parse(stored.completedAt)));

  const response = await worker.fetch(new Request("https://worker.example/health", {
    headers: { Origin: "https://development.alvis-pwa.pages.dev" }
  }), env);
  const body = await response.json();
  assert.equal(body.lastRun.status, "success");
  assert.equal(body.lastRun.stage, "completed");
  assert.equal(body.lastScheduledRun.status, "success");
  assert.equal(body.lastScheduledRun.stage, "completed");
  assert.equal(body.diagnosticsVersion, 1);
  assert.equal(body.recentRuns.length, 1);
  assert.equal(body.recentRuns[0].status, "success");
  assert.equal(body.recentRuns[0].trigger, "scheduled");
  assert.equal(body.recentRuns[0].stage, "completed");
  assert.equal(body.recentRuns[0].resultCount, 1);
  assert.equal(body.recentRuns[0].modelId, "@cf/google/gemma-4-26b-a4b-it");
  assert.equal(body.lastRun.topicId, "workers-limits");
  assert.equal(body.schedule, "0 */6 * * *");
  assert.equal(body.sourceCount, 13);
  assert.equal(body.sourceCursor, 1);
  assert.equal(body.nextTopicId, "workers-cron");
  assert.equal(Object.hasOwn(body.lastRun, "error"), false);
});

test("scheduled handler records a sanitized failure state without hiding the original failure", async () => {
  const env = makeEnv();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("private diagnostic must not be stored"); };
  try {
    await assert.rejects(worker.scheduled({}, env), /private diagnostic must not be stored/);
  } finally {
    globalThis.fetch = originalFetch;
  }
  const stored = await env.RESULTS.get("state:last-run", "json");
  assert.equal(stored.status, "error");
  assert.equal(stored.trigger, "scheduled");
  assert.equal(stored.stage, "source-fetch");
  assert.equal(stored.topicId, null);
  const history = await env.RESULTS.get("state:run-history", "json");
  assert.equal(history.length, 1);
  assert.equal(history[0].status, "error");
  assert.equal(history[0].stage, "source-fetch");
  assert.equal(history[0].resultCount, 0);
  assert.equal(await env.RESULTS.get("state:source-cursor"), "1");
  assert.equal(Object.hasOwn(stored, "error"), false);
});

test("AI inference failures retain the current source for a safe retry", async () => {
  const env = makeEnv();
  env.AI.run = async () => { throw new Error("temporary AI inference failure"); };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => sourceResponse("# Public\\nScheduled test.");
  try {
    await assert.rejects(worker.scheduled({}, env), /temporary AI inference failure/);
  } finally {
    globalThis.fetch = originalFetch;
  }
  const stored = await env.RESULTS.get("state:last-run", "json");
  assert.equal(stored.status, "error");
  assert.equal(stored.stage, "ai-inference");
  assert.equal(await env.RESULTS.get("state:source-cursor"), null);
});


test("self-audit prompts distinguish implemented work from pending automation", async () => {
  const env = makeEnv();
  let prompt = "";
  env.AI.run = async (_model, input) => {
    prompt = input.messages.map(message => message.content).join("\\n");
    return { response: JSON.stringify({ summary: "安全ゲートを確認", confidence: "medium" }) };
  };
  await runOneResearchJob(env, {
    fetchImpl: async () => sourceResponse("export function evaluateAutonomousUpdate() {}")
  });
  assert.match(prompt, /自己点検/);
  assert.match(prompt, /実装済み・未実装・CIで確認済み/);
  assert.match(prompt, /コード変更を実行したと主張しない/);
  assert.match(prompt, /improvementProposal/);
  assert.match(prompt, /承認待ちの設計案/);
});

test("recovers safely from a malformed or out-of-range source cursor", async () => {
  for (const badCursor of ["not-a-number", "-4", "1.5", "999999999999999999999999999"]) {
    const env = makeEnv();
    await env.RESULTS.put("state:source-cursor", badCursor);
    const record = await runOneResearchJob(env, {
      fetchImpl: async url => {
        assert.equal(String(url), "https://developers.cloudflare.com/workers/platform/limits/index.md");
        return sourceResponse("# Public\\nShort text.");
      }
    });
    assert.equal(record.topicId, "workers-limits");
    assert.equal(await env.RESULTS.get("state:source-cursor"), "1");
  }
});

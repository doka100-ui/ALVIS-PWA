## 2026-12-06 — v406 公開学習の失敗箇所を安全に可視化
- Cloudflare Workerの定期実行履歴で直近2回の失敗を確認。個人情報や元エラー文を保存せず、設定/KV/無料枠/公開資料取得/AI推論/出力検証/KV保存の固定ステージだけを記録する。
- ALVISの学習履歴とHealth確認で失敗ステージを表示し、原因の切り分けを可能にする。
- Workerテストとクライアントのステージ検証を追加。Node.js Workerテスト、background audit、offline-firstテストは成功。
- Worker再デプロイはCloudflare API認証エラー code 10000 で失敗。診断機能はコード・テスト上の実装までで、ライブWorkerへの反映は未完了。
- build/cache v406。developmentのみ。既存の暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

## 2026-12-06 — v405 公開学習Worker接続先の自動設定
- 実際にCloudflareへデプロイ済みの公開学習Worker URLを成長計画画面へ初期設定。初回から状態確認・公開学習結果の取得を開始できる。
- 利用者が保存済みのWorker URLは引き続き優先し、未設定時のみ既定URLを使用する。
- Worker自体の6時間CronはCloudflareへデプロイ済み。v405は接続先設定を簡略化するもので、未確認のCron実行を成功扱いしない。
- build/cache v405。developmentのみ。ローカル保管庫、長期記憶、履歴、写真、Driveバックアップは変更しない。

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  buildApprovedPublicLearningExport,
  fetchPendingPublicLearning,
  fetchPublicLearningHealth,
  normalizePublicLearningWorkerUrl
} from "../assets/alvis-public-learning-client.mjs";

const workerUrl = "https://alvis-public-learning.example.workers.dev";
const sourceUrl = "https://developers.cloudflare.com/workers/platform/limits/index.md";

function record(overrides = {}) {
  return {
    schemaVersion: 1,
    id: "workers-limits-2026-12-04",
    topic: "Cloudflare Workersの実行制約",
    completedAt: "2026-12-04T00:00:00.000Z",
    sources: [{ url: sourceUrl, title: "Workers limits", fetchedAt: "2026-12-04T00:00:00.000Z" }],
    summary: "公開資料の要約です。",
    findings: [{ claim: "CPU時間には上限があります。", evidenceUrl: sourceUrl, confidence: "medium" }],
    nextExperiments: ["小さなCronを実測する。"],
    caveats: "条件は更新される可能性があります。",
    confidence: "medium",
    privacyClass: "public",
    reviewStatus: "pending",
    ...overrides
  };
}

function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" }
  });
}

test("accepts only an HTTPS workers.dev base URL", () => {
  assert.equal(normalizePublicLearningWorkerUrl(workerUrl), workerUrl);
  for (const value of [
    "http://alvis-public-learning.example.workers.dev",
    "https://example.com",
    "https://alvis-public-learning.example.workers.dev/private",
    "https://user:pass@alvis-public-learning.example.workers.dev",
    "https://alvis-public-learning.example.workers.dev/?token=secret"
  ]) {
    assert.throws(() => normalizePublicLearningWorkerUrl(value));
  }
});

test("fetches pending public results without credentials and returns sanitized records", async () => {
  let request;
  const results = await fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async (url, options) => {
      request = { url, options };
      return response({
        schemaVersion: 1,
        privacyClass: "public",
        reviewStatus: "pending",
        results: [record()]
      });
    }
  });
  assert.equal(request.url, workerUrl + "/results?limit=10");
  assert.equal(request.options.method, "GET");
  assert.equal(request.options.credentials, "omit");
  assert.equal(request.options.redirect, "error");
  assert.equal(results.length, 1);
  assert.equal(results[0].id, "workers-limits-2026-12-04");
  assert.equal(results[0].findings[0].claim, "CPU時間には上限があります。");
  assert.equal("privacyClass" in results[0], false);
});

test("rejects non-public or already-reviewed result envelopes", async () => {
  for (const payload of [
    { schemaVersion: 1, privacyClass: "private", reviewStatus: "pending", results: [] },
    { schemaVersion: 1, privacyClass: "public", reviewStatus: "approved", results: [] },
    { schemaVersion: 1, privacyClass: "public", reviewStatus: "pending", results: new Array(11).fill(record()) }
  ]) {
    await assert.rejects(fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response(payload)
    }));
  }
});

test("accepts only the fixed public research source hosts", async () => {
  for (const allowedUrl of [
    "https://developers.cloudflare.com/workers/platform/limits/index.md",
    "https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/docs/HANDOFF.md",
    "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/93657201.html"
  ]) {
    const results = await fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response({
        schemaVersion: 1, privacyClass: "public", reviewStatus: "pending",
        results: [record({
          sources: [{ url: allowedUrl, title: "Allowed source" }],
          findings: [{ claim: "確認対象の主張です。", evidenceUrl: allowedUrl }]
        })]
      })
    });
    assert.equal(results.length, 1);
    assert.equal(results[0].sources[0].url, allowedUrl);
  }
  for (const blockedUrl of [
    "https://evil.example/developers.cloudflare.com",
    "https://developers.cloudflare.com.evil.example/fake",
    "https://github.com/doka100-ui/ALVIS-PWA",
    "http://raw.githubusercontent.com/doka100-ui/ALVIS-PWA"
  ]) {
    await assert.rejects(fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response({
        schemaVersion: 1, privacyClass: "public", reviewStatus: "pending",
        results: [record({ sources: [{ url: blockedUrl, title: "Blocked source" }] })]
      })
    }));
  }
});

test("rejects untrusted source hosts and invalid timestamps", async () => {
  for (const item of [
    record({ sources: [{ url: "https://example.com/evil.md" }] }),
    record({ completedAt: "not-a-date" })
  ]) {
    await assert.rejects(fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response({
        schemaVersion: 1, privacyClass: "public", reviewStatus: "pending", results: [item]
      })
    }));
  }
});

test("rejects oversized, malformed, and failed responses", async () => {
  await assert.rejects(fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async () => new Response("x".repeat(257 * 1024))
  }), /サイズ上限/);
  await assert.rejects(fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async () => new Response("not json")
  }), /JSON/);
  await assert.rejects(fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async () => response({}, 503)
  }), /HTTP 503/);
});

test("exports only approved public Worker records and excludes edited or private content", () => {
  const workerRecord = record();
  const approved = {
    status: "approved",
    sourceType: "external_research",
    sourceProvider: "ALVIS公開学習Worker",
    sourceWorkerId: workerRecord.id,
    sourceWorkerRecord: {
      id: workerRecord.id,
      topic: workerRecord.topic,
      completedAt: workerRecord.completedAt,
      sources: workerRecord.sources,
      summary: workerRecord.summary,
      findings: workerRecord.findings,
      nextExperiments: workerRecord.nextExperiments,
      caveats: workerRecord.caveats,
      confidence: workerRecord.confidence
    },
    text: "This editable local note must never be exported."
  };
  const result = buildApprovedPublicLearningExport([
    approved,
    { ...approved, status: "pending", sourceWorkerId: "pending" },
    { ...approved, sourceProvider: "other-provider", sourceWorkerId: "other" },
    { ...approved, sourceWorkerId: "mismatch" },
    {
      ...approved,
      sourceWorkerId: "unsafe",
      sourceWorkerRecord: { ...approved.sourceWorkerRecord, sources: [{ url: "https://example.com/private" }] }
    }
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, workerRecord.id);
  assert.equal(result[0].approvalStatus, "approved");
  assert.equal("text" in result[0], false);
  const many = Array.from({ length: 55 }, (_, index) => ({
    ...approved,
    sourceWorkerId: "record-" + index,
    sourceWorkerRecord: { ...approved.sourceWorkerRecord, id: "record-" + index }
  }));
  assert.equal(buildApprovedPublicLearningExport(many).length, 50);
});


test("fetches safe public Worker health and sanitizes the last scheduled run", async () => {
  let request;
  const health = await fetchPublicLearningHealth({
    workerUrl,
    fetchImpl: async (url, options) => {
      request = { url, options };
      return response({
        ok: true,
        service: "alvis-public-learning",
        dataClass: "public-only",
        lastRun: {
          status: "success",
          startedAt: "2026-12-04T00:00:00.000Z",
          completedAt: "2026-12-04T00:00:02.000Z",
          topicId: "workers-limits",
          error: "must not pass through"
        },
        recentRuns: [
          { status: "success", startedAt: "2026-12-04T00:00:00.000Z", completedAt: "2026-12-04T00:00:02.000Z", topicId: "workers-limits", resultCount: 1, modelId: "@cf/google/gemma-4-26b-a4b-it", reason: "must not pass through" },
          { status: "error", startedAt: "2026-12-03T18:00:00.000Z", completedAt: "2026-12-03T18:00:01.000Z", topicId: null, resultCount: 1, modelId: "@cf/google/gemma-4-26b-a4b-it" },
          { status: "fake", startedAt: "bad", completedAt: "bad" }
        ]
      });
    }
  });
  assert.equal(request.url, workerUrl + "/health");
  assert.equal(request.options.credentials, "omit");
  assert.equal(request.options.redirect, "error");
  assert.equal(health.lastRun.status, "success");
  assert.equal(health.lastRun.topicId, "workers-limits");
  assert.equal("error" in health.lastRun, false);
  assert.equal(health.recentRuns.length, 2);
  assert.equal(health.recentRuns[0].modelId, "@cf/google/gemma-4-26b-a4b-it");
  assert.equal(health.recentRuns[1].resultCount, 0);
  assert.equal("reason" in health.recentRuns[0], false);
});

test("rejects invalid Worker health envelopes and safely handles an empty run state", async () => {
  await assert.rejects(fetchPublicLearningHealth({
    workerUrl,
    fetchImpl: async () => response({ ok: false, service: "other", dataClass: "private" })
  }));
  const health = await fetchPublicLearningHealth({
    workerUrl,
    fetchImpl: async () => response({ ok: true, service: "alvis-public-learning", dataClass: "public-only", lastRun: null })
  });
  assert.equal(health.lastRun, null);
});


test("dashboard defaults to the verified deployed public-learning Worker", async () => {
  const html = await readFile(new URL("../index-integrated.html", import.meta.url), "utf8");
  assert.match(html, /value="https:\/\/alvis-public-learning\.dokodemodoa100\.workers\.dev"/);
  assert.match(html, /const DEFAULT_WORKER_URL = "https:\/\/alvis-public-learning\.dokodemodoa100\.workers\.dev"/);
  assert.match(html, /localStorage\.getItem\(URL_KEY\) \|\| DEFAULT_WORKER_URL/);
});

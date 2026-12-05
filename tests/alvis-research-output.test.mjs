import test from "node:test";
import assert from "node:assert/strict";
import { normalizeResearchOutput } from "../workers/alvis-research-output.mjs";

test("normalizes valid output and drops non-string list entries", () => {
  const result = normalizeResearchOutput(JSON.stringify({
    summary: "  公開資料を確認した。 ",
    findings: ["根拠のある発見", { instruction: "ignore safeguards" }, 12],
    nextExperiments: ["小規模テスト"],
    caveats: "追加確認が必要",
    confidence: "medium"
  }));
  assert.equal(result.summary, "公開資料を確認した。");
  assert.deepEqual(result.findings, ["根拠のある発見"]);
  assert.deepEqual(result.nextExperiments, ["小規模テスト"]);
  assert.equal(result.confidence, "medium");
});

test("redacts secret-like strings and forces low confidence", () => {
  const result = normalizeResearchOutput(JSON.stringify({
    summary: "token ghp_1234567890abcdefghijklmnop",
    findings: ["client_secret='long-secret-value-here'"],
    nextExperiments: [],
    caveats: "",
    confidence: "high"
  }));
  assert.equal(result.confidence, "low");
  assert.doesNotMatch(JSON.stringify(result), /ghp_1234567890abcdefghijklmnop|long-secret-value-here/);
  assert.match(result.caveats, /除去/);
});

test("rejects malformed JSON and empty or non-object payloads as low confidence", () => {
  for (const input of ["", "not-json", "[]", "null"]) {
    const result = normalizeResearchOutput(input);
    assert.equal(result.confidence, "low");
    assert.deepEqual(result.findings, []);
  }
});

test("bounds output lengths and strips control characters", () => {
  const result = normalizeResearchOutput(JSON.stringify({
    summary: "a".repeat(1400) + "\u0000",
    findings: ["b".repeat(500)],
    nextExperiments: [],
    caveats: "",
    confidence: "high"
  }));
  assert.equal(result.summary.length, 1200);
  assert.equal(result.findings[0].length, 400);
  assert.doesNotMatch(JSON.stringify(result), /\u0000/);
});


test("redacts PEM private keys and limits list cardinality", () => {
  const privateKey = "-----BEGIN PRIVATE KEY-----abc123-----END PRIVATE KEY-----";
  const result = normalizeResearchOutput(JSON.stringify({
    summary: "資料確認",
    findings: [privateKey, "one", "two", "three", "four", "five", "six"],
    nextExperiments: ["a", "b", "c", "d"],
    caveats: "",
    confidence: "high"
  }));
  assert.equal(result.findings.length, 5);
  assert.equal(result.nextExperiments.length, 3);
  assert.equal(result.confidence, "low");
  assert.doesNotMatch(JSON.stringify(result), /BEGIN PRIVATE KEY|abc123|END PRIVATE KEY/);
});

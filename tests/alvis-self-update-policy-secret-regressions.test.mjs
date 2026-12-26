import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAutonomousUpdate } from "../workers/alvis-self-update-policy.mjs";

const passingChecks = [{ name: "unit tests", conclusion: "success" }];
const currentHead = "a".repeat(40);
const headEvidence = { expectedHead: currentHead, observedHead: currentHead };

const createCandidate = (patch) => ({
  targetBranch: "development",
  ...headEvidence,
  changes: [{ path: "docs/test.md", operation: "update", patch }],
  checks: passingChecks
});

test("secret regression: GitHub token detection", () => {
  const patch = "ghp_" + "A".repeat(20);
  const result = evaluateAutonomousUpdate(createCandidate(patch));
  assert.equal(result.allowed, false);
  assert.ok(result.reasons.includes("secret-like-content"));
});

test("secret regression: Google API key detection", () => {
  const patch = "AIza" + "A".repeat(35);
  const result = evaluateAutonomousUpdate(createCandidate(patch));
  assert.equal(result.allowed, false);
  assert.ok(result.reasons.includes("secret-like-content"));
});

test("secret regression: refresh token detection", () => {
  const patch = "refresh_" + "token=" + "x".repeat(12);
  const result = evaluateAutonomousUpdate(createCandidate(patch));
  assert.equal(result.allowed, false);
  assert.ok(result.reasons.includes("secret-like-content"));
});

test("secret regression: private key detection", () => {
  const patch = "-----BEGIN " + "RSA " + "PRIVATE KEY-----";
  const result = evaluateAutonomousUpdate(createCandidate(patch));
  assert.equal(result.allowed, false);
  assert.ok(result.reasons.includes("secret-like-content"));
});
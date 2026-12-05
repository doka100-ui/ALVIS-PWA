import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAutonomousUpdate } from "../workers/alvis-self-update-policy.mjs";

const passingChecks = [{ name: "unit tests", conclusion: "success" }];
const currentHead = "a".repeat(40);
const headEvidence = { expectedHead: currentHead, observedHead: currentHead };

test("allows a small documentation-only change on development after tests pass", () => {
  const result = evaluateAutonomousUpdate({
    targetBranch: "development",
    ...headEvidence,
    changes: [{ path: "docs/ALVIS_AUTONOMOUS_GROWTH.md", operation: "update", patch: "+ clarified rule", diffLines: 1 }],
    checks: passingChecks
  });
  assert.equal(result.allowed, true);
  assert.deepEqual(result.reasons, []);
});

test("rejects main and production targets", () => {
  for (const targetBranch of ["main", "production", "release"]) {
    const result = evaluateAutonomousUpdate({
      targetBranch,
      ...headEvidence,
      changes: [{ path: "docs/ALVIS_AUTONOMOUS_GROWTH.md", operation: "update", diffLines: 1 }],
      checks: passingChecks
    });
    assert.equal(result.allowed, false);
    assert.ok(result.reasons.includes("branch-not-development"));
  }
});

test("rejects application code and protected data paths", () => {
  for (const path of ["index-integrated.html", "service-worker.js", "assets/alvis-drive-client.mjs", "memory.enc.json"]) {
    const result = evaluateAutonomousUpdate({
      targetBranch: "development",
      ...headEvidence,
      changes: [{ path, operation: "update", diffLines: 1 }],
      checks: passingChecks
    });
    assert.equal(result.allowed, false);
    assert.ok(result.reasons.includes("path-outside-initial-allowlist"));
  }
});

test("allows only newly-created test files, never edits existing tests unattended", () => {
  const created = evaluateAutonomousUpdate({
    targetBranch: "development",
    ...headEvidence,
    changes: [{ path: "tests/new-check.test.mjs", operation: "create", diffLines: 5 }],
    checks: passingChecks
  });
  const updated = evaluateAutonomousUpdate({
    targetBranch: "development",
    ...headEvidence,
    changes: [{ path: "tests/existing.test.mjs", operation: "update", diffLines: 5 }],
    checks: passingChecks
  });
  assert.equal(created.allowed, true);
  assert.equal(updated.allowed, false);
});

test("rejects failed or missing test checks", () => {
  for (const checks of [[], [{ name: "unit tests", conclusion: "failure" }], [{ name: "deploy", conclusion: "success" }]]) {
    const result = evaluateAutonomousUpdate({
      targetBranch: "development",
      changes: [{ path: "docs/notes.md", operation: "update", diffLines: 1 }],
      checks
    });
    assert.equal(result.allowed, false);
  }
});

test("rejects oversized diffs, too many files, and deletions", () => {
  const oversized = evaluateAutonomousUpdate({
    targetBranch: "development",
    changes: [{ path: "docs/notes.md", operation: "update", diffLines: 201 }],
    checks: passingChecks
  });
  const tooMany = evaluateAutonomousUpdate({
    targetBranch: "development",
    changes: Array.from({ length: 4 }, (_, i) => ({ path: `docs/note-${i}.md`, operation: "update", diffLines: 1 })),
    checks: passingChecks
  });
  const deletion = evaluateAutonomousUpdate({
    targetBranch: "development",
    changes: [{ path: "docs/notes.md", operation: "delete", diffLines: 1 }],
    checks: passingChecks
  });
  assert.equal(oversized.allowed, false);
  assert.equal(tooMany.allowed, false);
  assert.equal(deletion.allowed, false);
});

test("rejects stale HEAD and secret-like material", () => {
  const stale = evaluateAutonomousUpdate({
    targetBranch: "development",
    expectedHead: currentHead,
    observedHead: "b".repeat(40),
    changes: [{ path: "docs/notes.md", operation: "update", diffLines: 1 }],
    checks: passingChecks
  });
  const secret = evaluateAutonomousUpdate({
    targetBranch: "development",
    changes: [{ path: "docs/notes.md", operation: "update", patch: "+ client_secret='very-long-secret-value'", diffLines: 1 }],
    checks: passingChecks
  });
  assert.equal(stale.allowed, false);
  assert.ok(stale.reasons.includes("head-mismatch"));
  assert.equal(secret.allowed, false);
  assert.ok(secret.reasons.includes("secret-like-content"));
});

test("rejects traversal paths", () => {
  const result = evaluateAutonomousUpdate({
    targetBranch: "development",
    changes: [{ path: "docs/../index.html", operation: "update", diffLines: 1 }],
    checks: passingChecks
  });
  assert.equal(result.allowed, false);
  assert.ok(result.reasons.includes("unsafe-path"));
});


test("requires matching full commit SHAs and rejects misleading check names", () => {
  const missingHead = evaluateAutonomousUpdate({
    targetBranch: "development",
    changes: [{ path: "docs/notes.md", operation: "update", diffLines: 1 }],
    checks: passingChecks
  });
  const misleadingCheck = evaluateAutonomousUpdate({
    targetBranch: "development",
    ...headEvidence,
    changes: [{ path: "docs/notes.md", operation: "update", diffLines: 1 }],
    checks: [{ name: "latest deploy", conclusion: "success" }]
  });
  assert.ok(missingHead.reasons.includes("head-mismatch"));
  assert.ok(misleadingCheck.reasons.includes("unit-test-check-missing"));
});

test("rejects missing or fractional diff size evidence", () => {
  for (const change of [
    { path: "docs/notes.md", operation: "update" },
    { path: "docs/notes.md", operation: "update", diffLines: 1.5 }
  ]) {
    const result = evaluateAutonomousUpdate({
      targetBranch: "development",
      ...headEvidence,
      changes: [change],
      checks: passingChecks
    });
    assert.ok(result.reasons.includes("invalid-diff-size"));
  }
});

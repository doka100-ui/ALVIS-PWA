/**
 * Conservative first-stage gate for unattended ALVIS maintenance.
 * This module does not write to GitHub or deploy anything.
 * It only classifies a proposed patch before a separate runner may act.
 */
export const AUTONOMOUS_UPDATE_POLICY_VERSION = 2;
export const AUTONOMOUS_UPDATE_MAX_FILES = 3;
export const AUTONOMOUS_UPDATE_MAX_DIFF_LINES = 200;

const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/u,
  /(?:ghp_|github_pat_|sk_live_|sk_test_)[A-Za-z0-9_]{12,}/u,
  /AIza[0-9A-Za-z_-]{30,}/u,
  /client_secret\s*[:=]\s*["'][^"']{8,}/iu,
  /refresh_token\s*[:=]\s*["'][^"']{8,}/iu
];

function safeRepoPath(path) {
  return typeof path === "string" &&
    path.length > 0 &&
    !path.startsWith("/") &&
    !path.includes("\\") &&
    !path.split("/").some(part => !part || part === "." || part === "..");
}

function isAllowedDocumentation(path) {
  return /^docs\/[A-Za-z0-9._-]+\.md$/u.test(path);
}

function isNewTestFile(change) {
  return change.operation === "create" &&
    /^tests\/[A-Za-z0-9._-]+\.(?:test|spec)\.mjs$/u.test(change.path);
}

function containsSecretMaterial(value) {
  const text = String(value || "");
  return SECRET_PATTERNS.some(pattern => pattern.test(text));
}

/**
 * @param {{
 *   targetBranch: string,
 *   changes: Array<{path:string, operation:"create"|"update"|"delete", patch?:string, diffLines?:number}>,
 *   checks: Array<{name:string, conclusion:string}>,
 *   expectedHead?: string,
 *   observedHead?: string
 * }} candidate
 */
export function evaluateAutonomousUpdate(candidate) {
  const reasons = [];
  if (!candidate || typeof candidate !== "object") {
    return { allowed: false, policyVersion: AUTONOMOUS_UPDATE_POLICY_VERSION, reasons: ["invalid-candidate"] };
  }

  if (candidate.targetBranch !== "development") reasons.push("branch-not-development");
  if (typeof candidate.expectedHead !== "string" || !/^[a-f0-9]{40}$/iu.test(candidate.expectedHead) ||\n      typeof candidate.observedHead !== "string" || !/^[a-f0-9]{40}$/iu.test(candidate.observedHead) ||\n      candidate.observedHead !== candidate.expectedHead) reasons.push("head-mismatch");

  const changes = Array.isArray(candidate.changes) ? candidate.changes : [];
  if (changes.length < 1 || changes.length > AUTONOMOUS_UPDATE_MAX_FILES) reasons.push("file-count-out-of-range");

  let totalDiffLines = 0;
  for (const change of changes) {
    if (!change || !safeRepoPath(change.path)) {
      reasons.push("unsafe-path");
      continue;
    }
    if (change.operation === "delete") reasons.push("deletion-forbidden");
    else if (isAllowedDocumentation(change.path)) {
      if (change.operation !== "update" && change.operation !== "create") reasons.push("invalid-doc-operation");
    } else if (!isNewTestFile(change)) {
      reasons.push("path-outside-initial-allowlist");
    }

    const patch = String(change.patch || "");
    const hasDiffCount = Number.isInteger(change.diffLines) && change.diffLines >= 0;
    if (!hasDiffCount && !patch.trim()) reasons.push("invalid-diff-size");
    const lineCount = hasDiffCount ? change.diffLines : patch.split("\n").length;
    if (!Number.isInteger(lineCount) || lineCount < 0) reasons.push("invalid-diff-size");
    else totalDiffLines += lineCount;
    if (containsSecretMaterial(patch)) reasons.push("secret-like-content");
  }

  if (totalDiffLines > AUTONOMOUS_UPDATE_MAX_DIFF_LINES) reasons.push("diff-too-large");

  const checks = Array.isArray(candidate.checks) ? candidate.checks : [];
  if (checks.length < 1 || checks.some(check => check?.conclusion !== "success")) {
    reasons.push("checks-not-all-success");
  }
  if (!checks.some(check => /\\b(?:unit|tests?)\\b/iu.test(String(check?.name || "")) && check?.conclusion === "success")) {
    reasons.push("unit-test-check-missing");
  }

  return {
    allowed: reasons.length === 0,
    policyVersion: AUTONOMOUS_UPDATE_POLICY_VERSION,
    targetBranch: candidate.targetBranch || null,
    fileCount: changes.length,
    diffLines: totalDiffLines,
    reasons: [...new Set(reasons)]
  };
}

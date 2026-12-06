import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/deploy-alvis-public-learning.yml", import.meta.url), "utf8");
const wranglerConfig = await readFile(new URL("../workers/wrangler.toml", import.meta.url), "utf8");

test("Worker deployment runs only for workers/** changes on development", () => {
  assert.match(workflow, /on:\s*\n\s+push:/);
  assert.match(workflow, /branches:\s*\n\s+- development/);
  assert.match(workflow, /paths:\s*\n\s+- "workers\/\*\*"/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.doesNotMatch(workflow, /pull_request:/);
  assert.match(workflow, /ref:\s*development/);
  assert.match(workflow, /permissions:\s*\n\s+contents: read/);
  assert.match(workflow, /persist-credentials: false/);
});

test("deployment consumes only named GitHub secrets and the KV repository variable", () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_AUTONOMY_API_TOKEN/);
  assert.match(workflow, /secrets\.CLOUDFLARE_ACCOUNT_ID/);
  assert.match(workflow, /vars\.ALVIS_PUBLIC_LEARNING_KV_ID/);
  assert.doesNotMatch(workflow, /secrets\.[A-Z0-9_]*(GOOGLE|DRIVE|OAUTH)/);
});

test("KV ID is validated and the temporary Wrangler config is removed", () => {
  assert.match(workflow, /ALVIS_PUBLIC_LEARNING_KV_ID.*=~.*A-Za-z0-9_-/s);
  assert.match(workflow, /wrangler\.deploy\.toml/);
  assert.match(workflow, /trap 'rm -f workers\/wrangler\.deploy\.toml' EXIT/);
});

test("deployment targets only the isolated public learning Worker", () => {
  assert.match(wranglerConfig, /name = "alvis-public-learning"/);
  assert.match(workflow, /npx --yes wrangler@4\.170\.0 deploy/);
  assert.doesNotMatch(workflow, /--env\s+production/);
});


const learningTestsWorkflow = await readFile(new URL("../.github/workflows/alvis-public-learning-tests.yml", import.meta.url), "utf8");

test("autonomous update policy is tested on both pushes and pull requests to development", () => {
  const pullRequestSection = learningTestsWorkflow.split("  pull_request:")[1]?.split("\npermissions:")[0] || "";
  assert.match(learningTestsWorkflow, /  push:[\s\S]*?tests\/alvis-self-update-policy\.test\.mjs/);
  assert.match(pullRequestSection, /tests\/alvis-self-update-policy\.test\.mjs/);
  assert.match(pullRequestSection, /workers\/alvis-self-update-policy\.mjs/);
  assert.match(learningTestsWorkflow, /node --test[\s\S]*tests\/alvis-self-update-policy\.test\.mjs/);
});

const manualRunWorkflow = await readFile(new URL("../.github/workflows/run-alvis-public-learning-once.yml", import.meta.url), "utf8");

test("manual learning trigger is opt-in, development-only, authenticated, and cleans up its secret", () => {
  assert.match(manualRunWorkflow, /workflow_dispatch:/);
  assert.match(manualRunWorkflow, /default: "no"/);
  assert.match(manualRunWorkflow, /if:.*github\.event_name == 'push'.*inputs\.run_once == 'yes'/);
  assert.match(manualRunWorkflow, /ref: development/);
  assert.match(manualRunWorkflow, /openssl rand -hex 32/);
  assert.match(manualRunWorkflow, /secret put MANUAL_RUN_TOKEN/);
  assert.match(manualRunWorkflow, /Authorization: Bearer \$TOKEN/);
  assert.match(manualRunWorkflow, /secret bulk/);
  assert.match(manualRunWorkflow, /"MANUAL_RUN_TOKEN":null/);
  assert.match(manualRunWorkflow, /group: alvis-public-learning-worker-deploy/);
  assert.doesNotMatch(manualRunWorkflow, /pull_request:/);
});

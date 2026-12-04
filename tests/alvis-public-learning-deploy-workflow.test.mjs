import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/deploy-alvis-public-learning.yml", import.meta.url), "utf8");

test("Worker deployment is manual only and always checks out development", () => {
  assert.match(workflow, /on:\s*\n\s+workflow_dispatch:/);
  assert.doesNotMatch(workflow, /^\s+(push|pull_request):/m);
  assert.match(workflow, /ref:\s*development/);
  assert.match(workflow, /permissions:\s*\n\s+contents:\s*read/);
});

test("deployment reads only named GitHub secrets and the KV repository variable", () => {
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN/);
  assert.match(workflow, /secrets\.CLOUDFLARE_ACCOUNT_ID/);
  assert.match(workflow, /vars\.ALVIS_PUBLIC_LEARNING_KV_ID/);
  assert.doesNotMatch(workflow, /secrets\.[A-Z0-9_]*(GOOGLE|DRIVE|OAUTH)/);
});

test("KV ID is format-checked and the temporary Wrangler config is removed", () => {
  assert.match(workflow, /ALVIS_PUBLIC_LEARNING_KV_ID.*=~.*A-Za-z0-9_-/s);
  assert.match(workflow, /wrangler\.deploy\.toml/);
  assert.match(workflow, /trap 'rm -f workers\/wrangler\.deploy\.toml' EXIT/);
});

test("deployment does not modify application production branches or auto-deploy on push", () => {
  assert.doesNotMatch(workflow, /checkout@v[0-9]+[\s\S]{0,200}ref:\s*main/);
  assert.doesNotMatch(workflow, /wrangler deploy[^\n]*--env\s+production/);
  assert.doesNotMatch(workflow, /workflow_run:/);
});

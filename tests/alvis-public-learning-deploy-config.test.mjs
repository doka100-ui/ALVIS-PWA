import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderWranglerDeployConfig } from "../workers/prepare-wrangler.mjs";

const source = await readFile(new URL("../workers/wrangler.toml", import.meta.url), "utf8");

test("renders only the Cloudflare KV namespace ID into a temporary config", () => {
  const id = "1234567890abcdef1234567890abcdef";
  const result = renderWranglerDeployConfig(source, id);
  assert.match(result, new RegExp("id = \"" + id + "\""));
  assert.doesNotMatch(result, /REPLACE_AFTER_CREATING_KV_NAMESPACE/);
  assert.match(result, /\[ai\]\s+binding = "AI"/);
});

test("rejects missing or malformed KV namespace IDs", () => {
  for (const id of ["", "short", "bad value with spaces", "1234/../etc/passwd"]) {
    assert.throws(() => renderWranglerDeployConfig(source, id));
  }
});

test("refuses to render when the placeholder is absent or duplicated", () => {
  assert.throws(() => renderWranglerDeployConfig(source.replace("REPLACE_AFTER_CREATING_KV_NAMESPACE", "fixed"), "1234567890abcdef"));
  assert.throws(() => renderWranglerDeployConfig(source + "\n# REPLACE_AFTER_CREATING_KV_NAMESPACE", "1234567890abcdef"));
});

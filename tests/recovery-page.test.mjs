import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../recovery/index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/i)?.[1];

test("recovery page has an independent static entry point", () => {
  assert.match(html, /<html lang="ja">/);
  assert.match(html, /ALVISのログイン処理・チャット・Qwen初期化には依存しません/);
  assert.match(html, /docs\/RECOVERY\.md/);
});

test("recovery repair is restricted to ALVIS service worker and cache namespace", () => {
  assert.match(script, /endsWith\("\/service-worker\.js"\)/);
  assert.match(script, /\^alvis-cache-/i);
  assert.match(script, /confirm\(/);
  assert.doesNotMatch(script, /localStorage\.clear|indexedDB\.deleteDatabase/);\n  assert.match(script, /if\(\/\^alvis-cache-\/i\.test\(key\)\)/);
});

test("recovery page offers ChatGPT fallback without requesting secrets", () => {
  assert.match(html, /copyPrompt/);
  assert.match(script, /doka100-ui\/ALVIS-PWA/);
  assert.match(script, /development ブランチ/);
  assert.match(script, /秘密情報をチャットに要求しない/);
  assert.doesNotMatch(script, /password|token input|復号鍵入力/i);
});

test("inline recovery script has valid JavaScript syntax", () => {
  assert.ok(script, "inline script must exist");
  assert.doesNotThrow(() => new vm.Script(script));
});

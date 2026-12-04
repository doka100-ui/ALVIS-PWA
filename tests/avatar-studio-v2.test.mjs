import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-studio-v2.html", import.meta.url), "utf8");

test("Avatar Studio v2 is an isolated hybrid-mesh prototype", () => {
  assert.match(html, /ALVIS Avatar Studio v2 — Hybrid Mesh/);
  assert.match(html, /v2-continuous-face-mesh/);
  assert.match(html, /new THREE\.BufferGeometry\(\)/);
  assert.match(html, /hair-strand-/);
  assert.match(html, /upper-lip/);
  assert.match(html, /GLTFExporter/);
});

test("v2 offers adjustable mesh budgets and expression controls", () => {
  assert.match(html, /value="light"/);
  assert.match(html, /value="standard"/);
  assert.match(html, /value="detail"/);
  assert.match(html, /faceWidth/);
  assert.match(html, /faceLength/);
  assert.match(html, /eyeSize/);
  assert.match(html, /smile/);
  assert.match(html, /blink/);
});

test("v2 stays separate from persistent ALVIS user data", () => {
  assert.doesNotMatch(html, /indexedDB|localStorage|caches\.delete|navigator\.serviceWorker\.getRegistrations/);
  assert.match(html, /existing avatar untouched/);
  assert.match(html, /既存VRM・記憶・履歴・同期データには触れません/);
});

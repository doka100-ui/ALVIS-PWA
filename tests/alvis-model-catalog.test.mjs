import test from "node:test";
import assert from "node:assert/strict";
import {
  getAlvisModelCatalog,
  resolveAlvisModelSelection,
  getAlvisModelSelectionStorageKey,
  loadAlvisModelSelection,
  saveAlvisModelSelection,
  checkAlvisModelGpuRequirements
} from "../assets/alvis-model-catalog.mjs";

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  };
}

test("iPhone catalog excludes experimental Gemma and keeps Qwen choices", () => {
  const ids = getAlvisModelCatalog("iPhone").map(model => model.id);
  assert.deepEqual(ids, [
    "Qwen3-0.6B-q4f16_1-MLC",
    "Qwen3-1.7B-q4f16_1-MLC"
  ]);
});

test("iPad catalog includes experimental Japanese Gemma for separate testing", () => {
  assert.ok(getAlvisModelCatalog("iPad").some(model => model.id === "gemma-2-2b-jpn-it-q4f16_1-MLC"));
});

test("a previously saved iPhone Gemma choice safely falls back to Qwen3 1.7B", () => {
  const storage = memoryStorage();
  storage.setItem(getAlvisModelSelectionStorageKey("iPhone"), "gemma-2-2b-jpn-it-q4f16_1-MLC");
  assert.equal(loadAlvisModelSelection("iPhone", storage).id, "Qwen3-1.7B-q4f16_1-MLC");
});

test("iPad catalog retains its 4B default and includes smaller alternatives", () => {
  const catalog = getAlvisModelCatalog("iPad");
  assert.equal(resolveAlvisModelSelection("iPad").id, "Qwen3-4B-q4f16_1-MLC");
  assert.ok(catalog.some(model => model.id === "Qwen3-0.6B-q4f16_1-MLC"));
});

test("iPhone default remains the existing Qwen3 1.7B model", () => {
  assert.equal(resolveAlvisModelSelection("iPhone").id, "Qwen3-1.7B-q4f16_1-MLC");
});

test("unknown or unsupported model selections safely fall back to device default", () => {
  assert.equal(resolveAlvisModelSelection("iPhone", "Qwen3-4B-q4f16_1-MLC").id, "Qwen3-1.7B-q4f16_1-MLC");
  assert.equal(resolveAlvisModelSelection("iPhone", "untrusted-model").id, "Qwen3-1.7B-q4f16_1-MLC");
});

test("model selection is stored separately for iPhone and iPad", () => {
  const storage = memoryStorage();
  saveAlvisModelSelection("iPhone", "Qwen3-0.6B-q4f16_1-MLC", storage);
  assert.equal(loadAlvisModelSelection("iPhone", storage).id, "Qwen3-0.6B-q4f16_1-MLC");
  assert.equal(loadAlvisModelSelection("iPad", storage).id, "Qwen3-4B-q4f16_1-MLC");
  assert.notEqual(getAlvisModelSelectionStorageKey("iPhone"), getAlvisModelSelectionStorageKey("iPad"));
});

test("unsupported device model cannot be saved", () => {
  assert.throws(() => saveAlvisModelSelection("iPhone", "Qwen3-4B-q4f16_1-MLC", memoryStorage()), /利用できない/);
});

test("models requiring shader-f16 are rejected before loading when the feature is missing", () => {
  const gemma = resolveAlvisModelSelection("iPad", "gemma-2-2b-jpn-it-q4f16_1-MLC");
  assert.deepEqual(checkAlvisModelGpuRequirements(gemma, []), {
    compatible: false,
    missingFeatures: ["shader-f16"]
  });
  assert.equal(checkAlvisModelGpuRequirements(gemma, ["shader-f16"]).compatible, true);
});

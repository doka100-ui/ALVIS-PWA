// ALVIS model catalog and per-device selection.
// Metadata only: model weights are downloaded by the existing WebLLM runtime after an explicit user action.
const MODEL_STORAGE_PREFIX = "ALVIS_MODEL_SELECTION_V1_";

const CATALOG = Object.freeze([
  Object.freeze({
    id: "Qwen3-0.6B-q4f16_1-MLC",
    label: "Qwen3 0.6B（軽量）",
    role: "高速な短文・軽量処理",
    description: "追加の軽量頭脳。既存モデルより小さく、iPhoneでの追加検証に向きます。",
    vramRequiredMB: 1404,
    contextWindow: 1024,
    devices: Object.freeze(["iPhone", "iPad"]),
    requiredFeatures: Object.freeze([]),
    experimental: false,
    defaultFor: Object.freeze([])
  }),
  Object.freeze({
    id: "Qwen3-1.7B-q4f16_1-MLC",
    label: "Qwen3 1.7B（標準）",
    role: "基本会話・日常推論",
    description: "iPhoneの現在の標準モデル。既存の選択を維持します。",
    vramRequiredMB: 2037,
    contextWindow: 1024,
    devices: Object.freeze(["iPhone", "iPad"]),
    requiredFeatures: Object.freeze([]),
    experimental: false,
    defaultFor: Object.freeze(["iPhone"])
  }),
  Object.freeze({
    id: "gemma-2-2b-jpn-it-q4f16_1-MLC",
    label: "Gemma 2 2B 日本語（実験）",
    role: "日本語回答の比較・別系統の頭脳",
    description: "Qwenとは異なる日本語モデル。iPhoneではメモリ負荷が高い可能性があるため実験扱いです。",
    vramRequiredMB: 1896,
    contextWindow: 1024,
    devices: Object.freeze(["iPhone", "iPad"]),
    requiredFeatures: Object.freeze(["shader-f16"]),
    experimental: true,
    defaultFor: Object.freeze([])
  }),
  Object.freeze({
    id: "Qwen3-4B-q4f16_1-MLC",
    label: "Qwen3 4B（高性能）",
    role: "iPad向け高性能な基本頭脳",
    description: "iPad向け。iPhoneの候補には表示しません。",
    vramRequiredMB: 3432,
    contextWindow: 1024,
    devices: Object.freeze(["iPad"]),
    requiredFeatures: Object.freeze([]),
    experimental: false,
    defaultFor: Object.freeze(["iPad"])
  })
]);

function normalizeDeviceType(deviceType) {
  return deviceType === "iPhone" || deviceType === "iPad" ? deviceType : "その他";
}

export function getAlvisModelCatalog(deviceType) {
  const device = normalizeDeviceType(deviceType);
  return CATALOG.filter(model => model.devices.includes(device)).map(model => ({
    ...model,
    devices: [...model.devices],
    requiredFeatures: [...model.requiredFeatures],
    defaultFor: [...model.defaultFor]
  }));
}

export function resolveAlvisModelSelection(deviceType, requestedModelId = "") {
  const catalog = getAlvisModelCatalog(deviceType);
  const requested = catalog.find(model => model.id === requestedModelId);
  if (requested) return requested;
  const preferred = catalog.find(model => model.defaultFor.includes(normalizeDeviceType(deviceType)));
  return preferred || catalog[0] || null;
}

export function getAlvisModelSelectionStorageKey(deviceType) {
  return MODEL_STORAGE_PREFIX + normalizeDeviceType(deviceType).toUpperCase();
}

export function loadAlvisModelSelection(deviceType, storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    const savedId = target?.getItem(getAlvisModelSelectionStorageKey(deviceType)) || "";
    return resolveAlvisModelSelection(deviceType, savedId);
  } catch {
    return resolveAlvisModelSelection(deviceType);
  }
}

export function saveAlvisModelSelection(deviceType, modelId, storage) {
  const selected = resolveAlvisModelSelection(deviceType, modelId);
  if (!selected || selected.id !== modelId) {
    throw new TypeError("この端末では利用できないAIモデルです");
  }
  const target = storage ?? globalThis.localStorage;
  if (!target || typeof target.setItem !== "function") {
    throw new Error("この端末ではモデル選択を保存できません");
  }
  target.setItem(getAlvisModelSelectionStorageKey(deviceType), selected.id);
  return selected;
}

export function checkAlvisModelGpuRequirements(model, availableFeatures = []) {
  const available = new Set(Array.from(availableFeatures || [], String));
  const missingFeatures = (model?.requiredFeatures || []).filter(feature => !available.has(feature));
  return Object.freeze({
    compatible: missingFeatures.length === 0,
    missingFeatures: Object.freeze(missingFeatures)
  });
}

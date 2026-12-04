import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-studio-v3.html", import.meta.url), "utf8");
const loader = await readFile(new URL("../tools/vendor/loaders/GLTFLoader.js", import.meta.url), "utf8");
const utils = await readFile(new URL("../tools/vendor/utils/BufferGeometryUtils.js", import.meta.url), "utf8");

test("v3 loads a CC0 human mesh and caches downloaded GLBs locally", () => {
  assert.match(html, /ALVIS Avatar Studio v3 — Human Mesh/);
  assert.match(html, /base_body\.glb/);
  assert.match(html, /hair_bob02\.glb/);
  assert.match(html, /indexedDB\.open\(DB,1\)/);
  assert.match(html, /alvis-avatar-assets-v1/);
  assert.match(html, /await cachedPut\(key,data\)/);
});

test("v3 exposes human face morphs and separate hair and eye color controls", () => {
  assert.match(html, /morphTargetDictionary/);
  assert.match(html, /morphTargetInfluences/);
  assert.match(html, /nose|lips|mouth/);
  assert.match(html, /hairColor/);
  assert.match(html, /eyeColor/);
  assert.match(html, /blink|look/);
});

test("v3 does not modify ALVIS persistent memory, history, or caches", () => {
  assert.doesNotMatch(html, /localStorage|caches\.delete|navigator\.serviceWorker\.getRegistrations/);
  assert.match(html, /既存Avatar Studio、ALVIS本体、記憶・履歴・Driveデータは変更しません/);
});

test("vendored GLTFLoader matches the local Three.js module paths", () => {
  assert.match(loader, /from '\.\.\/three\.module\.js'/);
  assert.match(loader, /from '\.\.\/utils\/BufferGeometryUtils\.js'/);
  assert.match(utils, /from '\.\.\/three\.module\.js'/);
});

test("v3 uses paired negative and positive morphs for human face shaping", () => {
  assert.match(html, /FACE_LABELS/);
  assert.match(html, /face_\(\.\+\)_\(decr\|incr\)/);
  assert.match(html, /Math\.max\(0,-value\)/);
  assert.match(html, /Math\.max\(0,value\)/);
  assert.match(html, /setMorph\("gender_female",1\)/);
});

test("v3 offers close-up and upper-body framing for face work", () => {
  assert.match(html, /id="faceView"/);
  assert.match(html, /id="bodyView"/);
  assert.match(html, /controls\.target\.set\(0,1\.66,0\)/);
});

test("v3 adds the 18-go gold earrings, necklace and neck barcode as optional details", () => {
  assert.match(html, /buildAccessories/);
  assert.match(html, /TorusGeometry/);
  assert.match(html, /necklace/);
  assert.match(html, /barcode/);
  assert.match(html, /id="accessories"/);
});

test("v3 exposes full-body physique and proportion controls", () => {
  assert.match(html, /体型調整/);
  assert.match(html, /weight_min/);
  assert.match(html, /weight_max/);
  assert.match(html, /muscle_min/);
  assert.match(html, /height_short/);
  assert.match(html, /height_tall/);
  assert.match(html, /proportions_uncommon/);
  assert.match(html, /applyBodyMorph/);
  assert.match(html, /corr_weight_min__muscle_max/);
  assert.match(html, /scale:\{pos:\.45\}/);
});

test("v3 resets body-shape sliders without clearing stored ALVIS data", () => {
  assert.match(html, /for\(const c of bodyControls\)/);
  assert.match(html, /applyBodyMorph\(c\.spec\.id,0\)/);
  assert.match(html, /alvis-avatar-assets-v1/);
});

test("v3 provides localized silhouette controls for a slim physique target", () => {
  assert.match(html, /LOCAL_SHAPES/);
  for (const region of ["shoulders","bust","waist","hips","thighs","calves","arms"]) assert.match(html, new RegExp('id:"'+region+'"'));
  assert.match(html, /applyLocalBodyShapes/);
  assert.match(html, /baseGeometryPositions/);
  assert.match(html, /weight:-\.35/);
});


test("v3 provides a 170cm/50kg slim silhouette target preset with clear calibration limits", () => {
  assert.match(html, /170cm・50kg 目標体型を適用/);
  assert.match(html, /function applyTargetPreset\(\)/);
  assert.match(html, /waist:-\.18/);
  assert.match(html, /thighs:-\.06/);
  assert.match(html, /実寸・モデル全高は未校正/);
  assert.match(html, /buildBodyControls\(\);applyTargetPreset\(\)/);
});


test("v3 uses normalized smooth anatomical profiles instead of hard-coded world-height slices", () => {
  assert.match(html, /function smoothProfile\(t,center,width\)/);
  assert.match(html, /const height=maxY-minY/);
  assert.match(html, /const t=\(p\.y-minY\)\/height/);
  assert.match(html, /value\*\.035\*influence/);
  assert.doesNotMatch(html, /min:1\.30,max:1\.57/);
  assert.match(html, /shoulders:\.02,bust:\.08,waist:-\.18,hips:\.06,thighs:-\.06,calves:-\.03,arms:-\.06/);
});

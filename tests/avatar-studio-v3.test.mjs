import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-studio-v3.html", import.meta.url), "utf8");
const dashboard = await readFile(new URL("../index-integrated.html", import.meta.url), "utf8");
const loader = await readFile(new URL("../tools/vendor/loaders/GLTFLoader.js", import.meta.url), "utf8");
const utils = await readFile(new URL("../tools/vendor/utils/BufferGeometryUtils.js", import.meta.url), "utf8");

test("v3 loads a CC0 human mesh and caches downloaded GLBs locally", () => {
  assert.match(html, /ALVIS Avatar Studio v3 — Human Mesh/);
  assert.match(html, /base_body\.glb/);
  assert.match(html, /hair_bob02\.glb/);
  assert.match(html, /indexedDB\.open\(DB,1\)/);
  assert.match(html, /alvis-avatar-assets-v1/);
  assert.match(html, /await cachedPut\(key,fresh\)/);
  assert.match(html, /最新版を取得・保存/);
});

test("v3 exposes read-only world-space body and hair bounds for fit diagnosis", () => {
  assert.match(html, /geometryBounds:\{body:boxData\(bodyBox\),hair:boxData\(hairBox\),hairMeshes:hairMeshes\.map\(m=>m\.name\),outfitMeshes:outfitMeshes\.map\(m=>m\.name\)\}/);
  assert.match(html, /new THREE\.Box3\(\)\.setFromObject\(hairRoot\)/);
});

test("v3 defaults to the 18-go side-part bob selected from visual comparison", () => {
  assert.match(html, /<option value="bob01" selected>サイドパート・ボブ（18号向け）/);
  assert.match(html, /window\.__ALVIS_AVATAR_DEBUG__\.hairStyle=style/);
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

test("v3 defaults to an upper-body camera composition and offers a white top", () => {
  assert.match(html, /function frameUpperBody\(\)/);
  assert.match(html, /new THREE\.Box3\(\)\.setFromObject\(bodyRoot\)/);
  assert.match(html, /id="outfit"/);
  assert.match(html, /clothing_tshirt\.glb/);
  assert.match(html, /<option value="none">服なし（体型確認用）<\/option>/);
  assert.match(html, /白いトップスは別メッシュの試着用/);
  assert.match(html, /async function loadOutfit\(style\)/);
  assert.match(html, /frameUpperBody\(\)/);
});

test("v3 provides a dedicated close-up camera for face and hairline inspection", () => {
  assert.match(html, /function setFaceCloseup\(angle=0\)/);
  assert.match(html, /setFaceCloseup:\(angle=0\)=>setFaceCloseup\(angle\)/);
  assert.match(html, /setFaceCloseup\(0\)/);
});

test("v3 offers 18-go reference views and defaults to the white top", () => {
  assert.ok(html.includes('id="frontView"'));
  assert.ok(html.includes('id="threeQuarterView"'));
  assert.ok(html.includes('id="profileView"'));
  assert.ok(html.includes('id="backView"'));
  assert.ok(html.includes('function setReferenceView(angle)'));
  assert.match(html, /value="tshirt" selected>白いTシャツ（仮・未調整）/);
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

test("v3 display reset changes only the camera and preserves hair, outfit and body shape", () => {
  const reset = html.slice(html.indexOf('document.querySelector("#reset")'), html.indexOf("function setFaceCloseup"));
  assert.doesNotMatch(reset, /applyTargetPreset\(\)|setMorph\(|m\.input\.dispatchEvent/);
  assert.match(reset, /frameUpperBody\(\)/);
  assert.match(reset, /髪・服・体型は変更していません/);
  assert.match(html, /buildBodyControls\(\);applyTargetPreset\(\)/);
  assert.match(html, /alvis-avatar-assets-v1/);
});

test("v3 applies reversible regional silhouette deformation to a private skinned-mesh geometry", () => {
  assert.ok(html.includes("function prepareLocalShapeMesh()"));
  assert.ok(html.includes("mesh.geometry=mesh.geometry.clone()"));
  assert.ok(html.includes("function applyLocalBodyShapes()"));
  assert.ok(html.includes("const widthDelta=torsoDelta*torsoMask+legDelta*legMask"));
  assert.ok(html.includes("localShapeBase"));
  assert.ok(html.includes("computeVertexNormals()"));
  assert.ok(html.includes("weight:-.35"));
});

test("v3 provides a 170cm/50kg slim silhouette target preset with clear calibration limits", () => {
  assert.ok(html.includes("細身モデル体型の目標を適用"));
  assert.ok(html.includes("function applyTargetPreset()"));
  assert.ok(html.includes("weight:-.35,muscle:-.08,height:.35,proportions:.25,breastSize:0,breastFirmness:0,breastHeight:0,breastSpacing:0,breastProjection:0"));
  assert.ok(html.includes("実寸170cm/50kgへの校正は未完了"));
  assert.ok(html.includes("buildBodyControls();applyTargetPreset()"));
});


test("v3 target preset uses the model's authored height and proportion morphs", () => {
  assert.ok(html.includes("height:.35,proportions:.25,breastSize:0,breastFirmness:0,breastHeight:0,breastSpacing:0,breastProjection:0"));
  assert.ok(html.includes("setMorph(spec.neg"));
  assert.ok(html.includes("setMorph(spec.pos"));
  assert.ok(html.includes("corr_gender_female__weight_min"));
  for (const morph of ["breast_cup_min","breast_cup_max","breast_firm_min","breast_firm_max","bdet_breast_height_incr","bdet_breast_dist_incr","bdet_breast_point_incr","corr_breast_cup_max__breast_firm_max"]) assert.ok(html.includes(morph));
  assert.ok(html.includes("部位別シルエット（人体メッシュの基準形状から直接調整）"));
});


test("v3 exposes independent shoulder, bust, waist, hip, thigh and calf silhouette controls", () => {
  for (const id of ["shoulders","bust","waist","hips","thighs","calves"]) assert.ok(html.includes('id:"'+id+'"'));
  assert.ok(html.includes("applyLocalShapeValue(spec.id,value)"));
  assert.ok(html.includes('id:"shoulders",label:"肩幅",default:-.30'));
  assert.ok(html.includes('id:"waist",label:"ウエスト",default:-.72'));
  assert.ok(html.includes("localShapeValues:{...localShapeValues}"));
});

test("v3 validates and binds body, hair and clothing to one shared skeleton", () => {
  assert.ok(html.includes("function bindSkinnedMeshesToBodySkeleton(meshes,label)"));
  assert.ok(html.includes("function bindMeshesToBodySkeleton(){return bindSkinnedMeshesToBodySkeleton(bodyMeshes,\"body\")}"));
  assert.ok(html.includes("sharedRigReport=bindMeshesToBodySkeleton()"));
  assert.ok(html.includes('bindSkinnedMeshesToBodySkeleton(hairMeshes,"hair")'));
  assert.ok(html.includes('bindSkinnedMeshesToBodySkeleton(outfitMeshes,"outfit")'));
  assert.ok(html.includes("mesh.bind(shared,mesh.bindMatrix.clone())"));
  assert.ok(html.includes("if(failures.length)return {bound:0"));
  assert.ok(html.includes("function syncMorphWeights(meshes)"));
  assert.ok(html.includes("髪・服も人体と同じ骨格／体型変形に同期しています"));
  assert.doesNotMatch(html, /共有骨格適合性:事前診断のみ（接続は未実施）/);
});

test("v3 keeps the authored body morph baseline conservative while repairing chest mesh", () => {
  assert.ok(html.includes("weight:-.35,muscle:-.08,height:.35,proportions:.25,breastSize:0,breastFirmness:0,breastHeight:0,breastSpacing:0,breastProjection:0"));
  assert.ok(html.includes("実寸170cm/50kgへの校正は未完了"));
  assert.ok(html.includes("window.__ALVIS_AVATAR_DEBUG__"));
});


test("v3 clears GLB-authored default morph weights before applying the female baseline", () => {
  assert.ok(html.includes("function resetAuthoredMorphWeights()"));
  assert.ok(html.includes("mesh.morphTargetInfluences[i]=0"));
  assert.ok(html.includes("const resetCount=resetAuthoredMorphWeights()"));
  assert.ok(html.includes("setMorph(\"gender_female\",1);setMorph(\"gender_male\",0)"));
});

test("v3 applies silhouette deformation to every skinned body part in a shared root coordinate space", () => {
  assert.match(html, /let localShapeMesh=null,localShapeBase=null,localShapeBounds=null,localShapeEntries=\[\]/);
  assert.match(html, /for\(const mesh of candidates\)/);
  assert.match(html, /applyMatrix4\(mesh\.matrixWorld\)\.applyMatrix4\(worldToRoot\)/);
  assert.match(html, /for\(const entry of localShapeEntries\)/);
  assert.match(html, /localShapeMeshCount:localShapeEntries\.length/);
  assert.match(html, /const torsoMask=smoothMask\(absX/);
});

test("v3 always checks the network for the latest model before using IndexedDB offline fallback", () => {
  assert.match(html, /cache:"no-store"/);
  assert.match(html, /最新版を確認中/);
  assert.match(html, /通信不可のため保存済みモデルを使用/);
  assert.match(html, /await cachedPut\(key,fresh\)/);
});


test("the ALVIS dashboard opens the latest Avatar Studio v3, not the legacy v2 page", () => {
  assert.match(dashboard, /id="alvisAvatarStudioLink"[^>]*href="\.\/tools\/avatar-studio-v3\.html"/);
  assert.match(dashboard, /3Dアバターを制作・調整（v3）/);
  assert.doesNotMatch(dashboard, /id="alvisAvatarStudioLink"[^>]*href="\.\/tools\/avatar-studio\.html"/);
});


test("v3 keeps hair in the authored GLB coordinates and uses the body's head/neck skin weights", () => {
  const hairLoader = html.slice(html.indexOf("async function loadHair(style)"), html.indexOf("let outfitShapeBases=[];"));
  assert.match(hairLoader, /hairMeshes=collectMeshes\(hairRoot\)/);
  assert.match(hairLoader, /bindSkinnedMeshesToBodySkeleton\(hairMeshes,"hair"\)/);
  assert.match(hairLoader, /syncMorphWeights\(hairMeshes\)/);
  assert.doesNotMatch(hairLoader, /hairRoot\.scale\.set|hairRoot\.position\.set|headBone\.attach\(hairRoot\)/);
  assert.match(html, /hairAttachment="shared:/);
  assert.match(html, /hairAttachment,/);
});

test("v3 preserves the imported shirt geometry instead of applying an unverified body-fit deformation", () => {
  assert.match(html, /Preserve the garment's authored fit/);
  const outfitLoader = html.slice(html.indexOf("async function loadOutfit(style)"), html.indexOf("function frameUpperBody"));
  assert.doesNotMatch(outfitLoader, /prepareOutfitShapeBases\(\)/);
});


test("v3 never applies unmeasured global offsets or scale to imported hair", () => {
  assert.doesNotMatch(html, /hairRoot\.scale\.set\(\.88,\.88,\.92\)/);
  assert.doesNotMatch(html, /hairRoot\.position\.set\(0,\.256,-\.005\)/);
  assert.match(html, /hairRoot=gltf\.scene/);
  assert.match(html, /hairAttachment="shared:/);
});

test("v3 adds conservative procedural idle animation using authored facial morphs and the shared head bone", () => {
  assert.match(html, /const avatarIdle=\{head:null,headRest:null,lastBlink:0,blinkStart:0,nextBlink:3\.4/);
  assert.match(html, /function updateAvatarIdle\(seconds\)/);
  assert.match(html, /writeIdleMorph\(\["blink_left"\]/);
  assert.match(html, /writeIdleMorph\(\["look_left"\]/);
  assert.match(html, /findHeadBone\(\)/);
  assert.match(html, /head\.quaternion\.copy\(avatarIdle\.headRest\)/);
  assert.match(html, /updateAvatarIdle\(time\*\.001\)/);
  assert.match(html, /idleAnimation:window\.__ALVIS_AVATAR_DEBUG__\.idleAnimation/);
  assert.match(html, /Smile is intentionally not fabricated/);
  assert.match(html, /const lookLeft=writeIdleMorph/);
  assert.match(html, /const lookUp=writeIdleMorph/);
});

test("v3 upper-body framing fits the full body width using the actual viewport aspect ratio", () => {
  const frameStart = html.indexOf("function frameUpperBody()");
  const framing = html.slice(frameStart, html.indexOf("window.__ALVIS_AVATAR_DEBUG__=", frameStart));
  assert.match(framing, /horizontal=Math\.max\(size\.x\*1\.12,\.8\)/);
  assert.match(framing, /aspect=Math\.max\(camera\.aspect,\.1\)/);
  assert.doesNotMatch(framing, /Math\.max\(camera\.aspect,\.65\)/);
  assert.match(framing, /const distance=Math\.max\(vertical\/\(2\*Math\.tan\(vfov\/2\)\),horizontal\/\(2\*Math\.tan\(hfov\/2\)\)\)/);
  assert.match(html, /document\.querySelector\("#load"\)[\s\S]*?frameUpperBody\(\)/);
  const reset = html.slice(html.indexOf('document.querySelector("#reset")'), html.indexOf("function setFaceCloseup"));
  assert.match(reset, /frameUpperBody\(\)/);
});

test("v3 upper-body framing clears OrbitControls damping deltas for deterministic load and reset views", () => {
  const frameStart = html.indexOf("function frameUpperBody()");
  const framing = html.slice(frameStart, html.indexOf("window.__ALVIS_AVATAR_DEBUG__=", frameStart));
  assert.match(framing, /const damping=controls\.enableDamping;controls\.enableDamping=false;controls\.reset\(\)/);
  assert.match(framing, /controls\.update\(\);controls\.saveState\(\);controls\.enableDamping=damping/);
  const reset = html.slice(html.indexOf('document.querySelector("#reset")'), html.indexOf("function setFaceCloseup"));
  assert.doesNotMatch(reset, /applyTargetPreset\(\)|setMorph\(|m\.input\.dispatchEvent/);
  assert.match(reset, /frameUpperBody\(\)/);
  assert.match(reset, /髪・服・体型は変更していません/);
});

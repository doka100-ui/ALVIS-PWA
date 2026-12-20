import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.ok(html.includes('id="addBasePhoto">📷 元写真を追加<input id="filePicker" type="file" accept="image/*">'), "base photo picker must be a real input directly over the visible label");
assert.ok(html.includes(".photo-picker-label input[type=file]{position:absolute;inset:0;width:100%;height:100%;opacity:0"), "native file input must cover the visible control so iPad Safari receives the real tap");
assert.ok(html.includes("$('addBasePhoto').addEventListener('pointerdown',()=>{target='base';});"), "direct native picker tap must target the base photo slot");
assert.ok(!html.includes("file-picker-input") && !html.includes("z-index:-1"), "base picker must not be moved offscreen or behind the page");
assert.ok(html.includes("$('filePicker').addEventListener('change',async e=>{"), "selected photo must still enter the existing import pipeline");
assert.ok(html.includes("async function saveBlob(key,blob)"), "existing local photo persistence must remain intact");
assert.ok(html.includes("async function restore()"), "existing local photo restoration must remain intact");
console.log("PASS iPad-safe direct native photo picker, import pipeline and persistence guards");

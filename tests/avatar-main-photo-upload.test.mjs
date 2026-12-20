import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.ok(html.includes("html.embedded-avatar .slots{width:100%;min-width:0;order:-1}"), "embedded mode must put photo slots before the preview");
assert.ok(html.includes('id="filePicker" type="file" accept="image/*" class="file-picker-input"'), "photo picker must not use display:none");
assert.ok(html.includes(".file-picker-input{position:fixed") && html.includes("opacity:0"), "native file input must remain rendered but visually hidden");
assert.ok(html.includes("function pick(id){target=id;const picker=$('filePicker');try{if(typeof picker.showPicker==='function')picker.showPicker();else picker.click();}catch(error){picker.click();}}"), "picker must use the native picker API with a click fallback");
assert.ok(html.includes("$('filePicker').addEventListener('change',async e=>{"), "selected photo must still enter the existing import pipeline");
assert.ok(html.includes("async function saveBlob(key,blob)"), "existing local photo persistence must remain intact");
assert.ok(html.includes("async function restore()"), "existing local photo restoration must remain intact");
console.log("PASS avatar-main photo upload entry point, embedded ordering, import and persistence guards");

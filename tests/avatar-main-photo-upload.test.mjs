import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.ok(html.includes('<input id="filePicker" type="file" accept="image/*" class="hidden">'), "restore the previously working shared hidden photo picker");
assert.ok(html.includes("up.onclick=()=>pick(id);"), "every photo slot must open the shared picker");
assert.ok(html.includes("function pick(id){target=id;$('filePicker').click();}"), "use the established direct click flow instead of showPicker or pointerdown routing");
assert.ok(!html.includes("showPicker") && !html.includes("addBasePhoto"), "remove the newly introduced base-only picker path");
assert.ok(html.includes("$('filePicker').addEventListener('change',async e=>{"), "selected photo must still enter the existing import pipeline");
assert.ok(html.includes("async function saveBlob(key,blob)"), "existing local photo persistence must remain intact");
assert.ok(html.includes("async function restore()"), "existing local photo restoration must remain intact");
console.log("PASS restored original shared photo picker, import pipeline and persistence guards");

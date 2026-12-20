import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.ok(html.includes("picker.className='photo-slot-picker'"), "each photo slot must own a native file input");
assert.ok(html.includes("picker.dataset.slotId=id"), "each native picker must identify its own target slot");
assert.ok(html.includes("picker.addEventListener('change',handlePhotoFileChange)"), "all slot pickers must use the same import handler");
assert.ok(html.includes(".photo-slot-picker{display:block;position:static") && html.includes("opacity:1;visibility:visible;pointer-events:auto") && html.includes("::-webkit-file-upload-button") && html.includes("::file-selector-button"), "the native photo input must be a visible, directly tappable standalone control on iPad Safari");
assert.ok(html.includes("box.append(thumb,label,sub,picker)") && !html.includes("photo-upload-label"), "the native file input must not be nested inside a label wrapper");
assert.ok(!html.includes("filePicker") && !html.includes("showPicker") && !html.includes("function pick(id)"), "remove hidden global/programmatic picker flow");
assert.ok(html.includes("async function handlePhotoFileChange(e)"), "selected photo must enter the shared import pipeline");
assert.ok(html.includes("async function saveBlob(key,blob)"), "existing local photo persistence must remain intact");
assert.ok(html.includes("async function restore()"), "existing local photo restoration must remain intact");
console.log("PASS native per-slot photo picker, shared import pipeline and persistence guards");

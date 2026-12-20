import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.ok(html.includes('id="photoFilePicker" type="file" accept="image/*" class="hidden"'), "all avatar slots must share one native file input");
assert.ok(html.includes("let pendingPhotoSlot=null"), "the selected slot must be tracked before opening the native picker");
assert.ok(html.includes("up.className='upload'") && html.includes("pendingPhotoSlot=id") && html.includes("picker.click()"), "each slot button must open the shared picker synchronously from the user gesture");
assert.ok(html.includes("const f=e.target.files?.[0],slotId=pendingPhotoSlot"), "the shared picker must route the selected file to the requested slot");
assert.ok(html.includes("async function handlePhotoFileChange(e)"), "selected photo must enter the shared import handler");
assert.ok(html.includes("async function saveBlob(key,blob)"), "existing local photo persistence must remain intact");
assert.ok(html.includes("async function restore()"), "existing local photo restoration must remain intact");
assert.ok(!html.includes("photo-slot-picker") && !html.includes("photo-upload-label"), "avoid device-dependent per-slot input wrappers");
console.log("PASS shared iPhone/iPad native photo picker, slot routing and persistence guards");

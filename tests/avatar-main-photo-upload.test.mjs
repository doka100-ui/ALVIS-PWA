import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.ok(!html.includes('id="photoFilePicker"'), "do not depend on a programmatically opened hidden shared picker");
assert.ok(html.includes("up.type='file'") && html.includes("up.accept='image/*'") && html.includes("up.className='upload'"), "each photo slot must expose its own visible native file control");
assert.ok(html.includes("up.dataset.slot=id") && html.includes("up.addEventListener('change',handlePhotoFileChange)"), "all native slot controls must use the same photo import handler and explicit slot key");
assert.ok(html.includes("const f=e.target.files?.[0],slotId=e.target.dataset.slot"), "the shared import handler must route each selected file using its native input slot key");
assert.ok(html.includes("async function handlePhotoFileChange(e)"), "selected photo must enter the shared import handler");
assert.ok(html.includes("async function saveBlob(key,blob)"), "existing local photo persistence must remain intact");
assert.ok(html.includes("async function restore()"), "existing local photo restoration must remain intact");
assert.ok(!html.includes("photoFilePicker") && !html.includes("pendingPhotoSlot"), "avoid hidden programmatic picker state");
console.log("PASS shared iPhone/iPad native photo picker, slot routing and persistence guards");

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
assert.match(html, /html\\.embedded-avatar \\.slots\\{[^}]*order:-1/, "embedded mode must put photo slots before the preview");
assert.match(html, /id="filePicker" type="file" accept="image\\/\\*" class="file-picker-input"/, "photo picker must not use display:none");
assert.match(html, /\\.file-picker-input\\{[^}]*opacity:0/, "native file input must remain rendered but visually hidden");
assert.match(html, /function pick\\(id\\)\\{target=id;const picker=\\$\\('filePicker'\\);try\\{if\\(typeof picker\\.showPicker==='function'\\)picker\\.showPicker\\(\\);else picker\\.click\\(\\);\\}catch\\(error\\)\\{picker\\.click\\(\\);\\}\\}/, "picker must use the native picker API with a click fallback");
assert.match(html, /addEventListener\\('change',async e=>/, "selected photo must still enter the existing import pipeline");
assert.match(html, /async function saveBlob\\(key,blob\\)/, "existing local photo persistence must remain intact");
assert.match(html, /async function restore\\(\\)/, "existing local photo restoration must remain intact");
console.log("PASS avatar-main photo upload entry point, embedded ordering, import and persistence guards");

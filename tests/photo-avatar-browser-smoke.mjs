import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, webkit } from "playwright";

const baseUrl = process.env.ALVIS_PREVIEW_URL;
assert.ok(baseUrl, "ALVIS_PREVIEW_URL must point to the deployed development build");
const avatarUrl = new URL("tools/avatar-main-v1.html?mode=embedded&build=photo-slots-browser-check", baseUrl).href;
await mkdir("artifacts", { recursive: true });

for (const browserType of [chromium, webkit]) {
  const browser = await browserType.launch({ headless: true });
  try {
    for (const viewport of [{ width: 1440, height: 1100 }, { width: 1024, height: 1366 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on("pageerror", error => errors.push(error.stack || error.message));
      page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
      const response = await page.goto(avatarUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      assert.ok(response?.ok(), browserType.name() + ": photo avatar must return HTTP 200");
      try {
        await page.waitForFunction(() => {
          const base = document.querySelectorAll("#baseSlots .slot").length;
          const vowels = document.querySelectorAll("#vowelSlots .slot").length;
          const extended = document.querySelectorAll("#extendedSlots .slot").length;
          return base === 3 && vowels === 5 && extended >= 7;
        }, null, { timeout: 15000 });
      } catch (error) {
        const diagnostic = await page.evaluate(() => ({
          readyState: document.readyState,
          title: document.title,
          counts: Object.fromEntries(["baseSlots", "vowelSlots", "extendedSlots"].map(id => [id, document.querySelectorAll("#" + id + " .slot").length])),
          scriptCount: document.scripts.length,
          scriptStates: [...document.scripts].map(s => ({ src: s.src, type: s.type, textLength: s.textContent.length })),
          picker: !!document.getElementById("photoFilePicker"),
          bodyText: document.body?.innerText?.slice(0, 1200)
        }));
        throw new Error(browserType.name() + " avatar initialization timeout; diagnostic=" + JSON.stringify(diagnostic) + "; pageErrors=" + JSON.stringify(errors) + "; cause=" + error.message);
      }
      const layout = await page.evaluate(() => {
        const ids = ["baseSlots", "vowelSlots", "extendedSlots"];
        return Object.fromEntries(ids.map(id => {
          const host = document.getElementById(id);
          const cards = [...host.querySelectorAll(".slot")];
          return [id, {
            count: cards.length,
            visible: cards.every(card => {
              const r = card.getBoundingClientRect();
              const s = getComputedStyle(card);
              return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden";
            }),
            rect: host.getBoundingClientRect().toJSON()
          }];
        }));
      });
      assert.equal(layout.baseSlots.count, 3, browserType.name() + ": expected 3 basic photo/eye cards");
      assert.equal(layout.vowelSlots.count, 5, browserType.name() + ": expected 5 vowel cards");
      assert.ok(layout.extendedSlots.count >= 7, browserType.name() + ": expected 6 extended cards plus add-slot card");
      assert.ok(Object.values(layout).every(section => section.visible), browserType.name() + ": all generated cards must be visibly laid out");
      const testPng = { name: "alvis-browser-test.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/wV8AAAAASUVORK5CYII=", "base64") };
      const [baseChooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator("#slot-base .upload").click()]);
      await baseChooser.setFiles(testPng);
      await page.waitForFunction(() => {
        const image = document.querySelector("#thumb-base img");
        return !!image && image.complete && image.naturalWidth > 0;
      }, null, { timeout: 15000 });
      assert.ok(await page.locator("#slot-base").evaluate(node => node.classList.contains("has")), browserType.name() + ": base photo must appear in its card after import");
      const [vowelChooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator("#slot-a .upload").click()]);
      await vowelChooser.setFiles(testPng);
      await page.waitForFunction(() => {
        const image = document.querySelector("#thumb-a img");
        return !!image && image.complete && image.naturalWidth > 0;
      }, null, { timeout: 15000 });
      assert.ok(await page.locator("#slot-a").evaluate(node => node.classList.contains("has")), browserType.name() + ": vowel photo must appear in its card after import");
      // A real reload must reconstruct the selected photos from IndexedDB.
      await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
      await page.waitForFunction(() => {
        const base = document.querySelector("#thumb-base img");
        const vowel = document.querySelector("#thumb-a img");
        return !!base && base.complete && base.naturalWidth > 0 && !!vowel && vowel.complete && vowel.naturalWidth > 0;
      }, null, { timeout: 15000 });
      assert.ok(await page.locator("#slot-base").evaluate(node => node.classList.contains("has")), browserType.name() + ": base photo must persist across reload");
      assert.ok(await page.locator("#slot-a").evaluate(node => node.classList.contains("has")), browserType.name() + ": vowel photo must persist across reload");
      await page.screenshot({ path: "artifacts/photo-avatar-" + browserType.name() + "-" + viewport.width + ".png", fullPage: true });
      // Verify the exact photo-avatar iframe embedded by the ALVIS dashboard.
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.waitForSelector("#alvisPhotoAvatarFrame", { state: "attached", timeout: 15000 });
      await page.evaluate(() => document.getElementById("appPanel")?.classList.remove("hidden"));
      await page.locator("#avatarModeButton").click();
      const embedded = page.frameLocator("#alvisPhotoAvatarFrame");
      await embedded.locator("#baseSlots .slot").first().waitFor({ state: "visible", timeout: 15000 });
      assert.equal(await embedded.locator("#baseSlots .slot").count(), 3, browserType.name() + ": integrated iframe must show 3 basic photo/eye cards");
      assert.equal(await embedded.locator("#vowelSlots .slot").count(), 5, browserType.name() + ": integrated iframe must show 5 vowel cards");
      assert.ok(await embedded.locator("#extendedSlots .slot").count() >= 7, browserType.name() + ": integrated iframe must show extended cards");
      await page.waitForFunction(() => {
        const frame = document.getElementById("alvisPhotoAvatarFrame");
        const bodyHeight = frame?.contentDocument?.body?.scrollHeight || 0;
        return bodyHeight > 0 && frame.getBoundingClientRect().height >= bodyHeight;
      }, null, { timeout: 15000 });
      await page.waitForTimeout(1500);
      const iframeHeight = await page.locator("#alvisPhotoAvatarFrame").evaluate(frame => ({ frame: frame.getBoundingClientRect().height, inline: frame.style.height, max: getComputedStyle(frame).maxHeight, body: frame.contentDocument.body.scrollHeight, document: frame.contentDocument.documentElement.scrollHeight, slotTop: frame.contentDocument.querySelector("#baseSlots").getBoundingClientRect().top, slotBottom: frame.contentDocument.querySelector("#extendedSlots").getBoundingClientRect().bottom }));
      console.log("INTEGRATED IFRAME HEIGHT DIAGNOSTIC", browserType.name(), JSON.stringify(iframeHeight));
      const [embeddedChooser] = await Promise.all([page.waitForEvent("filechooser"), embedded.locator("#slot-base .upload").click()]);
      await embeddedChooser.setFiles(testPng);
      await embedded.locator("#thumb-base img").waitFor({ state: "visible", timeout: 15000 });
            assert.deepEqual(errors, [], browserType.name() + " " + viewport.width + ": page must not emit JS errors");
      console.log("PASS", browserType.name(), viewport.width, JSON.stringify(layout));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

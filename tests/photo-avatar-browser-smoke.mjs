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
    for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on("pageerror", error => errors.push(error.stack || error.message));
      page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
      const response = await page.goto(avatarUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      assert.ok(response?.ok(), browserType.name() + ": photo avatar must return HTTP 200");
      await page.waitForFunction(() => {
        const base = document.querySelectorAll("#baseSlots .slot").length;
        const vowels = document.querySelectorAll("#vowelSlots .slot").length;
        const extended = document.querySelectorAll("#extendedSlots .slot").length;
        return base === 3 && vowels === 5 && extended >= 7;
      }, null, { timeout: 15000 });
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
      const pickerPromise = page.waitForEvent("filechooser");
      await page.locator("#addBasePhoto").click();
      const chooser = await pickerPromise;
      assert.ok(chooser, browserType.name() + ": base photo button must open the image picker");
      await page.screenshot({ path: `artifacts/photo-avatar-${browserType.name()}-${viewport.width}.png`, fullPage: true });
      assert.deepEqual(errors, [], browserType.name() + " " + viewport.width + ": page must not emit JS errors");
      console.log("PASS", browserType.name(), viewport.width, JSON.stringify(layout));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

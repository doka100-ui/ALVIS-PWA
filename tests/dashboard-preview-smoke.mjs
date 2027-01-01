import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, webkit } from "playwright";

const previewUrl = process.env.ALVIS_PREVIEW_URL;
assert.ok(previewUrl, "ALVIS_PREVIEW_URL must point to this commit's Cloudflare Pages preview");
const expectedPages = ["chatPage", "voicePage", "candidatePage", "memoryPage", "historyPage", "growthPage", "externalAiPage", "aiConnectPage", "syncPage", "devicePage"];

async function waitForDashboardImage(page) {
  await page.waitForFunction(() => {
    const image = document.querySelector(".alvis-reference-image");
    return !!image && image.complete && image.naturalWidth === 700 && image.naturalHeight === 564;
  }, null, { timeout: 60000 });
}

async function verifyBrowser(browserType, verifyOffline) {
  const browserName = browserType.name();
  const browser = await browserType.launch({ headless: true });
  const context = await browser.newContext({
    serviceWorkers: "allow",
    viewport: { width: 1440, height: 1200 }
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.addInitScript(() => {
    window.__alvisWindowErrors = [];
    window.addEventListener("error", event => {
      window.__alvisWindowErrors.push({
        message: event.message || "",
        filename: event.filename || "",
        lineno: event.lineno || 0,
        colno: event.colno || 0,
        stack: event.error?.stack || ""
      });
    });
    window.addEventListener("unhandledrejection", event => {
      window.__alvisWindowErrors.push({
        message: String(event.reason?.message || event.reason || "unhandled rejection"),
        stack: event.reason?.stack || ""
      });
    });
  });
  const pageErrors = [];
  const consoleErrors = [];
  const imageResponses = [];
  page.on("pageerror", error => pageErrors.push({ name: error.name || "", message: error.message, stack: error.stack || "" }));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("response", response => {
    if (response.url().includes("/assets/alvis-dashboard-reference.avif")) {
      imageResponses.push({
        status: response.status(),
        fromServiceWorker: response.fromServiceWorker()
      });
    }
  });

  try {
    let releaseAppCss;
    const appCssGate = new Promise(resolve => { releaseAppCss = resolve; });
    let appCssRequested = false;
    await page.route("**/assets/alvis-app.css", async route => {
      appCssRequested = true;
      await appCssGate;
      await route.continue();
    });
    const response = await page.goto(previewUrl, {
      waitUntil: "commit",
      timeout: 120000
    });
    assert.ok(response && response.ok(), browserName + ": preview document must return HTTP 200");
    await page.waitForSelector("#lockPanel", { state: "visible", timeout: 15000 });
    const loginGate = await page.evaluate(() => ({
      loginVisible: !document.getElementById("lockPanel").classList.contains("hidden"),
      appHidden: document.getElementById("appPanel").classList.contains("hidden")
    }));
    assert.deepEqual(loginGate, { loginVisible: true, appHidden: true }, browserName + ": the real password gate must remain intact before app CSS finishes");
    const loginCss = await page.locator("style").first().textContent();
    assert.ok(loginCss.length < 13000, browserName + ": critical login CSS must remain small");
    assert.ok(appCssRequested, browserName + ": deferred app CSS request must be observed");
    assert.equal(await page.locator('link[href*="alvis-app.css"]').count(), 1, browserName + ": app CSS preload must exist");

    // Reproduce a fast unlock while the deferred ALVIS stylesheet is still held.
    // The first motion attempt must safely wait for the real HUD CSS to apply.
    await page.evaluate(() => {
      document.getElementById("appPanel").classList.remove("hidden");
      window.startAlvisHudMotion?.();
    });
    const preStylesheetMotion = await page.locator(".hud-orbit-a").evaluate(node => node.getAnimations().length);
    assert.equal(preStylesheetMotion, 0, browserName + ": HUD motion must not start against the unstyled reference image");

    releaseAppCss();
    await page.waitForLoadState("domcontentloaded");
    await page.waitForFunction(() => {
      const link = document.querySelector('link[href*="alvis-app.css"]');
      return !!link && link.rel === "stylesheet" && !!link.sheet;
    }, null, { timeout: 15000 });
    await page.waitForFunction(() => typeof window.ALVISUnlock === "function", null, { timeout: 15000 });
    await page.locator("#accessCodeInput").fill("alvis-smoke-password-394");
    await page.locator("#unlockButton").click();
    await page.waitForFunction(() => {
      const app = document.getElementById("appPanel");
      return !!app && !app.classList.contains("hidden");
    }, null, { timeout: 15000 });
    const loginResult = await page.evaluate(() => ({
      unlocked: !document.getElementById("appPanel").classList.contains("hidden"),
      status: document.getElementById("appStatus")?.textContent || ""
    }));
    assert.equal(loginResult.unlocked, true, browserName + ": password login must reveal the ALVIS app");
    assert.match(loginResult.status, /保管庫を解除しました|準備完了/, browserName + ": unlocked app must show its ready state");

    try {
      await page.waitForFunction(() => {
        const chat = document.getElementById("chatPage");
        const image = document.querySelector(".jarvis-stage .alvis-reference-image");
        return chat?.dataset.displayMode === "jarvis" && !!image
          && getComputedStyle(image).display === "none";
      }, null, { timeout: 15000 });
    } catch (error) {
      const state = await page.evaluate(() => {
        const chat = document.getElementById("chatPage");
        const image = document.querySelector(".jarvis-stage .alvis-reference-image");
        const appCss = document.querySelector('link[href*="alvis-app.css"]');
        return {
          chatExists: !!chat,
          chatHidden: chat?.classList.contains("hidden"),
          displayMode: chat?.dataset.displayMode || null,
          imageExists: !!image,
          imageDisplay: image ? getComputedStyle(image).display : null,
          appCssRel: appCss?.rel || null,
          appCssLoaded: !!appCss?.sheet,
          lockHidden: document.getElementById("lockPanel")?.classList.contains("hidden"),
          appHidden: document.getElementById("appPanel")?.classList.contains("hidden")
        };
      });
      const windowErrors = await page.evaluate(() => window.__alvisWindowErrors || []);
      throw new Error(browserName + ": live HUD did not initialize: " + JSON.stringify({state,pageErrors,consoleErrors,windowErrors,error:error.message}));
    }
    await page.waitForFunction(() => {
      const ring = document.querySelector(".jarvis-stage .hud-orbit-a");
      return !!ring && ring.getAnimations().length > 0;
    }, null, { timeout: 10000 });
    const outerRingMotion = await page.locator(".jarvis-stage .hud-orbit-c").evaluate(node => ({
      animations: node.getAnimations().map(animation => ({
        duration: animation.effect?.getTiming().duration,
        keyframes: animation.effect?.getKeyframes()
      })),
      top: getComputedStyle(node).top,
      right: getComputedStyle(node).right,
      bottom: getComputedStyle(node).bottom,
      left: getComputedStyle(node).left,
      margin: getComputedStyle(node).margin,
      translate: getComputedStyle(node).translate,
      transform: getComputedStyle(node).transform,
      parentWidth: node.parentElement.getBoundingClientRect().width,
      parentHeight: node.parentElement.getBoundingClientRect().height,
      topRatio: parseFloat(getComputedStyle(node).top) / node.parentElement.getBoundingClientRect().height,
      leftRatio: parseFloat(getComputedStyle(node).left) / node.parentElement.getBoundingClientRect().width,
      width: node.getBoundingClientRect().width,
      height: node.getBoundingClientRect().height,
      aspectRatio: getComputedStyle(node).aspectRatio,
      gearTickCount: node.querySelectorAll(".hud-gear-teeth .gear-tick").length,
      majorTickCount: node.querySelectorAll(".hud-gear-teeth .gear-tick-major").length,
      toothInset: getComputedStyle(node, "::before").inset,
      toothMask: getComputedStyle(node, "::before").maskImage
    }));
    assert.ok(outerRingMotion.animations.some(animation => {
      const angles = animation.keyframes.map(frame => {
        const direct = String(frame.rotate || "").match(/^(-?[\d.]+)deg$/);
        if (direct) return Number(direct[1]);
        const value = String(frame.transform || "");
        const match = value.match(/rotate\((-?[\d.]+)deg\)/);
        return match ? Number(match[1]) : NaN;
      }).filter(Number.isFinite);
      return (animation.duration === 22000 || animation.duration === 42000) && angles.length >= 2
        && Math.abs(Math.abs(angles[angles.length - 1] - angles[0]) - 360) < 0.1;
    }), browserName + ": outer ring C must complete one independent 360-degree rotation in 42 seconds: " + JSON.stringify(outerRingMotion.animations));
    assert.ok(Math.abs(outerRingMotion.topRatio - 0.42) < 0.01,
      browserName + ": outer ring C vertical anchor mismatch: ratio=" + outerRingMotion.topRatio + ", top=" + outerRingMotion.top + ", parentHeight=" + outerRingMotion.parentHeight);
    assert.ok(Math.abs(outerRingMotion.leftRatio - 0.5) < 0.01,
      browserName + ": outer ring C must share the globe core's 50% horizontal anchor");
    assert.equal(outerRingMotion.translate, "-50% -50%", browserName + ": outer ring C must center its own bounds on the globe anchor");
    assert.equal(outerRingMotion.transform, "none", browserName + ": outer ring C must not receive a second transform translate");
    assert.equal(outerRingMotion.aspectRatio, "1 / 1", browserName + ": outer ring C must use a square aspect-ratio box");
    assert.ok(Math.abs(outerRingMotion.width - outerRingMotion.height) < 1.5,
      browserName + ": outer ring C must render as a true circle rather than a flattened ellipse");
    assert.equal(outerRingMotion.gearTickCount, 48, browserName + ": outer rim must render 48 subtle index ticks");
    assert.equal(outerRingMotion.majorTickCount, 8, browserName + ": outer rim must render 8 longer clock-index ticks");
    const refreshResponse = await page.request.get(new URL("refresh.html", previewUrl).href);
    assert.ok(refreshResponse.ok(), browserName + ": canonical Service Worker refresh page must return HTTP 200");
    const refreshHtml = await refreshResponse.text();
    assert.ok(refreshHtml.includes('register("./service-worker.js",{updateViaCache:"none"})'), browserName + ": refresh page must reapply the no-cache update policy to existing registrations");
    assert.ok(refreshHtml.includes("registration.update()"), browserName + ": refresh page must explicitly request a Service Worker update");
    assert.ok(refreshHtml.includes("alvis-cache-v") && refreshHtml.includes("-integrated") && !refreshHtml.includes("alvis-cache-v347-integrated"), browserName + ": refresh page must verify a versioned integrated worker without a pinned legacy build number");
    assert.ok(refreshHtml.includes('const target="./index-integrated.html"'), browserName + ": refresh page must return to the canonical integrated app after activation");
    assert.ok((await page.locator("#generateDevelopmentHandoff").count())===1, browserName + ": development handoff generator must exist");
    assert.ok((await page.locator("#developmentHandoffOutput").count())===1, browserName + ": handoff output must exist");

    const deferredImageState = await page.locator(".alvis-reference-image").evaluate(image => ({
      loading: image.loading,
      fetchPriority: image.fetchPriority
    }));
    assert.deepEqual(deferredImageState, { loading: "lazy", fetchPriority: "low" },
      browserName + ": hidden dashboard artwork must not compete with the initial login screen");

    // Reveal the existing app shell in this disposable test browser.
    // No password is submitted and no encrypted user data is read or changed.
    await page.evaluate(() => {
      const lockPanel = document.getElementById("lockPanel");
      const appPanel = document.getElementById("appPanel");
      lockPanel.classList.add("hidden");
      lockPanel.classList.remove("auth-exit");
      appPanel.classList.remove("hidden", "auth-enter");
      document.body.classList.remove("auth-transitioning");
      window.startAlvisHudMotion?.(); // mirrors the real unlock() post-transition startup
    });
    await page.waitForFunction(() => {
      const chat = document.getElementById("chatPage");
      return !!chat && !chat.classList.contains("hidden") &&
        chat.dataset.displayMode === "jarvis";
    });
    await page.waitForFunction(() => {
      const ring = document.querySelector(".jarvis-stage .hud-orbit-a");
      return !!ring && ring.getAnimations().length > 0;
    }, null, { timeout: 10000 });
    const liveHud = await page.evaluate(() => {
      const stage = document.querySelector(".mode-stage.jarvis-stage");
      const image = stage.querySelector(".alvis-reference-image");
      const center = stage.querySelector(".hud-center");
      const globe = stage.querySelector(".hud-globe-map");
      const ringA = stage.querySelector(".hud-orbit-a");
      const ringB = stage.querySelector(".hud-orbit-b");
      const ringC = stage.querySelector(".hud-orbit-c");
      const point = element => {
        const rect = element.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      };
      const coreCenter = point(stage.querySelector(".hud-core"));
      const ringCenters = [point(ringA), point(ringB), point(ringC)];
      return {
        stageDisplay: getComputedStyle(stage).display,
        imageDisplay: getComputedStyle(image).display,
        centerDisplay: getComputedStyle(center).display,
        globeDisplay: getComputedStyle(globe).display,
        globeWidth: globe.getBoundingClientRect().width,
        ringAAnimations: ringA.getAnimations().length,
        ringBAnimations: ringB.getAnimations().length,
        ringCenterOffsets: ringCenters.map(p => ({
          x: Math.round((p.x - coreCenter.x) * 10) / 10,
          y: Math.round((p.y - coreCenter.y) * 10) / 10
        }))
      };
    });
    assert.notEqual(liveHud.stageDisplay, "none", browserName + ": live ALVIS stage must be visible");
    assert.equal(liveHud.imageDisplay, "none", browserName + ": static reference image must not replace the live hologram");
    assert.notEqual(liveHud.centerDisplay, "none", browserName + ": live globe/ring center must be visible");
    assert.notEqual(liveHud.globeDisplay, "none", browserName + ": hologram globe SVG must be visible");
    assert.ok(liveHud.globeWidth > 80, browserName + ": hologram globe must have a real rendered size");
    assert.ok(liveHud.ringAAnimations > 0 && liveHud.ringBAnimations > 0,
      browserName + ": both orbital rings must be animated; state=" + JSON.stringify(liveHud));
    assert.ok(Math.abs(liveHud.ringCenterOffsets[2].x) < 3 && Math.abs(liveHud.ringCenterOffsets[2].y) < 3,
      browserName + ": the outer gear ring C must share the exact globe center; offsets=" + JSON.stringify(liveHud.ringCenterOffsets[2]));

    const menuCount = await page.locator(".hud-shortcut[data-page]").count();
    assert.equal(menuCount, 3, browserName + ": the three compact HUD shortcuts must exist");
    const returnToChat = async () => {
      await page.locator('#appPanel > nav button[data-page="settingsPage"]').click();
      await page.locator('#settingsPage button[data-page="chatPage"]').click();
      await page.waitForFunction(() => {
        const target = document.getElementById("chatPage");
        return !!target && !target.classList.contains("hidden");
      });
    };

    for (const pageId of expectedPages) {
      await returnToChat();
      await page.locator('#appPanel > nav button[data-page="settingsPage"]').click();
      await page.locator('#settingsPage button[data-page="' + pageId + '"]').click();
      await page.waitForFunction(id => {
        const target = document.getElementById(id);
        return !!target && !target.classList.contains("hidden");
      }, pageId, { timeout: 15000 });
    }

    await page.locator('#appPanel > nav button[data-page="settingsPage"]').click();
    await page.locator('#settingsPage button[data-page="devicePage"]').click();
    await page.waitForFunction(() => !document.getElementById("devicePage").classList.contains("hidden"));
    await page.locator("#generateDevelopmentHandoff").waitFor({ state: "visible" });
    await page.locator("#generateDevelopmentHandoff").click();
    const generatedHandoff = await page.locator("#developmentHandoffOutput").inputValue();
    assert.ok(generatedHandoff.includes("# ALVIS 開発管制・引き継ぎ"),
      browserName + ": handoff generator must create the expected handoff document");
    assert.ok(generatedHandoff.includes("リポジトリ: https://github.com/doka100-ui/ALVIS-PWA")
      && generatedHandoff.includes("作業ブランチ: development"),
      browserName + ": handoff must include the project repository and branch");
    assert.ok(!/ALVIS_SYNC_TOKEN(?:_KEY)?\s*[:=]|password\s*[:=]\s*[^\s]+|記憶本文[:：]\s*[^\s]+|会話履歴の内容[:：]\s*[^\s]+/.test(generatedHandoff),
      browserName + ": handoff must not expose secrets or private user content");
    assert.equal(await page.locator("#copyDevelopmentHandoff").isEnabled(), true,
      browserName + ": copy button must be enabled after handoff generation");
    await returnToChat();
    await page.locator('.hud-side-right .hud-info-action[data-hud-action="memory"]').click();
    await page.waitForFunction(() => {
      const target = document.getElementById("memoryPage");
      return !!target && !target.classList.contains("hidden");
    });
    await returnToChat();
    await page.locator('.hud-side-right .hud-info-action[data-hud-action="growth"]').click();
    await page.waitForFunction(() => {
      const target = document.getElementById("growthPage");
      return !!target && !target.classList.contains("hidden");
    });

    await returnToChat();
    await page.waitForFunction(() => {
      const chat = document.getElementById("chatPage");
      return !!chat && !chat.classList.contains("alvis-page-enter") &&
        !document.body.classList.contains("alvis-page-transitioning");
    }, null, { timeout: 10000 });
    const finalDisplayState = await page.evaluate(() => ({
      chatOpacity: getComputedStyle(document.getElementById("chatPage")).opacity,
      centerDisplay: getComputedStyle(document.querySelector(".hud-center")).display,
      ringAnimations: document.querySelector(".hud-orbit-a").getAnimations().length
    }));
    assert.equal(finalDisplayState.chatOpacity, "1", browserName + ": page transition must finish before the preview screenshot");
    assert.notEqual(finalDisplayState.centerDisplay, "none", browserName + ": live hologram remains visible after navigation");
    assert.ok(finalDisplayState.ringAnimations > 0, browserName + ": orbital motion remains active after navigation");
    const aiHitArea = await page.locator("#hudAiAction").evaluate(element => {
      const rect = element.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        pointerEvents: getComputedStyle(element).pointerEvents
      };
    });
    assert.ok(aiHitArea.width > 0 && aiHitArea.height > 0, browserName + ": local AI hit area must have a real size");
    assert.equal(aiHitArea.pointerEvents, "auto", browserName + ": local AI hit area must accept taps");
    assert.equal(await page.locator("#chatInput").isVisible(), true, browserName + ": chat composer must remain available");
    assert.equal(await page.locator("#sendChat").count(), 1, browserName + ": existing send control must remain in the DOM");
    assert.equal(await page.locator("#attachChatImage").count(), 1, browserName + ": photo attachment control must be available");
    assert.equal(await page.locator("#attachChatImage svg path").getAttribute("d"), "M12 5v14M5 12h14", browserName + ": attachment control must use the SVG plus icon");
    const chatScroll = await page.locator("#chatLog").evaluate(box => {
      const original = box.innerHTML;
      const responseCard = box.parentElement;
      const responseCardIsActualChatBox = responseCard?.id === "alvisLatestReply";
      box.replaceChildren();
      for (let i = 0; i < 40; i++) {
        const message = document.createElement("div");
        message.className = "message " + (i % 2 ? "alvis" : "user");
        message.textContent = (i % 2 ? "ALVIS回答 " : "質問 ") + i + " " + "会話確認用テキスト ".repeat(12);
        box.appendChild(message);
      }
      box.style.scrollBehavior = "auto";
      const style = getComputedStyle(box);
      box.scrollTop = 0;
      const before = box.scrollTop;
      box.scrollTop = box.scrollHeight;
      const result = {
        display: style.display,
        overflowY: style.overflowY,
        responseCardIsActualChatBox,
        clientHeight: box.clientHeight,
        scrollHeight: box.scrollHeight,
        moved: box.scrollTop > before,
        containsQuestion: box.textContent.includes("質問 0"),
        containsAnswer: box.textContent.includes("ALVIS回答 1")
      };
      box.innerHTML = original;
      box.scrollTop = box.scrollHeight;
      return result;
    });
    assert.equal(chatScroll.responseCardIsActualChatBox, true, browserName + ": questions and answers must be inside the visible ALVIS RESPONSE chat box");
    assert.equal(chatScroll.display, "block", browserName + ": conversation history must be visible");
    assert.equal(chatScroll.overflowY, "auto", browserName + ": conversation history must scroll vertically");
    assert.ok(chatScroll.clientHeight > 0 && chatScroll.scrollHeight > chatScroll.clientHeight && chatScroll.moved, browserName + ": conversation history must scroll within its fixed pane; state=" + JSON.stringify(chatScroll));
    assert.ok(chatScroll.containsQuestion && chatScroll.containsAnswer, browserName + ": both questions and ALVIS answers must be present");
    assert.equal(await page.locator("#attachChatImage").getAttribute("aria-label"), "写真や画像を追加", browserName + ": plus control must have an accessible label");
    assert.equal(await page.locator("#chatImageInput").getAttribute("accept"), "image/*", browserName + ": photo picker must accept images");
    await page.locator('#appPanel > nav button[data-page="settingsPage"]').click();
    await page.locator('#settingsPage button[data-page="historyPage"]').click();
    assert.equal(await page.locator("#selectAllHistory").isVisible(), true, browserName + ": history bulk selection must be visible");
    assert.equal(await page.locator("#deleteSelectedHistory").isVisible(), true, browserName + ": selected history deletion must be visible");
    assert.equal(await page.locator("#photoArchiveList").count(), 1, browserName + ": long-term photo archive container must be present");
    assert.equal(await page.locator("#selectAllPhotos").isVisible(), true, browserName + ": photo bulk selection must be visible");
    assert.equal(await page.locator("#deleteSelectedPhotos").isVisible(), true, browserName + ": selected photo deletion must be visible");
    await page.locator('#appPanel > nav button[data-page="settingsPage"]').click();
    await page.locator('#settingsPage button[data-page="chatPage"]').click();

    const tinyPng = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64");
    await page.locator("#chatImageInput").setInputFiles({ name: "alvis-photo-test.png", mimeType: "image/png", buffer: tinyPng });
    await page.waitForFunction(() => {
      const preview = document.querySelector("#chatImagePreview");
      const image = preview?.querySelector("img");
      return !!preview && !preview.hidden && !!image && image.src.startsWith("data:image/jpeg;base64,");
    }, null, { timeout: 15000 });
    const photoPreview = await page.locator("#chatImagePreview img").evaluate(image => ({ complete: image.complete, width: image.naturalWidth, height: image.naturalHeight }));
    assert.equal(photoPreview.complete, true, browserName + ": compressed photo preview must decode");
    assert.equal(photoPreview.width, 1, browserName + ": original aspect ratio must be preserved");
    await page.getByRole("button", { name: "写真を外す" }).click();
    assert.equal(await page.locator("#chatImagePreview").isHidden(), true, browserName + ": photo can be removed before sending");


    await mkdir("artifacts", { recursive: true });
    if (browserName === "chromium") {
      await page.screenshot({ path: "artifacts/alvis-dashboard-preview.png", fullPage: true });
    }

    if (verifyOffline) {
      await page.evaluate(async () => { await navigator.serviceWorker.ready; });
      let controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
      if (!controlled) {
        await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
        await page.evaluate(() => {
          document.getElementById("lockPanel")?.classList.add("hidden");
          document.getElementById("appPanel")?.classList.remove("hidden");
        });
        await waitForDashboardImage(page);
        controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
      }
      assert.equal(controlled, true, "Chromium: app shell must be controlled by the Service Worker");

      // Repeat the exact launch path to catch the reported 2nd/3rd-open slowdown.
      for (let launch = 2; launch <= 3; launch++) {
        const startedAt = Date.now();
        const repeatedResponse = await page.reload({ waitUntil: "commit", timeout: 15000 });
        const elapsedMs = Date.now() - startedAt;
        assert.ok(repeatedResponse && repeatedResponse.ok(), "Chromium: repeat launch " + launch + " must return HTTP 200");
        assert.equal(repeatedResponse.fromServiceWorker(), true, "Chromium: repeat launch " + launch + " must use the Service Worker");
        assert.ok(elapsedMs < 3000, "Chromium: repeat launch " + launch + " must not wait on a network-first shell request (" + elapsedMs + "ms)");
        await page.waitForSelector("#lockPanel", { state: "visible", timeout: 5000 });
      }

      const cacheInfo = await page.evaluate(async () => {
        const names = await caches.keys();
        for (const name of names.filter(value => value.startsWith("alvis-cache-"))) {
          const cache = await caches.open(name);
          const cached = await cache.match(new URL("./assets/alvis-app.css", location.href).href);
          if (cached) return { name, status: cached.status };
        }
        return null;
      });
      assert.ok(cacheInfo && cacheInfo.status === 200, "Chromium: critical ALVIS stylesheet must be in the app-shell cache");

      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await context.setOffline(true);
      const offlineNavigation = await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
      assert.ok(offlineNavigation && offlineNavigation.ok(), "Chromium: integrated app shell must reload offline");
      await page.evaluate(() => {
        document.getElementById("lockPanel")?.classList.add("hidden");
        document.getElementById("appPanel")?.classList.remove("hidden");
      });
      await page.waitForFunction(() => getComputedStyle(document.querySelector(".hud-center")).display !== "none");
      const offlineProbe = await page.evaluate(async () => {
        const response = await fetch("./__alvis_offline_probe__?nonce=" + Date.now(), { cache: "no-store" });
        return { status: response.status, body: await response.text() };
      });
      assert.equal(offlineProbe.status, 503, "Chromium: an uncached request must use the Service Worker offline fallback");
      assert.match(offlineProbe.body, /ALVIS: オフライン/, "Chromium: the offline fallback response must be served");
    }

    console.log("PASS " + browserName + ": live hologram globe, animated orbital rings, menu navigation, memory/growth actions, AI hit area, and chat composer");
    if (verifyOffline) console.log("PASS Chromium: Service Worker precache and offline reload");
    if (pageErrors.length) console.log(browserName + " page errors observed: " + JSON.stringify(pageErrors));
  } finally {
    await browser.close();
  }
}


async function verifyRefreshFlow(browserType) {
  const browserName = browserType.name();
  const browser = await browserType.launch({ headless: true });
  const context = await browser.newContext({ serviceWorkers: "allow" });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  try {
    const refreshUrl = new URL("refresh.html", previewUrl).href;
    await page.goto(refreshUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => {
      const current = new URL(window.location.href);
      return current.pathname.endsWith("/index-integrated.html");
    }, null, { timeout: 60000 });
    const state = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration("./");
      const worker = registration?.active;
      if (!worker) return { active: false, cacheName: "" };
      const cacheName = await new Promise(resolve => {
        const channel = new MessageChannel();
        channel.port1.onmessage = event => {
          channel.port1.close();
          resolve(event.data?.cacheName || "");
        };
        worker.postMessage({ type: "ALVIS_GET_BUILD_INFO" }, [channel.port2]);
      });
      return {
        active: worker.state === "activated",
        controller: !!navigator.serviceWorker.controller,
        cacheName
      };
    });
    assert.equal(state.active, true, browserName + ": refresh flow must leave an activated worker");
    assert.match(state.cacheName, /^alvis-cache-v\d+-integrated$/,
      browserName + ": refresh flow must verify the active integrated ALVIS worker before redirecting");
    console.log("PASS " + browserName + ": deployed refresh page activates and verifies the current integrated worker before redirect");
  } finally {
    await browser.close();
  }
}

async function verifyMobileWebKit() {
  const browser = await webkit.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 393, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1"
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  try {
    const navigationStartedAt = Date.now();
    const response = await page.goto(previewUrl, {
      waitUntil: "commit",
      timeout: 120000
    });
    assert.ok(response && response.ok(), "iPhone WebKit: preview document must return HTTP 200");
    await page.waitForSelector("#lockPanel", { state: "visible", timeout: 15000 });
    const launchTiming = await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      const paints = performance.getEntriesByType("paint");
      const paintTime = name => paints.find(entry => entry.name === name)?.startTime ?? null;
      return {
        loginVisibleMs: performance.now(),
        responseStartMs: navigation?.responseStart ?? null,
        domInteractiveMs: navigation?.domInteractive ?? null,
        domContentLoadedMs: navigation?.domContentLoadedEventEnd ?? null,
        loadEventEndMs: navigation?.loadEventEnd || null,
        firstPaintMs: paintTime("first-paint"),
        firstContentfulPaintMs: paintTime("first-contentful-paint")
      };
    });
    console.log("TIMING iPhone WebKit: " + JSON.stringify({
      wallClockToLoginMs: Date.now() - navigationStartedAt,
      ...launchTiming
    }));
    const initialState = await page.evaluate(() => {
      const lock = document.getElementById("lockPanel");
      const app = document.getElementById("appPanel");
      const image = document.querySelector(".alvis-reference-image");
      const rect = lock?.getBoundingClientRect();
      return {
        title: document.title,
        bodyText: document.body?.innerText?.slice(0, 500) || "",
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        lockExists: !!lock,
        lockVisible: !!lock && !lock.classList.contains("hidden") && getComputedStyle(lock).display !== "none",
        lockWidth: rect?.width || 0,
        appHidden: !!app && app.classList.contains("hidden"),
        imageLazy: !!image && image.loading === "lazy",
        imagePriority: image?.fetchPriority || "",
        imageLoaded: !!image && image.complete && image.naturalWidth === 700
      };
    });
    assert.ok(initialState.lockVisible && initialState.lockWidth > 0,
      "iPhone WebKit: initial password screen must be visible; state=" + JSON.stringify(initialState));
    assert.equal(initialState.appHidden, true, "iPhone WebKit: app panel must remain locked initially");
    assert.equal(initialState.imageLazy, true, "iPhone WebKit: hidden ALVIS artwork must be deferred");
    assert.equal(initialState.imagePriority, "low", "iPhone WebKit: hidden ALVIS artwork must not have high fetch priority");
    assert.deepEqual(pageErrors, [], "iPhone WebKit: no uncaught JavaScript errors; console=" + JSON.stringify(consoleErrors));
    await page.screenshot({ path: "artifacts/alvis-dashboard-iphone-webkit.png", fullPage: true });
    await page.evaluate(() => {
      document.getElementById("lockPanel")?.classList.add("hidden");
      document.getElementById("appPanel")?.classList.remove("hidden");
      window.startAlvisHudMotion?.(); // mirrors the real unlock() post-transition startup
    });
    await page.waitForFunction(() => {
      const stage = document.querySelector(".jarvis-stage");
      const globe = stage?.querySelector(".hud-globe-map");
      return !!globe && getComputedStyle(globe).display !== "none" &&
        globe.getBoundingClientRect().width > 80;
    }, null, { timeout: 15000 });
    const ringMotion = await page.locator(".jarvis-stage .hud-orbit-a").evaluate(ring => ring.getAnimations().length);
    assert.ok(ringMotion > 0, "iPhone WebKit: orbital ring animation must start in the live ALVIS mode");
    console.log("PASS iPhone WebKit: initial password screen and live ALVIS hologram render without uncaught errors");
    if (consoleErrors.length) console.log("iPhone WebKit console errors: " + JSON.stringify(consoleErrors));
  } finally {
    await browser.close();
  }
}


async function verifyLoginFlow(browserType) {
  const browserName = browserType.name();
  const browser = await browserType.launch({ headless: true });
  const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 393, height: 844 }, isMobile: browserName === "webkit", hasTouch: browserName === "webkit" });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push({ name: error.name, message: error.message, stack: error.stack || "" }));
  try {
    await page.goto(previewUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
    // Exercise the exact public-learning button path with a deterministic public-only
    // Worker fixture. This catches lexical-scope failures hidden by the general dashboard smoke.
    await page.route("https://alvis-public-learning.dokodemodoa100.workers.dev/**", async route => {
      const url = new URL(route.request().url());
      const headers = {
        "content-type": "application/json",
        "access-control-allow-origin": "*",
        "cache-control": "no-store"
      };
      if (url.pathname === "/health") {
        await route.fulfill({ status: 200, headers, body: JSON.stringify({
          ok: true,
          service: "alvis-public-learning",
          dataClass: "public-only",
          lastRun: null,
          recentRuns: []
        }) });
        return;
      }
      if (url.pathname === "/results") {
        await route.fulfill({ status: 200, headers, body: JSON.stringify({
          schemaVersion: 1,
          privacyClass: "public",
          reviewStatus: "pending",
          results: [{
            schemaVersion: 1,
            privacyClass: "public",
            reviewStatus: "pending",
            id: "smoke-public-learning-record",
            topic: "ALVIS公開学習ボタンの回帰確認",
            summary: "Playwrightの使い捨て保管庫で取得処理を確認するテスト用データです。",
            confidence: "high",
            completedAt: "2026-12-06T00:00:00.000Z",
            sources: [{ url: "https://developers.cloudflare.com/workers/", title: "Cloudflare Workers", fetchedAt: "2026-12-06T00:00:00.000Z" }],
            findings: [],
            nextExperiments: [],
            caveats: "テスト専用データです。"
          }]
        }) });
        return;
      }
      await route.fulfill({ status: 404, headers, body: "{}" });
    });

    await page.waitForSelector("#unlockButton", { state: "visible", timeout: 30000 });
    await page.locator("#accessCodeInput").fill("ALVIS-smoke-test-password-2026");
    await page.locator("#unlockButton").click();
    try {
      await page.waitForFunction(() => !document.getElementById("appPanel")?.classList.contains("hidden"), null, { timeout: 15000 });
    } catch (error) {
      const state = await page.evaluate(() => ({
        lockVisible: !document.getElementById("lockPanel")?.classList.contains("hidden"),
        appHidden: document.getElementById("appPanel")?.classList.contains("hidden"),
        lockStatus: document.getElementById("lockStatus")?.textContent || "",
        buttonDisabled: document.getElementById("unlockButton")?.disabled
      }));
      throw new Error(browserName + ": password unlock did not open the app: " + JSON.stringify({ state, pageErrors }));
    }
    await page.waitForFunction(() => document.getElementById("lockPanel")?.classList.contains("hidden"), null, { timeout: 15000 });
    assert.equal(await page.locator("#appPanel").isVisible(), true, browserName + ": successful first-time vault creation must open ALVIS");

    // Verify the current safety gate: enabling proactive chat must not interrupt
    // an unanswered ALVIS message. The controller intentionally waits for the user
    // and must not invoke the model runtime while awaiting a reply.
    await page.evaluate(() => {
      window.__alvisProactiveSmokeCalls = 0;
      window.ALVISGetProactiveRuntimeState = () => ({
        unlocked: true, aiReady: true, busy: false, awaitingUserReply: true
      });
      window.ALVISRunProactiveConversation = async () => {
        window.__alvisProactiveSmokeCalls += 1;
        return { status: "posted" };
      };
    });
    const proactiveToggle = page.locator("#autonomyProactiveConversationToggle");
    await proactiveToggle.waitFor({ state: "visible" });
    if (await proactiveToggle.getAttribute("aria-pressed") === "true") await proactiveToggle.click();
    await proactiveToggle.click();
    await page.waitForFunction(() =>
      document.getElementById("autonomyProactiveConversationStatus")?.textContent.includes("返信待ち")
      && document.getElementById("autonomyProactiveConversationToggle")?.getAttribute("aria-pressed") === "true",
      null, { timeout: 10000 });
    const proactiveSmoke = await page.evaluate(() => ({
      enabled: document.getElementById("autonomyProactiveConversationToggle")?.getAttribute("aria-pressed"),
      status: document.getElementById("autonomyProactiveConversationStatus")?.textContent || "",
      calls: window.__alvisProactiveSmokeCalls
    }));
    assert.equal(proactiveSmoke.enabled, "true", browserName + ": proactive chat toggle must turn ON");
    assert.match(proactiveSmoke.status, /返信待ち/,
      browserName + ": proactive controller must wait for the user's reply");
    assert.equal(proactiveSmoke.calls, 0,
      browserName + ": proactive controller must not interrupt an unanswered ALVIS message");
    console.log("PASS " + browserName + ": proactive conversation respects the unanswered-reply safety gate");

    await page.locator('#appPanel > nav button[data-page="settingsPage"]').click();
    await page.locator("#appCodeRecoveryPanel").waitFor({ state: "visible" });
    await page.waitForFunction(() =>
      document.querySelectorAll("#appCodeRollbackVersion option").length === 6 &&
      document.getElementById("appCodeRollbackStatus")?.textContent.includes("復元ポイント")
    , null, { timeout: 15000 });
    const rollbackUi = await page.evaluate(() => ({
      current: document.getElementById("appCodeCurrentVersion")?.textContent || "",
      versions: [...(document.getElementById("appCodeRollbackVersion")?.options || [])].map(option => option.value),
      actionsLink: document.getElementById("appCodeRestoreActionsLink")?.getAttribute("href") || ""
    }));
    assert.match(rollbackUi.current, /v564/);
    assert.deepEqual(rollbackUi.versions, ["v564", "v563", "v562", "v561", "v560", "v559"]);
    assert.ok(rollbackUi.actionsLink.endsWith("alvis-restore-verification.yml"));
    console.log("PASS " + browserName + ": ALVIS Settings lists six verified app-code rollback points and opens the safe verification workflow");

    await page.locator('#settingsPage button[data-page="growthPage"]').click();
    await page.locator("#fetchPublicLearningResults").click();
    await page.waitForFunction(() => {
      const status = document.getElementById("publicLearningWorkerStatus")?.textContent || "";
      return status.includes("取得完了") || status.includes("取得エラー");
    }, null, { timeout: 15000 });
    const publicLearningResult = await page.evaluate(() => ({
      status: document.getElementById("publicLearningWorkerStatus")?.textContent || "",
      historySummary: document.getElementById("publicLearningHistorySummary")?.textContent || "",
      historyText: document.getElementById("publicLearningHistoryList")?.textContent || ""
    }));
    assert.match(publicLearningResult.status, /取得完了/,
      browserName + ": public-learning button must complete with a valid Worker response; status=" + publicLearningResult.status);
    assert.doesNotMatch(publicLearningResult.status, /Can't find variable: data|ReferenceError|data is not defined/,
      browserName + ": public-learning button must not lose access to the encrypted app state");
    assert.match(publicLearningResult.historyText, /ALVIS公開学習ボタンの回帰確認記録|公開学習の要約/,
      browserName + ": validated public learning must be stored in the disposable encrypted test vault; observed=" + JSON.stringify(publicLearningResult));
    assert.match(publicLearningResult.historySummary, /自動整理済み \d+件/,
      browserName + ": imported public learning must be automatically organized as Level 2; observed=" + JSON.stringify(publicLearningResult));
    assert.match(publicLearningResult.historySummary, /承認待ち 0件/,
      browserName + ": Level 2 public learning must not be counted as awaiting Level 3 approval; observed=" + JSON.stringify(publicLearningResult));
    assert.deepEqual(pageErrors, [], browserName + ": login and public-learning import must not produce uncaught JavaScript errors");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("#unlockButton", { state: "visible", timeout: 30000 });
    await page.locator("#accessCodeInput").fill("ALVIS-smoke-test-password-2026");
    await page.locator("#unlockButton").click();
    await page.waitForFunction(() => !document.getElementById("appPanel")?.classList.contains("hidden"), null, { timeout: 15000 });
    assert.equal(await page.locator("#appPanel").isVisible(), true, browserName + ": existing encrypted vault must unlock with its password");
    assert.deepEqual(pageErrors, [], browserName + ": repeat login must not produce uncaught JavaScript errors");
    console.log("PASS " + browserName + ": first-time vault creation and existing encrypted vault password login");
  } finally {
    await browser.close();
  }
}

await verifyLoginFlow(chromium);
await verifyLoginFlow(webkit);
await verifyRefreshFlow(chromium);
await verifyRefreshFlow(webkit);
await verifyBrowser(chromium, true);
await verifyBrowser(webkit, false);
await verifyMobileWebKit();
console.log("All deployed dashboard browser smoke checks passed.");
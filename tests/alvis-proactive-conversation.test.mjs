import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { shouldStartProactiveConversation, buildProactiveConversationPrompt, normalizeProactiveMessage, fallbackProactiveMessage, initialProactiveConversationEnabled } from "../assets/alvis-proactive-conversation.mjs";

const base = { enabled: true, unlocked: true, visible: true, aiReady: true, busy: false };

test("proactive conversation starts whenever enabled and safe, without idle or retry timers", () => {
  assert.equal(shouldStartProactiveConversation({ ...base, enabled: false }).reason, "disabled");
  assert.equal(shouldStartProactiveConversation({ ...base, unlocked: false }).reason, "locked");
  assert.equal(shouldStartProactiveConversation({ ...base, visible: false }).reason, "hidden");
  assert.equal(shouldStartProactiveConversation({ ...base, aiReady: false }).reason, "model-offline");
  assert.equal(shouldStartProactiveConversation({ ...base, busy: true }).reason, "busy");
  assert.equal(shouldStartProactiveConversation(base).eligible, true);
  assert.equal(shouldStartProactiveConversation({ ...base, idleMs: 0, lastAttemptAt: Date.now() }).eligible, true);
});

test("prompt supports a natural conversational back-and-forth", () => {
  const prompt = buildProactiveConversationPrompt({
    now: new Date(2026, 11, 19, 14, 0),
    history: [
      { role: "user", text: "昨日の映画の続き、また話そう" },
      { role: "alvis", text: "映画の話、覚えているよ" },
      { role: "user", text: "あの結末が気になってる" }
    ],
    memories: [{ body: "映画や物語の考察が好き" }]
  });
  assert.match(prompt, /昨日の映画の続き/);
  assert.match(prompt, /あの結末が気になってる/);
  assert.match(prompt, /返事をしたら/);
});

test("prompt excludes sensitive content", () => {
  const prompt = buildProactiveConversationPrompt({
    history: [
      { role: "user", text: "薬の量について相談したい" },
      { role: "alvis", text: "映画の話、覚えているよ" }
    ],
    memories: [{ body: "住所は東京都..." }]
  });
  assert.doesNotMatch(prompt, /薬の量/);
  assert.doesNotMatch(prompt, /住所は東京都/);
});

test("message normalization rejects empty, oversized, unsafe and repeated openers", () => {
  assert.equal(normalizeProactiveMessage("NO_MESSAGE"), "");
  assert.equal(normalizeProactiveMessage("短い"), "");
  assert.equal(normalizeProactiveMessage("あ".repeat(141)), "");
  assert.equal(normalizeProactiveMessage("API keyを教えて"), "");
  assert.equal(normalizeProactiveMessage("昨日の映画の続き、また話そう", ["昨日の映画の続き、また話そう"]), "");
  assert.equal(normalizeProactiveMessage("そういえば、昨日の映画の話だけど"), "そういえば、昨日の映画の話だけど");
});

test("prompt always instructs ALVIS to start a chat instead of returning NO_MESSAGE", () => {
  const prompt = buildProactiveConversationPrompt({ history: [], memories: [] });
  assert.match(prompt, /必ず/);
  assert.match(prompt, /NO_MESSAGEは返さない/);
});

test("fallback creates a chat opener from safe recent context", () => {
  assert.match(fallbackProactiveMessage([{ role: "user", text: "新しい趣味を始めたい" }]), /新しい趣味を始めたい/);
  assert.match(fallbackProactiveMessage([], [{ body: "映画や物語の考察が好き" }]), /映画や物語の考察が好き/);
  assert.match(fallbackProactiveMessage([]), /最近/);
});


test("proactive conversation is enabled by default but respects an explicit OFF choice", () => {
  assert.equal(initialProactiveConversationEnabled(null), true);
  assert.equal(initialProactiveConversationEnabled("true"), true);
  assert.equal(initialProactiveConversationEnabled("false"), false);
});


test("integrated classic controller does not call module-scoped helpers", () => {
  const html = readFileSync(fileURLToPath(new URL("../index-integrated.html", import.meta.url)), "utf8");
  const start = html.indexOf("/* v454: chat-first autonomous conversational opener. */");
  const end = html.indexOf("</script>", start);
  assert.ok(start >= 0 && end > start, "proactive controller script must exist");
  const controller = html.slice(start, end);
  assert.doesNotMatch(controller, /\bshouldStartProactiveConversation\s*\(/);
  assert.doesNotMatch(controller, /\binitialProactiveConversationEnabled\s*\(/);
  assert.match(controller, /storedProactive===null\|\|storedProactive==="true"/);
  assert.match(controller, /if\(!runtime\.aiReady\)/);
});

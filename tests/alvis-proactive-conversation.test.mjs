import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { shouldStartProactiveConversation, buildProactiveConversationPrompt, normalizeProactiveMessage, fallbackProactiveMessage, initialProactiveConversationEnabled, isAwaitingUserReply } from "../assets/alvis-proactive-conversation.mjs";

const base = { enabled: true, unlocked: true, visible: true, aiReady: true, busy: false };

test("proactive conversation waits while the user has not replied to ALVIS", () => {
  assert.equal(shouldStartProactiveConversation({ ...base, enabled: false }).reason, "disabled");
  assert.equal(shouldStartProactiveConversation({ ...base, unlocked: false }).reason, "locked");
  assert.equal(shouldStartProactiveConversation({ ...base, visible: false }).reason, "hidden");
  assert.equal(shouldStartProactiveConversation({ ...base, aiReady: false }).reason, "model-offline");
  assert.equal(shouldStartProactiveConversation({ ...base, busy: true }).reason, "busy");
  assert.equal(shouldStartProactiveConversation(base).eligible, true);
  assert.deepEqual(shouldStartProactiveConversation({ ...base, awaitingUserReply: true }), { eligible: false, reason: "awaiting-user" });
  assert.equal(isAwaitingUserReply([{ role: "user", text: "こんにちは" }, { role: "alvis", text: "こんにちは", proactive: true }]), true);
  assert.equal(isAwaitingUserReply([{ role: "user", text: "こんにちは" }, { role: "alvis", text: "こんにちは" }]), false);
  assert.equal(isAwaitingUserReply([{ role: "alvis", text: "こんにちは", proactive: true }, { role: "user", text: "ありがとう" }]), false);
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
  assert.match(prompt, /返事をした後だけ/);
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

test("prompt allows NO_MESSAGE and keeps the opener on the user's actual topic", () => {
  const prompt = buildProactiveConversationPrompt({
    history: [{ role: "user", text: "今日関東で雪が降るみたい" }],
    memories: []
  });
  assert.match(prompt, /NO_MESSAGE/);
  assert.match(prompt, /話題を勝手に別分野へ移さない/);
  assert.match(prompt, /食べ物や店の提案は/);
  assert.match(prompt, /天気・ニュース/);
  assert.doesNotMatch(prompt, /NO_MESSAGEは返さない/);
});

test("fallback does not speak again while waiting for the user's reply", () => {
  assert.equal(fallbackProactiveMessage([
    { role: "user", text: "今日関東で雪が降るみたい" },
    { role: "alvis", text: "関東でも雪の予報なんだね。", proactive: true }
  ]), "");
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
  assert.match(controller, /runtime\.awaitingUserReply/);
  assert.match(controller, /PROACTIVE_IDLE_MS=5\*60\*1000/);
  assert.match(controller, /返信待ち — あなたの返事があるまで次の話しかけはしません/);
});

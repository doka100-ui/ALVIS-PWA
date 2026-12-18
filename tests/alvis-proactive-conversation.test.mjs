import test from "node:test";
import assert from "node:assert/strict";
import { shouldStartProactiveConversation, buildProactiveConversationPrompt, normalizeProactiveMessage } from "../assets/alvis-proactive-conversation.mjs";

const base = {
  enabled: true, unlocked: true, visible: true, aiReady: true, busy: false,
  idleMs: 3 * 60 * 1000, now: new Date(2026, 11, 19, 14, 0).getTime(),
  lastSpokenAt: 0, lastAttemptAt: 0, dailyCount: 0
};

test("proactive conversation waits for explicit opt-in and safe idle state", () => {
  assert.equal(shouldStartProactiveConversation({ ...base, enabled: false }).reason, "disabled");
  assert.equal(shouldStartProactiveConversation({ ...base, unlocked: false }).reason, "locked");
  assert.equal(shouldStartProactiveConversation({ ...base, visible: false }).reason, "hidden");
  assert.equal(shouldStartProactiveConversation({ ...base, aiReady: false }).reason, "model-offline");
  assert.equal(shouldStartProactiveConversation({ ...base, busy: true }).reason, "busy");
  assert.equal(shouldStartProactiveConversation({ ...base, idleMs: 90 * 1000 }).reason, "not-idle");
  assert.equal(shouldStartProactiveConversation({ ...base, idleMs: 2 * 60 * 1000 - 1 }).reason, "not-idle");
  assert.equal(shouldStartProactiveConversation({ ...base, idleMs: 2 * 60 * 1000 }).eligible, true);
  assert.equal(shouldStartProactiveConversation(base).eligible, true);
});

test("proactive conversation has no quiet hours while visible; cooldown and daily limit remain", () => {
  assert.equal(shouldStartProactiveConversation({ ...base, now: new Date(2026, 11, 19, 23, 0).getTime() }).eligible, true);
  assert.equal(shouldStartProactiveConversation({ ...base, now: new Date(2026, 11, 19, 4, 30).getTime() }).eligible, true);
  assert.equal(shouldStartProactiveConversation({ ...base, lastSpokenAt: base.now - 1000 }).reason, "cooldown");
  assert.equal(shouldStartProactiveConversation({ ...base, lastAttemptAt: base.now - 1000 }).reason, "retry-cooldown");
  assert.equal(shouldStartProactiveConversation({ ...base, dailyCount: 3 }).reason, "daily-limit");
  assert.equal(shouldStartProactiveConversation({ ...base, lastSpokenAt: base.now - 89 * 60 * 1000 }).reason, "cooldown");
});

test("prompt uses recent conversation and excludes sensitive content", () => {
  const prompt = buildProactiveConversationPrompt({
    now: new Date(2026, 11, 19, 14, 0),
    history: [
      { role: "user", text: "昨日の映画の続き、また話そう" },
      { role: "user", text: "薬の量について相談したい" },
      { role: "alvis", text: "映画の話、覚えているよ" }
    ],
    memories: [{ body: "映画や物語の考察が好き" }, { body: "住所は東京都..." }]
  });
  assert.match(prompt, /昨日の映画の続き/);
  assert.match(prompt, /映画や物語の考察/);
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

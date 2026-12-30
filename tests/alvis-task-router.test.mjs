import assert from "node:assert/strict";
import { classifyAlvisTask } from "../assets/alvis-task-router.mjs";

const offline = classifyAlvisTask("明日の天気は？", { online: false });
assert.equal(offline.task, "current_information");
assert.match(offline.reason, /オフライン/);
assert.equal(offline.externalProvider, "none");
assert.equal(offline.paidProviderAllowed, false);

const online = classifyAlvisTask("最新の料金を確認したい", { online: true });
assert.equal(online.task, "current_information");
assert.match(online.reason, /出典/);

const reasoning = classifyAlvisTask("Qwen3とChatGPTの違いを比較して、どちらが向いているか分析して");
assert.equal(reasoning.task, "deep_reasoning");

const action = classifyAlvisTask("この機能を実装して");
assert.equal(action.task, "action");

const personal = classifyAlvisTask("前に話した私の予定を覚えてる？");
assert.equal(personal.task, "personal_context");

const conversation = classifyAlvisTask("今日は少し疲れたよ");
assert.equal(conversation.task, "conversation");

const image = classifyAlvisTask("この画像について教えて", { hasImage: true, online: true });
assert.equal(image.task, "image_context");
assert.equal(image.paidProviderAllowed, false);

console.log("ALVIS commander task router: 7 cases passed");

import assert from "node:assert/strict";
import { classifyAlvisTask, resolveAlvisExecutionRoute } from "../assets/alvis-task-router.mjs";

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


const localDefault = resolveAlvisExecutionRoute("最新の料金を確認したい", { online: true });
assert.equal(localDefault.route, "local_model_online");
assert.equal(localDefault.externalCall, false, "online presence alone must never trigger a paid or external request");
assert.match(localDefault.routeReason, /明示許可/);

const offlineCurrent = resolveAlvisExecutionRoute("明日の天気は？", { online: false });
assert.equal(offlineCurrent.route, "local_model_offline");
assert.equal(offlineCurrent.externalCall, false);
assert.match(offlineCurrent.routeReason, /最新情報は断定しない/);

const optedOut = resolveAlvisExecutionRoute("詳しく比較して", {
  online: true, gatewayConfigured: true, externalOptIn: false
});
assert.equal(optedOut.route, "local_model_online");
assert.equal(optedOut.externalCall, false);

const optedIn = resolveAlvisExecutionRoute("Qwen3とChatGPTを比較して", {
  online: true, gatewayConfigured: true, externalOptIn: true
});
assert.equal(optedIn.route, "manual_external_assist");
assert.equal(optedIn.externalCall, true);
assert.equal(optedIn.fallbackRoute, "local_model");

const noGateway = resolveAlvisExecutionRoute("最新情報を教えて", {
  online: true, gatewayConfigured: false, externalOptIn: true
});
assert.equal(noGateway.route, "local_model_online");
assert.equal(noGateway.externalCall, false);

const imageRoute = resolveAlvisExecutionRoute("この写真を見て", {
  online: true, hasImage: true, externalOptIn: true, gatewayConfigured: true
});
assert.equal(imageRoute.route, "local_image_archive");
assert.equal(imageRoute.externalCall, false);

console.log("ALVIS v566 execution routing: 6 additional cases passed");

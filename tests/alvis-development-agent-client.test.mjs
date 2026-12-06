import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import {
  checkAlvisDevelopmentAgent,
  requestAlvisDevelopmentImprovement
} from "../assets/alvis-development-agent-client.mjs";

test("health client validates the fixed development Worker and safety mode", async () => {
  let requestedUrl = "";
  const health = await checkAlvisDevelopmentAgent({
    fetchImpl: async (url, options) => {
      requestedUrl = url;
      assert.equal(options.cache, "no-store");
      return new Response(JSON.stringify({
        ok: true, service: "alvis-development-agent", baseBranch: "development",
        mode: "draft-pr-only", githubConfigured: true, aiConfigured: true
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
  });
  assert.equal(requestedUrl, "https://alvis-development-agent.dokodemodoa100.workers.dev/health");
  assert.equal(health.mode, "draft-pr-only");
});

test("client refuses unapproved Worker URLs", async () => {
  await assert.rejects(
    checkAlvisDevelopmentAgent({ workerUrl: "https://example.com" }),
    /許可されたALVIS開発エージェント/
  );
});

test("improvement request sends only the task with the temporary bearer key", async () => {
  let request;
  const result = await requestAlvisDevelopmentImprovement({
    task: "  テスト追加を提案して  ",
    apiKey: "temporary-test-key",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({
        ok: true, status: "draft-pr-created",
        pullRequest: "https://github.com/doka100-ui/ALVIS-PWA/pull/12",
        summary: "安全なテスト案"
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
  });
  assert.equal(request.url, "https://alvis-development-agent.dokodemodoa100.workers.dev/improve");
  assert.equal(request.options.headers.authorization, "Bearer temporary-test-key");
  assert.deepEqual(JSON.parse(request.options.body), { task: "テスト追加を提案して" });
  assert.equal(request.options.cache, "no-store");
  assert.equal(result.status, "draft-pr-created");
});

test("client rejects malformed pull request destinations", async () => {
  await assert.rejects(requestAlvisDevelopmentImprovement({
    task: "テスト",
    apiKey: "temporary-test-key",
    fetchImpl: async () => new Response(JSON.stringify({
      ok: true, status: "draft-pr-created", pullRequest: "https://example.com/pull/12"
    }), { status: 200, headers: { "content-type": "application/json" } })
  }), /URLを検証できません/);
});

test("client enforces task and key bounds before network access", async () => {
  let called = false;
  const fetchImpl = async () => { called = true; throw new Error("unexpected network"); };
  await assert.rejects(requestAlvisDevelopmentImprovement({
    task: " ", apiKey: "key", fetchImpl
  }), /1〜1200文字/);
  await assert.rejects(requestAlvisDevelopmentImprovement({
    task: "valid", apiKey: "x".repeat(513), fetchImpl
  }), /APIキー/);
  assert.equal(called, false);
});

test("client translates authentication and setup failures without exposing response payloads", async () => {
  await assert.rejects(requestAlvisDevelopmentImprovement({
    task: "テスト", apiKey: "wrong",
    fetchImpl: async () => new Response(JSON.stringify({ error: "Unauthorized", detail: "secret detail" }), { status: 401 })
  }), /APIキーが一致しません/);
});

test("integrated ALVIS page exposes the development agent panel without persisting the API key", async () => {
  const html = await readFile(new URL("../index-integrated.html", import.meta.url), "utf8");
  const client = await readFile(new URL("../assets/alvis-development-agent-client.mjs", import.meta.url), "utf8");
  assert.match(html, /id="alvisDevelopmentAgentPanel"/);
  assert.match(html, /id="alvisDevelopmentAgentTask"/);
  assert.match(html, /id="alvisDevelopmentAgentKey" type="text"[^>]*autocomplete="off"/);
  assert.match(html, /alvis-development-agent-client\.mjs/);
  assert.match(client, /keyInput\.value = ""/);
  assert.match(client, /classList\.contains\("hidden"\)/);
  assert.doesNotMatch(client, /localStorage|sessionStorage|indexedDB/);
  assert.match(html, /会話履歴・長期記憶・写真・暗号化保管庫は送信しません/);
});

import test from "node:test";
import assert from "node:assert/strict";
import agent from "../agents/alvis-development-agent/worker.js";

const origin = "https://development.alvis-pwa.pages.dev";

test("health endpoint reports the isolated draft-PR-only safety boundary", async () => {
  const response = await agent.fetch(new Request("https://agent.example.workers.dev/health", {
    headers: { Origin: origin }
  }), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.service, "alvis-development-agent");
  assert.equal(body.baseBranch, "development");
  assert.deepEqual(body.allowedChanges, ["docs-update", "new-test-create"]);
});

test("rejects requests from origins other than the development app", async () => {
  const response = await agent.fetch(new Request("https://agent.example.workers.dev/health", {
    headers: { Origin: "https://alvis-pwa.pages.dev" }
  }), {});
  assert.equal(response.status, 403);
});

test("requires the ALVIS client API key before accepting an improvement request", async () => {
  const response = await agent.fetch(new Request("https://agent.example.workers.dev/improve", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ task: "日本語の説明を改善して" })
  }), { ALVI_AGENT_API_KEY: "configured-key" });
  assert.equal(response.status, 401);
});

test("rejects an empty improvement request after authentication", async () => {
  const response = await agent.fetch(new Request("https://agent.example.workers.dev/improve", {
    method: "POST",
    headers: { Origin: origin, Authorization: "Bearer configured-key", "Content-Type": "application/json" },
    body: JSON.stringify({ task: " " })
  }), { ALVI_AGENT_API_KEY: "configured-key" });
  assert.equal(response.status, 400);
});

test("rejects tasks longer than the bounded request size", async () => {
  const response = await agent.fetch(new Request("https://agent.example.workers.dev/improve", {
    method: "POST",
    headers: { Origin: origin, Authorization: "Bearer configured-key", "Content-Type": "application/json" },
    body: JSON.stringify({ task: "x".repeat(1201) })
  }), { ALVI_AGENT_API_KEY: "configured-key" });
  assert.equal(response.status, 400);
});

test("does not run without both AI and GitHub credentials", async () => {
  const response = await agent.fetch(new Request("https://agent.example.workers.dev/improve", {
    method: "POST",
    headers: { Origin: origin, Authorization: "Bearer configured-key", "Content-Type": "application/json" },
    body: JSON.stringify({ task: "日本語の説明を改善して" })
  }), { ALVI_AGENT_API_KEY: "configured-key" });
  assert.equal(response.status, 503);
});


test("passes current development agent source, setup, and tests to the model as reference context", async () => {
  const originalFetch = globalThis.fetch;
  const requestedPaths = [];
  let modelPrompt = "";
  let modelInput = null;
  const referenceFiles = new Map([
    ["docs/HANDOFF.md", "HANDOFF_CONTEXT_MARKER"],
    ["docs/DEVELOPMENT_AGENT_SETUP.md", "SETUP_CONTEXT_MARKER"],
    ["agents/alvis-development-agent/worker.js", "WORKER_CONTEXT_MARKER"],
    ["tests/alvis-development-agent.test.mjs", "WORKER_TEST_CONTEXT_MARKER"],
    ["workers/alvis-self-update-policy.mjs", "POLICY_CONTEXT_MARKER"],
    ["tests/alvis-self-update-policy.test.mjs", "POLICY_TEST_CONTEXT_MARKER"]
  ]);
  globalThis.fetch = async url => {
    const path = new URL(url).pathname.split("/contents/")[1]?.split("?")[0];
    requestedPaths.push(path);
    const content = referenceFiles.get(path);
    assert.ok(content, "unexpected GitHub context path: " + path);
    return new Response(JSON.stringify({ content: btoa(content) }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await agent.fetch(new Request("https://agent.example.workers.dev/improve", {
      method: "POST",
      headers: {
        Origin: origin,
        Authorization: "Bearer configured-key",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ task: "新しい安全テストを提案して" })
    }), {
      ALVI_AGENT_API_KEY: "configured-key",
      GITHUB_TOKEN: "test-github-token",
      AI: {
        run: async (_model, input) => {
          modelInput = input;
          modelPrompt = input.messages[1].content;
          return { choices: [{ message: { content: JSON.stringify({ title: "変更なし", summary: "根拠確認", changes: [] }) } }] };
        }
      }
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, "no-change");
    assert.deepEqual(modelInput.chat_template_kwargs, { enable_thinking: false });
    assert.deepEqual(requestedPaths.sort(), [...referenceFiles.keys()].sort());
    for (const marker of referenceFiles.values()) assert.ok(modelPrompt.includes(marker), marker);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

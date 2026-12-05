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

import test from "node:test";
import assert from "node:assert/strict";
import { createAlvisDriveClient } from "../assets/alvis-drive-client.mjs";

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
    text: async () => typeof data === "string" ? data : JSON.stringify(data)
  };
}

test("requires an access token and does not create a client without one", () => {
  assert.throws(() => createAlvisDriveClient(), /access token/i);
});

test("reads account storage quota through the existing narrow drive.file scope", async () => {
  let call;
  const client = createAlvisDriveClient({
    accessToken: "temporary",
    fetchImpl: async (url, options) => {
      call = { url: String(url), options };
      return jsonResponse({ storageQuota: { limit: "15000000000", usage: "1200000000", usageInDrive: "800000000" } });
    }
  });
  const result = await client.getStorageQuota();
  const url = new URL(call.url);
  assert.equal(url.pathname, "/drive/v3/about");
  assert.equal(url.searchParams.get("fields"), "storageQuota(limit,usage,usageInDrive,usageInDriveTrash)");
  assert.equal(call.options.headers.Authorization, "Bearer temporary");
  assert.equal(result.storageQuota.usage, "1200000000");
});

test("creates a visible ALVIS folder with only the requested metadata", async () => {
  let call;
  const client = createAlvisDriveClient({
    accessToken: "ephemeral-token",
    fetchImpl: async (url, options) => {
      call = { url, options };
      return jsonResponse({ id: "folder_12345", name: "ALVIS" });
    }
  });
  const result = await client.createFolder("ALVIS");
  assert.equal(result.id, "folder_12345");
  assert.equal(call.options.method, "POST");
  assert.equal(call.options.headers.Authorization, "Bearer ephemeral-token");
  assert.deepEqual(JSON.parse(call.options.body), {
    name: "ALVIS",
    mimeType: "application/vnd.google-apps.folder"
  });
});

test("lists only non-trashed children of the selected folder and caps page size", async () => {
  let calledUrl = "";
  const client = createAlvisDriveClient({
    accessToken: "temporary",
    fetchImpl: async (url) => {
      calledUrl = String(url);
      return jsonResponse({ files: [] });
    }
  });
  await client.listFiles({ folderId: "folder_12345", pageSize: 999 });
  const url = new URL(calledUrl);
  assert.match(url.searchParams.get("q"), /'folder_12345' in parents and trashed = false/);
  assert.equal(url.searchParams.get("pageSize"), "100");
  assert.match(url.searchParams.get("fields"), /files\(id,name,mimeType/);
});

test("uploads a new text file as multipart without updating or replacing existing files", async () => {
  let call;
  const client = createAlvisDriveClient({
    accessToken: "temporary",
    fetchImpl: async (url, options) => {
      call = { url: String(url), options };
      return jsonResponse({ id: "file_12345", name: "learning.md" });
    }
  });
  const result = await client.uploadText({
    folderId: "folder_12345",
    name: "learning.md",
    content: "# Pending learning"
  });
  assert.equal(result.id, "file_12345");
  assert.match(call.url, /uploadType=multipart/);
  assert.equal(call.options.method, "POST");
  assert.match(call.options.body, /# Pending learning/);
  assert.ok(call.options.body.includes("\r\n"));
  assert.ok(!call.options.body.includes("\\r\\n"));
  assert.match(call.options.headers["Content-Type"], /multipart\/related/);
});

test("downloads and deletes only an explicitly supplied Drive file ID", async () => {
  const calls = [];
  const client = createAlvisDriveClient({
    accessToken: "temporary",
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), method: options.method || "GET" });
      return options.method === "DELETE" ? jsonResponse(null) : jsonResponse("hello");
    }
  });
  assert.equal(await client.downloadText("file_12345"), "hello");
  assert.equal(await client.deleteFile("file_12345"), true);
  assert.match(calls[0].url, /files\/file_12345\?alt=media/);
  assert.equal(calls[1].method, "DELETE");
});

test("rejects invalid IDs and does not expose provider error bodies", async () => {
  const client = createAlvisDriveClient({
    accessToken: "temporary",
    fetchImpl: async () => ({ ok: false, status: 403, text: async () => "sensitive provider detail" })
  });
  await assert.rejects(client.listFiles({ folderId: "x" }), /folder ID/);
  await assert.rejects(client.createFolder("ALVIS"), error => {
    assert.match(error.message, /HTTP 403/);
    assert.doesNotMatch(error.message, /sensitive provider detail/);
    return true;
  });
});

test("clearing the Drive client drops its token and rejects subsequent requests", async () => {
  let calls = 0;
  const client = createAlvisDriveClient({
    accessToken: "ephemeral-token",
    fetchImpl: async () => {
      calls += 1;
      return jsonResponse({ files: [] });
    }
  });
  await client.listFiles({ folderId: "folder_12345" });
  client.clearAccessToken();
  await assert.rejects(client.listFiles({ folderId: "folder_12345" }), /session has been cleared/);
  assert.equal(calls, 1);
});

test("clearing the Drive client aborts an in-flight request", async () => {
  let signal;
  const client = createAlvisDriveClient({
    accessToken: "ephemeral-token",
    fetchImpl: async (_url, options) => new Promise((_resolve, reject) => {
      signal = options.signal;
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    })
  });
  const pending = client.listFiles({ folderId: "folder_12345" });
  assert.equal(signal.aborted, false);
  client.clearAccessToken();
  assert.equal(signal.aborted, true);
  await assert.rejects(pending, /Aborted/);
});

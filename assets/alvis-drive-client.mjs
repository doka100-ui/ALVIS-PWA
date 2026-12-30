/**
 * ALVIS Google Drive API adapter.
 *
 * OAuth is deliberately handled by the host UI. Pass a short-lived access
 * token to createAlvisDriveClient(); this module never stores or refreshes it.
 * Required OAuth scope: https://www.googleapis.com/auth/drive.file
 */

const DRIVE_API = "https://www.googleapis.com/drive/v3";
const DRIVE_UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";
const MULTIPART_BOUNDARY = "alvis_drive_upload_boundary_v1";

function requireId(value, label) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{5,}$/.test(value)) {
    throw new TypeError(`Invalid Google Drive ${label}`);
  }
  return value;
}

function requireText(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value;
}

function escapeDriveQuery(value) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export function createAlvisDriveClient({ accessToken: initialAccessToken, fetchImpl } = {}) {
  if (typeof initialAccessToken !== "string" || !initialAccessToken.trim()) {
    throw new TypeError("A short-lived Google access token is required");
  }
  let accessToken = initialAccessToken;
  const activeControllers = new Set();
  const requestFetch = fetchImpl || globalThis.fetch;
  if (typeof requestFetch !== "function") {
    throw new TypeError("Fetch is not available");
  }

  async function request(url, options = {}) {
    if (!accessToken) throw new Error("Google Drive session has been cleared");
    const controller = new AbortController();
    activeControllers.add(controller);
    try {
      const response = await requestFetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...(options.headers || {}),
          Authorization: `Bearer ${accessToken}`
        }
      });
      if (!response.ok) {
        // Do not include response bodies: providers may echo sensitive details.
        throw new Error(`Google Drive request failed (HTTP ${response.status})`);
      }
      return response;
    } finally {
      activeControllers.delete(controller);
    }
  }

  return Object.freeze({
    clearAccessToken() {
      accessToken = null;
      for (const controller of activeControllers) controller.abort();
      activeControllers.clear();
    },
    async getStorageQuota() {
      const params = new URLSearchParams({ fields: "storageQuota(limit,usage,usageInDrive,usageInDriveTrash)" });
      const response = await request(`${DRIVE_API}/about?${params}`);
      return response.json();
    },

    async createFolder(name, parentId) {
      const metadata = {
        name: requireText(name, "Folder name").trim(),
        mimeType: "application/vnd.google-apps.folder"
      };
      if (parentId) metadata.parents = [requireId(parentId, "parent folder ID")];
      const response = await request(`${DRIVE_API}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(metadata)
      });
      return response.json();
    },

    async listFiles({ folderId, pageSize = 100, pageToken } = {}) {
      const id = requireId(folderId, "folder ID");
      const limit = Math.max(1, Math.min(100, Number(pageSize) || 100));
      const params = new URLSearchParams({
        q: `'${escapeDriveQuery(id)}' in parents and trashed = false`,
        pageSize: String(limit),
        fields: "nextPageToken,files(id,name,mimeType,modifiedTime,size,webViewLink)",
        orderBy: "modifiedTime desc"
      });
      if (pageToken) params.set("pageToken", requireText(pageToken, "page token"));
      const response = await request(`${DRIVE_API}/files?${params}`);
      return response.json();
    },

    async uploadText({ folderId, name, content, mimeType = "text/markdown" } = {}) {
      const id = requireId(folderId, "folder ID");
      const fileName = requireText(name, "File name").trim();
      if (typeof content !== "string") throw new TypeError("File content must be text");
      const type = requireText(mimeType, "MIME type").trim();
      const metadata = JSON.stringify({ name: fileName, parents: [id], mimeType: type });
      const body = [
        `--${MULTIPART_BOUNDARY}`,
        "Content-Type: application/json; charset=UTF-8",
        "",
        metadata,
        `--${MULTIPART_BOUNDARY}`,
        `Content-Type: ${type}; charset=UTF-8`,
        "",
        content,
        `--${MULTIPART_BOUNDARY}--`,
        ""
      ].join("\r\n");
      const response = await request(
        `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink`,
        {
          method: "POST",
          headers: { "Content-Type": `multipart/related; boundary=${MULTIPART_BOUNDARY}` },
          body
        }
      );
      return response.json();
    },

    async uploadBlob({ folderId, name, blob, mimeType = "application/octet-stream", chunkSize = 8 * 1024 * 1024 } = {}) {
      const id = requireId(folderId, "folder ID");
      const fileName = requireText(name, "File name").trim();
      const type = requireText(mimeType, "MIME type").trim();
      if (!(blob instanceof Blob) || !Number.isSafeInteger(blob.size) || blob.size <= 0) {
        throw new TypeError("A non-empty Blob is required");
      }
      const size = blob.size;
      const chunkBytes = Math.max(256 * 1024, Math.floor(Number(chunkSize) / (256 * 1024)) * 256 * 1024);
      const metadata = { name: fileName, parents: [id], mimeType: type };
      const session = await request(
        `${DRIVE_UPLOAD_API}/files?uploadType=resumable&fields=id,name,mimeType,modifiedTime,size,webViewLink`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": type,
            "X-Upload-Content-Length": String(size)
          },
          body: JSON.stringify(metadata)
        }
      );
      const sessionUrl = session.headers.get("Location");
      if (!sessionUrl) throw new Error("Google Drive did not return a resumable upload URL");

      const parseOffset = response => {
        const range = response.headers.get("Range") || "";
        const match = range.match(/bytes=0-(\d+)/i);
        return match ? Number(match[1]) + 1 : 0;
      };
      const uploadRequest = async (url, options) => {
        if (!accessToken) throw new Error("Google Drive session has been cleared");
        const controller = new AbortController();
        activeControllers.add(controller);
        try {
          return await requestFetch(url, {
            ...options,
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${accessToken}`,
              ...(options.headers || {})
            }
          });
        } finally {
          activeControllers.delete(controller);
        }
      };

      let offset = 0;
      let completed = null;
      let noProgressRetries = 0;
      while (offset < size) {
        const end = Math.min(offset + chunkBytes, size);
        try {
          const response = await uploadRequest(sessionUrl, {
            method: "PUT",
            headers: {
              "Content-Type": type,
              "Content-Range": `bytes ${offset}-${end - 1}/${size}`
            },
            body: blob.slice(offset, end)
          });
          if (response.status === 308) {
            const nextOffset = parseOffset(response);
            if (nextOffset <= offset || nextOffset > size) {
              throw new Error("Google Drive returned an invalid resumable upload range");
            }
            offset = nextOffset;
            noProgressRetries = 0;
            continue;
          }
          if (!response.ok) throw new Error(`Google Drive upload failed (HTTP ${response.status})`);
          completed = await response.json();
          offset = size;
        } catch (error) {
          if (!accessToken) throw error;
          const probe = await uploadRequest(sessionUrl, {
            method: "PUT",
            headers: { "Content-Range": `bytes */${size}` }
          });
          if (probe.status === 308) {
            const nextOffset = parseOffset(probe);
            if (nextOffset >= size) throw new Error("Google Drive upload is complete but its file response was not returned");
            if (nextOffset <= offset) {
              noProgressRetries += 1;
              if (noProgressRetries > 2) throw error;
            } else {
              offset = nextOffset;
              noProgressRetries = 0;
            }
            continue;
          }
          if (probe.ok) {
            completed = await probe.json();
            offset = size;
            break;
          }
          throw error;
        }
      }
      if (!completed?.id) throw new Error("Google Drive did not confirm the uploaded file");
      return completed;
    },

    async downloadBlob(fileId) {
      const id = requireId(fileId, "file ID");
      const response = await request(`${DRIVE_API}/files/${encodeURIComponent(id)}?alt=media`, {
        headers: { Accept: "application/octet-stream" }
      });
      return response.blob();
    },

    async downloadText(fileId) {
      const id = requireId(fileId, "file ID");
      const response = await request(`${DRIVE_API}/files/${encodeURIComponent(id)}?alt=media`, {
        headers: { Accept: "text/plain, application/json" }
      });
      return response.text();
    },

    async deleteFile(fileId) {
      const id = requireId(fileId, "file ID");
      await request(`${DRIVE_API}/files/${encodeURIComponent(id)}`, { method: "DELETE" });
      return true;
    }
  });
}

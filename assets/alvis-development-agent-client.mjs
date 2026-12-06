const DEFAULT_WORKER_URL = "https://alvis-development-agent.dokodemodoa100.workers.dev";
const ALLOWED_WORKER_URL = new URL(DEFAULT_WORKER_URL).origin;

function normalizeWorkerUrl(value = DEFAULT_WORKER_URL) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.origin !== ALLOWED_WORKER_URL || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("接続先Worker URLが許可されたALVIS開発エージェントと一致しません。");
  }
  return url.origin;
}

async function readJson(response) {
  let body;
  try { body = await response.json(); } catch (_) {
    throw new Error("Workerから有効なJSON応答を受け取れませんでした。");
  }
  if (!response.ok) {
    const messages = {
      401: "APIキーが一致しません。パスワードアプリに保存したALVIS専用APIキーを確認してください。",
      403: "接続元が許可されていません。ALVIS development版から接続してください。",
      503: "WorkerのAIまたはGitHub設定が未完了です。",
      502: "改善案の作成に失敗しました。Workerの設定とログを確認してください。"
    };
    throw new Error(messages[response.status] || String(body?.error || "Workerとの通信に失敗しました。"));
  }
  return body;
}

export async function checkAlvisDevelopmentAgent({ workerUrl = DEFAULT_WORKER_URL, fetchImpl = fetch } = {}) {
  const origin = normalizeWorkerUrl(workerUrl);
  const response = await fetchImpl(origin + "/health", {
    method: "GET",
    headers: { "accept": "application/json" },
    cache: "no-store"
  });
  const health = await readJson(response);
  if (health.ok !== true || health.service !== "alvis-development-agent" ||
      health.baseBranch !== "development" || health.mode !== "draft-pr-only") {
    throw new Error("Workerの安全設定を確認できません。");
  }
  return health;
}

export async function requestAlvisDevelopmentImprovement({
  task, apiKey, workerUrl = DEFAULT_WORKER_URL, fetchImpl = fetch, signal
} = {}) {
  const origin = normalizeWorkerUrl(workerUrl);
  const normalizedTask = String(task || "").trim();
  const secret = String(apiKey || "");
  if (!normalizedTask || normalizedTask.length > 1200) {
    throw new Error("改善依頼は1〜1200文字で入力してください。");
  }
  if (!secret || secret.length > 512) throw new Error("ALVIS専用APIキーを入力してください。");
  const response = await fetchImpl(origin + "/improve", {
    method: "POST",
    headers: {
      "accept": "application/json",
      "content-type": "application/json",
      "authorization": "Bearer " + secret
    },
    cache: "no-store",
    signal,
    body: JSON.stringify({ task: normalizedTask })
  });
  const result = await readJson(response);
  if (result.ok !== true || !["draft-pr-created", "no-change"].includes(result.status)) {
    throw new Error("Workerから予期しない応答が返されました。");
  }
  if (result.status === "draft-pr-created") {
    const url = new URL(String(result.pullRequest || ""));
    if (url.origin !== "https://github.com" || !/^\/doka100-ui\/ALVIS-PWA\/pull\/\d+\/?$/u.test(url.pathname)) {
      throw new Error("GitHub Draft PRのURLを検証できませんでした。");
    }
  }
  return result;
}

export function mountAlvisDevelopmentAgentUi(root = document) {
  const keyInput = root.getElementById("alvisDevelopmentAgentKey");
  const taskInput = root.getElementById("alvisDevelopmentAgentTask");
  const healthButton = root.getElementById("alvisDevelopmentAgentHealth");
  const submitButton = root.getElementById("alvisDevelopmentAgentSubmit");
  const status = root.getElementById("alvisDevelopmentAgentStatus");
  const resultBox = root.getElementById("alvisDevelopmentAgentResult");
  const appPanel = root.getElementById("appPanel");
  if (!keyInput || !taskInput || !healthButton || !submitButton || !status || !resultBox) return false;

  let sessionGeneration = 0;
  let busy = false;
  let activeController = null;
  const clearSession = () => {
    sessionGeneration += 1;
    activeController?.abort();
    activeController = null;
    busy = false;
    keyInput.value = "";
    taskInput.value = "";
    submitButton.disabled = true;
  };
  const refreshButton = () => {
    submitButton.disabled = busy || !keyInput.value.trim() || !taskInput.value.trim();
  };
  keyInput.addEventListener("input", refreshButton);
  taskInput.addEventListener("input", refreshButton);

  healthButton.addEventListener("click", async () => {
    healthButton.disabled = true;
    status.textContent = "開発エージェントへ接続しています…";
    try {
      const health = await checkAlvisDevelopmentAgent();
      status.textContent = "接続成功。development / Draft PR専用。AI: " +
        (health.aiConfigured ? "設定済み" : "未設定") + "、GitHub: " +
        (health.githubConfigured ? "設定済み" : "未設定") + "。";
    } catch (error) {
      status.textContent = error.message || "接続に失敗しました。";
    } finally {
      healthButton.disabled = false;
    }
  });

  submitButton.addEventListener("click", async () => {
    const task = taskInput.value.trim();
    const apiKey = keyInput.value;
    if (!task || !apiKey) { refreshButton(); return; }
    busy = true;
    const requestGeneration = sessionGeneration;
    activeController = new AbortController();
    const requestController = activeController;
    refreshButton();
    resultBox.replaceChildren();
    status.textContent = "依頼文だけを送信しています。会話履歴や記憶は送信していません…";
    try {
      const result = await requestAlvisDevelopmentImprovement({ task, apiKey, signal: requestController.signal });
      if (requestGeneration !== sessionGeneration || appPanel?.classList.contains("hidden")) return;
      if (result.status === "no-change") {
        status.textContent = result.message || "根拠のある安全な変更案は作成されませんでした。";
      } else {
        status.textContent = "Draft PRを作成しました。自動マージは行っていません。";
        const link = root.createElement("a");
        link.href = result.pullRequest;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "GitHubで下書きPRを確認";
        resultBox.append(link);
        const summary = root.createElement("p");
        summary.textContent = String(result.summary || "");
        resultBox.append(summary);
      }
    } catch (error) {
      if (requestGeneration === sessionGeneration) status.textContent = error.message || "改善案を作成できませんでした。";
    } finally {
      if (requestGeneration === sessionGeneration) {
        activeController = null;
        busy = false;
        refreshButton();
      }
    }
  });

  if (appPanel && typeof MutationObserver !== "undefined") {
    new MutationObserver(() => {
      if (appPanel.classList.contains("hidden")) {
        clearSession();
        status.textContent = "ALVISをロックしたため、APIキーを消去しました。";
      }
    }).observe(appPanel, { attributes: true, attributeFilter: ["class"] });
  }
  root.defaultView?.addEventListener("pagehide", clearSession);
  return true;
}

if (typeof document !== "undefined") mountAlvisDevelopmentAgentUi(document);

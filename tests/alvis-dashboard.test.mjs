import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { readFile } from "node:fs/promises";

const [app, appCss, sw, image, startupCheck, avatarRuntime] = await Promise.all([
  readFile(new URL("../index-integrated.html", import.meta.url), "utf8"),
  readFile(new URL("../assets/alvis-app.css", import.meta.url), "utf8"),
  readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../assets/alvis-dashboard-reference.avif", import.meta.url)),
  readFile(new URL("../startup-check.html", import.meta.url), "utf8"),
  readFile(new URL("../assets/alvis-vrm-runtime.js", import.meta.url), "utf8")
]);
const appStyles = app + appCss;
const visemeStart = app.indexOf("function getAlvisKanaViseme(");
const visemeEnd = app.indexOf("function loadSpeechVoices(", visemeStart);
assert.ok(visemeStart >= 0 && visemeEnd > visemeStart, "Japanese viseme helpers must remain available");
const visemeCalls = [];
const visemeHelpers = runInNewContext(
  app.slice(visemeStart, visemeEnd) + "\n({ getAlvisKanaViseme, updateAlvisSpeechViseme })",
  { window: {
    ALVISAvatarSetMouthOpen: value => visemeCalls.push(["open", value]),
    ALVISAvatarSetMouthViseme: (name, strength) => visemeCalls.push(["viseme", name, strength])
  } }
);
const checks = [];
function check(name, condition) {
  assert.ok(condition, name);
  checks.push(name);
}
const stageStart = app.indexOf('<div class="mode-stage jarvis-stage"');
const stageEnd = app.indexOf('<div class="alvis-chat-area"', stageStart);
const stage = stageStart >= 0 && stageEnd > stageStart ? app.slice(stageStart, stageEnd) : "";
const menuCount = (stage.match(/class="hud-shortcut" data-page=/g) || []).length;

check("the approved dashboard asset exists as a valid AVIF file", image.length > 20000 && image.toString("ascii", 4, 12) === "ftypavif");
check("the approved 700x564 reference artwork remains available without replacing the live HUD", stage.includes('src="./assets/alvis-dashboard-reference.avif"') && stage.includes('width="700" height="564"'));
check("ALVIS mode restores the responsive live HUD stage and globe", appStyles.includes('#chatPage[data-display-mode="jarvis"] .display-dock .mode-stage.jarvis-stage{') && appStyles.includes("hud-globe-map") && appStyles.includes("display:grid!important"));
check("the static reference image is hidden while the live globe and rings are displayed", appStyles.includes(">.alvis-reference-image{display:none!important}") && appStyles.includes(">.hud-center{display:grid!important;visibility:visible!important}"));
check("the original live left and right HUD panels remain visible", appStyles.includes(">.hud-side{") && appStyles.includes(">.hud-center{display:grid!important;visibility:visible!important}"));
check("the left navigation keeps all five existing page destinations", menuCount === 5 && ["chatPage", "candidatePage", "memoryPage", "historyPage", "syncPage"].every(id => stage.includes('data-page="' + id + '"')));
check("the local AI launch button remains connected to the live HUD", stage.includes('id="hudAiAction"') && app.includes('$("hudAiAction")?.addEventListener("click"'));
check("the right memory and growth hotspots are wired to existing page navigation", stage.includes('class="hud-info-action hud-interface-action" data-hud-action="memory"') && stage.includes('class="hud-info-action hud-interface-action" data-hud-action="growth"') && app.includes('.hud-interface-action[data-hud-action]'));
check("the outer ALVIS gear aligns to the globe core's exact 50%/42% anchor and keeps its independent rotation", app.includes('duration:22000') && appCss.includes("from{rotate:9deg}") && appCss.includes("to{rotate:369deg}") && appCss.includes("left:50%!important;top:42%!important") && appCss.includes("translate:-50% -50%!important") && appCss.includes("transform:none!important"));
check("the ALVIS outer ring uses a smooth precision rim with 48 subtle index marks and retains its fine inner ring detailing", (app.match(/class="gear-tick/g)||[]).length===48 && !app.includes('class="gear-tooth"') && app.includes('r="168.5"') && app.includes('r="155"') && app.includes('r="145"') && app.includes('r="139"') && appCss.includes(".gear-tick-major"));
check("Japanese viseme mapping covers all five vowel rows and katakana normalization", ["あ","い","う","え","お","カ","キ","ク","ケ","コ"].every((kana,index)=>visemeHelpers.getAlvisKanaViseme(kana)===["aa","ih","ou","ee","oh","aa","ih","ou","ee","oh"][index]));
check("Japanese contracted sounds use the small kana vowel and nasal/stop sounds close the mouth", visemeHelpers.getAlvisKanaViseme("きゃ")==="aa" && visemeHelpers.getAlvisKanaViseme("しゅ")==="ou" && visemeHelpers.getAlvisKanaViseme("ん")==="closed" && visemeHelpers.getAlvisKanaViseme("っ")==="closed");
check("Japanese long-vowel marks hold the previous mouth shape and punctuation is neutral", visemeHelpers.getAlvisKanaViseme("ー")==="hold" && visemeHelpers.getAlvisKanaViseme("、")==="");
visemeCalls.length=0;
visemeHelpers.updateAlvisSpeechViseme("こんにちは",{charIndex:0});
check("speech boundary character indices drive the expected Japanese vowel viseme", visemeCalls.length===1 && visemeCalls[0][0]==="viseme" && visemeCalls[0][1]==="oh");
visemeCalls.length=0;
visemeHelpers.updateAlvisSpeechViseme("こんにちは",{charIndex:1});
check("nasal mora boundaries close the avatar mouth", visemeCalls.length===1 && visemeCalls[0][0]==="open" && visemeCalls[0][1]===0);
visemeCalls.length=0;
visemeHelpers.updateAlvisSpeechViseme("こんにちは",{charIndex:99});
check("invalid speech boundary indices do not change the avatar mouth", visemeCalls.length===0);
check("the actual chat composer remains outside the static artwork", app.includes('id="chatInput"') && app.includes('id="sendChat"'));
check("ALVIS and Avatar display modes remain separate", app.includes('id="jarvisModeButton"') && app.includes('id="avatarModeButton"') && app.includes('id="alvisAvatarCanvas"'));
check("disposing a VRM releases its scene geometry, materials, and textures", avatarRuntime.includes("VRMUtils.deepDispose(vrm.scene)") && avatarRuntime.indexOf("VRMUtils.deepDispose(vrm.scene)") < avatarRuntime.indexOf("renderer.dispose();"));
check("VRM assets are released if WebGL renderer allocation fails", avatarRuntime.includes("renderer = new THREE.WebGLRenderer({") && avatarRuntime.includes("catch (error) {") && avatarRuntime.indexOf("VRMUtils.deepDispose(vrm.scene)") < avatarRuntime.indexOf("throw error;"));
check("VRM camera prefers a head-to-chest upper-body crop and falls back to mesh bounds for head-only rigs", avatarRuntime.includes('getNormalizedBoneNode?.("head")') && avatarRuntime.includes('getNormalizedBoneNode?.("chest")') && avatarRuntime.includes('getNormalizedBoneNode?.("upperChest")') && avatarRuntime.includes("upperBodyBone.getWorldPosition") && avatarRuntime.includes("Math.abs(gazeAnchor.y - upperBodyAnchor.y) + 0.55") && avatarRuntime.includes("avatarBounds.getCenter(avatarCenter)"));
check("VRM camera framing adapts to upper-body and head-only mesh bounds", avatarRuntime.includes("new THREE.Box3().setFromObject(vrm.scene)") && avatarRuntime.includes("avatarBounds.getSize(avatarSize)") && avatarRuntime.includes("avatarBounds.getCenter(avatarCenter)") && avatarRuntime.includes("const fitAvatarCamera = () =>") && avatarRuntime.includes("Math.max(verticalDistance, horizontalDistance) * 1.18"));
check("VRM camera framing is recalculated on resize and gaze defaults to the cropped avatar center", avatarRuntime.includes("fitAvatarCamera();") && avatarRuntime.includes("camera.position.set(avatarCenter.x, avatarCenter.y, avatarCenter.z + distance)") && avatarRuntime.includes("const lookAtCurrent = avatarFocus.clone()") && avatarRuntime.includes("lookAtDestination.copy(avatarFocus)") && avatarRuntime.includes("Math.min(2.5, distance * 0.7)") && avatarRuntime.includes("avatarFocus.y + (glance") && avatarRuntime.includes('getNormalizedBoneNode?.("head")') && avatarRuntime.includes("avatarFocus.set(gazeAnchor.x"));
check("VRM diagnostics use real line breaks instead of visible backslash-n text", app.includes('].join("\\n");') && app.includes("確認できます。\\nGLB形式"));
check("VRM rendering can be paused and resumed without disposing the loaded avatar", avatarRuntime.includes("activeEnabled = true") && avatarRuntime.includes("setActive(value)") && avatarRuntime.includes("if (activeEnabled) startRenderLoop();") && avatarRuntime.includes("else stopRenderLoop();"));
check("switching away from Avatar mode suspends the VRM render loop and returning resumes it", app.includes('window.ALVISAvatarSetActive?.(safeMode==="avatar")') && app.includes('mounted.setActive?.(document.getElementById("chatPage")?.dataset.displayMode==="avatar")') && app.includes("window.ALVISAvatarSetActive=mounted.setActive"));
check("the VRM render loop does not restart while Avatar mode is inactive", avatarRuntime.includes('if (disposed || contextLost || !activeEnabled || frameRunning || document.visibilityState !== "visible") return;'));
check("the VRM animation callback exits before scheduling another frame after Avatar mode is deactivated", avatarRuntime.includes('if (disposed || !activeEnabled || document.visibilityState !== "visible") {') && avatarRuntime.indexOf('if (disposed || !activeEnabled || document.visibilityState !== "visible") {') < avatarRuntime.indexOf("frameId = requestAnimationFrame(animate);"));
check("a VRM frame schedules its successor only after successful rendering and stops cleanly on frame errors", avatarRuntime.indexOf("renderer.render(scene, camera);") < avatarRuntime.indexOf("frameId = requestAnimationFrame(animate);") && avatarRuntime.includes("} catch (error) {") && avatarRuntime.includes("frameRunning = false;") && avatarRuntime.includes('console.error("[ALVIS VRM] Render loop stopped after a frame error.", error);'));
check("VRM rendering pauses on WebGL context loss and resumes after browser restoration", avatarRuntime.includes('addEventListener("webglcontextlost", handleWebGLContextLost, false)') && avatarRuntime.includes('event.preventDefault();') && avatarRuntime.includes("contextLost = true;") && avatarRuntime.includes('addEventListener("webglcontextrestored", handleWebGLContextRestored, false)') && avatarRuntime.includes("contextLost = false;") && avatarRuntime.includes("if (disposed || contextLost || !activeEnabled"));
check("VRM WebGL context listeners are removed during avatar disposal", avatarRuntime.includes('removeEventListener("webglcontextlost", handleWebGLContextLost, false)') && avatarRuntime.includes('removeEventListener("webglcontextrestored", handleWebGLContextRestored, false)'));
check("VRM emotion presets are blended independently from blink and Japanese mouth visemes", avatarRuntime.includes('const emotionNames = ["happy", "angry", "sad", "relaxed", "surprised"]') && avatarRuntime.includes('const setEmotion = (name = "neutral", intensity = 1)') && avatarRuntime.includes("Blend emotional presets gradually; never overwrite lip-sync or blink weights.") && avatarRuntime.includes("for (const name of emotionNames)"));
check("conversation emotion detection is connected to assistant replies only while Avatar mode is active", app.includes("function detectAvatarEmotionFromConversation(userText,assistantText)") && app.includes('chatPage.dataset.displayMode!=="avatar"') && app.includes("applyAvatarEmotionFromConversation(text,reply)") && app.includes('window.ALVISAvatarSetEmotion?.("neutral")'));
check("VRM upload is required for the real 3D avatar; portrait fallback is clearly identified", app.includes('extension!=="glb"&&extension!=="vrm"') && app.includes("ALVIS / 18号 FACE REFERENCE — VRM MODEL NOT INSTALLED") && app.includes("await saveModel(file,VRM_KEY)"));
check("VRM upload saves only after successful display and retains the previous model on failure", app.includes("const displayed=await showVrm(file)") && app.includes('setStatus("ALVIS / VRM MODEL LOADED & SAVED ON DEVICE")') && app.includes('setStatus("VRM LOAD FAILED — NO MODEL WAS SAVED")') && app.includes("return false;") && app.includes("return true;"));
check("GLB upload saves only after successful display and retains the previous model on failure", app.includes("const displayed=await showModel(file)") && app.includes('setStatus("ALVIS / 3D MODEL LOADED & SAVED ON DEVICE")') && app.includes('setStatus("3D MODEL LOAD FAILED — NO MODEL WAS SAVED")'));
check("VRM uploads are validated before replacing the previously saved avatar", app.indexOf("const displayed=await showVrm(file)") < app.indexOf("await saveModel(file,VRM_KEY)") && app.includes("const previous=await readModel(VRM_KEY)") && app.includes("PREVIOUS SAVED AVATAR RESTORED"));
check("GLB uploads are displayed before replacing the previously saved model", app.indexOf("const displayed=await showModel(file)") < app.indexOf("await saveModel(file,MODEL_KEY)") && app.includes("const previous=await readModel(MODEL_KEY)") && app.includes("PREVIOUS MODEL RESTORED"));
check("GLB upload waits for model-viewer load before reporting success and ignores late events after timeout", app.includes("await new Promise((resolve,reject)=>{") && app.includes('viewer.addEventListener("load",()=>{') && app.includes("if(finish())setStatus(\"ALVIS / 3D MODEL READY\")") && app.includes("return true;") && app.includes('viewer.addEventListener("error",()=>finish(new Error("3D model failed to load."))') && app.includes("3D model load timed out.") && app.includes("window.clearTimeout(timeout);"));
check("failed GLB loads revoke the temporary object URL and preserve the previous saved model", app.includes("if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null;}") && app.includes('setStatus("3D MODEL LOAD FAILED — NO MODEL WAS SAVED")'));

check("encrypted memory, history, synchronization, backup and Kokoro code remain", app.includes("encryptData") && app.includes("data.history") && app.includes("saveCloudCore") && app.toLowerCase().includes("backup") && app.includes("Kokoro"));
check("the login uses a native password field with Safari AutoFill semantics and disables AutoFill only in embedded iOS WebViews", app.includes('<input id="accessCodeInput" name="access-code" type="password" autocomplete="current-password"') && app.includes('input.setAttribute("autocomplete","off")') && app.includes('classList.contains("alvis-embedded-ios")'));
check("the v409 app shell activates with only login-critical assets and caches app assets on demand", sw.includes('alvis-cache-v409-integrated') && sw.includes("REQUIRED_FILES_TO_CACHE") && sw.includes("url.origin === self.location.origin") && sw.includes("cache.put(cacheRequest, response.clone())"));
check("the diagnostic distinguishes the page build, controlling Worker, and registered active Worker", app.includes('const ALVIS_APP_BUILD_ID="v409"') && app.includes("ALVIS_GET_BUILD_INFO") && sw.includes("ALVIS_GET_BUILD_INFO") && app.includes("現在この画面を制御するWorker版") && app.includes("登録済みactive Worker版"));
check("self-directed goal proposals reject exact repeats before filling the editable task draft", app.includes("findDuplicateAutonomyTask(data.autonomyTasks,proposal.goal,proposal.firstAction)") && app.includes("buildAutonomyDuplicateRetryPrompt(promptText,repeatedTask)") && app.includes("別案を1回再提案しましたが") && app.includes('id="autonomyCycleButton"'));
check("autonomy issue scans deduplicate the same normalized title and next action while allowing a different experiment", app.includes("function findDuplicateAutonomyIssue(issues,candidate)") && app.includes("findDuplicateAutonomyIssue(data.autonomyIssues,item)") && app.includes("findDuplicateAutonomyIssue(unique,item)") && app.includes("normalizeAutonomyTaskText(issue?.nextAction)"));
check("autonomy retrospectives do not add duplicate learning text and next experiments or change existing approval", app.includes("function findDuplicateAutonomyLearning(learnings,candidate)") && app.includes("findDuplicateAutonomyLearning(data.learnings,learningCandidate)") && app.includes("if(duplicateLearningIndex===-1)data.learnings.push(learningCandidate)") && app.includes("既存メモの承認状態は変更していません"));
check("autonomy priority plan ranks unresolved issues by score, excludes dismissed/open duplicates, and reopens adopted issues only for unresolved follow-up", app.includes("function buildAutonomyPriorityPlan(issues,tasks)") && app.includes("b.score-a.score||a.originalIndex-b.originalIndex") && app.includes('issue?.status!=="dismissed"') && app.includes('issue?.status!=="adopted"||adoptedNeedsFollowup') && app.includes("item.eligibleStatus&&!item.duplicateTask") && app.includes("adoptedNeedsFollowup") && app.includes("ALVISが計算した改善優先順位：") && app.includes("原則として1位の課題"));
check("autonomy task review records optional baseline and compares before/after evidence without inventing results", app.includes("開始前の状態：") && app.includes("開始前後の比較：") && app.includes('"開始前の状態："+(task.baselineNote||"未記録（比較不可）")') && app.includes("comparison:String(parsed.comparison||\"\").trim().slice(0,500)") && app.includes("開始前の情報がない場合は比較不能と明記"));
check("autonomy issue cards track linked task progress and show the latest evidence-based retrospective", app.includes("function summarizeAutonomyIssueProgress(issue,tasks)") && app.includes("sourceIssueKey") && app.includes("関連タスク：") && app.includes("最新の評価：") && app.includes("確認した根拠：") && app.includes('completed.filter(task=>task?.retrospective&&typeof task.retrospective==="object")'));
check("autonomy issue scoring uses bounded weighted dimensions and deterministic priority thresholds", app.includes("function scoreAutonomyIssue(item)") && app.includes("scores.impact*3+scores.urgency*2+scores.benefit*3") && app.includes("score>=75?\"high\":score>=50?\"medium\":\"low\"") && app.includes("優先スコア：") && app.includes("repeatRisk"));
check("autonomy goal selection derives evidence-weighted guidance from completed retrospectives without promoting unreviewed work", app.includes("function buildAutonomyDecisionEvidence(tasks)") && app.includes("const decisionEvidence=buildAutonomyDecisionEvidence(data.autonomyTasks)") && app.includes("過去の実験結果から作った判断材料") && app.includes("unclearまたは未振り返りは成功・失敗と断定せず") && app.includes("reviewedCount:reviewed.length"));
check("self-directed goal generation retries a duplicate only once using the prior task result", app.includes("function buildAutonomyDuplicateRetryPrompt(promptText,previousTask)") && app.includes("const retryPrompt=buildAutonomyDuplicateRetryPrompt(promptText,repeatedTask)") && app.includes("別案を1回再提案しましたが") && app.includes("retrospective:previousTask?.retrospective||null"));
check("the device diagnostic has a one-tap copy action with a Safari fallback", app.includes('id="copyDeviceDiagnostics"') && app.includes("navigator.clipboard.writeText(textToCopy)") && app.includes('document.execCommand("copy")'));
check("the diagnostic separates all ALVIS app caches from the caches reported by live Workers without deleting any cache", app.includes("ALVISアプリキャッシュ一覧") && app.includes("制御中Workerのキャッシュ") && app.includes("登録済みactive Workerのキャッシュ") && app.includes("現Worker以外のALVISキャッシュ") && !app.includes("caches.delete("));
check("Service Worker update starts after the initial page scripts", app.indexOf("function waitForAlvisServiceWorkerActivation") > app.indexOf("updateHudClock();") && app.includes("alvisServiceWorkerReady=(async()=>{") && !app.includes("__alvisEarlyServiceWorkerReady"));
check("the independent dependency cache remains separate", sw.includes('const DEPENDENCY_CACHE_NAME = "alvis-deps-v2"') && sw.includes('key.startsWith("alvis-deps-")'));
check("the on-device startup diagnostic measures the real integrated login screen", startupCheck.includes('frame.src="./index-integrated.html?startup-check="') && startupCheck.includes('getElementById("lockPanel")') && startupCheck.includes("loginVisibleMs"));
check("the startup diagnostic reports worker/cache versions without reading user data", startupCheck.includes("sw.controller") && startupCheck.includes('caches.keys()') && !startupCheck.includes("indexedDB.open") && !startupCheck.includes("localStorage.getItem"));
check("Google Drive connection UI requests only the app-created-file drive.file scope", app.includes('id="googleDriveClientId"') && app.includes('const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file"') && !app.includes('https://www.googleapis.com/auth/drive"'));
check("Google Drive settings remember the account email locally and pass it only as a login hint, never collecting the Google password", app.includes('id="googleDriveAccountEmail"') && app.includes('ALVIS_GOOGLE_DRIVE_ACCOUNT_EMAIL_V1') && app.includes("login_hint: loginHint") && app.includes("const loginHint = accountEmail && accountEmailInput.validity.valid ? accountEmail : \"\";") && !app.includes('id="googleDrivePassword"') && app.includes("Google公式ログイン画面"));
check("Google OAuth explicitly shows the account chooser and passes only the validated optional login hint", app.includes('prompt: "select_account"') && app.includes("tokenClient.requestAccessToken(loginHint ? { login_hint: loginHint } : undefined);") && app.includes("const loginHint = accountEmail && accountEmailInput.validity.valid ? accountEmail : \"\";"));
check("Google Drive connection uses one connect button, lazily prepares Google Identity Services, and remembers the public OAuth Client ID locally", app.includes('connectButton.addEventListener("click", async () =>') && app.includes("await loadGoogleIdentityServices()") && app.includes('script.src = "https://accounts.google.com/gsi/client"') && app.includes("ALVIS_GOOGLE_DRIVE_CLIENT_ID_V1") && !app.includes('id="googleDrivePrepare"'));
check("closing the Google account chooser restores the connect button and invalidates any late OAuth callback", app.includes("authTimeout = window.setTimeout") && app.includes("callbackReceived") && app.includes("clearTimeout(authTimeout)") && app.includes("sessionVersion += 1;") && app.includes("tokenClient = null;"));
check("locking ALVIS clears pending Google OAuth timeouts and invalidates the token session", app.includes('function clearSession(message = "切断しました。アクセストークンはメモリから破棄しました。")') && app.includes("if (authTimeout) { clearTimeout(authTimeout); authTimeout = null; }") && app.includes("accessToken = null;"));
check("Drive access tokens are not persisted and are cleared on vault lock or page close", app.includes("accessToken = null") && app.includes('appPanel.classList.contains("hidden")') && app.includes('window.addEventListener("pagehide"') && !app.includes('localStorage.setItem("ALVIS_GOOGLE_DRIVE_ACCESS_TOKEN'));
check("Drive connection test creates, reads, and deletes only its temporary file", app.includes('name: "ALVIS-connection-test.txt"') && app.includes("client.downloadText(temporaryFileId)") && app.includes("client.deleteFile(temporaryFileId)"));
check("Google Drive backup upload is an explicit user action and sends only the existing encrypted vault record", app.includes('id="googleDriveBackup"') && app.includes('backupButton.addEventListener("click"') && app.includes('localStorage.getItem("ALVIS_ENCRYPTED_V1")') && app.includes("encryptedRecord") && app.includes("client.uploadText") && app.includes('mimeType: "application/json"'));
check("Drive backups are saved as new timestamped files without decrypting or replacing the local vault", app.includes("const fileName =") && app.includes("backupVersion: 1") && app.includes("端末内の暗号化データをそのまま新規ファイルとして保存") && app.includes('appPanel.classList.contains("hidden")'));
check("Drive export button is available only through the authenticated short-lived session", app.includes('id="googleDriveLearningExport"') && app.includes("learningExportButton.disabled = true") && app.includes("learningExportButton.disabled = false") && app.includes("learningExportButton.disabled = true;"));
check("locking ALVIS clears the Drive adapter token and pending Drive requests", app.includes("drive?.clearAccessToken?.()") && app.includes("function clearSession") && app.includes("pagehide"));
check("Google Drive connection can be started again after the vault is unlocked", app.includes("Unlocking the vault must make the connection button usable again.") && app.includes("connectButton.disabled = false;"));

const publicLearningClient = await readFile(new URL("../assets/alvis-public-learning-client.mjs", import.meta.url), "utf8");
check("Drive export uses a narrow bridge to approved Worker public research and never the editable note text", app.includes("window.ALVISBuildApprovedPublicLearningExport") && app.includes("buildApprovedPublicLearningExport(data.learnings)") && app.includes("await window.ALVISBuildApprovedPublicLearningExport()") && publicLearningClient.includes("item.sourceWorkerRecord") && publicLearningClient.includes("approvalStatus: \"approved\"") && app.includes("個人の会話・長期記憶・編集後の自由記述は含めていません。"));
check("Drive backup restore exposes its list button", app.includes('id="googleDriveListBackups"'));
check("Drive backup restore exposes a dedicated selection control", app.includes('id="googleDriveBackupSelect"'));
check("Drive backup restore requires a separate explicit restore action", app.includes('id="googleDriveRestoreBackup"'));
check("Drive backup restore filters ALVIS timestamped backup names", app.includes("ALVIS_BACKUP_"));
check("Drive backup restore paginates only the ALVIS folder with a bounded five-page/500-file limit", app.includes("client.listFiles(options)") && app.includes("const BACKUP_LIST_PAGE_SIZE = 100") && app.includes("const MAX_BACKUP_LIST_PAGES = 5") && app.includes("nextPageToken") && app.includes("seenPageTokens.has(nextPageToken)"));
check("Drive backup restore downloads only the selected file by ID", app.includes("client.downloadText(selected.id)"));
check("Drive backup restore validates the encrypted wrapper and requires password plus explicit replacement confirmation", app.includes("window.ALVISRestoreBackupJsonText") && app.includes("5 * 1024 * 1024") && app.includes('prompt("バックアップを復号するパスワードを入力してください。")') && app.includes('confirm("バックアップの内容で、この端末のデータを置き換えますか？")') && app.includes("restoreGeneration !== alvisSessionGeneration"));

check("public learning Worker results are fetched only after a user click and dynamically validated", app.includes('id="publicLearningWorkerUrl"') && app.includes('fetchButton.addEventListener("click"') && app.includes('import("./assets/alvis-public-learning-client.mjs")') && app.includes("fetchPendingPublicLearning({ workerUrl })") && app.includes("fetchPublicLearningHealth({ workerUrl })"));
check("public learning candidates stay pending and require explicit approval", app.includes('sourceType: "external_research"') && app.includes('status: "pending"') && app.includes("学習メモで内容と出典を確認し、承認するまで会話には反映されません。"));
check("public learning import is cancelled when ALVIS locks or the page closes", app.includes('window.addEventListener("pagehide", () => { sessionVersion += 1; })') && app.includes("requestVersion !== sessionVersion") && app.includes("ALVISがロックされたため、取得結果は取り込みませんでした。"));
console.log(checks.map(name => "PASS " + name).join("\n"));
console.log(checks.length + "/" + checks.length + " dashboard-image checks passed.");

 // v384: deterministic Japanese-era age calculation must bypass Qwen generation.
check("Japanese-era age calculation is imported into the chat runtime", app.includes('await import("./assets/alvis-age-calculator.mjs")'));
check("Japanese-era age inputs are recognized before the Qwen model readiness gate", app.includes("const ageResult=calculateAlvisAge(text)") && app.includes("!ageResult.handled&&!memorySaveCommand.handled&&!aiEngine"));
check("age results are stored and returned locally without invoking Qwen generation", app.includes("if(ageResult.handled){") && app.includes("元号年齢計算エンジンで計算しました（Qwen3未使用・オフライン対応）。"));
check("ALVIS integrated build is v409", app.includes('const ALVIS_APP_BUILD_ID="v409"'));

check("the password unlock control remains wired to the vault unlock handler", app.includes('id="unlockButton"') && app.includes('onclick="window.ALVISUnlock?.()"') && app.includes("onkeydown=\"if(event.key==='Enter'){event.preventDefault();window.ALVISUnlock?.()}\""));
check("the login failure is caused by no literal escaped newline splitting the date-question declaration", !app.includes('const userIsDateQuestion=isDateQuestion(text);\\n  const userIsTomorrowDateQuestion=') && app.includes('const userIsDateQuestion=isDateQuestion(text);\n  const userIsTomorrowDateQuestion='));

const memoryCommandStart = app.indexOf("function resolveExplicitMemorySaveCommand(");
const memoryCommandEnd = app.indexOf("async function sendToAlvis()", memoryCommandStart);
assert.ok(memoryCommandStart>=0 && memoryCommandEnd>memoryCommandStart, "explicit memory save command helper must exist");
const memoryCommand = runInNewContext(app.slice(memoryCommandStart,memoryCommandEnd)+"\nresolveExplicitMemorySaveCommand", {});
const priorChat=[{role:"user",text:"私は味噌ラーメンが好きです。"},{role:"alvis",text:"そうなんだね。"}];
check("explicit save phrases recognize save/remember commands", ["これを記録して","今の内容を保存して","覚えておいて"].every(value=>memoryCommand(value,priorChat).handled));
check("save command stores its explicit inline content", memoryCommand("味噌ラーメンが好き。これを記録して",priorChat).text==="味噌ラーメンが好き。");
check("standalone save command refers to the previous user statement", memoryCommand("これを記録して",priorChat).text==="私は味噌ラーメンが好きです。");
check("a question about saving is not mistaken for a save instruction", !memoryCommand("これを保存しても大丈夫？",priorChat).handled);
check("ordinary chat without an explicit save instruction is not stored directly", !memoryCommand("味噌ラーメンが好きです。",priorChat).handled);
check("explicitly saved memories use the encrypted vault and remain separate from conversation history", app.includes('source:"chat_explicit"') && app.includes("data.memories.push(memory)") && app.includes("saveLocal()") && app.includes("会話履歴を削除しても、この記憶は残るよ。"));
check("explicit memory save runs before the local Qwen model readiness gate", app.indexOf("const memorySaveCommand=resolveExplicitMemorySaveCommand(text,data.history)") > app.indexOf("async function sendToAlvis()") && app.indexOf("const memorySaveCommand=resolveExplicitMemorySaveCommand(text,data.history)") < app.indexOf("if(!imageAttachment&&!ageResult.handled&&!memorySaveCommand.handled&&!aiEngine"));
check("ALVIS integrated build is v409", app.includes('const ALVIS_APP_BUILD_ID="v409"'));

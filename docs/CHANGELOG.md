
## v420 — メインアバター表情切替
- おしゃべりモードの9表情選択を、右下の小窓ではなくメインアバター表示へ直接反映するよう変更。
- 表情切替用の小窓とラベルを削除。選択中の表情はメイン表示で確認する。
- 音声再生中は「話す」、終了後は選択表情へ復帰。
- 表情画像は既存の9分割素材を使用。元画像との画角・顔の一致度および実機表示は未検証。

## v419 — アバター表示レイアウトの誤変更を取り消し
- v418で追加したデスクトップ画面の横幅・アバターフレーム・右下表情プレビューの拡大指定を削除し、元の表示寸法に戻した。
- メインアバターの表情切替は未実装。顔パーツの重ね合わせによる不自然なズレを避け、全身構図を維持できる表情素材の組み込みを次工程とする。
## 2026-12-07 — 18号表情プレビューを大型画面で見やすく調整（v418）
- 写真ベースおしゃべりページのデスクトップ表示幅を最大1500pxへ拡張し、アバター領域を広げた。縦画面の高さに合わせてフレーム高さも制限し、画面外へはみ出しにくくした。
- 右下の選択表情プレビューを大型画面で最大280pxまで拡大し、余白を確保。スマートフォンでは画面幅に応じて縮小し、画面内に収める。
- 元の18号画像・表情素材・顔/髪/衣装は変更なし。音声・Qwen/Kokoro・チャット・記憶・履歴・同期・バックアップは変更なし。
- Build ID `v418`、Service Worker cache `alvis-cache-v418-integrated`。development branch only。実機の表示確認は未実施。
## 2026-12-07 — ALVIS 18号の表情切替を追加（v417）
- 保存済みの18号表情バリエーション資料から、通常・微笑み・話す・怒り・目を閉じる・驚き・悲しみ・横顔・舌出しの9種類を切り出し、写真ベースおしゃべりページに選択UIを追加。
- 表情は同一資料の顔画像を使用。顔立ち・髪型・衣装をAIで再生成せず、既存の上半身メイン画像は維持。選択した表情を右下の小窓に表示し、発話中は「話す」表情に自動切替、終了後は選択中の表情へ戻す。
- 9種類の表情セレクターは3×3配置。デスクトップ/モバイル対応。
- Build ID `v417`、Service Worker cache `alvis-cache-v417-integrated`。Avatar Studio v3、Qwen/Kokoro、チャット、記憶、履歴、同期、バックアップは変更なし。
- development branch only。静的回帰テストを追加。iPhone/iPad実機での視認性・操作確認は未実施。
## 2026-12-07 — ALVIS 18号写真アバター表示拡大・HUD追加（v416）
- 写真ベースおしゃべりページ `tools/avatar-talking-v2.html` の表示領域を拡大。デスクトップ時のページ幅を980pxから1180px、写真側の列比率を1.1:0.9から1.3:0.7に変更。モバイル側の表示上限を760pxに拡張。
- 保存済みALVIS18プレビュー画像・口パク表情画像のデータ自体は変更せず、顔/髪/衣装の再描画なし。フレーム比率のみ少し横方向へ広げ、元画像をトリミングし過ぎない構成を維持。
- ALVIS / AVATAR 18、SYSTEM ONLINEのHUDチップ、細いホログラム輪郭、音声状態に合わせた波形表示を追加。音声再生中は波形と輪郭の光量が上がる。
- Build ID `v416`、Service Worker cache `alvis-cache-v416-integrated`。Avatar Studio v3、Qwen/Kokoro、チャット、記憶、履歴、同期、暗号化バックアップは変更なし。
- 回帰テストに拡大表示とHUDの静的チェックを追加。development branch only。iPhone/iPad実機での最終視認性確認は未実施。
- Offline-first regression run `47800459542` success（offline-first、dashboard-image、Avatar Studio regressionを含む）。Cloudflare Pages development deploy run `47800459575` success。`https://development.alvis-pwa.pages.dev/index-integrated.html` がBuild ID `v415` を返すことを確認。
- Dashboard preview browser smoke run `47800459585` は実行中。写真おしゃべりページ自体のPlaywright実機相当テスト、およびiPhone/iPad Safari実機での音声再生・ボタン動作は未確認。これらの確認前に完成扱いしない。
- 作業はdevelopment branch only。main/productionとユーザーデータは未変更。## 2026-12-07 — 18号写真ベースおしゃべりモードをALVISへ試験統合（v415）
- Avatar Studio v3は現行の3D制作入口として維持。別方式の比較用に、写真ベースおしゃべり試作v2を `tools/avatar-talking-v2.html` として独立配置し、統合アプリのアバターモードから開けるリンクを追加。
- 元画像は保管済み「ALVISプレビュー2倍版」の同じ画像データを使用。話している間も上半身全体の構図を維持し、右下に資料の「話す（口パク）」表情を小さく表示する。顔・髪・服・アクセサリーを描き直さない。
- 音声は端末標準の `SpeechSynthesis`。ブラウザー内で再生し、音声データ/会話/記憶を外部送信しない。これは音声再生に連動した表情表示であり、音素同期の精密な口パクや連続した顔メッシュ変形ではない。
- ALVIS本体のチャット/Qwen/Kokoro/記憶/履歴/IndexedDB/暗号化/Drive/同期/VRM runtimeには接続・変更しない。写真おしゃべりページは独立HTMLで隔離し、3D Studio v3と併存させる。
- Build ID `v415`、Service Worker cache `alvis-cache-v415-integrated`。同一オリジンのページは初回アクセス後に既存Service Workerの通常アセットキャッシュ対象となる。
- 作業はdevelopment branch only。main/productionとユーザーデータは未変更。CI/Cloudflare Pages配信およびiPhone/iPad Safari実機での音声再生・ボタン動作は別途確認し、確認前に完成扱いしない。

## 2026-12-06 — v406 公開学習の失敗箇所を安全に可視化
- Cloudflare Workerの定期実行履歴で直近2回の失敗を確認。個人情報や元エラー文を保存せず、設定/KV/無料枠/公開資料取得/AI推論/出力検証/KV保存の固定ステージだけを記録する。
- ALVISの学習履歴とHealth確認で失敗ステージを表示し、原因の切り分けを可能にする。
- Workerテストとクライアントのステージ検証を追加。Node.js Workerテスト、background audit、offline-firstテストは成功。
- Worker再デプロイはCloudflare API認証エラー code 10000 で失敗。診断機能はコード・テスト上の実装までで、ライブWorkerへの反映は未完了。
- build/cache v406。developmentのみ。既存の暗号化保管庫、長期記憶、会話履歴、写真、Driveバックアップは変更しない。

## 2026-12-06 — v405 公開学習Worker接続先の自動設定
- 実際にCloudflareへデプロイ済みの公開学習Worker URLを成長計画画面へ初期設定。初回から状態確認・公開学習結果の取得を開始できる。
- 利用者が保存済みのWorker URLは引き続き優先し、未設定時のみ既定URLを使用する。
- Worker自体の6時間CronはCloudflareへデプロイ済み。v405は接続先設定を簡略化するもので、未確認のCron実行を成功扱いしない。
- build/cache v405。developmentのみ。ローカル保管庫、長期記憶、履歴、写真、Driveバックアップは変更しない。

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  buildApprovedPublicLearningExport,
  fetchPendingPublicLearning,
  fetchPublicLearningHealth,
  normalizePublicLearningWorkerUrl
} from "../assets/alvis-public-learning-client.mjs";

const workerUrl = "https://alvis-public-learning.example.workers.dev";
const sourceUrl = "https://developers.cloudflare.com/workers/platform/limits/index.md";

function record(overrides = {}) {
  return {
    schemaVersion: 1,
    id: "workers-limits-2026-12-04",
    topic: "Cloudflare Workersの実行制約",
    completedAt: "2026-12-04T00:00:00.000Z",
    sources: [{ url: sourceUrl, title: "Workers limits", fetchedAt: "2026-12-04T00:00:00.000Z" }],
    summary: "公開資料の要約です。",
    findings: [{ claim: "CPU時間には上限があります。", evidenceUrl: sourceUrl, confidence: "medium" }],
    nextExperiments: ["小さなCronを実測する。"],
    caveats: "条件は更新される可能性があります。",
    confidence: "medium",
    privacyClass: "public",
    reviewStatus: "pending",
    ...overrides
  };
}

function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" }
  });
}

test("accepts only an HTTPS workers.dev base URL", () => {
  assert.equal(normalizePublicLearningWorkerUrl(workerUrl), workerUrl);
  for (const value of [
    "http://alvis-public-learning.example.workers.dev",
    "https://example.com",
    "https://alvis-public-learning.example.workers.dev/private",
    "https://user:pass@alvis-public-learning.example.workers.dev",
    "https://alvis-public-learning.example.workers.dev/?token=secret"
  ]) {
    assert.throws(() => normalizePublicLearningWorkerUrl(value));
  }
});

test("fetches pending public results without credentials and returns sanitized records", async () => {
  let request;
  const results = await fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async (url, options) => {
      request = { url, options };
      return response({
        schemaVersion: 1,
        privacyClass: "public",
        reviewStatus: "pending",
        results: [record()]
      });
    }
  });
  assert.equal(request.url, workerUrl + "/results?limit=10");
  assert.equal(request.options.method, "GET");
  assert.equal(request.options.credentials, "omit");
  assert.equal(request.options.redirect, "error");
  assert.equal(results.length, 1);
  assert.equal(results[0].id, "workers-limits-2026-12-04");
  assert.equal(results[0].findings[0].claim, "CPU時間には上限があります。");
  assert.equal("privacyClass" in results[0], false);
});

test("rejects non-public or already-reviewed result envelopes", async () => {
  for (const payload of [
    { schemaVersion: 1, privacyClass: "private", reviewStatus: "pending", results: [] },
    { schemaVersion: 1, privacyClass: "public", reviewStatus: "approved", results: [] },
    { schemaVersion: 1, privacyClass: "public", reviewStatus: "pending", results: new Array(11).fill(record()) }
  ]) {
    await assert.rejects(fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response(payload)
    }));
  }
});

test("accepts only the fixed public research source hosts", async () => {
  for (const allowedUrl of [
    "https://developers.cloudflare.com/workers/platform/limits/index.md",
    "https://raw.githubusercontent.com/doka100-ui/ALVIS-PWA/development/docs/HANDOFF.md",
    "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/93657201.html"
  ]) {
    const results = await fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response({
        schemaVersion: 1, privacyClass: "public", reviewStatus: "pending",
        results: [record({
          sources: [{ url: allowedUrl, title: "Allowed source" }],
          findings: [{ claim: "確認対象の主張です。", evidenceUrl: allowedUrl }]
        })]
      })
    });
    assert.equal(results.length, 1);
    assert.equal(results[0].sources[0].url, allowedUrl);
  }
  for (const blockedUrl of [
    "https://evil.example/developers.cloudflare.com",
    "https://developers.cloudflare.com.evil.example/fake",
    "https://github.com/doka100-ui/ALVIS-PWA",
    "http://raw.githubusercontent.com/doka100-ui/ALVIS-PWA"
  ]) {
    await assert.rejects(fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response({
        schemaVersion: 1, privacyClass: "public", reviewStatus: "pending",
        results: [record({ sources: [{ url: blockedUrl, title: "Blocked source" }] })]
      })
    }));
  }
});

test("rejects untrusted source hosts and invalid timestamps", async () => {
  for (const item of [
    record({ sources: [{ url: "https://example.com/evil.md" }] }),
    record({ completedAt: "not-a-date" })
  ]) {
    await assert.rejects(fetchPendingPublicLearning({
      workerUrl,
      fetchImpl: async () => response({
        schemaVersion: 1, privacyClass: "public", reviewStatus: "pending", results: [item]
      })
    }));
  }
});

test("rejects oversized, malformed, and failed responses", async () => {
  await assert.rejects(fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async () => new Response("x".repeat(257 * 1024))
  }), /サイズ上限/);
  await assert.rejects(fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async () => new Response("not json")
  }), /JSON/);
  await assert.rejects(fetchPendingPublicLearning({
    workerUrl,
    fetchImpl: async () => response({}, 503)
  }), /HTTP 503/);
});

test("exports only approved public Worker records and excludes edited or private content", () => {
  const workerRecord = record();
  const approved = {
    status: "approved",
    sourceType: "external_research",
    sourceProvider: "ALVIS公開学習Worker",
    sourceWorkerId: workerRecord.id,
    sourceWorkerRecord: {
      id: workerRecord.id,
      topic: workerRecord.topic,
      completedAt: workerRecord.completedAt,
      sources: workerRecord.sources,
      summary: workerRecord.summary,
      findings: workerRecord.findings,
      nextExperiments: workerRecord.nextExperiments,
      caveats: workerRecord.caveats,
      confidence: workerRecord.confidence
    },
    text: "This editable local note must never be exported."
  };
  const result = buildApprovedPublicLearningExport([
    approved,
    { ...approved, status: "pending", sourceWorkerId: "pending" },
    { ...approved, sourceProvider: "other-provider", sourceWorkerId: "other" },
    { ...approved, sourceWorkerId: "mismatch" },
    {
      ...approved,
      sourceWorkerId: "unsafe",
      sourceWorkerRecord: { ...approved.sourceWorkerRecord, sources: [{ url: "https://example.com/private" }] }
    }
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, workerRecord.id);
  assert.equal(result[0].approvalStatus, "approved");
  assert.equal("text" in result[0], false);
  const many = Array.from({ length: 55 }, (_, index) => ({
    ...approved,
    sourceWorkerId: "record-" + index,
    sourceWorkerRecord: { ...approved.sourceWorkerRecord, id: "record-" + index }
  }));
  assert.equal(buildApprovedPublicLearningExport(many).length, 50);
});


test("fetches safe public Worker health and sanitizes the last scheduled run", async () => {
  let request;
  const health = await fetchPublicLearningHealth({
    workerUrl,
    fetchImpl: async (url, options) => {
      request = { url, options };
      return response({
        ok: true,
        service: "alvis-public-learning",
        dataClass: "public-only",
        lastRun: {
          status: "success",
          startedAt: "2026-12-04T00:00:00.000Z",
          completedAt: "2026-12-04T00:00:02.000Z",
          topicId: "workers-limits",
          error: "must not pass through"
        },
        recentRuns: [
          { status: "success", startedAt: "2026-12-04T00:00:00.000Z", completedAt: "2026-12-04T00:00:02.000Z", topicId: "workers-limits", resultCount: 1, modelId: "@cf/google/gemma-4-26b-a4b-it", reason: "must not pass through" },
          { status: "error", startedAt: "2026-12-03T18:00:00.000Z", completedAt: "2026-12-03T18:00:01.000Z", topicId: null, resultCount: 1, modelId: "@cf/google/gemma-4-26b-a4b-it" },
          { status: "fake", startedAt: "bad", completedAt: "bad" }
        ]
      });
    }
  });
  assert.equal(request.url, workerUrl + "/health");
  assert.equal(request.options.credentials, "omit");
  assert.equal(request.options.redirect, "error");
  assert.equal(health.lastRun.status, "success");
  assert.equal(health.lastRun.topicId, "workers-limits");
  assert.equal("error" in health.lastRun, false);
  assert.equal(health.recentRuns.length, 2);
  assert.equal(health.recentRuns[0].modelId, "@cf/google/gemma-4-26b-a4b-it");
  assert.equal(health.recentRuns[1].resultCount, 0);
  assert.equal("reason" in health.recentRuns[0], false);
});

test("rejects invalid Worker health envelopes and safely handles an empty run state", async () => {
  await assert.rejects(fetchPublicLearningHealth({
    workerUrl,
    fetchImpl: async () => response({ ok: false, service: "other", dataClass: "private" })
  }));
  const health = await fetchPublicLearningHealth({
    workerUrl,
    fetchImpl: async () => response({ ok: true, service: "alvis-public-learning", dataClass: "public-only", lastRun: null })
  });
  assert.equal(health.lastRun, null);
});


test("dashboard defaults to the verified deployed public-learning Worker", async () => {
  const html = await readFile(new URL("../index-integrated.html", import.meta.url), "utf8");
  assert.match(html, /value="https:\/\/alvis-public-learning\.dokodemodoa100\.workers\.dev"/);
  assert.match(html, /const DEFAULT_WORKER_URL = "https:\/\/alvis-public-learning\.dokodemodoa100\.workers\.dev"/);
  assert.match(html, /localStorage\.getItem\(URL_KEY\) \|\| DEFAULT_WORKER_URL/);
});

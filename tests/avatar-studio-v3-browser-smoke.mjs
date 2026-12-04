import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const previewUrl=process.env.ALVIS_PREVIEW_URL;
assert.ok(previewUrl,"ALVIS_PREVIEW_URL must point to this commit's Cloudflare Pages preview");
const url=new URL("tools/avatar-studio-v3.html",previewUrl).href;
const browser=await chromium.launch({headless:true,args:["--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const page=await browser.newPage({viewport:{width:1100,height:1000}});
page.setDefaultTimeout(60000);
const errors=[];
page.on("pageerror",e=>errors.push({message:e.message,stack:e.stack||""}));
page.on("requestfailed",r=>errors.push({request:r.url(),failure:r.failure()?.errorText||"request failed"}));
page.on("console",m=>{if(m.type()==="error")errors.push({console:m.text()})});
try{
 const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:120000});
 assert.ok(response?.ok(),"Avatar Studio v3 must return HTTP 200");
 await page.waitForFunction(()=>!!document.querySelector("#stage canvas")||!!document.querySelector("#status")?.textContent?.includes("読み込みエラー"),null,{timeout:30000}).catch(()=>{});
 if(!await page.locator("#stage canvas").count()) throw new Error("3D renderer did not create a canvas. URL="+url+" title="+await page.title()+" status="+await page.locator("#status").textContent()+" errors="+JSON.stringify(errors));
 await page.locator("#load").click();
 await page.waitForFunction(()=>document.querySelector("#status")?.textContent.includes("読み込み完了"),null,{timeout:120000});
 const report=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.());
 assert.ok(report,"v3 must expose its local diagnostic report for smoke testing");
 assert.ok(report.meshNames.length>0,"human mesh parts must be loaded");
 assert.ok(report.skinnedMeshes.length>0,"CC0 body GLB must contain skinned meshes");
 assert.equal(report.bound,0,"experimental shared-skeleton rebinding must remain disabled");
 assert.equal(report.unbound,0,"no attempted rebind should be reported during baseline isolation");
 assert.match(report.reason,/disabled for clean baseline/,"diagnostics must identify the clean-mesh isolation mode");
 const canvas=page.locator("#stage canvas");
 const gl=await canvas.evaluate(c=>c.getContext("webgl2")||c.getContext("webgl"));
 assert.ok(gl,"WebGL context must remain active");
 await page.waitForTimeout(500);
 await mkdir("artifacts",{recursive:true});
 await writeFile("artifacts/avatar-studio-v3-human-mesh.png",await canvas.screenshot());
 assert.deepEqual(errors,[],"Avatar Studio v3 must not throw runtime errors");
 console.log("PASS Avatar Studio v3 clean mesh baseline: "+JSON.stringify(report));
}finally{await browser.close();}

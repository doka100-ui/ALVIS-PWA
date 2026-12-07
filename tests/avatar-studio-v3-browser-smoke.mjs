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
page.on("response",r=>{if(r.status()>=400)errors.push({response:r.status(),url:r.url()})});
page.on("console",m=>{if(m.type()==="error")errors.push({console:m.text()})});
try{
 const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:120000});
 assert.ok(response?.ok(),"Avatar Studio v3 must return HTTP 200");
 await page.waitForFunction(()=>!!document.querySelector("#stage canvas")||!!document.querySelector("#status")?.textContent?.includes("読み込みエラー"),null,{timeout:30000}).catch(()=>{});
 if(!await page.locator("#stage canvas").count()) throw new Error("3D renderer did not create a canvas. URL="+url+" title="+await page.title()+" status="+await page.locator("#status").textContent()+" errors="+JSON.stringify(errors));
 await page.locator("#outfit").selectOption("tshirt");
 await page.locator("#load").click();
 try{await page.waitForFunction(()=>document.querySelector("#status")?.textContent.includes("読み込み完了")||document.querySelector("#status")?.textContent.includes("読み込みエラー"),null,{timeout:45000});}catch(e){throw new Error("Avatar GLB load stalled. status="+await page.locator("#status").textContent()+" errors="+JSON.stringify(errors)+" wait="+e.message)}
 const loadStatus=await page.locator("#status").textContent();
 if(!loadStatus.includes("読み込み完了"))throw new Error("Avatar GLB load failed. status="+loadStatus+" errors="+JSON.stringify(errors));
 const report=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.());
 assert.ok(report,"v3 must expose its local diagnostic report for smoke testing");
 assert.ok(report.meshNames.length>0,"human mesh parts must be loaded");
 assert.ok(report.skinnedMeshes.length>0,"CC0 body GLB must contain skinned meshes");
 assert.equal(report.localShapeMeshCount,report.skinnedMeshes.length,"regional silhouette deformation must cover every skinned body part");
 assert.ok(report.bound>0,"body submeshes must be rebound to the base body's skeleton");
 assert.equal(report.unbound,0,"every body skinned mesh must pass name and skin-index validation");
 assert.ok(Number.isInteger(report.bones)&&report.bones===53,"the authored humanoid rig must expose 53 bones");
 assert.equal(report.skinned,report.skinnedMeshes.length,"bound body-mesh count must match loaded meshes minus the base mesh");
 assert.ok(report.hairBindingReport?.bound>0,"hair must share the body's skeleton");
 assert.equal(report.hairBindingReport.bound,report.hairBindingReport.total,"every hair skinned mesh must use the shared body skeleton");
 assert.ok(report.outfitBindingReport?.bound>0,"clothing must share the body's skeleton");
 await page.waitForFunction(()=>window.__ALVIS_AVATAR_DEBUG__?.idleAnimation?.active===true,null,{timeout:5000});
 const idle=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.().idleAnimation);
 assert.ok(idle?.head,"procedural idle animation must attach to the imported head bone");
 assert.equal(report.outfitBindingReport.bound,report.outfitBindingReport.total,"every garment skinned mesh must use the shared body skeleton");
 assert.ok(report.morphWeights.gender_female>0,"female base morph must be active");
 assert.equal(report.morphWeights.gender_male,0,"male base morph must be inactive");
 assert.ok(report.morphWeights.weight_min>0,"slim body preset must activate weight_min");
 assert.ok(report.morphWeights.height_tall>0,"height preset must activate height_tall");
 assert.ok(report.morphWeights.proportions_ideal>0,"proportion preset must activate proportions_ideal");
 assert.equal(report.morphWeights.breast_cup_min,0,"breast shape must start from neutral baseline");
 assert.ok(report.localShapeMaxVertexDelta>0.0001,"target body preset must visibly deform base human-mesh vertices");
 assert.equal(report.localShapeValues.waist,-0.72,"slim waist target must be applied on initial load");
 const initialCamera=report.camera;
 assert.ok(initialCamera?.position?.length===3&&initialCamera?.target?.length===3,"camera framing must be available for reset regression checks");
 const weightSlider=page.locator("#bodyMorphs input[type=range]").nth(0);
 await weightSlider.evaluate(el=>{el.value="-0.55";el.dispatchEvent(new Event("input",{bubbles:true}))});
 const changed=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__.getReport());
 assert.ok(changed.morphWeights.weight_min>report.morphWeights.weight_min,"body slider must update the actual GLB morph influence");
 const waistSlider=page.locator("#bodyMorphs input[type=range]").nth(11);
 await waistSlider.evaluate(el=>{el.value="-0.85";el.dispatchEvent(new Event("input",{bubbles:true}))});
 const shaped=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__.getReport());
 assert.equal(shaped.localShapeValues.waist,-0.85,"waist slider must update local shape state");
 assert.ok(shaped.localShapeMaxVertexDelta>report.localShapeMaxVertexDelta,"waist slider must change actual geometry vertices");
 await waistSlider.evaluate(el=>{el.value="-0.72";el.dispatchEvent(new Event("input",{bubbles:true}))});
 await weightSlider.evaluate(el=>{el.value="-0.20";el.dispatchEvent(new Event("input",{bubbles:true}))});
 const beforeDisplayReset=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__.getReport());
 await page.locator("#faceView").click();
 await page.locator("#reset").click();
 const resetReport=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__.getReport());
 assert.equal(resetReport.bodyValues.weight,beforeDisplayReset.bodyValues.weight,"display reset must preserve the selected body weight");
 assert.equal(resetReport.localShapeValues.waist,beforeDisplayReset.localShapeValues.waist,"display reset must preserve the selected waist shape");
 assert.ok(resetReport.camera.position[2]>0.8,"display reset must return from face close-up to upper-body framing");
 await page.locator("#load").click();
 await page.waitForFunction(()=>document.querySelector("#status")?.textContent.includes("読み込み完了"),null,{timeout:45000});
 const reloadReport=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__.getReport());
 const cameraClose=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((value,index)=>Math.abs(value-b[index])<1e-6);
 assert.ok(cameraClose(reloadReport.camera.position,resetReport.camera.position),"repeated model loading must reproduce the same upper-body camera position");
 assert.ok(cameraClose(reloadReport.camera.target,resetReport.camera.target),"repeated model loading must reproduce the same upper-body camera target");
 assert.ok(Math.abs(reloadReport.camera.aspect-resetReport.camera.aspect)<1e-6,"repeated model loading must reproduce the same camera aspect");
 const canvas=page.locator("#stage canvas");
 const gl=await canvas.evaluate(c=>c.getContext("webgl2")||c.getContext("webgl"));
 assert.ok(gl,"WebGL context must remain active");
 await page.waitForTimeout(500);
 await mkdir("artifacts",{recursive:true});
 // Capture the initial camera composition before any view button is pressed.
 await writeFile("artifacts/avatar-studio-v3-upper-body-default.png",await canvas.screenshot());
 // Keep garment and body-only captures side by side to diagnose fit without
 // confusing missing clothing with a renderer or body-mesh failure.
 await page.locator("#outfit").selectOption("none");
 await page.waitForFunction(()=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.().geometryBounds?.outfitMeshes?.length===0,null,{timeout:15000});
 await writeFile("artifacts/avatar-studio-v3-body-no-outfit.png",await canvas.screenshot());
 await page.locator("#outfit").selectOption("tshirt");
 await page.waitForFunction(()=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.().geometryBounds?.outfitMeshes?.length>0,null,{timeout:15000});
 await page.waitForTimeout(250);
 await page.locator("#frontView").click();
 await writeFile("artifacts/avatar-studio-v3-white-top-front.png",await canvas.screenshot());
 for (const garment of ["shirt","dress","tshirt"]) {
  await page.locator("#outfit").selectOption(garment);
  await page.waitForFunction(garment=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.().geometryBounds?.outfitMeshes?.length>0,garment,{timeout:15000});
  await page.waitForTimeout(250);
  await writeFile("artifacts/avatar-studio-v3-garment-"+garment+".png",await canvas.screenshot());
 }
 await page.locator("#outfit").selectOption("tshirt");
 await page.waitForFunction(()=>window.__ALVIS_AVATAR_DEBUG__?.getReport?.().geometryBounds?.outfitMeshes?.length>0,null,{timeout:15000});
 // Capture the actual v3 face at reference angles. Legacy v2 screenshots are
 // separate artifacts and must never be used as evidence for v3 appearance.
 await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.setFaceCloseup?.(0));
 await page.waitForTimeout(350);
 await writeFile("artifacts/avatar-studio-v3-face-front.png",await canvas.screenshot());
 await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.setFaceCloseup?.(Math.PI/2));
 await page.waitForTimeout(350);
 await writeFile("artifacts/avatar-studio-v3-face-profile.png",await canvas.screenshot());
 // Compare hair assets in a close face framing so hairline, side part,
 // cheek coverage and jaw-length silhouette are visible at useful scale.
 for (const style of ["bob01","bob02","short02","short04","long01"]) {
  await page.locator("#hair").selectOption(style);
  await page.waitForFunction(style=>window.__ALVIS_AVATAR_DEBUG__?.hairStyle===style,style,{timeout:45000});
  await page.waitForTimeout(350);
  await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.setFaceCloseup?.(0));
  await writeFile("artifacts/avatar-studio-v3-hair-"+style+".png",await canvas.screenshot());
 }
 // The side-part bob is the intended 18-go default. Capture it from all
 // reference angles so fringe, crown coverage and jaw-length silhouette can be judged.
 await page.locator("#hair").selectOption("bob01");
 await page.waitForFunction(()=>window.__ALVIS_AVATAR_DEBUG__?.hairStyle==="bob01",null,{timeout:45000});
 await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.setFaceCloseup?.(0));
 await page.waitForTimeout(300);
 await writeFile("artifacts/avatar-studio-v3-hair-bob01-front.png",await canvas.screenshot());
 await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.setFaceCloseup?.(Math.PI/4));
 await page.waitForTimeout(300);
 await writeFile("artifacts/avatar-studio-v3-hair-bob01-three-quarter.png",await canvas.screenshot());
 await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__?.setFaceCloseup?.(Math.PI/2));
 await page.waitForTimeout(300);
 await writeFile("artifacts/avatar-studio-v3-hair-bob01-profile.png",await canvas.screenshot());
 await page.locator("#backView").click();
 await page.waitForTimeout(300);
 await writeFile("artifacts/avatar-studio-v3-hair-bob01-back.png",await canvas.screenshot());
 await page.locator("#hair").selectOption("long01");
 await page.waitForFunction(()=>window.__ALVIS_AVATAR_DEBUG__?.hairStyle==="long01",null,{timeout:45000});
 await page.waitForTimeout(350);
 await page.locator("#frontView").click();
 await writeFile("artifacts/avatar-studio-v3-human-mesh.png",await canvas.screenshot());
 const finalReport=await page.evaluate(()=>window.__ALVIS_AVATAR_DEBUG__.getReport());
 await writeFile("artifacts/avatar-studio-v3-geometry-report.json",JSON.stringify(finalReport,null,2));
 // Preserve visual evidence even when the outfit asset is missing or malformed.
 assert.ok(finalReport.geometryBounds?.outfitMeshes?.length>0,"the intended white top must load in the v3 visual smoke");
 assert.ok(finalReport.geometryBounds?.body&&finalReport.geometryBounds?.hair,"body and hair world-space bounds must be captured for fit diagnosis");
 assert.deepEqual(errors,[],"Avatar Studio v3 must not throw runtime errors");
 console.log("PASS Avatar Studio v3 mesh baseline + shared-skeleton binding + live morph influence + local vertex deformation: "+JSON.stringify({report,afterSlider:changed.morphWeights,afterLocalShape:shaped.localShapeMaxVertexDelta}));
}finally{await browser.close();}

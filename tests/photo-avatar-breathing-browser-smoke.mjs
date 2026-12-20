import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const previewUrl=process.env.ALVIS_PREVIEW_URL;
assert.ok(previewUrl,"ALVIS_PREVIEW_URL must point to the deployed development build");
const avatarUrl=new URL("tools/avatar-main-v1.html",previewUrl).href;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640">
<defs>
 <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
  <path d="M8 0H0V8" fill="none" stroke="#243f65" stroke-width="1.6"/>
  <circle cx="4" cy="4" r="1.5" fill="#f4c56b"/>
 </pattern>
 <linearGradient id="bg" x2="1" y2="1"><stop stop-color="#d8e8f4"/><stop offset="1" stop-color="#7896b5"/></linearGradient>
</defs>
<rect width="480" height="640" fill="url(#bg)"/>
<rect width="480" height="640" fill="url(#grid)"/>
<path d="M70 640Q95 380 240 360Q385 380 410 640Z" fill="#e4b9a3"/>
<path d="M120 640Q145 430 240 410Q335 430 360 640Z" fill="#f1d0bd"/>
<path d="M180 430Q240 470 300 430" fill="none" stroke="#9d6256" stroke-width="5"/>
<rect width="480" height="640" fill="url(#grid)" opacity=".42"/>
<path d="M150 500H330M150 540H330M150 580H330" stroke="#8c594d" stroke-width="3" opacity=".65"/>
</svg>`;

async function pixels(page){
 return page.evaluate(()=>{
  const canvas=document.querySelector("#avatarCanvas"),context=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const region=(x,y,rw,rh)=>Array.from(context.getImageData(Math.round(w*x),Math.round(h*y),Math.max(1,Math.round(w*rw)),Math.max(1,Math.round(h*rh))).data);
  return {inside:region(.575,.615,.09,.09),outside:region(.025,.025,.025,.025)};
 });
}
async function exercise(browserType,label){
 const browser=await browserType.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1100,height:900},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 try{
  const response=await page.goto(avatarUrl,{waitUntil:"domcontentloaded",timeout:60000});
  assert.ok(response?.ok(),label+" photo avatar page must load");
  await page.locator("#slot-base .upload").waitFor({state:"visible",timeout:30000});
  await page.locator("#slot-base .upload").click();
  await page.locator("#filePicker").setInputFiles({name:"breathing-test.svg",mimeType:"image/svg+xml",buffer:Buffer.from(svg)});
  await page.waitForFunction(()=>document.querySelector("#statusText")?.textContent.includes("写真を読み込みました"),null,{timeout:30000});
  await page.locator("#rangeToggle").click();
  await page.locator("#rangeToolEllipse").click();
  const bounds=await page.locator("#selectionCanvas").boundingBox();
  assert.ok(bounds&&bounds.width>100&&bounds.height>100,label+" selection canvas must have a real measured size");
  await page.mouse.move(bounds.x+bounds.width*.34,bounds.y+bounds.height*.52);
  await page.mouse.down();
  await page.mouse.move(bounds.x+bounds.width*.68,bounds.y+bounds.height*.80,{steps:10});
  await page.mouse.up();
  await page.waitForTimeout(100);
  await page.locator("#rangeToggle").click();
  await page.locator("#breathSpeed").evaluate(el=>{el.value="10";el.dispatchEvent(new Event("input",{bubbles:true}));});
  const before=await pixels(page);
  await page.locator("#breathToggle").click();
  await page.waitForFunction(base=>{
   const canvas=document.querySelector("#avatarCanvas"),context=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
   const current=Array.from(context.getImageData(Math.round(w*.575),Math.round(h*.615),Math.max(1,Math.round(w*.09)),Math.max(1,Math.round(h*.09))).data);
   let difference=0;for(let i=0;i<current.length;i++)difference+=Math.abs(current[i]-base.inside[i]);
   return difference>100;
  },before,{timeout:10000});
  await page.waitForTimeout(100);
  const after=await pixels(page);
  assert.deepEqual(after.outside,before.outside,label+" pixels outside the selected region must remain unchanged");
  assert.ok(after.inside.some((value,index)=>value!==before.inside[index]),label+" selected pixels must animate");
  assert.equal(await page.locator("#breathToggle").getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator("#selectionCanvas").evaluate(el=>getComputedStyle(el).opacity),"0",label+" selection tint must hide during breathing preview");
  assert.deepEqual(errors,[],label+" photo avatar must not emit runtime errors");
  console.log("PASS",label,"selected region animates while distant background pixels remain identical");
 }finally{
  await context.close();
  await browser.close();
 }
}
await exercise(chromium,"Chromium");
await exercise(webkit,"WebKit");

import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const previewUrl=process.env.ALVIS_PREVIEW_URL;
assert.ok(previewUrl,"ALVIS_PREVIEW_URL must point to the deployed development build");
const avatarUrl=new URL("tools/avatar-main-v1.html?mode=studio",previewUrl).href;


async function pixels(page){
 return page.evaluate(()=>{
  const canvas=document.querySelector("#avatarCanvas"),context=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const region=(x,y,rw,rh)=>Array.from(context.getImageData(Math.round(w*x),Math.round(h*y),Math.max(1,Math.round(w*rw)),Math.max(1,Math.round(h*rh))).data);
  return {inside:region(.48,.61,.10,.10),outside:region(.025,.025,.025,.025)};
 });
}
async function exercise(browserType,label){
 const browser=await browserType.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1100,height:900},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];
 const consoleErrors=[];
 page.on("pageerror",error=>errors.push(error.message));
 page.on("console",message=>{if(message.type()==="error")consoleErrors.push(message.text());});
 try{
  const response=await page.goto(avatarUrl,{waitUntil:"domcontentloaded",timeout:60000});
  assert.ok(response?.ok(),label+" photo avatar page must load");
  await page.locator("#slot-base .upload").waitFor({state:"visible",timeout:30000});
  await page.locator("#slot-base .upload").click();
  const pngDataUrl=await page.evaluate(()=>{
   const image=document.createElement("canvas");image.width=480;image.height=640;
   const draw=image.getContext("2d");
   const gradient=draw.createLinearGradient(0,0,480,640);gradient.addColorStop(0,"#d8e8f4");gradient.addColorStop(1,"#7896b5");
   draw.fillStyle=gradient;draw.fillRect(0,0,480,640);
   draw.strokeStyle="#243f65";draw.lineWidth=1.6;
   for(let x=0;x<=480;x+=8){draw.beginPath();draw.moveTo(x,0);draw.lineTo(x,640);draw.stroke();}
   for(let y=0;y<=640;y+=8){draw.beginPath();draw.moveTo(0,y);draw.lineTo(480,y);draw.stroke();}
   draw.fillStyle="#e4b9a3";draw.beginPath();draw.moveTo(70,640);draw.quadraticCurveTo(95,380,240,360);draw.quadraticCurveTo(385,380,410,640);draw.closePath();draw.fill();
   draw.fillStyle="#f1d0bd";draw.beginPath();draw.moveTo(120,640);draw.quadraticCurveTo(145,430,240,410);draw.quadraticCurveTo(335,430,360,640);draw.closePath();draw.fill();
   draw.strokeStyle="#9d6256";draw.lineWidth=5;draw.beginPath();draw.moveTo(180,430);draw.quadraticCurveTo(240,470,300,430);draw.stroke();
   draw.strokeStyle="#8c594d";draw.lineWidth=3;for(const y of [500,540,580]){draw.beginPath();draw.moveTo(150,y);draw.lineTo(330,y);draw.stroke();}
   return image.toDataURL("image/png");
  });
  await page.locator("#filePicker").setInputFiles({name:"breathing-test.png",mimeType:"image/png",buffer:Buffer.from(pngDataUrl.split(",")[1],"base64")});
  try {
    await page.waitForFunction(()=>document.querySelector("#statusText")?.textContent.includes("写真を読み込みました"),null,{timeout:30000});
    await page.reload({waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.querySelector("#slot-base")?.classList.contains("has") && document.querySelector("#avatarCanvas")?.width>100,null,{timeout:15000});
  } catch (error) {
    const state = await page.evaluate(() => {
      const file = document.querySelector("#filePicker")?.files?.[0];
      return {
        status: document.querySelector("#statusText")?.textContent,
        file: file ? {name:file.name,type:file.type,size:file.size} : null,
        slotClass: document.querySelector("#slot-base")?.className,
        slotThumb: !!document.querySelector("#thumb-base img"),
        canvas: {width:document.querySelector("#avatarCanvas")?.width,height:document.querySelector("#avatarCanvas")?.height}
      };
    });
    throw new Error(label + " photo upload did not complete: " + JSON.stringify({state,errors,consoleErrors}) + "; " + error.message);
  }
  await page.locator("#rangeToggle").click();
  await page.waitForFunction(()=>document.querySelector("#rangeToggle")?.getAttribute("aria-pressed")==="true",null,{timeout:3000});
  const rangeLayer=await page.locator("#selectionCanvas").evaluate(el=>({className:el.className,pointerEvents:getComputedStyle(el).pointerEvents}));
  assert.ok(rangeLayer.className.includes("range-active")&&rangeLayer.pointerEvents==="auto",label+" range selection must enable pointer input");
  await page.locator("#rangeToolEllipse").click();
  await page.locator("#selectionCanvas").scrollIntoViewIfNeeded();
  const bounds=await page.locator("#selectionCanvas").boundingBox();
  assert.ok(bounds&&bounds.width>100&&bounds.height>100,label+" selection canvas must have a real measured size");
  await page.mouse.move(bounds.x+bounds.width*.34,bounds.y+bounds.height*.52);
  await page.mouse.down();
  await page.mouse.move(bounds.x+bounds.width*.68,bounds.y+bounds.height*.80,{steps:10});
  await page.mouse.up();
  await page.waitForFunction(()=>{
    const canvas=document.querySelector("#selectionCanvas"),context=canvas?.getContext("2d");
    if(!canvas||!context)return false;
    const data=context.getImageData(0,0,canvas.width,canvas.height).data;
    for(let i=3;i<data.length;i+=4)if(data[i]>0)return true;
    return false;
  },null,{timeout:3000});
  await page.waitForTimeout(100);
  await page.locator("#rangeToggle").click();
  try {
    await page.waitForFunction(()=>document.querySelector("#breathToggle")?.getAttribute("aria-pressed")==="true",null,{timeout:5000});
  } catch (error) {
    const state = await page.evaluate(() => {
      const canvas = document.querySelector("#selectionCanvas");
      const context = canvas?.getContext("2d");
      let paintedPixels = 0;
      if (canvas && context) {
        const data = context.getImageData(0,0,canvas.width,canvas.height).data;
        for (let i=3;i<data.length;i+=4) if (data[i] > 0) paintedPixels++;
      }
      return {
        breathPressed: document.querySelector("#breathToggle")?.getAttribute("aria-pressed"),
        breathStatus: document.querySelector("#breathStatus")?.textContent,
        rangePressed: document.querySelector("#rangeToggle")?.getAttribute("aria-pressed"),
        rangeStatus: document.querySelector("#rangeStatus")?.textContent,
        selectionClass: canvas?.className,
        paintedPixels,
        canvasWidth: canvas?.width,
        canvasHeight: canvas?.height,
        photoStatus: document.querySelector("#statusText")?.textContent
      };
    });
    throw new Error(label + " breathing did not auto-start: " + JSON.stringify(state) + "; " + error.message);
  }
  await page.locator("#breathSpeed").evaluate(el=>{el.value="10";el.dispatchEvent(new Event("input",{bubbles:true}));});
  await page.locator("#breathStrength").evaluate(el=>{el.value="100";el.dispatchEvent(new Event("input",{bubbles:true}));});
  const before=await pixels(page);
  await page.waitForFunction(()=>document.querySelector("#breathToggle")?.getAttribute("aria-pressed")==="true",null,{timeout:3000});
  await page.waitForFunction(base=>{
   const canvas=document.querySelector("#avatarCanvas"),context=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
   const current=Array.from(context.getImageData(Math.round(w*.48),Math.round(h*.61),Math.max(1,Math.round(w*.10)),Math.max(1,Math.round(h*.10))).data);
   let difference=0;for(let i=0;i<current.length;i++)difference+=Math.abs(current[i]-base.inside[i]);
   return difference>5;
  },before,{timeout:12000});
  await page.waitForTimeout(100);
  const after=await pixels(page);
  assert.deepEqual(after.outside,before.outside,label+" pixels outside the selected region must remain unchanged");
  assert.ok(after.inside.some((value,index)=>value!==before.inside[index]),label+" selected pixels must animate");
  assert.equal(await page.locator("#breathToggle").getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator("#selectionCanvas").evaluate(el=>getComputedStyle(el).opacity),"0",label+" selection tint must hide during breathing preview");
  assert.deepEqual(errors,[],label+" photo avatar must not emit runtime errors");
  const backLink=page.locator("#backAlvis");
  await backLink.waitFor({state:"visible",timeout:10000});
  assert.equal(await backLink.getAttribute("href"),"../index-integrated.html",label+" Studio return link must target the ALVIS dashboard");
  await Promise.all([
    page.waitForURL(url=>url.pathname.endsWith("/index-integrated.html")||url.pathname.endsWith("/index-integrated"),{timeout:15000}),
    backLink.click()
  ]);
  assert.ok(/\/index-integrated(?:\.html)?$/.test(new URL(page.url()).pathname),label+" Studio return link must navigate to the ALVIS dashboard");
  const embeddedUrl=new URL("tools/avatar-main-v1.html?mode=embedded",previewUrl).href;
  const embeddedResponse=await page.goto(embeddedUrl,{waitUntil:"domcontentloaded",timeout:60000});
  assert.ok(embeddedResponse?.ok(),label+" embedded photo avatar page must load");
  await page.locator(".slots").waitFor({state:"attached",timeout:10000});
  assert.equal(await page.locator(".slots").evaluate(el=>getComputedStyle(el).display),"none",label+" embedded avatar must keep Studio-only photo registration controls hidden");
  console.log("PASS",label,"Studio return link navigates to ALVIS; embedded mode hides Studio-only photo registration; selected region animates while background stays fixed");
 }finally{
  await context.close();
  await browser.close();
 }
}
await exercise(chromium,"Chromium");
await exercise(webkit,"WebKit");

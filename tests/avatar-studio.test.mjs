import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
const html = await readFile(new URL("../tools/avatar-studio.html", import.meta.url), "utf8");
const photoAvatarHtml = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
const check = (name, value) => { assert.ok(value, name); console.log("PASS", name); };
check("photo avatar does not reject iOS Photos selections based on missing or generic MIME metadata", photoAvatarHtml.includes("Validate by decoding the selected bytes") && !photoAvatarHtml.includes("f.type.startsWith('image/')") && !photoAvatarHtml.includes("画像ファイルとして認識できません"));
check("iOS photo picker requests browser-compatible JPEG, PNG and WebP representations", photoAvatarHtml.includes('accept="image/jpeg,image/png,image/webp"'));
check("photo import failure exposes file metadata and the actual decoding or storage error", photoAvatarHtml.includes("ファイル名：") && photoAvatarHtml.includes("容量：") && photoAvatarHtml.includes("読み込み失敗："));
check("standalone mobile page is present", html.includes('<meta name="viewport"'));
check("photo avatar canvas backing store follows the measured preview size and device pixel ratio", photoAvatarHtml.includes("viewWidth=Math.max(1,rect.width);viewHeight=Math.max(1,rect.height)") && photoAvatarHtml.includes("pixelWidth=Math.max(1,Math.round(viewWidth*renderDpr))") && photoAvatarHtml.includes("ctx.setTransform(renderDpr,0,0,renderDpr,0,0)"));
check("photo avatar base image and facial masks render in the same preview coordinate system", photoAvatarHtml.includes("ctx.drawImage(base,0,0,w,h)") && photoAvatarHtml.includes("const w=viewWidth,h=viewHeight") && photoAvatarHtml.includes("maskCtx.drawImage(im,0,0,w,h)") && photoAvatarHtml.includes("drawMasked(images.get(active),w*cfg.mouthX/100,h*cfg.mouthY/100"));
check("photo avatar recalculates canvas size when the embedded page becomes visible", photoAvatarHtml.includes("window.addEventListener('pageshow',()=>requestAnimationFrame(resizeCanvas))") && photoAvatarHtml.includes("else{requestAnimationFrame(resizeCanvas);if(speechSynthesis.paused)speechSynthesis.resume();}"));
check("Three.js is used for a real WebGL scene", html.includes("new THREE.WebGLRenderer") && html.includes("new THREE.Scene"));
check("touch orbit controls are enabled", html.includes("OrbitControls") && html.includes("controls.enableDamping=true"));
check("six face-shape controls are present", ["faceWidth","faceLength","eyeSize","eyeSpacing","noseSize","mouthSize"].every(id => html.includes('id="'+id+'"')));
check("horizontal and vertical gaze controls drive both complete iris assemblies and reset to center", ['id="gazeHorizontal"','id="gazeVertical"','"gazeHorizontal","gazeVertical"','gazeHorizontal:0,gazeVertical:0','["iris-assembly-left","iris-assembly-right"]','group.traverse(eye=>{if(!eye.isMesh||!eye.morphTargetInfluences)return;','eye.morphTargetInfluences[0]=Math.max(0,values.gazeVertical)','eye.morphTargetInfluences[1]=Math.max(0,-values.gazeVertical)','eye.morphTargetInfluences[2]=Math.max(0,-values.gazeHorizontal)','eye.morphTargetInfluences[3]=Math.max(0,values.gazeHorizontal)'].every(fragment=>html.includes(fragment)));
check("blink and smile preview controls are present", ["blink","smile"].every(id => html.includes('id="'+id+'"')));
check("iris and pupil gaze morphs define all four VRM look directions with scale-compensated offsets", html.includes("function addEyeGazeMorphTargets(mesh)") && html.includes('["lookUp",0,dy],["lookDown",0,-dy],["lookLeft",-dx,0],["lookRight",dx,0]') && html.includes("const dx=.018/Math.max(mesh.scale.x,.001),dy=.018/Math.max(mesh.scale.y,.001)") && html.includes('mesh.morphTargetDictionary={lookUp:0,lookDown:1,lookLeft:2,lookRight:3}'));
check("iris assembly groups the iris, pupil, border, radial fibers and catchlight under one gaze transform", ['name=side<0?"iris-assembly-left":"iris-assembly-right"','name=side<0?"iris-left":"iris-right"','name=side<0?"pupil-left":"pupil-right"','name=side<0?"iris-border-left":"iris-border-right"','name=(side<0?"iris-fiber-left-":"iris-fiber-right-")+ray','name=side<0?"eye-glint-left":"eye-glint-right"','gazeGroup.traverse(object=>{if(object.isMesh)addEyeGazeMorphTargets(object);})'].every(fragment=>html.includes(fragment)));
check("VRM 1.0 export requires all four look expression binds", html.includes('"lookUp","lookDown","lookLeft","lookRight"') && html.includes('if(!expressions.preset[required])throw new Error("VRM表情モーフが不足しています: "+required)'));

check("blink controls independent eyelid meshes", html.includes('name=side<0?"eyelid-left":"eyelid-right"') && html.includes("leftLid.morphTargetInfluences[0]=values.blink") && html.includes("rightLid.morphTargetInfluences[0]=values.blink"));
check("eyelids contain exported blink and side-specific morph targets", html.includes('lidGeometry.userData.targetNames=["blink",side<0?"blinkLeft":"blinkRight"]') && html.includes("lidGeometry.morphAttributes.position=[closedAttribute,new THREE.Float32BufferAttribute(lidClosedPositions.slice(),3)]") && html.includes("lidSegmentsX=24,lidSegmentsY=8"));
check("upper lip contains five named expression morph targets", html.includes('lipGeometry.userData.targetNames=["happy","sad","angry","surprised","relaxed"]') && html.includes("lipGeometry.morphAttributes.position=lipTargets"));
check("smile preview drives the happy morph target", html.includes("upperLip.morphTargetInfluences[0]=values.smile"));
check("GLB morph targets have explicit semantic names", html.includes("lid.morphTargetDictionary={blink:0,[sideBlink]:1}") && html.includes("upperLip.morphTargetDictionary={happy:0,sad:1,angry:2,surprised:3,relaxed:4}"));
check("five named mouth expression targets are exported", html.includes('upperLip.morphTargetDictionary={happy:0,sad:1,angry:2,surprised:3,relaxed:4}') && html.includes('id="smile"') && ["sad","angry","surprised","relaxed"].every(name=>html.includes('id="'+name+'"')));
check("eyebrows have named angry sad and surprised morph targets", html.includes("addBrowMorphTargets(brow,side)") && html.includes("mesh.updateMorphTargets()") && html.includes('mesh.morphTargetDictionary={angry:0,sad:1,surprised:2}'));
check("mouth interior exports all five VRM vowel visemes", html.includes('mouthInterior.morphTargetDictionary={aa:0,ih:1,ou:2,ee:3,oh:4}') && ["aa","ih","ou","ee","oh"].every(name=>html.includes('id="'+name+'"')));
check("lip and mouth-interior morph target name counts match their geometry targets", html.includes('lipGeometry.userData.targetNames=["happy","sad","angry","surprised","relaxed"]') && html.includes("mouthInteriorGeometry.userData.targetNames=Object.keys(visemeScales)"));
check("all five vowel sliders are included in rebuild state", html.includes('"surprised","relaxed","aa","ih","ou","ee","oh"];') && html.includes("mouthInterior.morphTargetInfluences[index]=values[name]"));
check("viseme preview sliders drive the mouth interior targets", html.includes('mouthInterior.morphTargetInfluences[index]=values[name]') && html.includes('name="mouth-viseme-interior"'));
check("lower lip has matching five vowel morph targets", html.includes('lowerLip.morphTargetDictionary={aa:0,ih:1,ou:2,ee:3,oh:4}') && html.includes('lowerLip.morphTargetInfluences[index]=values[name]'));
check("lower lip target metadata has exactly five vowel names", html.includes('lowerLipGeometry.userData.targetNames=["aa","ih","ou","ee","oh"]') && html.includes("lowerLipGeometry.morphAttributes.position=lowerLipTargets"));
check("expression sliders also drive eyebrow shape targets", html.includes('brow.morphTargetInfluences[0]=values.angry') && html.includes('brow.morphTargetInfluences[1]=values.sad') && html.includes('brow.morphTargetInfluences[2]=values.surprised'));
check("expression sliders drive independent morph influences", ["values.smile","values.sad","values.angry","values.surprised","values.relaxed"].every(value=>html.includes("upperLip.morphTargetInfluences") && html.includes(value)));
check("render loop fully pauses while the page is hidden", html.includes("cancelAnimationFrame(frameId)") && html.includes("setRenderActive(document.visibilityState===\"visible\")"));
check("GLB export is implemented", html.includes("GLTFExporter") && html.includes("parseAsync(root") && html.includes('type:"model/gltf-binary"'));
check("VRM export warns above 75k triangles but only blocks at the interim 100k safety ceiling", html.includes("const MOBILE_TRIANGLE_WARNING=75000") && html.includes("const INTERIM_TRIANGLE_HARD_LIMIT=100000") && html.includes("triangleCount>=INTERIM_TRIANGLE_HARD_LIMIT") && html.includes("triangleCount>=MOBILE_TRIANGLE_WARNING") && html.includes("実機iPad/iPhoneでの負荷確認が必要"));
const avatarSpec = await readFile(new URL("../docs/ALVIS_SPEC.md", import.meta.url), "utf8");
check("avatar specification keeps 75k as a warning and 100k as the interim hard ceiling", avatarSpec.includes("75,000 trianglesはモバイル実機プロファイルの警告目安") && avatarSpec.includes("暫定hard ceilingは100,000 triangles") && !avatarSpec.includes("三角形数を75,000未満に制限する"));
check("no image upload or remote inference endpoint is present", !/FormData|XMLHttpRequest|fetch\s*\(|https?:\/\/[^"'\s]+\/(?:api|upload|generate)/i.test(html));
const vendorPaths = ["../tools/vendor/three.core.js","../tools/vendor/three.module.js","../tools/vendor/controls/OrbitControls.js","../tools/vendor/exporters/GLTFExporter.js","../tools/vendor/THREE-LICENSE.txt"];
const vendorContents = await Promise.all(vendorPaths.map(path => readFile(new URL(path, import.meta.url), "utf8")));
check("Three.js modules are vendored locally with license", vendorContents.slice(0,4).every(content => content.length > 10000) && vendorContents[4].includes("MIT License"));
check("Avatar Studio import map has no external CDN dependency", html.includes('"three":"./vendor/three.module.js"') && html.includes('"three/addons/":"./vendor/"') && !html.includes("cdn.jsdelivr.net"));
check("face rebuild disposes replaced geometries", html.includes("o.geometry.dispose()"));
const faceBuilder = html.slice(html.indexOf("function makeFace()"), html.indexOf("makeFace();"));
check("shared eye and brow materials are declared", html.includes("eyeGlint=mat(0xffffff,.2)") && html.includes("browMat=mat(0xa38a76,.82)"));
check("ears include named helix, antihelix, concha and tragus anatomy", ["ear-helix-left","ear-helix-right","ear-antihelix-left","ear-antihelix-right","ear-concha-left","ear-concha-right","ear-tragus-left","ear-tragus-right"].every(name=>html.includes(name)));
check("hair PBR textures are assigned only after both materials are initialized", html.indexOf("const skinShade=mat")>=0 && html.indexOf("hair.map=hairTextures.color")>html.indexOf("const skinShade=mat") && html.indexOf("hairLight.roughnessMap=hairTextures.roughness")>html.indexOf("const skinShade=mat"));
check("blonde hair receives deterministic local fiber color and roughness textures", html.includes("function makeHairTextures()") && html.includes("size=256,colorCanvas") && html.includes("hairTextures=makeHairTextures()") && html.includes("hair.map=hairTextures.color") && html.includes("hair.roughnessMap=hairTextures.roughness") && html.includes("hairLight.map=hairTextures.color"));
check("blonde hair uses subtle anisotropic fiber highlights", html.includes("anisotropy:.22") && html.includes("anisotropy:.26") && html.includes("anisotropyRotation:.12"));
check("blonde bob uses subtle physical sheen and clearcoat materials", html.includes("hair=new THREE.MeshPhysicalMaterial") && html.includes("sheen:.14") && html.includes("sheen:.18") && html.includes("sheenRoughness:.68") && html.includes("clearcoat:.06") && html.includes("hairLight=new THREE.MeshPhysicalMaterial"));
check("sclera iris and pupil use layered physical eye-surface materials", html.includes("sclera=new THREE.MeshPhysicalMaterial") && html.includes("clearcoat:.24") && html.includes("iris=new THREE.MeshPhysicalMaterial") && html.includes("clearcoat:.72") && html.includes("pupil=new THREE.MeshPhysicalMaterial") && html.includes("clearcoat:.82") && html.includes("almondEye(eyesGroup,sclera"));
check("upper eyelid crease and inner/outer eye corners are modeled on both sides", ["upper-eyelid-crease-left","upper-eyelid-crease-right","eye-inner-canthus-left","eye-inner-canthus-right","eye-outer-canthus-left","eye-outer-canthus-right"].every(name=>html.includes(name)));
check("subtle lower eyelid waterlines are modeled symmetrically", ["lower-eyelid-waterline-left","lower-eyelid-waterline-right"].every(name=>html.includes(name)));
check("facial features use independent transform groups", ["facial-eyes","facial-nose","facial-mouth"].every(name => html.includes('name="'+name+'"')));
check("face controls modify only their intended feature groups", html.includes('getObjectByName("facial-eyes")') && html.includes('getObjectByName("facial-nose")') && html.includes('getObjectByName("facial-mouth")'));
check("bob hairstyle has a distinct reduced rear volume and a raised hairline scalp cap", html.includes('name="hair-rear-bob"') && html.includes("hair,[0,-.18,-.28],[.55,.72,.22],48") && html.includes('name="hair-crown"') && html.includes("function makeScalpCapGeometry()") && html.includes("const hairlineY=.42+.12*Math.abs(xUnit)+.04*xUnit") && html.includes("const maxPhi=THREE.MathUtils.lerp(sideBackPhi,frontPhi,front*front)") && html.includes("cap.scale.set(.94,1.16,.68)"));
check("crown hair has layered swept ribbons instead of a bare smooth cap", (html.match(/hairRibbon\(fringe,/g)||[]).length>=6 && html.includes(".045,hair") && html.includes(".035,hair"));
check("36 crown fibers follow the scalp-cap surface and curved hairline", html.includes("const scalpFlowCount=36") && html.includes("const maxPhi=THREE.MathUtils.lerp(1.62,frontPhi,front*front)*.965") && html.includes('fiber.name="hair-scalp-flow-"+strand') && html.includes("Math.sin(flowTheta)*Math.sin(phi)*.68"));
check("scalp cap has dense directional hair relief and a softly irregular bob edge", html.includes("const rows=80,segments=160") && html.includes("const edgeWave=.010*Math.sin(theta*17+.4*Math.sin(theta*3))") && html.includes("const flowPhase=theta*42+v*5+Math.sin(theta*2)*1.4") && html.includes("const relief=(.0028*Math.cos(flowPhase)+.0011*Math.cos(flowPhase*2))*Math.max(.22,ring)"));
check("blonde hair base is toned down from ivory to a warmer natural blonde", html.includes("color:0xd7bd91,roughness:.58") && html.includes("color:0xe8d2a9,roughness:.52"));
check("swept bob includes broad tapered ribbon geometry for front and crown hair flow", html.includes("function hairRibbon(parent,points,halfWidth,material)") && html.includes("hairRibbon(fringe,") && html.includes(".10,hairLight") && html.includes(".06,hairLight") && html.includes("hairRibbon(lock,"));
check("swept fringe is a strand group rather than a bulky forehead ellipsoid", (html.match(/curve\(faceGroup,/g)||[]).length >= 6 && html.includes('fringe.name="hair-swept-fringe"') && !html.includes('ell(faceGroup,hairLight,[-.18,.72,.49]'));
check("front fill light softens the sculpted nose and eye-socket shading", html.includes("const faceFill=new THREE.DirectionalLight(0xfff0e8,1.2)") && html.includes("faceFill.position.set(0,1,6)"));
check("side bob locks are grouped flowing strands instead of solid oval plates", html.includes('const lock=new THREE.Group();lock.name=side<0?"hair-side-left":"hair-side-right"') && html.includes("taperedCurve(lock,") && !html.includes('ell(faceGroup,hair,[side*.77,-.03,-.13]'));
check("three layered face-framing fringe ribbons are generated and named", html.includes('name="hair-face-framing-fringe-"+strand') && html.includes('strand<3') && html.includes('],.014,strand===1?hairLight:hair'));
check("side hair has independent left/right locks", html.includes('name=side<0?"hair-side-left":"hair-side-right"'));
check("necklace pendant and barcode-style neck details are modeled", html.includes('name="necklace-pendant"') && html.includes('name="neck-mark-"+index'));
check("jaw and cheek profile receives refined continuous-surface sculpting", html.includes("const widthProfile=[[-.98,.32]") && html.includes("[-.90,.64],[-.76,.77],[-.58,.85]") && html.includes("skull.scale.set(.90,1.04,.72)") && html.includes("const cheek=1+.018") && html.includes("const cheekbone=.048") && html.includes("const chin=.036") && html.includes("function makeContinuousHeadGeometry()"));
const moduleScript = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].at(-1)?.[1];
assert.ok(moduleScript, "module script exists");
const syntax = spawnSync(process.execPath, ["--check", "--input-type=module"], { input: moduleScript, encoding: "utf8" });
assert.equal(syntax.status, 0, syntax.stderr || "avatar studio module syntax check failed");
console.log("PASS module JavaScript syntax");

check("VRM 1.0 extension packaging is implemented", html.includes("attachVrm10Extension") && html.includes('specVersion:"1.0"'));
check("VRM required humanoid bones are created", ["hips","spine","head","leftUpperLeg","leftLowerLeg","leftFoot","rightUpperLeg","rightLowerLeg","rightFoot","leftUpperArm","leftLowerArm","leftHand","rightUpperArm","rightLowerArm","rightHand"].every(name=>html.includes('"'+name+'"')));
check("visible face and torso geometry are rigidly attached to head and chest bones", html.includes("torsoNames.has(part.name)?chest:headBone"));
check("VRM extension is declared as used and required", html.includes('gltf.extensionsRequired=[...new Set') && html.includes('"VRMC_vrm"'));
check("VRM expression presets are generated from actual mesh target names", html.includes("expressions.preset[preset]={morphTargetBinds}") && html.includes("names.forEach((name,index)"));

check("both eyes export named VRM look-at morph targets through grouped iris assemblies", html.includes('gazeGroup.name=side<0?"iris-assembly-left":"iris-assembly-right"') && html.includes("gazeGroup.traverse(object=>{if(object.isMesh)addEyeGazeMorphTargets(object);})") && html.includes('mesh.morphTargetDictionary={lookUp:0,lookDown:1,lookLeft:2,lookRight:3}'));
check("VRM look-at expression presets and range maps are included", html.includes('lookAt:{type:"expression"') && ["lookUp","lookDown","lookLeft","lookRight"].every(name=>html.includes('"'+name+'"')));

check("VRM metadata restricts this personal ALVIS avatar to its author and disables redistribution", html.includes('avatarPermission:"onlyAuthor"') && html.includes('commercialUsage:"personalNonProfit"') && html.includes('allowRedistribution:false') && html.includes('modification:"allowModification"'));

const appHtml = await readFile(new URL("../index-integrated.html", import.meta.url), "utf8");
const vrmRuntimeSource = await readFile(new URL("../assets/alvis-vrm-runtime.js", import.meta.url), "utf8");
check("ALVIS avatar mode links to the current standalone Avatar Studio v3 and retains the isolated photo-avatar frame", appHtml.includes('id="alvisAvatarStudioLink"') && appHtml.includes('href="./tools/avatar-studio-v3.html"') && appHtml.includes('target="_blank" rel="noopener noreferrer"') && appHtml.includes('id="alvisPhotoAvatarFrame"'));
check("ALVIS avatar mode also exposes the isolated photo-based 18 talking experiment", appHtml.includes('id="alvisPhotoTalkingLink"') && appHtml.includes('href="./tools/avatar-talking-v2.html?'));
check("ALVIS VRM runtime dependencies resolve through the main app import map", appHtml.includes('"three/addons/": "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/"') && appHtml.includes('"@pixiv/three-vrm": "https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@3.5.5/lib/three-vrm.module.min.js"') && vrmRuntimeSource.includes('from "three/addons/loaders/GLTFLoader.js"'));

check("VRM runtime creates, tracks, and disposes an actual LookAt target", vrmRuntimeSource.includes("const lookAtTarget = vrm.lookAt ? new THREE.Object3D() : null;") && vrmRuntimeSource.includes("vrm.lookAt.target = lookAtTarget") && vrmRuntimeSource.includes("if (lookAtTarget) lookAtTarget.position.copy(avatarFocus)") && vrmRuntimeSource.includes("if (lookAtTarget) scene.remove(lookAtTarget)"));

check("procedural skin base-color, tangent normal detail, and roughness maps are generated locally for VRM export", html.includes("function makeSkinTextures()") && html.includes("skin.map=skinTextures.color") && html.includes("skin.normalMap=skinTextures.normal") && html.includes("skin.normalScale.set(.10,.10)") && html.includes("skin.roughnessMap=skinTextures.roughness") && html.includes("new THREE.CanvasTexture(normalCanvas)") && html.includes("new THREE.CanvasTexture(roughnessCanvas)"));
check("skin relief avoids deep artificial pits and uses restrained normal intensity", html.includes(">.994?-.012:0") && html.includes("skin.normalScale.set(.10,.10)") && html.includes(")*14,nz=1"));
check("almond eyes use a narrower natural aperture and the complete eye assembly is recessed into orbital sockets", html.includes("almondEye(eyesGroup,sclera,[x,.34,.675],.225,.09)") && html.includes("eyesGroup.position.z=-.065") && html.includes("const eyeSocket=-.060"));
check("eyes include iris rings, radial fibers, and individual lash strands", html.includes("iris-border-left") && html.includes("for(let ray=0;ray<12;ray++)") && html.includes("ray*Math.PI*2/12") && html.includes("for(let lash=0;lash<4;lash++)"));
check("brows use the light taupe tone from the approved model sheet", html.includes("browMat=mat(0xa38a76"));
check("nose and lips include fine anatomical contour details", html.includes("noseGroup") && html.includes("lipOutline") && html.includes("lipHighlight"));
check("lip height baseline survives expression updates and the mouth remains aligned to the facial surface", html.includes("mouthGroup.position.set(0,.10,.02)") && html.includes("mouth.position.y=.10+(values.smile-values.sad)*.012;") && html.includes("mouthInterior.position.set(0,-.465,.71)"));
check("bob includes independent fine hair strands on both sides", html.includes("for(let strand=0;strand<4;strand++)") && html.includes("hair-side-left") && html.includes("hair-side-right"));
check("white top includes shoulder straps, neckline and rib details", html.includes("tank-strap-left") && html.includes("tank-neckline") && html.includes("ribIndex"));
check("both single and independent left/right blink expressions are exported", html.includes('targetNames=["blink",side<0?"blinkLeft":"blinkRight"]') && html.includes('"blinkLeft","blinkRight"'));

check("left and right wink controls are exposed and connected to the matching eyelids", ["blinkLeft","blinkRight"].every(id=>html.includes('id="'+id+'"') && html.includes('values.'+id)) && html.includes('leftLid.morphTargetInfluences[1]=values.blinkLeft') && html.includes('rightLid.morphTargetInfluences[1]=values.blinkRight'));

check("sclera uses a curved almond-shaped mesh instead of a spherical placeholder", html.includes("function almondEye(") && html.includes("new THREE.ShapeGeometry(shape,32)") && html.includes("vertices.setZ(i,.038*dome)") && html.includes("almondEye(eyesGroup,sclera,[x,.34,.675],.225,.09)"));

check("browser smoke exercises WebKit Avatar Studio and ALVIS VRM runtime", (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("webkit.launch") && (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("WebKit runtime must recognize split blink expressions"));
check("avatar reference snapshots are saved from neutral front and profile views after resetting test expressions", (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes('await page.locator("#reset").click()') && (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("avatar-studio-front.png") && (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("avatar-studio-profile.png"));

check("nose tip and alar wings are positioned between the eye line and mouth instead of the lower face", html.includes("Math.pow((y+.10)/.17,2)") && html.includes("Math.pow((y+.12)/.12,2)") && html.includes("const noseTip=.19"));
check("head is generated as a continuous anatomical surface with integrated nose relief", html.includes("function makeContinuousHeadGeometry()") && html.includes("const rows=72,segments=96") && html.includes("const widthProfile=[[-.98,.32]") && html.includes("const noseBridge=.22") && html.includes("const noseTip=.19") && html.includes("geometry.setIndex(indices)") && html.includes("indices.push(a,a+1,b,b,a+1,b+1)") && html.includes("const eyeSocket=-.060") && html.includes("const browRidge=.038") && html.includes("const mouthMound=.032") && html.includes("eyesGroup.position.z=-.065") && html.includes("const geo=makeContinuousHeadGeometry()") && !html.includes("sculpted-nose-bridge-tip") && !html.includes("noseGeometry=new THREE.SphereGeometry"));

check("ALVIS model diagnostics report independent left/right wink support", appHtml.includes('"左右ウインク: "+mark(report?.blinkLeft&&report?.blinkRight)') && appHtml.includes('report.blinkLeft&&report.blinkRight&&"WINK"'));

check("face base includes continuous cheekbone, landmark-based jaw contour and chin projection sculpting", html.includes("const cheekbone=.048*Math.exp") && html.includes("const cheekPad=.026*Math.exp") && html.includes("const widthProfile=[[-.98,.32]") && html.includes("const contourWidth=(2*t3-3*t2+1)*lower[1]") && html.includes("let tangent0=") && html.includes("let tangent1=") && html.includes("const chinDepth=.052") && html.includes("const jawDepth=-.010") && html.includes("const rx=ring*contourWidth*cheek") && html.includes("const philtrum=-.012") && html.includes("const nasolabial=-.009") && html.includes("chinDepth+jawDepth"));

check("each eye has a rounded sclera globe behind the shaped almond opening", html.includes('const eyeball=ell(eyesGroup,sclera,[x,.34,.635],[.218,.086,.052],32)') && html.includes('eyeball.name=side<0?"eyeball-left":"eyeball-right"'));

check("eyelid blink target closes from the upper lid edge across the almond eye", html.includes("openEdge=.095*shape,closedEdge=-.095*shape") && html.includes("lidClosedPositions.push(localX,top+(closedEdge-top)*t,z)") && html.includes("lidGeometry.computeVertexNormals()"));

check("Avatar Studio provides six named inspection views around the 3D bust", ["front","rightAngle","rightProfile","back","leftAngle","leftProfile"].every(id=>html.includes('id="'+id+'"') && html.includes(id+":[") ) && html.includes("function setAvatarView(name)"));

check("VRM runtime exposes subtle chest breathing for rigs with a chest bone", (await readFile(new URL("../assets/alvis-vrm-runtime.js", import.meta.url), "utf8")).includes("Math.sin(elapsed * 0.92) * 0.003") && (await readFile(new URL("../assets/alvis-vrm-runtime.js", import.meta.url), "utf8")).includes("chestMotion: !!chestBone") && appHtml.includes('report.chestMotion&&"BREATHING"'));

check("browser smoke measures chest-bone motion rather than only checking for a chest node", (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("chestDelta") && (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("low-amplitude chest breathing motion"));

check("bob hair includes tapered strand geometry and a distinct side-part seam", html.includes("function taperedCurve(") && html.includes("taper=.08+.92*Math.pow(1-t,1.05)") && html.includes("Deep side-part seam") && html.includes("strand=-3;strand<=3;strand++"));
check("side and back bob locks use tapered strand geometry", html.includes("taperedCurve(lock,[[side*.68,.47,.43]") && html.includes("taperedCurve(faceGroup,[[x*.15,.80,-.34]"));

check("browser smoke reports 75k mobile profiling threshold and enforces interim 100k safety ceiling", (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("triangleCount<100000") && (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes("triangleCount>=75000"));

check("browser smoke verifies the Avatar Studio entry from both Chromium and WebKit app pages", (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes('studioLink,"./tools/avatar-studio.html"'));

check("Avatar Studio uses a higher-resolution continuous head and mobile-optimized detail meshes", html.includes("const rows=72,segments=96") && html.includes("seg=24") && html.includes("new THREE.SphereGeometry(1,24,16)") && html.includes("new THREE.TubeGeometry(path,24,r,6,false)") && html.includes("tubularSegments=24,radialSegments=5"));

check("continuous neck and shoulder skin surface is chest-attached while shoulder landmarks and upper arms remain rig-compatible", html.includes("function makeContinuousNeckShoulderGeometry()") && html.includes("const rows=28,segments=56") && html.includes('neckShoulder.name="neck-shoulder-continuous"') && html.includes('shoulder.name=side<0?"shoulder-left":"shoulder-right"') && html.includes('"neck-shoulder-continuous"') && html.includes('part.name==="upper-arm-left"?"leftUpperArm":part.name==="upper-arm-right"?"rightUpperArm":null') && html.includes("bones[armBoneName].attach(part)"));

check("skin hair eye and lip palette follows the approved light-blonde blue-eyed reference", html.includes("242+tone") && html.includes("216+tone*.88") && html.includes("204+tone*.82") && html.includes("hair=new THREE.MeshPhysicalMaterial({color:0xd7bd91") && html.includes("hairLight=new THREE.MeshPhysicalMaterial({color:0xe8d2a9") && html.includes("sheenColor:new THREE.Color(0xffe9c8)") && html.includes("iris=new THREE.MeshPhysicalMaterial({color:0x7899bd") && html.includes("lip=mat(0xc98584"));

check("five named tapered fringe locks layer the swept side-parted bob", html.includes('for(let strand=0;strand<5;strand++)') && html.includes('lock.name="hair-fringe-strand-"+strand') && html.includes("Five fine, swept fringe locks"));

check("rounded sclera eye globes are positioned behind the almond-shaped eye openings", html.includes('eyeball=ell(eyesGroup,sclera,[x,.34,.635],[.218,.086,.052],32)'));
check("browser smoke verifies both rounded eye globes survive VRM export", (await readFile(new URL("./avatar-studio-browser-smoke.mjs", import.meta.url), "utf8")).includes('["eyeball-left","eyeball-right"]'));
check("nose projection, smaller ears and integrated lips are scaled for a more natural face", html.includes("skull.scale.set(.90,1.04,.72)") && html.includes("[side*.83,.02,-.005],[.135,.225,.105]") && html.includes("upperLip.position.set(0,-.43,.70)") && html.includes("lowerLip.position.set(0,-.50,.69)") && html.includes("[side*.067,-.19,.925]"));
check("nose recesses use soft warm shading rather than hard dark lash material", html.includes('noseShadow=mat(0x986f67,.94)') && html.includes('nostril.name=side<0?"nostril-left":"nostril-right"'));

check("side profile uses a smooth rear-cranium depth taper and stronger chin/nose projection", html.includes("const depthFactor=THREE.MathUtils.lerp(.82,1,(zUnit+1)*.5)") && html.includes("zUnit*rz*depthFactor") && html.includes("const noseBridge=.22") && html.includes("const noseTip=.19") && html.includes("const chinDepth=.052"));
check("continuous head profile uses a softer oval jaw and balanced cheek fullness before adding facial details", html.includes('const widthProfile=[[-.98,.32],[-.90,.64],[-.76,.77],[-.58,.85],[-.34,.91],[-.08,.96],[.18,.99],[.44,.96],[.68,.88],[.86,.72],[.98,.18]]') && html.includes("const contourWidth=(2*t3-3*t2+1)*lower[1]") && html.includes("let tangent0=") && html.includes("let tangent1=") && html.includes("const cheek=1+.018*Math.exp") && html.includes('const cheekbone=.048*Math.exp') && html.includes('const chin=.036*Math.exp') && html.includes('skull.name="facial-skull"'));




const indexIntegrated = await readFile(new URL("../index-integrated.html", import.meta.url), "utf8");
check("avatar mode refreshes the embedded photo canvas after it becomes visible", indexIntegrated.includes("function refreshPhotoAvatarLayout()") && indexIntegrated.includes("requestAnimationFrame(()=>requestAnimationFrame(notify))") && indexIntegrated.includes('if(safeMode==="avatar")refreshPhotoAvatarLayout();'));
const photoAvatar = await readFile(new URL("../tools/avatar-main-v1.html", import.meta.url), "utf8");
check("photo avatar keeps its last valid canvas size when its container is temporarily hidden", photoAvatar.includes("if(rect.width<10||rect.height<10)return;"));
check("photo avatar reuses one offscreen mask canvas instead of allocating one every animation frame", photoAvatar.includes("const maskCanvas=document.createElement('canvas'),maskCtx=maskCanvas.getContext('2d');") && photoAvatar.includes("maskCtx.clearRect(0,0,pixelWidth,pixelHeight);"));
check("photo avatar adjustment values and custom slots persist across iframe reloads", photoAvatar.includes("const SETTINGS_KEY='ALVISAvatarMainV1.settings.v1'") && photoAvatar.includes("function loadSettings()") && photoAvatar.includes("function saveSettings()") && photoAvatar.includes("loadSettings();syncSettingsControls();buildSlots();") && photoAvatar.includes("saveSettings();"));
check("photo avatar exposes independent eye mask X/Y position and width/height controls", ["eyeX","eyeY","eyeW","eyeH"].every(id => photoAvatar.includes('id="'+id+'"')));
check("eye mask defaults preserve the existing centered 52% by 16% shape", photoAvatar.includes("eyeX:50,eyeY:38,eyeW:52,eyeH:16"));
check("eye mask rendering uses all four adjustable parameters", photoAvatar.includes("w*cfg.eyeX/100,h*cfg.eyeY/100,w*cfg.eyeW/100,h*cfg.eyeH/100"));
check("eye mask guide matches the rendered mask dimensions and position", photoAvatar.includes("ellipse(ctx,w*cfg.eyeX/100,h*cfg.eyeY/100,w*cfg.eyeW/100,h*cfg.eyeH/100)"));
check("eye mask settings are included in JSON export and backward-compatible import", ["eyeX","eyeY","eyeW","eyeH"].every(id => photoAvatar.includes("'"+id+"'")) && photoAvatar.includes("Object.assign(cfg,d.parameters||{})"));

check("iOS photo import retries decoding through FileReader when Blob URL decoding fails", photoAvatar.includes("function fileAsDataURL(file)") && photoAvatar.includes("const dataUrl=await fileAsDataURL(file)") && photoAvatar.includes("return {image,url:dataUrl,blob:file,converted:false}"));
check("photo import rejects empty picker results with a specific diagnostic", photoAvatar.includes("file.size<=0") && photoAvatar.includes("選択された写真データが空です"));
check("photo import handles IndexedDB unavailable, blocked, and aborted states without a silent failure", photoAvatar.includes("別のALVIS画面が写真保存領域を使用中です") && photoAvatar.includes("tx.onabort=()=>rej"));
check("photo import alert displays readable line breaks and the actual failure stage", photoAvatar.includes("段階：'+(decoded?'端末内への保存':'画像の読み込み')") && !photoAvatar.includes("'\\\\\\\\n段階：'"));

import { setupBuilder } from './player-builder.js';
import { setupWorldLife } from './world-life.js';
import { setupGameplaySystems } from './gameplay-systems.js';
import { setupConstruction } from './construction.js';
import { setupMiGMonument } from './mig-monument.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc9e5);scene.fog=new THREE.Fog(0x9bc9e5,90,330);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(1);
function resizeGameRenderer(){
  const cssW=innerWidth,cssH=innerHeight;
  const scale=Math.min(2,1280/Math.max(cssW,cssH),720/Math.min(cssW,cssH));
  renderer.setSize(Math.max(1,Math.round(cssW*scale)),Math.max(1,Math.round(cssH*scale)),false);
}
resizeGameRenderer();
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9efff,0x806b52,2));
const sun=new THREE.DirectionalLight(0xffedcf,2.1);sun.position.set(-70,110,50);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat(0xb8ad91));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const asphalt=mat(0x343a3d),sidewalk=mat(0xb9b5a9),line=mat(0xe7dfc9),white=mat(0xe9e4d8),glass=new THREE.MeshStandardMaterial({color:0x477f99,metalness:.35,roughness:.22}),sand=mat(0xc9b28d),stone=mat(0x8d887e),green=mat(0x426b42);
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
box(600,.2,600,mat(0xc2b69a),0,-.2,0);
// Road grid with sidewalks and dashed markings
for(let p=-180;p<=180;p+=60){box(18,.08,600,asphalt,p,.02,0);box(600,.08,18,asphalt,0,.02,p);box(22,.12,600,sidewalk,p+10,.02,0);box(600,.12,22,sidewalk,0,.02,p+10);
 for(let q=-285;q<290;q+=18){box(.22,.025,7,line,p,.075,q);box(7,.025,.22,line,q,.075,p);}}
const buildings=[];
function building(x,z,w,d,h,kind=0){
 const base=kind===1?white:kind===2?sand:stone;
 box(w,h,d,base,x,h/2,z);
 if(kind===1||kind===3){for(let y=2;y<h-1;y+=3){for(let xx=-w/2+1;xx<w/2-1;xx+=3){const win=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.35,.08),glass);win.position.set(x+xx,y,z-d/2-.05);scene.add(win);const win2=win.clone();win2.position.z=z+d/2+.05;scene.add(win2);}}}
 else {for(let y=2;y<h-1;y+=3){const win=new THREE.Mesh(new THREE.BoxGeometry(w*.62,1.1,.08),glass);win.position.set(x,y,z-d/2-.05);scene.add(win);}}
 buildings.push({x,z,w,d,h});
}
let seed=24;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280}
for(let x=-165;x<=165;x+=30)for(let z=-165;z<=165;z+=30){if(Math.abs(x%60)<10||Math.abs(z%60)<10)continue;const w=12+rnd()*10,d=12+rnd()*10,h=7+rnd()*24;building(x+(rnd()-.5)*5,z+(rnd()-.5)*5,w,d,h,Math.floor(rnd()*4));}
// Landmark towers
building(-28,-34,18,18,48,3);building(35,26,22,18,34,1);building(86,-32,30,22,22,2);
// Mall sign
box(22,10,1,mat(0x174d88),-93,0,-39);box(13,1,1.1,mat(0xffffff),-93,6,-38.3);
// Globe monument: pedestal + sphere
box(4,8,4,white,0,0,0);const globe=new THREE.Mesh(new THREE.SphereGeometry(4,24,16),new THREE.MeshStandardMaterial({color:0x438d9a,roughness:.5}));globe.position.set(0,12,0);globe.castShadow=true;scene.add(globe);
// Trees and palms as simple low-cost geometry
// Branched trees with irregular clusters instead of a single spherical crown.
const bark=mat(0x705039),leafMats=[mat(0x466b39),mat(0x527b40),mat(0x64854a)];
const trunkGeo=new THREE.CylinderGeometry(.22,.46,4,7);
const branchGeo=new THREE.CylinderGeometry(.07,.18,2.1,6);
const leafGeo=new THREE.IcosahedronGeometry(1,1);
function tree(x,z){
 const trunk=new THREE.Mesh(trunkGeo,bark);trunk.position.set(x,2,z);trunk.castShadow=true;scene.add(trunk);
 for(let j=0;j<5;j++){
   const a=j*Math.PI*2/5+x*.13,dx=Math.cos(a),dz=Math.sin(a);
   const branch=new THREE.Mesh(branchGeo,bark);branch.position.set(x+dx*.65,3.7,z+dz*.65);
   branch.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx*.7,.85,dz*.7).normalize());scene.add(branch);
   const crown=new THREE.Mesh(leafGeo,leafMats[j%3]);crown.position.set(x+dx*1.35,4.8+(j%2)*.5,z+dz*1.35);
   crown.scale.set(1.45,1.35,1.45);crown.castShadow=true;scene.add(crown);
 }
 const top=new THREE.Mesh(leafGeo,leafMats[1]);top.position.set(x,5.7,z);top.scale.set(1.7,1.5,1.7);scene.add(top);
}
for(let i=-170;i<=170;i+=15){tree(i,-12);tree(i,12);tree(-12,i);tree(12,i)}
// Player character: articulated human-style 3D model (procedural, no external asset required).
const player=new THREE.Group();
const humanRig={};
const skinMat=new THREE.MeshStandardMaterial({color:0x986443,roughness:.92});
const shirtMat=new THREE.MeshStandardMaterial({color:0x263f58,roughness:.86});
const pantsMat=new THREE.MeshStandardMaterial({color:0x202a35,roughness:.9});
const shoeMat=new THREE.MeshStandardMaterial({color:0x171b20,roughness:.95});
const hairMat=new THREE.MeshStandardMaterial({color:0x171411,roughness:1});
const eyeMat=new THREE.MeshStandardMaterial({color:0x17120f,roughness:.5});
function humanMesh(geometry,material,parent,x,y,z){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function makeLimb(parent,material,radius,length,x,y,z){const pivot=new THREE.Group();pivot.position.set(x,y,z);parent.add(pivot);humanMesh(new THREE.CapsuleGeometry(radius,length-radius*2,4,8),material,pivot,0,-length/2,0);return pivot;}
humanMesh(new THREE.CapsuleGeometry(.34,.48,5,10),shirtMat,player,0,1.28,0);
humanMesh(new THREE.SphereGeometry(.19,12,10),skinMat,player,0,1.66,0);
humanMesh(new THREE.SphereGeometry(.145,16,12),skinMat,player,0,1.91,0);
humanMesh(new THREE.SphereGeometry(.15,12,8),hairMat,player,0,2.005,-.025);
humanMesh(new THREE.BoxGeometry(.28,.075,.23),hairMat,player,0,1.99,.025);
humanMesh(new THREE.SphereGeometry(.045,8,8),skinMat,player,0,1.83,.135);
for(const side of [-1,1]){
 humanMesh(new THREE.SphereGeometry(.025,8,6),eyeMat,player,side*.057,1.925,.132);
 humanMesh(new THREE.SphereGeometry(.038,8,6),skinMat,player,side*.15,1.91,0);
 humanMesh(new THREE.BoxGeometry(.075,.018,.025),hairMat,player,side*.057,1.96,.13);
}
humanMesh(new THREE.BoxGeometry(.045,.07,.055),skinMat,player,0,1.88,.15);
const belt=humanMesh(new THREE.CylinderGeometry(.255,.255,.075,12),shoeMat,player,0,1.0,0);
humanRig.leftLeg=makeLimb(player,pantsMat,.105,.72,-.14,.91,0);
humanRig.rightLeg=makeLimb(player,pantsMat,.105,.72,.14,.91,0);
humanMesh(new THREE.BoxGeometry(.19,.12,.34),shoeMat,humanRig.leftLeg,0,-.69,.075);
humanMesh(new THREE.BoxGeometry(.19,.12,.34),shoeMat,humanRig.rightLeg,0,-.69,.075);
humanRig.leftArm=makeLimb(player,shirtMat,.095,.63,-.405,1.48,0);
humanRig.rightArm=makeLimb(player,shirtMat,.095,.63,.405,1.48,0);
humanMesh(new THREE.SphereGeometry(.105,10,8),skinMat,humanRig.leftArm,0,-.68,0);
humanMesh(new THREE.SphereGeometry(.105,10,8),skinMat,humanRig.rightArm,0,-.68,0);
player.position.set(8,0,28);scene.add(player);

// Load the uploaded GLB character. Keep the procedural human as a safe fallback.
let characterMixer=null;
let characterActions={};
let activeCharacterAction=null;
let loadedCharacter=null;
let characterRoot=null;
let characterHasClips=false;
const characterBones={};
const characterBaseRotations={};
const characterLoader=new GLTFLoader();
characterLoader.load('./assets/model.glb',(gltf)=>{
  loadedCharacter=gltf.scene;
  loadedCharacter.traverse((node)=>{
    if(node.isMesh){node.castShadow=true;node.receiveShadow=true;
      if(node.material){node.material.side=THREE.FrontSide;}
    }
    if(node.isBone){characterBones[node.name]=node;characterBaseRotations[node.name]=node.rotation.clone();}
  });
  const bounds=new THREE.Box3().setFromObject(loadedCharacter);
  const size=bounds.getSize(new THREE.Vector3());
  const height=Math.max(size.y,0.001);
  const scale=1.78/height;
  loadedCharacter.scale.setScalar(scale);
  const scaledBounds=new THREE.Box3().setFromObject(loadedCharacter);
  loadedCharacter.position.y-=scaledBounds.min.y;
  loadedCharacter.position.x-= (scaledBounds.min.x+scaledBounds.max.x)/2;
  loadedCharacter.position.z-= (scaledBounds.min.z+scaledBounds.max.z)/2;
  player.add(loadedCharacter);
  // Hide the temporary procedural body once the GLB is ready.
  for(const child of [...player.children])if(child!==loadedCharacter)child.visible=false;
  characterRoot=loadedCharacter;
  if(gltf.animations?.length){
    characterHasClips=true;
    characterMixer=new THREE.AnimationMixer(loadedCharacter);
    const choose=(patterns)=>gltf.animations.find(clip=>patterns.some(pattern=>pattern.test(clip.name)));
    const clips={
      idle:choose([/idle|stand|breath/i]),
      walk:choose([/walk|walking/i]),
      run:choose([/run|jog|sprint/i]),
      jump:choose([/jump|fall|land/i])
    };
    for(const [name,clip] of Object.entries(clips)){
      if(clip)characterActions[name]=characterMixer.clipAction(clip);
    }
    if(!characterActions.idle){
      const first=gltf.animations[0];
      characterActions.idle=characterMixer.clipAction(first);
    }
    const initial=characterActions.idle;
    if(initial){initial.reset().fadeIn(.2).play();activeCharacterAction=initial;}
  }
  console.info('ZERO TO LEGEND: GLB character loaded',gltf.animations.map(a=>a.name));
},undefined,(error)=>{
  console.warn('GLB character could not load; procedural player remains active.',error);
});
function playCharacterAction(name){
  if(!characterMixer||!characterActions[name])return;
  const next=characterActions[name];
  if(next===activeCharacterAction)return;
  next.reset().fadeIn(.18).play();
  if(activeCharacterAction)activeCharacterAction.fadeOut(.18);
  activeCharacterAction=next;
}
const car=new THREE.Group();const chassis=new THREE.Mesh(new THREE.BoxGeometry(2.2,.7,4.2),mat(0xb9c4c8,.4));chassis.position.y=.65;car.add(chassis);const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.8,2),glass);cabin.position.set(0,1.35,-.15);car.add(cabin);for(const x of [-1,1])for(const z of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.25,12),mat(0x202326));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.4,z);car.add(wheel)}car.position.set(8,0,22);scene.add(car);
let driving=false,cameraMode='third',yaw=0,pitch=.18,speed=0;
let sprintHeld=false,jumpVelocity=0,grounded=true;
const keys={};
function jump(){
 if(!driving && !insideBuilding && grounded){
   jumpVelocity=7.2;grounded=false;
   document.querySelector('#toast').textContent='Jump';
 }
}
addEventListener('keydown',e=>{
 const key=e.key.toLowerCase();keys[key]=true;
 if(key==='e')interact();
 if(key===' '){e.preventDefault();jump();}
 if(key==='shift')sprintHeld=true;
});
addEventListener('keyup',e=>{
 const key=e.key.toLowerCase();keys[key]=false;
 if(key==='shift')sprintHeld=false;
});
const sprintButton=document.querySelector('#sprint');
const jumpButton=document.querySelector('#jump');
if(sprintButton){
 sprintButton.addEventListener('pointerdown',e=>{e.preventDefault();sprintHeld=true;sprintButton.classList.add('active');});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])sprintButton.addEventListener(type,()=>{sprintHeld=false;sprintButton.classList.remove('active');});
}
if(jumpButton)jumpButton.addEventListener('pointerdown',e=>{e.preventDefault();jump();});
function toggleDrive(){
 if(!driving){
   const distance=player.position.distanceTo(car.position);
   if(distance>8){document.querySelector('#toast').textContent='Walk closer to the car first';return;}
   driving=true;speed=0;
 }else{driving=false;player.position.copy(car.position);speed=0;}
 document.querySelector('#mode').textContent='MODE: '+(driving?'DRIVE':'WALK');
 document.querySelector('#toast').textContent=driving?'You entered the car':'You left the car';
}

// Important buildings have simple walkable interiors. Press E at the entrance to enter/exit.
const interiorRooms=[];
let insideBuilding=null,returnPosition=null;
const entryPoints=[
  {name:'Nova Hospital',x:-28,z:-22,roomY:100,type:'hospital'},
  {name:'City Hall',x:35,z:40,roomY:114,type:'office'},
  {name:'Grand Mall',x:86,z:-17.5,roomY:128,type:'mall'}
];
function makeInterior(entry,index){
  const y=entry.roomY,group=new THREE.Group();scene.add(group);
  const floorMat=mat(0xbab8ae),wallMat=mat(0xe4e0d6),dark=mat(0x53616a),wood=mat(0x805b3c);
  function part(w,h,d,m,x,yy,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,yy+h/2,z);group.add(o);return o;}
  part(18,.35,16,floorMat,0,y,0);
  part(18,5,.35,wallMat,0,y,-8);part(18,5,.35,wallMat,0,y,8);
  part(.35,5,16,wallMat,-9,y,0);part(.35,5,16,wallMat,9,y,0);
  part(18,.3,16,wallMat,0,y+5,0);
  // Reception desk and a few simple interior props.
  part(5,1.1,1.1,wood,0,y, -4.8);
  part(1.2,1.4,1.2,dark,-5,y,-5.5);part(1.2,1.4,1.2,dark,5,y,-5.5);
  if(entry.type==='hospital'){
    for(const x of [-4,4]){part(3,.35,1.6,white,x,y,-1.5);part(.25,.8,.25,wood,x-1.2,y,-1.5);part(.25,.8,.25,wood,x+1.2,y,-1.5);}
    part(2,1.4,.15,mat(0x4d9bb2),0,y,7.7);
  }else if(entry.type==='office'){
    for(const x of [-5,0,5]){part(2.4,.15,1.2,wood,x,y,-1);part(.12,1.1,.12,dark,x-1,y,-1);part(.12,1.1,.12,dark,x+1,y,-1);}
    part(4,2,.12,mat(0x6c9b75),0,y+1,7.7);
  }else{
    for(const x of [-5,0,5])for(const z of [-1,3]){part(2,.18,1.2,wood,x,y,z);part(.7,.8,.7,mat(0x477f99),x,y+.18,z);}
    part(4,1.5,.15,mat(0xe5b64d),0,y+1,7.7);
  }
  // Green exit marker, placed beside the entrance.
  const marker=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.12,16),new THREE.MeshBasicMaterial({color:0x37d67a}));
  marker.position.set(0,y+.1,6.2);group.add(marker);
  interiorRooms.push(group);
}
entryPoints.forEach(makeInterior);

// Clearly marked building entrances and soft interior lighting.
function makeSign(textValue,x,y,z){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#102b35';ctx.fillRect(0,0,512,128);
  ctx.strokeStyle='#48d58a';ctx.lineWidth=8;ctx.strokeRect(5,5,502,118);
  ctx.fillStyle='#ffffff';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(textValue,256,64);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
  sign.position.set(x,y,z);scene.add(sign);
}
makeSign('NOVA HOSPITAL',-28,4.2,-20.8);
makeSign('CITY HALL',35,4.2,41.8);
makeSign('GRAND MALL',86,4.2,-19.8);
for(const room of interiorRooms){
  const light=new THREE.PointLight(0xffe6bd,18,32,2);
  light.position.set(0,room.position.y+4,0);room.add(light);
}

const entryMarkers=entryPoints.map(p=>{
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.7,2.2,24),new THREE.MeshBasicMaterial({color:0x36d978,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.16,p.z);scene.add(ring);return ring;
});
function nearbyInteraction(){
  if(insideBuilding)return {kind:'exit',label:'EXIT BUILDING'};
  if(driving)return {kind:'exit-car',label:'EXIT VEHICLE'};
  const buildingIndex=entryPoints.findIndex(p=>Math.hypot(player.position.x-p.x,player.position.z-p.z)<6);
  if(buildingIndex>=0)return {kind:'building',label:'ENTER '+entryPoints[buildingIndex].name,buildingIndex};
  const carDistance=Math.hypot(player.position.x-car.position.x,player.position.z-car.position.z);
  if(carDistance<6.5)return {kind:'car',label:'ENTER VEHICLE'};
  return null;
}
function interact(){
  const nearby=nearbyInteraction();
  if(!nearby)return;
  if(nearby.kind==='exit'||nearby.kind==='exit-car'){toggleDriveOrBuildingExit();return;}
  if(nearby.kind==='car'){toggleDrive();return;}
  if(nearby.kind==='building'){
    const entry=entryPoints[nearby.buildingIndex];
    returnPosition=player.position.clone();insideBuilding=entry;
    player.position.set(0,insideBuilding.roomY,0);
    player.rotation.y=0;
    document.querySelector('#toast').textContent='Inside '+insideBuilding.name+' · Press EXIT BUILDING to leave';
  }
}
function toggleDriveOrBuildingExit(){
  if(driving){toggleDrive();return;}
  if(insideBuilding){
    player.position.copy(returnPosition);insideBuilding=null;returnPosition=null;
    document.querySelector('#toast').textContent='You left the building';
  }
}
const interactButton=document.createElement('button');
interactButton.textContent='ENTER VEHICLE';
interactButton.setAttribute('aria-label','Nearby action');
interactButton.style.cssText='display:none;position:fixed;right:18px;bottom:150px;z-index:30;min-width:150px;padding:15px 18px;border:2px solid #ffffff55;border-radius:16px;background:linear-gradient(135deg,#25c96b,#087b42);color:#fff;font-size:14px;font-weight:900;letter-spacing:.4px;box-shadow:0 8px 24px #0008';
interactButton.onclick=interact;
document.body.appendChild(interactButton);
function updateInteractionPrompt(){
  const action=nearbyInteraction();
  interactButton.style.display=action?'block':'none';
  if(action)interactButton.textContent=action.label;
}
document.querySelector('#drive').onclick=toggleDrive;document.querySelector('#camera').onclick=()=>{cameraMode=cameraMode==='third'?'first':'third';document.querySelector('#camera').textContent='VIEW: '+(cameraMode==='first'?'FIRST PERSON':'THIRD PERSON');document.querySelector('#toast').textContent=cameraMode==='first'?'First-person camera':'Third-person camera';};document.querySelector('#reset').onclick=()=>{driving=false;player.position.set(8,0,28);car.position.set(8,0,22);yaw=0;pitch=.18;speed=0;jumpVelocity=0;grounded=true;sprintHeld=false;document.querySelector('#mode').textContent='MODE: WALK';document.querySelector('#toast').textContent='Back to the starting point'};
let joy={x:0,y:0};
const moveButtons=[
  ['move-up','w',0,-1],['move-down','s',0,1],
  ['move-left','a',-1,0],['move-right','d',1,0]
];
for(const [id,key,x,y] of moveButtons){
 const button=document.querySelector('#'+id);
 if(!button)continue;
 const press=e=>{e.preventDefault();keys[key]=true;button.classList.add('pressed');};
 const release=e=>{if(e)e.preventDefault();keys[key]=false;button.classList.remove('pressed');};
 button.addEventListener('pointerdown',press);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);
 button.addEventListener('contextmenu',e=>e.preventDefault());
}
let dragging=false,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;lastY=e.clientY}});addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging){yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-.05,Math.min(.65,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY}});
let touchLook=null;renderer.domElement.addEventListener('touchstart',e=>{if(e.touches.length===1)touchLook={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});renderer.domElement.addEventListener('touchmove',e=>{if(touchLook&&e.touches.length===1){const t=e.touches[0];yaw-=(t.clientX-touchLook.x)*.004;pitch=Math.max(-.05,Math.min(.65,pitch+(t.clientY-touchLook.y)*.003));touchLook={x:t.clientX,y:t.clientY}}},{passive:true});renderer.domElement.addEventListener('touchend',()=>touchLook=null);

// Collision system: circle-vs-building AABB with small movement steps.
let monumentCollision = null;
function blockedAt(x,z,radius=0.8){
  if(insideBuilding)return false;
  if(builder.blocked(x,z,radius))return true;
  if(Math.abs(x)>285-radius||Math.abs(z)>285-radius)return true;
  if(monumentCollision && monumentCollision(x,z,radius))return true;
  return buildings.some(b=>{
    const minX=b.x-b.w/2,maxX=b.x+b.w/2,minZ=b.z-b.d/2,maxZ=b.z+b.d/2;
    const nearX=Math.max(minX,Math.min(x,maxX));
    const nearZ=Math.max(minZ,Math.min(z,maxZ));
    const dx=x-nearX,dz=z-nearZ;
    return dx*dx+dz*dz<radius*radius;
  });
}
function moveWithCollision(object,dx,dz,radius){
  const distance=Math.hypot(dx,dz);
  const steps=Math.max(1,Math.ceil(distance/Math.max(.2,radius*.45)));
  const sx=dx/steps,sz=dz/steps;
  for(let i=0;i<steps;i++){
    const nx=object.position.x+sx,nz=object.position.z+sz;
    if(!blockedAt(nx,object.position.z,radius))object.position.x=nx;
    if(!blockedAt(object.position.x,nz,radius))object.position.z=nz;
  }
}
function moveVehicleWithCollision(dx,dz){
  // Use the car's full length as a conservative footprint so its body cannot clip walls.
  moveWithCollision(car,dx,dz,2.25);
}
// GTA-style live minimap: follows the player and shows nearby roads, buildings and vehicle.
const mapCanvas=document.querySelector('#minimap');
const mapCtx=mapCanvas.getContext('2d');
let waypoint=null;
const waypointLabel=document.createElement('div');
waypointLabel.style.cssText='position:fixed;top:175px;right:8px;z-index:12;background:#17232e;color:#e9b747;padding:6px;border-radius:8px;font:bold 13px sans-serif;display:none;max-width:45%';
document.body.appendChild(waypointLabel);
addEventListener('ztl-waypoint',e=>{waypoint=e.detail;waypointLabel.style.display=waypoint?'block':'none';});
function drawMinimap(){
 const c=mapCtx,w=mapCanvas.width,h=mapCanvas.height,cx=w/2,cy=h/2,scale=.72;
 const target=driving?car:player;
 c.clearRect(0,0,w,h);
 c.save();c.beginPath();c.arc(cx,cy,116,0,Math.PI*2);c.clip();
 c.fillStyle='#59645b';c.fillRect(0,0,w,h);
 c.save();c.translate(cx,cy);c.scale(scale,scale);
 // Nearby city blocks and buildings, in player-relative coordinates.
 c.fillStyle='#a99c80';
 for(const b of buildings){const x=b.x-target.position.x,z=b.z-target.position.z;if(Math.abs(x)>155||Math.abs(z)>155)continue;c.fillRect(x-b.w/2,-z-b.d/2,b.w,b.d)}
 // Street grid: broad asphalt roads every 60 world units.
 c.fillStyle='#30383a';
 for(let p=-300;p<=300;p+=60){const x=p-target.position.x,z=p-target.position.z;if(Math.abs(x)<175)c.fillRect(x-9,-190,18,380);if(Math.abs(z)<175)c.fillRect(-190,-z-9,380,18)}
 // Small road center dashes.
 c.strokeStyle='#d9d1b7';c.lineWidth=.7;c.setLineDash([5,8]);
 for(let p=-300;p<=300;p+=60){const x=p-target.position.x,z=p-target.position.z;if(Math.abs(x)<175){c.beginPath();c.moveTo(x,-180);c.lineTo(x,180);c.stroke()}if(Math.abs(z)<175){c.beginPath();c.moveTo(-180,-z);c.lineTo(180,-z);c.stroke()}}
 c.setLineDash([]);
 // Car marker when player is walking.
 if(!driving){const dx=car.position.x-target.position.x,dy=-(car.position.z-target.position.z);c.save();c.translate(dx,dy);c.rotate(-car.rotation.y);c.fillStyle='#f0c35d';c.fillRect(-3,-5,6,10);c.restore()}
 if(waypoint){
  const dx=waypoint.x-target.position.x,dz=waypoint.z-target.position.z;
  const distance=Math.hypot(dx,dz);
  waypointLabel.textContent=waypoint.label+' · '+Math.round(distance)+' m';
  if(distance<8){waypoint=null;waypointLabel.style.display='none';}
  else {const k=Math.min(1,145/distance);c.fillStyle='#ffca42';c.strokeStyle='#17232e';c.lineWidth=2;c.beginPath();c.arc(dx*k,-dz*k,5,0,Math.PI*2);c.fill();c.stroke();}
 }
 c.restore();
 // Player arrow points in the direction the character/car faces.
 c.save();c.translate(cx,cy);c.rotate(-(driving?car.rotation.y:player.rotation.y));
 c.fillStyle=driving?'#f4c65e':'#54e5a1';c.strokeStyle='#102019';c.lineWidth=2;
 c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();c.fill();c.stroke();c.restore();
 c.restore();
}

setupConstruction({THREE,scene,player,car,buildings,isDriving:()=>driving});
setupWorldLife({THREE,scene,player,buildings,isDriving:()=>driving});
const gameplay=setupGameplaySystems({THREE,scene,player,buildings,isDriving:()=>driving,npcCount:14});
const migMonument=setupMiGMonument({THREE,scene,player,camera,renderer});
monumentCollision=migMonument.collides;
const builder=setupBuilder({THREE,scene,camera,player,buildings,isDriving:()=>driving});
const clock=new THREE.Clock();function animate(){
  updateInteractionPrompt();requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);gameplay.update(dt);const forward=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-joy.y;const turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0)+joy.x;
 if(driving){
   speed+=(forward*.22-speed*.8)*dt*8;
   car.rotation.y-=turn*dt*1.7*Math.min(1,Math.abs(speed)+.2);
   const travel=speed*dt*12;
   const forwardVector=new THREE.Vector3(0,0,-travel).applyQuaternion(car.quaternion);
   const beforeX=car.position.x,beforeZ=car.position.z;
   moveVehicleWithCollision(forwardVector.x,forwardVector.z);
   if(Math.hypot(car.position.x-beforeX,car.position.z-beforeZ)<Math.abs(travel)*.25)speed=0;
   speed*=.985;player.position.copy(car.position);
 }else{
   player.rotation.y-=turn*dt*2.2;
   // In first-person, movement follows the camera's horizontal look direction.
   // In third-person, movement remains relative to the character's facing direction.
   const movementAngle=player.rotation.y+(cameraMode==='first'?yaw:0);
   const dir=new THREE.Vector3(0,0,forward).applyAxisAngle(new THREE.Vector3(0,1,0),movementAngle);
   if(dir.lengthSq()>1)dir.normalize();
   const walkSpeed=sprintHeld?15:9;
   moveWithCollision(player,dir.x*dt*walkSpeed,dir.z*dt*walkSpeed,.7);
   if(!insideBuilding){
     jumpVelocity-=18*dt;
     player.position.y=Math.max(0,player.position.y+jumpVelocity*dt);
     if(player.position.y===0){jumpVelocity=0;grounded=true;}
   }
 }
 // Character animation state: idle, walk, run, jump and vehicle mode.
 const moving=!driving&&!insideBuilding&&(Math.abs(forward)>.08||Math.abs(turn)>.08||Math.abs(joy.x)>.08||Math.abs(joy.y)>.08);
 const airborne=!driving&&!insideBuilding&&player.position.y>.08;
 const animationName=airborne?'jump':moving?(sprintHeld?'run':'walk'):'idle';
 if(characterMixer){
   playCharacterAction(animationName==='jump'&&!characterActions.jump?'idle':animationName);
   characterMixer.update(dt);
 }
 if(characterRoot&&!characterHasClips){
   // The uploaded GLB is skinned and rigged but contains no baked animation clips.
   // Drive its real humanoid bones procedurally for idle, walk, run and jump.
   const t=performance.now()*.001;
   const phase=t*(sprintHeld?12:8);
   const swing=moving?Math.sin(phase):0;
   const jumpPose=airborne?1:0;
   const setBone=(name,x=0,y=0,z=0)=>{
     const bone=characterBones[name],base=characterBaseRotations[name];
     if(!bone||!base)return;
     bone.rotation.set(base.x+x,base.y+y,base.z+z);
   };
   const legSwing=swing*(sprintHeld?.72:.48);
   setBone('LeftUpLeg',legSwing*(1-jumpPose*.4));
   setBone('RightUpLeg',-legSwing*(1-jumpPose*.4));
   setBone('LeftLeg',Math.max(0,-swing)*.72+jumpPose*.45);
   setBone('RightLeg',Math.max(0,swing)*.72+jumpPose*.45);
   setBone('LeftFoot',jumpPose?-.25:0);
   setBone('RightFoot',jumpPose?-.25:0);
   setBone('LeftArm',-swing*.42-jumpPose*.95,0,0);
   setBone('RightArm',swing*.42-jumpPose*.95,0,0);
   setBone('LeftForeArm',jumpPose?-.25:0);
   setBone('RightForeArm',jumpPose?-.25:0);
   setBone('Spine',moving?Math.abs(swing)*.025:Math.sin(t*1.5)*.012);
   setBone('Spine1',moving?Math.abs(swing)*.018:0);
   setBone('Spine2',moving?Math.abs(swing)*.012:0);
   setBone('Head',0,Math.sin(t*.8)*.025,0);
   characterRoot.position.y=airborne?0:Math.abs(swing)*.018;
 }else if(!characterRoot){
   const gait=moving?Math.sin(performance.now()*.012*(sprintHeld?1.45:1)):0;
   humanRig.leftLeg.rotation.x=gait*.58;humanRig.rightLeg.rotation.x=-gait*.58;
   humanRig.leftArm.rotation.x=-gait*.42;humanRig.rightArm.rotation.x=gait*.42;
   humanRig.leftArm.rotation.z=.04;humanRig.rightArm.rotation.z=-.04;
 }
 const target=driving?car:player;
 // Switchable third-person orbit and first-person eye-level camera.
 const angle=(driving?car.rotation.y:player.rotation.y)+yaw;
 const focus=target.position.clone().add(new THREE.Vector3(0,driving?1.1:1.35,0));
 if(cameraMode==='first'){
   const eye=target.position.clone().add(new THREE.Vector3(0,driving?1.42:1.62,0));
   const lookDirection=new THREE.Vector3(Math.sin(angle),-Math.sin(pitch),-Math.cos(angle));
   camera.position.lerp(eye,1-Math.exp(-dt*14));
   camera.lookAt(eye.clone().add(lookDirection));
   player.visible=driving?false:false;
 }else{
   player.visible=true;
   const dist=insideBuilding?4:(driving?8:5.2);
   const offset=new THREE.Vector3(Math.sin(angle)*dist,2.2+pitch*dist,Math.cos(angle)*dist);
   const desired=target.position.clone().add(offset);
   // Shorten the camera boom near building walls.
   if(!insideBuilding){
     const delta=desired.clone().sub(focus);
     let fraction=1;
     for(const b of buildings){
       let lo=0,hi=1;
       for(const axis of ['x','z']){
         const center=b[axis],half=(axis==='x'?b.w:b.d)/2+.25;
         if(Math.abs(delta[axis])<1e-6){if(focus[axis]<center-half||focus[axis]>center+half){hi=-1;break;}}
         else {let a=(center-half-focus[axis])/delta[axis],c=(center+half-focus[axis])/delta[axis];if(a>c)[a,c]=[c,a];lo=Math.max(lo,a);hi=Math.min(hi,c);}
       }
       if(lo<=hi&&hi>=0&&lo>=0&&focus.y+delta.y*lo<b.h)fraction=Math.min(fraction,Math.max(.12,lo-.05));
     }
     desired.copy(focus).addScaledVector(delta,fraction);
   }
   camera.position.lerp(desired,1-Math.exp(-dt*10));
   camera.lookAt(focus);
 }
 builder.update();globe.rotation.y+=dt*.15;migMonument.update(dt);drawMinimap();renderer.render(scene,camera)}
animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();resizeGameRenderer()});
document.querySelector('#loading').style.display='none';
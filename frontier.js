import * as T from 'three';
const scene=new T.Scene();
scene.background=new T.Color(0xa9d4ed);
scene.fog=new T.FogExp2(0xa9d4ed,0.008);
const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.1,500);
const renderer=new T.WebGLRenderer({antialias:false});
renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(Math.min(innerWidth,1280),Math.min(innerHeight,720));renderer.domElement.style.width='100vw';renderer.domElement.style.height='100vh';}
resize();addEventListener('resize',resize);document.body.appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xe4f2ff,0x827453,1.7));
const sun=new T.DirectionalLight(0xffebce,2);sun.position.set(40,80,30);scene.add(sun);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;sun.shadow.camera.near=1;sun.shadow.camera.far=180;sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-0.0005;scene.add(sun.target);
function height(x,z){return 3*Math.sin(x*.036)*Math.cos(z*.031)+1.4*Math.sin(x*.08+z*.04);}
const land=new T.PlaneGeometry(300,300,100,100);land.rotateX(-Math.PI/2);
const p=land.attributes.position, colors=[];
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=height(x,z);p.setY(i,y);const c=new T.Color().setHSL(.24,.31,.32+y*.012);colors.push(c.r,c.g,c.b);}
land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
const ground=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));ground.receiveShadow=true;scene.add(ground);
let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
// Lightweight layered woodland: trunks, angled branches and irregular crowns.
const count=180, dummy=new T.Object3D();
const bark=new T.MeshStandardMaterial({color:0x72513a,roughness:1});
const trunk=new T.InstancedMesh(new T.CylinderGeometry(.12,.28,3,7),bark,count);
const branches=new T.InstancedMesh(new T.CylinderGeometry(.045,.12,1.8,5),bark,count*2);
const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),count*4);
const up=new T.Vector3(0,1,0);
for(let i=0;i<count;i++){
 let x=(rand()-.5)*270,z=(rand()-.5)*270;if(Math.abs(x)<8&&Math.abs(z)<12)x+=15;
 let y=height(x,z),s=.75+rand()*.6,angle=rand()*Math.PI*2;
 dummy.rotation.set(0,angle,0);dummy.position.set(x,y+1.5*s,z);dummy.scale.set(s,s,s);dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix);
 for(let j=0;j<2;j++){
  let t=angle+j*Math.PI,dir=new T.Vector3(Math.cos(t)*.65,1,Math.sin(t)*.65).normalize();
  dummy.position.set(x,y+2.7*s,z).addScaledVector(dir,.75*s);
  dummy.quaternion.setFromUnitVectors(up,dir);dummy.scale.set(s,s,s);dummy.updateMatrix();branches.setMatrixAt(i*2+j,dummy.matrix);
 }
 let tint=new T.Color().setHSL(.22+rand()*.06,.32+rand()*.15,.23+rand()*.10);
 for(let j=0;j<4;j++){
  let t=angle+j*2.1,offset=j===0?0:1.0*s;
  dummy.rotation.set(0,t,0);dummy.position.set(x+Math.cos(t)*offset,y+(j===0?4.2:3.5)*s,z+Math.sin(t)*offset);
  dummy.scale.set(1.25*s,(j===0?1.65:1.1)*s,1.25*s);dummy.updateMatrix();leaves.setMatrixAt(i*4+j,dummy.matrix);leaves.setColorAt(i*4+j,tint);
 }
}
scene.add(trunk,branches,leaves);
trunk.castShadow=true;branches.castShadow=true;leaves.castShadow=true;
// Store crown transforms and gently sway them with a shared wind field.
const crownBase=leaves.instanceMatrix.array.slice();
let windTick=0;
function wind(t){
 if(t-windTick<0.05)return;windTick=t;
 const m=leaves.instanceMatrix.array;
 for(let i=0;i<leaves.count;i++){const k=i*16,x=crownBase[k+12],z=crownBase[k+14];
 const wave=Math.sin(t*1.25+x*.12+z*.08)*.12+Math.sin(t*2.1+z*.21)*.035;
 m[k+12]=x+wave;m[k+14]=z+wave*.35;
 }leaves.instanceMatrix.needsUpdate=true;
}
// Procedural non-voxel third-person human placeholder (replaceable with a GLB character later).
const player=new T.Group();scene.add(player);
const skin=new T.MeshStandardMaterial({color:0xb98562,roughness:.88});
const shirt=new T.MeshStandardMaterial({color:0x345d83,roughness:.92});
const trousers=new T.MeshStandardMaterial({color:0x343a43,roughness:1});
const shoes=new T.MeshStandardMaterial({color:0x242321,roughness:1});
function capsule(parent,mat,r,len,x,y,z){const mesh=new T.Mesh(new T.CapsuleGeometry(r,len,3,6),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
const torso=capsule(player,shirt,.34,.62,0,1.32,0);
const head=new T.Mesh(new T.SphereGeometry(.23,12,10),skin);head.position.set(0,2.08,0);head.castShadow=true;player.add(head);
const hair=new T.Mesh(new T.SphereGeometry(.235,12,8,0,Math.PI*2,0,Math.PI*.55),new T.MeshStandardMaterial({color:0x29221e}));hair.position.set(0,2.12,0);player.add(hair);
const armL=new T.Group(),armR=new T.Group();armL.position.set(-.43,1.65,0);armR.position.set(.43,1.65,0);player.add(armL,armR);
capsule(armL,shirt,.13,.38,0,-.25,0);capsule(armL,skin,.105,.28,0,-.58,0);
capsule(armR,shirt,.13,.38,0,-.25,0);capsule(armR,skin,.105,.28,0,-.58,0);
const legL=new T.Group(),legR=new T.Group();legL.position.set(-.18,.92,0);legR.position.set(.18,.92,0);player.add(legL,legR);
capsule(legL,trousers,.16,.42,0,-.27,0);capsule(legL,shoes,.13,.12,0,-.57,-.06);
capsule(legR,trousers,.16,.42,0,-.27,0);capsule(legR,shoes,.13,.12,0,-.57,-.06);
const pos=new T.Vector3(0,0,0),keys=new Set();let yaw=0,pitch=.12,drag=null;
addEventListener('keydown',e=>keys.add(e.code));addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
renderer.domElement.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.006;pitch=Math.max(-1,Math.min(1,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];});
renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
const clock=new T.Clock();let elapsed=0;
renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;wind(elapsed);const f=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),s=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);pos.x+=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*8;pos.z+=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*dt*8;pos.x=Math.max(-140,Math.min(140,pos.x));pos.z=Math.max(-140,Math.min(140,pos.z));pos.y=height(pos.x,pos.z);player.position.set(pos.x,pos.y,pos.z);player.rotation.y=yaw;const moving=Math.min(1,Math.hypot(f,s));const stride=Math.sin(elapsed*9)*moving;legL.rotation.x=stride*.65;legR.rotation.x=-stride*.65;armL.rotation.x=-stride*.48;armR.rotation.x=stride*.48;sun.position.set(pos.x+40,80,pos.z+30);sun.target.position.set(pos.x,0,pos.z);const back=new T.Vector3(Math.sin(yaw)*6,3.2+pitch*3,Math.cos(yaw)*6);camera.position.set(pos.x+back.x,pos.y+back.y,pos.z+back.z);camera.lookAt(pos.x,pos.y+1.25,pos.z);renderer.render(scene,camera);});

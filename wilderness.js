import * as T from 'three';
const scene=new T.Scene();scene.background=new T.Color(0xa7cce1);scene.fog=new T.FogExp2(0xa7cce1,.006);
const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,650);
const r=new T.WebGLRenderer({antialias:false});r.setPixelRatio(1);document.body.prepend(r.domElement);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();const s=Math.min(1,1280/Math.max(innerWidth,innerHeight),720/Math.min(innerWidth,innerHeight));r.setSize(innerWidth*s,innerHeight*s,false);}resize();addEventListener('resize',resize);
scene.add(new T.HemisphereLight(0xd8edff,0x74664a,1.7));const sun=new T.DirectionalLight(0xffe8c0,2.1);sun.position.set(-80,140,60);scene.add(sun);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1});
let seed=872;function rand(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
function height(x,z){const hills=3*Math.sin(x*.025)*Math.cos(z*.019)+2*Math.sin(z*.037+x*.011);const mountains=Math.max(0,Math.hypot(x,z)-65)*.12*(.55+.45*Math.sin(x*.018+z*.013));const river=Math.exp(-Math.pow((x-30-12*Math.sin(z*.025))/9,2));return hills+mountains-river*4;}
const g=new T.PlaneGeometry(600,600,120,120);g.rotateX(-Math.PI/2);const p=g.attributes.position;const colors=[];
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=height(x,z);p.setY(i,h);const c=new T.Color(h>19?0x888c80:h>9?0x77875c:0x69894b);c.multiplyScalar(.91+rand()*.16);colors.push(c.r,c.g,c.b);}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
const water=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshStandardMaterial({color:0x448d9e,roughness:.35,transparent:true,opacity:.76}));water.rotation.x=-Math.PI/2;water.position.y=-2.4;scene.add(water);
// Place vegetation in instanced batches to reduce draw calls.
function batch(geo,material,transforms){const m=new T.InstancedMesh(geo,material,transforms.length);const o=new T.Object3D();transforms.forEach((v,i)=>{o.position.set(v[0],v[1],v[2]);o.scale.set(v[3],v[3],v[3]);o.rotation.y=v[4];o.updateMatrix();m.setMatrixAt(i,o.matrix);});scene.add(m);}
const trunks=[],crowns=[],rocks=[];
for(let i=0;i<850;i++){const x=(rand()-.5)*360,z=(rand()-.5)*360,h=height(x,z);if(h< -1.8||h>15||Math.hypot(x,z)<12)continue;const s=.7+rand()*.65,a=rand()*6.28;trunks.push([x,h+1.6*s,z,s,a]);crowns.push([x,h+3.8*s,z,s,a]);}
batch(new T.CylinderGeometry(.15,.28,3.2,6),mat(0x65482d),trunks);
batch(new T.IcosahedronGeometry(1.65,1),mat(0x3e713d),crowns);
for(let i=0;i<230;i++){const x=(rand()-.5)*300,z=(rand()-.5)*300;rocks.push([x,height(x,z),z,.3+rand()*1.2,rand()*6.28]);}batch(new T.DodecahedronGeometry(1,0),mat(0x79796d),rocks);
const player=new T.Group();function part(geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);player.add(o);}
const skin=mat(0xb08060),cloth=mat(0x354e63),pants=mat(0x29343c);
part(new T.CapsuleGeometry(.23,.46,4,8),cloth,0,1.2,0);part(new T.SphereGeometry(.18,10,8),skin,0,1.8,0);
for(const s of [-1,1]){part(new T.CapsuleGeometry(.11,.58,3,6),pants,s*.13,.48,0);part(new T.CapsuleGeometry(.09,.45,3,6),cloth,s*.33,1.15,0);}scene.add(player);
let x=0,z=0,yaw=0,pitch=.35;const keys={},joy={x:0,y:0};const j=document.querySelector('#joy'),knob=document.querySelector('#knob');let jid=null,lid=null,lx=0,ly=0;
function moveJoy(e){const b=j.getBoundingClientRect();let dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;const d=Math.hypot(dx,dy),max=38;if(d>max){dx*=max/d;dy*=max/d;}joy.x=dx/max;joy.y=dy/max;knob.style.transform='translate('+dx+'px,'+dy+'px)';}
j.onpointerdown=e=>{jid=e.pointerId;j.setPointerCapture(jid);moveJoy(e);};j.onpointermove=e=>{if(e.pointerId===jid)moveJoy(e);};function stop(e){if(e.pointerId===jid){jid=null;joy.x=joy.y=0;knob.style.transform='';}}j.onpointerup=stop;j.onpointercancel=stop;
const look=document.querySelector('#look');look.onpointerdown=e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;look.setPointerCapture(lid);};look.onpointermove=e=>{if(e.pointerId!==lid)return;yaw-=(e.clientX-lx)*.008;pitch=Math.max(.1,Math.min(1,pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY;};look.onpointerup=look.onpointercancel=()=>lid=null;
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const clock=new T.Clock();function frame(){requestAnimationFrame(frame);const dt=Math.min(.05,clock.getDelta());let a=joy.x+(keys.d?1:0)-(keys.a?1:0),b=joy.y+(keys.s?1:0)-(keys.w?1:0);const n=Math.max(1,Math.hypot(a,b));a/=n;b/=n;const dx=a*Math.cos(yaw)+b*Math.sin(yaw),dz=-a*Math.sin(yaw)+b*Math.cos(yaw);x=Math.max(-280,Math.min(280,x+dx*dt*6));z=Math.max(-280,Math.min(280,z+dz*dt*6));const h=height(x,z);player.position.set(x,h,z);if(Math.hypot(dx,dz)>.02)player.rotation.y=Math.atan2(dx,dz);camera.position.set(x+Math.sin(yaw)*7,h+3+Math.sin(pitch)*4,z+Math.cos(yaw)*7);camera.lookAt(x,h+1.2,z);r.render(scene,camera);}frame();

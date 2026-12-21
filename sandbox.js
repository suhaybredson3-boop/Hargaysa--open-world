import * as T from 'three';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.background=new T.Color(0x9ec9e0);scene.fog=new T.Fog(0x9ec9e0,90,230);
const camera=new T.PerspectiveCamera(62,1,.1,400);
const r=new T.WebGLRenderer({antialias:false});r.setPixelRatio(1);document.body.prepend(r.domElement);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();let s=Math.min(1,1280/Math.max(innerWidth,innerHeight),720/Math.min(innerWidth,innerHeight));r.setSize(innerWidth*s,innerHeight*s,false);}resize();addEventListener('resize',resize);
scene.add(new T.HemisphereLight(0xdcefff,0x817354,1.8));const sun=new T.DirectionalLight(0xffe8c1,2);sun.position.set(-40,70,30);scene.add(sun);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
const grass=mat(0x71924c),sand=mat(0xcab47c),water=mat(0x39899d),wood=mat(0x9b683c),stone=mat(0x99998c),metal=mat(0x65777e),roof=mat(0x9d573c),leaf=mat(0x47743b),skin=mat(0xb87c56),cloth=mat(0x426b82);
function mesh(g,m,x,y,z,parent=scene){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
const cube=new T.BoxGeometry(1,1,1);
function box(m,x,y,z,w,h,d,parent=scene){let o=mesh(cube,m,x,y,z,parent);o.scale.set(w,h,d);return o;}
let land='flat',world=new T.Group();scene.add(world);let x=0,z=0,yaw=0,pitch=.3;
function ground(x,z){let dist=Math.hypot(x,z);if(land==='flat')return 0;if(land==='island')return Math.max(-4,Math.min(0,(78-dist)*.23));return Math.max(-4,Math.min(0,(90-Math.hypot(x-28,z))*.25));}
function generate(){scene.remove(world);harvestables.length=0;world=new T.Group();scene.add(world);const g=new T.PlaneGeometry(300,300,100,100);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));g.computeVertexNormals();mesh(g,grass,0,0,0,world);if(land!=='flat'){let sea=mesh(new T.PlaneGeometry(300,300),water,0,-1.2,0,world);sea.rotation.x=-Math.PI/2;}
let seed=45;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
for(let i=0;i<90;i++){let a=(rand()-.5)*145,b=(rand()-.5)*145;if(Math.hypot(a,b)<12||ground(a,b)<-1)continue;let h=ground(a,b);const tree=new T.Group();tree.position.set(a,h,b);world.add(tree);mesh(new T.CylinderGeometry(.18,.28,3,6),wood,0,1.5,0,tree);mesh(new T.IcosahedronGeometry(1.6,1),leaf,0,3.4,0,tree);harvestables.push({obj:tree,x:a,z:b,kind:'wood'});}
for(let i=0;i<32;i++){let a=(rand()-.5)*100,b=(rand()-.5)*100;if(Math.hypot(a,b)<6||ground(a,b)<-1)continue;let h=ground(a,b);let rock=mesh(new T.DodecahedronGeometry(.65,0),stone,a,h+.35,b,world);harvestables.push({obj:rock,x:a,z:b,kind:'stone'});}
x=0;z=0;clearBuilds();} 
const player=new T.Group();scene.add(player);
mesh(new T.CapsuleGeometry(.23,.48,4,8),cloth,0,1.22,0,player);mesh(new T.SphereGeometry(.18,10,8),skin,0,1.79,0,player);
for(const s of [-1,1]){mesh(new T.CapsuleGeometry(.1,.56,3,6),metal,s*.13,.47,0,player);mesh(new T.CapsuleGeometry(.085,.45,3,6),cloth,s*.32,1.17,0,player);}
const npc=new T.Group();scene.add(npc);mesh(new T.CapsuleGeometry(.23,.48,4,8),roof,0,1.22,0,npc);mesh(new T.SphereGeometry(.18,10,8),skin,0,1.79,0,npc);for(const s of [-1,1]){mesh(new T.CapsuleGeometry(.1,.56,3,6),metal,s*.13,.47,0,npc);mesh(new T.CapsuleGeometry(.085,.45,3,6),roof,s*.32,1.17,0,npc);}
const builds=new T.Group();scene.add(builds);let placed=[];
function clearBuilds(){builds.clear();placed=[];}
const resources={wood:0,stone:0};const harvestables=[];
const catalog={
'Wood':['Oak','Spruce','Birch','Dark Oak','Cherry'].flatMap(n=>['Wall','Floor','Pillar','Roof'].map(s=>n+' '+s)),
'Stone':['Stone','Cobblestone','Stone Bricks','Deepslate','Andesite'],
'Concrete & Terracotta':['Concrete','Terracotta'].flatMap(n=>['White','Black','Red','Orange','Yellow','Green','Cyan','Blue','Purple','Pink','Brown','Gray'].map(c=>c+' '+n)),
'Glass':['Glass','Tinted Glass','Glass Pane'],
'Shapes':['Stairs','Slab','Trapdoor','Fence','Door'],
'Plants':['Leaves','Vines','Azalea','Flower Pot','Moss'],
'Lighting':['Lantern','Soul Lantern','Glowstone','Sea Lantern','Froglight','Candle'],
'Fabric':['Banner','Wool','Carpet','Curtain'],
'Interior':['Item Frame','Armor Stand','Painting','Bookshelf','Bed']};
const types=Object.values(catalog).flat();const mats=types.map(n=>{let c=n.includes('Glass')?0x9bdde5:n.includes('Cherry')?0xdba5a3:n.includes('Birch')?0xd9c392:n.includes('Spruce')?0x785333:n.includes('Dark Oak')?0x513321:/Stone|stone|Deepslate|Andesite/.test(n)?0x85888a:/Leaves|Vines|Azalea|Moss/.test(n)?0x4b943f:/Lantern|Glowstone|Candle|Froglight/.test(n)?0xffcc67:n.includes('Red')?0xc44843:n.includes('Blue')?0x416bc1:0xa97950;let m=mat(c);if(n.includes('Glass')){m.transparent=true;m.opacity=.45;}if(/Lantern|Glowstone|Candle|Froglight/.test(n)){m.emissive=new T.Color(c);m.emissiveIntensity=.7;}return m;});let mode='survival';let selected=0,tool=0;const tools=['Build tool','Hammer','Pickaxe'];let target=null;
const held=new T.Group();player.add(held);held.position.set(.37,1.05,.25);const handle=mesh(new T.CylinderGeometry(.035,.045,.65,8),wood,0,.12,0,held);handle.rotation.x=.45;const head=box(metal,0,.43,.14,.35,.13,.13,held);held.visible=false;
const ghost=box(new T.MeshBasicMaterial({color:0x7df2a2,wireframe:true,transparent:true,opacity:.8}),0,0,0,1,1,1);
function dimensions(i){let n=types[i];return /Floor|Roof|Slab|Trapdoor|Carpet/.test(n)?[2,.18,2]:/Pillar|Fence/.test(n)?[.25,2,.25]:/Candle|Pot|Lantern/.test(n)?[.4,.6,.4]:/Bed/.test(n)?[1, .5,2]:/Glass Pane|Door|Painting|Frame|Banner|Curtain/.test(n)?[1,1.8,.12]:/Wall|Glass|Bookshelf/.test(n)?[2,2,.18]:[1,1,1];}
function aim(){let ax=x-Math.sin(yaw)*3,az=z-Math.cos(yaw)*3;let gx=Math.round(ax),gz=Math.round(az);let gy=Math.max(-1.1,ground(gx,gz));return [gx,gy,gz];}
function updateGhost(){target=aim();let [a,b,c]=target;let [w,h,d]=dimensions(selected);ghost.position.set(a,b+h/2,c);ghost.scale.set(w,h,d);}
function status(msg=''){$('status').textContent=types[selected]+' · '+tools[tool]+' · '+(mode==='creative'?'Creative ∞':'Wood '+resources.wood+' / Stone '+resources.stone)+(msg?' · '+msg:'');}
$('bag').onclick=()=>{selected=(selected+1)%types.length;status();updateGhost();};
$('tool').onclick=()=>{tool=(tool+1)%tools.length;held.visible=tool!==0;head.scale.set(tool===2?.65:.35,.13,.13);status();};
$('build').onclick=()=>{if(tool!==0){let best=null,dist=5;for(const item of harvestables){if((tool===1&&item.kind!=='wood')||(tool===2&&item.kind!=='stone'))continue;let d=Math.hypot(item.x-x,item.z-z);if(d<dist){dist=d;best=item;}}if(!best){status(tool===1?'Move near a tree':'Move near a rock');return;}world.remove(best.obj);harvestables.splice(harvestables.indexOf(best),1);resources[best.kind]+=3;status('Gathered '+best.kind);return;}let [a,b,c]=aim(),[w,h,d]=dimensions(selected);if(b<-.9){status('Too deep');return;}if(placed.length>=300){status('Build limit');return;}const cost=/Stone|Deepslate|Andesite|Concrete|Terracotta/.test(types[selected])?'stone':'wood';if(mode!=='creative'){if(resources[cost]<1){status('Gather '+cost+' first');return;}resources[cost]--;}let o=box(mats[selected],a,b+h/2,c,w,h,d,builds);placed.push(o);status('Placed');};
$('remove').onclick=()=>{let [a,b,c]=aim();let best=null,dist=2;for(const o of placed){let d=Math.hypot(o.position.x-a,o.position.z-c);if(d<dist){dist=d;best=o;}}if(best){builds.remove(best);placed=placed.filter(o=>o!==best);status('Removed');}else status('Nothing nearby');};
$('land').onchange=()=>{land=$('land').value;generate();status('New terrain');};
const j=$('joy'),knob=$('knob'),look=$('look');let jid=null,lid=null,lx=0,ly=0,jx=0,jy=0;
function moveJoy(e){let b=j.getBoundingClientRect(),a=e.clientX-b.left-b.width/2,c=e.clientY-b.top-b.height/2,d=Math.hypot(a,c),m=36;if(d>m){a*=m/d;c*=m/d;}jx=a/m;jy=c/m;knob.style.transform='translate('+a+'px,'+c+'px)';}
j.onpointerdown=e=>{jid=e.pointerId;j.setPointerCapture(jid);moveJoy(e);};j.onpointermove=e=>{if(e.pointerId===jid)moveJoy(e);};function stop(e){if(e.pointerId===jid){jid=null;jx=jy=0;knob.style.transform='';}}j.onpointerup=j.onpointercancel=stop;
look.onpointerdown=e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;look.setPointerCapture(lid);};look.onpointermove=e=>{if(e.pointerId!==lid)return;yaw-=(e.clientX-lx)*.008;pitch=Math.max(.1,Math.min(1,pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY;};look.onpointerup=look.onpointercancel=()=>lid=null;
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
generate();status();const clock=new T.Clock();let time=0;
function frame(){requestAnimationFrame(frame);let dt=Math.min(.05,clock.getDelta());time+=dt;environment(time);let a=jx+(keys.d?1:0)-(keys.a?1:0),b=jy+(keys.s?1:0)-(keys.w?1:0),n=Math.max(1,Math.hypot(a,b));a/=n;b/=n;let dx=a*Math.cos(yaw)+b*Math.sin(yaw),dz=-a*Math.sin(yaw)+b*Math.cos(yaw);let nx=Math.max(-70,Math.min(70,x+dx*dt*5)),nz=Math.max(-70,Math.min(70,z+dz*dt*5));if(ground(nx,nz)>=-1.1){x=nx;z=nz;}let h=ground(x,z);player.position.set(x,h,z);if(Math.hypot(dx,dz)>.02)player.rotation.y=Math.atan2(dx,dz);let tx=x+5*Math.sin(time*.12),tz=z+5*Math.cos(time*.12);npc.position.set(tx,Math.max(-1.1,ground(tx,tz)),tz);npc.rotation.y=time*.12;camera.position.set(x+Math.sin(yaw)*7,h+3+Math.sin(pitch)*4,z+Math.cos(yaw)*7);camera.lookAt(x,h+1.2,z);updateGhost();r.render(scene,camera);}frame();

$('worldForm').onsubmit=e=>{e.preventDefault();mode=$('worldMode').value;land=$('worldLand').value;$('land').value=land;resources.wood=0;resources.stone=0;generate();$('createWorld').hidden=true;status(mode==='creative'?'Unlimited building':'Collect materials');};

const category=$('category'),item=$('item');for(const k of Object.keys(catalog))category.add(new Option(k,k));
function fillItems(){item.replaceChildren();for(const n of catalog[category.value])item.add(new Option(n,n));item.value=types[selected];}
category.onchange=()=>{fillItems();selected=types.indexOf(item.value);status();updateGhost();};item.onchange=()=>{selected=types.indexOf(item.value);status();updateGhost();};fillItems();
$('bag').onclick=()=>{$('catalog').hidden=!$('catalog').hidden;};$('closeBag').onclick=()=>$('catalog').hidden=true;
let worldTime='day',climate='clear';
$('worldForm').addEventListener('submit',()=>{worldTime=$('worldTime').value;climate=$('worldClimate').value;});
const weatherGeo=new T.BufferGeometry(), weatherPos=new Float32Array(450*3);for(let i=0;i<450;i++){weatherPos[i*3]=(Math.random()-.5)*45;weatherPos[i*3+1]=Math.random()*20;weatherPos[i*3+2]=(Math.random()-.5)*45;}weatherGeo.setAttribute('position',new T.BufferAttribute(weatherPos,3));const weather=new T.Points(weatherGeo,new T.PointsMaterial({color:0xd5edff,size:.07,transparent:true,opacity:.7}));scene.add(weather);
const baseSky=new T.Color(0x9ec9e0),nightSky=new T.Color(0x17233d);
function environment(t){let w=climate==='auto'?['clear','rain','wind','ice'][Math.floor(t/30)%4]:climate;let dark=worldTime==='night'?1:worldTime==='cycle'?(1-Math.cos(t*Math.PI/60))/2:0;scene.background.copy(baseSky).lerp(nightSky,dark);scene.fog.color.copy(scene.background);sun.intensity=2-dark*1.65;weather.visible=w==='rain'||w==='ice'||w==='wind';weather.position.set(x,0,z);weather.material.size=w==='ice'?.17:.07;let p=weatherGeo.attributes.position;for(let i=0;i<450;i++){let y=p.getY(i)-.14;if(y<0)y=20;p.setY(i,y);if(w==='wind'||w==='ice')p.setX(i,((p.getX(i)+22.5+.08)%45)-22.5);}p.needsUpdate=true;}

const toolIcons={
'Build tool':'<path d="M5 7l11 11M4 5l4-2 5 5-4 4z"/>',
'Hammer':'<path d="M10 10l-6 10 3 2 7-10M5 7l4-5 10 5-3 5z"/>',
'Pickaxe':'<path d="M12 7L4 21l3 1 8-14M3 9Q12 -1 22 9L13 5z"/>',
'Axe':'<path d="M12 8L4 21l3 1 8-13M11 3l9 2-2 9-8-5z"/>',
'Shovel':'<path d="M12 9L5 21l2 1 7-12M12 2l7 3-2 7-7-3z"/>',
'Hoe':'<path d="M14 6L5 21l3 1 9-15M12 3l10 3-2 4-9-3z"/>',
'Wrench':'<path d="M4 20l10-11Q9 1 18 2l-3 5 3 2 4-4q1 9-7 7L7 22z"/>',
'Paint brush':'<path d="M13 10l6-8 3 3-8 8M12 9l4 5-4 6-8 2 2-8z"/>',
'Bucket':'<path d="M4 9h16l-2 12H6zM6 9Q6 0 12 2q6-2 6 7"/>',
'Shears':'<path d="M8 15L20 2M15 15L3 2"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="18" r="3"/>',
'Torch':'<path d="M9 10l6 1-3 11-5-2zM12 10Q4 6 13 1q-1 4 4 5 2 5-5 4"/>',
'Fishing rod':'<path d="M3 21Q8 2 19 2L9 21M19 2v13q0 5-4 3"/>'
};
const gallery=$('toolGallery');let equipped='Build tool';
for(const [name,path] of Object.entries(toolIcons)){
 const btn=document.createElement('button');btn.type='button';btn.innerHTML='<svg viewBox="0 0 24 24" fill="#c8a16a" stroke="#f6e3b4" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg><span>'+name+'</span>';
 btn.onclick=()=>{equipped=name;tool=name==='Build tool'?0:name==='Pickaxe'?2:1;held.visible=tool!==0;head.scale.set(tool===2?.65:.35,.13,.13);status(name+' selected');$('catalog').hidden=true;};gallery.appendChild(btn);
}

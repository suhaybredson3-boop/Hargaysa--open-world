import * as T from 'three';
import { setupTools } from './tools.js';
import { createBlockModel } from './block-models.js';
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
let armMesh;for(const s of [-1,1]){mesh(new T.CapsuleGeometry(.1,.56,3,6),metal,s*.13,.47,0,player);const a=mesh(new T.CapsuleGeometry(.085,.45,3,6),cloth,s*.32,1.17,0,player);if(s===1)armMesh=a;}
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
// Keep original entries first so saved block indexes from older worlds remain valid.
Object.assign(catalog,{
'More Timber':['Acacia','Mangrove','Bamboo','Pine','Palm','Crimson','Warped'].flatMap(n=>['Wall','Floor','Pillar','Roof','Log','Planks'].map(s=>n+' '+s)),
'Stone Variants':['Granite','Polished Granite','Diorite','Polished Diorite','Calcite','Basalt','Polished Basalt','Blackstone','Slate','Marble','Quartz Block','Sandstone','Red Sandstone','Smooth Sandstone','Mud Bricks','Mossy Stone Bricks','Cracked Stone Bricks','Chiseled Stone','Gravel','Cobble Path'],
'Colored Building':['White Concrete','Light Gray Concrete','Gray Concrete','Black Concrete','Brown Concrete','Red Concrete','Orange Concrete','Yellow Concrete','Lime Concrete','Green Concrete','Cyan Concrete','Light Blue Concrete','Blue Concrete','Purple Concrete','Magenta Concrete','Pink Concrete','White Terracotta','Gray Terracotta','Black Terracotta','Red Terracotta','Orange Terracotta','Yellow Terracotta','Green Terracotta','Blue Terracotta','Purple Terracotta','Pink Terracotta'],
'Glass & Windows':['Blue Glass','Green Glass','Amber Glass','Frosted Glass','Clear Window','Tinted Window','Large Window','Arched Window','Skylight','Glass Door','Sliding Glass Door','Window Frame'],
'Structural Parts':['Wooden Beam','Steel Beam','Stone Pillar','Round Column','Arch','Door Frame','Double Door','Sliding Door','Garage Door','Wooden Trapdoor','Metal Trapdoor','Roof Tile','Roof Ridge','Roof Gable','Foundation','Concrete Slab','Wooden Stairs','Stone Stairs','Metal Stairs','Ramp','Scaffold','Ladder','Fence Gate','Iron Railing','Balcony Rail','Corner Wall','Half Wall','Decorative Wall Trim'],
'Garden & Nature':['Fern','Tall Grass','Wildflower','Rose Bush','Sunflower','Small Tree','Potted Plant','Hanging Plant','Flower Bed','Hedge','Tree Leaves','Ivy Vines','Mushroom','Cactus','Reeds','Water Lily','Garden Rock'],
'Lighting & Fabric':['Wall Lantern','Hanging Lantern','Ceiling Lamp','Chandelier','Wall Sconce','Streetlight','Campfire','Torch','Redstone Lamp','Blue Lamp','Rug','Large Rug','Tapestry','Wall Banner','Window Curtain','Roller Blind','Awning','Floor Mat'],
'Interior Furniture':['Wooden Chair','Dining Chair','Office Chair','Stool','Wooden Table','Dining Table','Coffee Table','Desk','Bookshelf','Bookcase','Wardrobe','Cabinet','Chest of Drawers','Sofa','Two Seat Sofa','Armchair','Bedside Table','Double Bed','Single Bed','Bunk Bed','Kitchen Counter','Kitchen Island','Dining Bench','Wall Shelf','Coat Rack'],
'Home Fixtures':['Kitchen Sink','Bathroom Sink','Toilet','Bathtub','Shower','Fridge','Kitchen Stove','Oven','Microwave','Mirror','Wall Clock','Grandfather Clock','Television','Computer Monitor','Speaker','Ceiling Fan','Radiator','Fireplace','Door Mat','Laundry Machine'],
'Outdoor Decoration':['Garden Bench','Park Bench','Picnic Table','Mailbox','Trash Bin','Recycling Bin','Water Fountain','Bird Bath','Planter Box','Stone Statue','Garden Statue','Sign Post','Road Sign','Flag Pole','Flag','Swing','Playground Slide','Street Bollard','Wood Barrel','Water Barrel','Decorative Rock','Garden Gate']
});
const types=Object.values(catalog).flat();const mats=types.map(n=>{let col=n.includes('Glass')||n.includes('Window')?0x9bdde5:n.includes('Cherry')?0xdba5a3:n.includes('Birch')?0xd9c392:/Spruce|Pine/.test(n)?0x785333:/Dark Oak|Crimson/.test(n)?0x513321:/Stone|Deepslate|Andesite|Granite|Diorite|Basalt|Blackstone|Marble|Quartz|Slate|Gravel|Cobble/.test(n)?0x85888a:/Leaves|Vines|Azalea|Moss|Fern|Grass|Hedge|Ivy|Reeds|Lily|Plant|Tree/.test(n)?0x4b943f:/Lantern|Glowstone|Candle|Froglight|Lamp|Sconce|Campfire|Torch|Streetlight/.test(n)?0xffcc67:/Red|Rose/.test(n)?0xc44843:/Blue|Cyan/.test(n)?0x416bc1:/Wood|Oak|Bamboo|Palm|Mangrove/.test(n)?0x9b7048:0xa97950;let m=mat(col);if(n.includes('Glass')||n.includes('Window')){m.transparent=true;m.opacity=.45;}if(/Lantern|Glowstone|Candle|Froglight|Lamp|Sconce|Campfire|Torch|Streetlight/.test(n)){m.emissive=new T.Color(col);m.emissiveIntensity=.7;}return m;});let mode='survival';let selected=0;let target=null;
const ghost=box(new T.MeshBasicMaterial({color:0x7df2a2,wireframe:true,transparent:true,opacity:.8}),0,0,0,1,1,1);
let buildScale=1;
function dimensions(i){const n=typeof i==='number'?types[i]:i;const size=/Floor|Roof|Slab|Trapdoor|Carpet|Rug|Mat|Skylight/.test(n)?[2,.18,2]:/Stairs/.test(n)?[2,.9,2]:/Pillar|Column/.test(n)?[.42,2.6,.42]:/Fence|Railing|Gate|Scaffold|Balcony|Bollard/.test(n)?[1.4,1.1,.18]:/Bed/.test(n)?[1,.5,2]:/Table|Desk|Counter|Bench|Island/.test(n)?[1.4,.78,1]:/Chair|Stool|Armchair/.test(n)?[.72,1.1,.72]:/Sofa|Couch/.test(n)?[1.8,.9,.82]:/Lamp|Lantern|Streetlight|Pole|Clock|Fan|Rack/.test(n)?[.55,1.5,.55]:/Plant|Flower|Tree|Hedge|Statue|Fountain|Slide|Barrel|Trash Bin|Mailbox/.test(n)?[.9,1.3,.9]:/Door|Window|Glass Pane|Curtain|Painting|Frame|Banner|Blind|Mirror|Sign|Flag/.test(n)?[1,1.9,.16]:/Bookshelf|Bookcase|Wardrobe|Cabinet|Fridge|Oven|Fireplace|Machine/.test(n)?[1.15,1.8,.48]:/Wall|Glass|Concrete|Terracotta/.test(n)?[2,2,.18]:[1,1,1];return size.map(v=>v*buildScale);}
function createBlock(type,x,y,z,w,h,d,parent){const obj=createBlockModel(T,type,mats[types.indexOf(type)]);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.userData.type=type;parent.add(obj);return obj;}
function aim(){let ax=x-Math.sin(yaw)*3,az=z-Math.cos(yaw)*3;let gx=Math.round(ax),gz=Math.round(az);let gy=Math.max(-1.1,ground(gx,gz));return [gx,gy,gz];}
function updateGhost(){target=aim();let [a,b,c]=target;let [w,h,d]=dimensions(selected);ghost.position.set(a,b+h/2,c);ghost.scale.set(w,h,d);}
let flash='',flashAt=0;
function status(msg=''){flash=msg;flashAt=performance.now();$('status').textContent=types[selected]+(msg?' · '+msg:'');}
$('remove').onclick=()=>{let [a,b,c]=aim();let best=null,dist=2;for(const o of placed){let d=Math.hypot(o.position.x-a,o.position.z-c);if(d<dist){dist=d;best=o;}}if(best){builds.remove(best);placed=placed.filter(o=>o!==best);tools.removed();status('Removed');}else status('Nothing nearby');};
$('land').onchange=()=>{tools.save();land=$('land').value;generate();tools.start(true);status('New terrain');};
const j=$('joy'),knob=$('knob'),look=$('look');let jid=null,lid=null,lx=0,ly=0,jx=0,jy=0;
function moveJoy(e){let b=j.getBoundingClientRect(),a=e.clientX-b.left-b.width/2,c=e.clientY-b.top-b.height/2,d=Math.hypot(a,c),m=36;if(d>m){a*=m/d;c*=m/d;}jx=a/m;jy=c/m;knob.style.transform='translate('+a+'px,'+c+'px)';}
j.onpointerdown=e=>{jid=e.pointerId;j.setPointerCapture(jid);moveJoy(e);};j.onpointermove=e=>{if(e.pointerId===jid)moveJoy(e);};function stop(e){if(e.pointerId===jid){jid=null;jx=jy=0;knob.style.transform='';}}j.onpointerup=j.onpointercancel=stop;
look.onpointerdown=e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;look.setPointerCapture(lid);};look.onpointermove=e=>{if(e.pointerId!==lid)return;yaw-=(e.clientX-lx)*.008;pitch=Math.max(.1,Math.min(1,pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY;};look.onpointerup=look.onpointercancel=()=>lid=null;
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const tools=setupTools({scene,camera,player,builds,box,createBlock,catalog,armMesh,skin,mats,types,dimensions,harvestables,ground,aim,status,
 mode:()=>mode,land:()=>land,world:()=>world,placed:()=>placed,yaw:()=>yaw,selected:()=>selected,
 select:i=>{selected=i;updateGhost();},setBuildScale:v=>{buildScale=Math.max(.5,Math.min(3,Number(v)||1));updateGhost();},getBuildScale:()=>buildScale,setPosition:(a,b)=>{x=a;z=b;}});
$('build').onclick=()=>tools.place();
generate();status();const clock=new T.Clock();let time=0;
function frame(){requestAnimationFrame(frame);let dt=Math.min(.05,clock.getDelta());time+=dt;environment(time);let a=jx+(keys.d?1:0)-(keys.a?1:0),b=jy+(keys.s?1:0)-(keys.w?1:0),n=Math.max(1,Math.hypot(a,b));a/=n;b/=n;let dx=a*Math.cos(yaw)+b*Math.sin(yaw),dz=-a*Math.sin(yaw)+b*Math.cos(yaw);let nx=Math.max(-70,Math.min(70,x+dx*dt*5*tools.speed())),nz=Math.max(-70,Math.min(70,z+dz*dt*5*tools.speed()));if(ground(nx,nz)>=-1.1){x=nx;z=nz;}let h=ground(x,z);player.position.set(x,h+tools.elevation(),z);if(Math.hypot(dx,dz)>.02)player.rotation.y=Math.atan2(dx,dz);let tx=x+5*Math.sin(time*.12),tz=z+5*Math.cos(time*.12);npc.position.set(tx,Math.max(-1.1,ground(tx,tz)),tz);npc.rotation.y=time*.12;camera.position.set(x+Math.sin(yaw)*7,h+3+Math.sin(pitch)*4,z+Math.cos(yaw)*7);camera.lookAt(x,h+1.2,z);updateGhost();tools.update(dt);r.render(scene,camera);}

function createWorld(resume){mode=$('worldMode').value;land=$('worldLand').value;$('land').value=land;yaw=0;generate();tools.start(resume);$('createWorld').hidden=true;status(resume?'Saved world loaded':mode==='creative'?'Unlimited building':'Collect materials');}
$('worldForm').onsubmit=e=>{e.preventDefault();mode=$('worldMode').value;land=$('worldLand').value;if(tools.hasSave()&&!confirm('Start a new world? The saved world for this type and mode will be replaced.'))return;createWorld(false);};
$('resume').onclick=()=>{worldTime=$('worldTime').value;climate=$('worldClimate').value;mode=$('worldMode').value;land=$('worldLand').value;if(!tools.hasSave()){$('resume').textContent='No save for this world type and mode';return;}createWorld(true);};
for(const id of['worldMode','worldLand'])$(id).addEventListener('change',()=>$('resume').textContent='Continue saved world');
let worldTime='day',climate='clear';
$('worldForm').addEventListener('submit',()=>{worldTime=$('worldTime').value;climate=$('worldClimate').value;});
const weatherGeo=new T.BufferGeometry(), weatherPos=new Float32Array(450*3);for(let i=0;i<450;i++){weatherPos[i*3]=(Math.random()-.5)*45;weatherPos[i*3+1]=Math.random()*20;weatherPos[i*3+2]=(Math.random()-.5)*45;}weatherGeo.setAttribute('position',new T.BufferAttribute(weatherPos,3));const weather=new T.Points(weatherGeo,new T.PointsMaterial({color:0xd5edff,size:.07,transparent:true,opacity:.7}));scene.add(weather);
const baseSky=new T.Color(0x9ec9e0),nightSky=new T.Color(0x17233d);
function environment(t){let w=climate==='auto'?['clear','rain','wind','ice'][Math.floor(t/30)%4]:climate;let dark=worldTime==='night'?1:worldTime==='cycle'?(1-Math.cos(t*Math.PI/60))/2:0;scene.background.copy(baseSky).lerp(nightSky,dark);scene.fog.color.copy(scene.background);sun.intensity=2-dark*1.65;weather.visible=w==='rain'||w==='ice'||w==='wind';weather.position.set(x,0,z);weather.material.size=w==='ice'?.17:.07;let p=weatherGeo.attributes.position;for(let i=0;i<450;i++){let y=p.getY(i)-.14;if(y<0)y=20;p.setY(i,y);if(w==='wind'||w==='ice')p.setX(i,((p.getX(i)+22.5+.08)%45)-22.5);}p.needsUpdate=true;}
frame();

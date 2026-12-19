// Civilian jobs and regional travel prototype
export function setupWorldLife({THREE,scene,player,buildings,isDriving}){
const root=new THREE.Group();scene.add(root);
const jobs=[['Hargeysa','Dukaan','Iibiye','Alaabta habee oo shelf-yada kala hagaaji',10,30000],['Hargeysa','Isbitaal','Soo-dhoweeye','Diiwaanka bukaannada habee',15,45000],['Hargeysa','Degmada','Shaqaale','Faylasha iyo waraaqaha kala saar',12,40000],['Hargeysa','Xarunta adeegga','Farsamo-yaqaan','Agabka hubi oo diyaari',14,60000],['Hargeysa','Suuqa Waaheen','Ganacsade','Alaabta tirso oo sanduuqyada habee',16,60000],['Hargeysa','Deero Mall','Shaqaale','Alaabta dukaanka dhig oo qiimayaasha hubi',18,75000],['Hargeysa','Huteel','Soo-dhoweeye','Qolalka iyo diiwaanka martida hubi',15,60000],['Hargeysa','Goob dhisme','Shaqaale dhisme','Qalabka kala saar oo goobta nadiifi',20,90000]];
const mat=c=>new THREE.MeshStandardMaterial({color:c});
const wall=mat(0xd8c4a4),roof=mat(0x777f82),cloth=mat(0x465c70),skin=mat(0x895b43);
function box(w,h,d,m,x,y,z,parent=root){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);parent.add(o);}
const places=[];
let cursor=0;
for(const [city,name,role,task,pay,duration] of jobs){
let spot=null;
while(cursor<484&&!spot){let n=cursor++,x=-260+n%22*24,z=-260+Math.floor(n/22)*24;
if(buildings.some(b=>Math.abs(x-b.x)<b.w/2+7&&Math.abs(z-b.z)<b.d/2+7))continue;
if(places.some(p=>Math.abs(x-p.x)<14&&Math.abs(z-p.z)<14))continue;spot={x,z};}
if(!spot)break;
const {x,z}=spot;
box(10,.12,10,roof,x,0,z);box(10,3,.35,wall,x,.12,z-4.8);
box(.35,3,9.6,wall,x-4.8,.12,z);box(.35,3,9.6,wall,x+4.8,.12,z);
box(10,.25,10,roof,x,3.12,z);
for(const [dx,dz,w,d] of [[0,-4.8,10,.35],[-4.8,0,.35,9.6],[4.8,0,.35,9.6]])buildings.push({x:x+dx,z:z+dz,w,d,h:3});
box(.85,1.25,.5,cloth,x,.15,z);box(.7,.65,.65,cloth,x,1.4,z);box(.42,.35,.06,skin,x,1.55,z+.34);
const ring=new THREE.Mesh(new THREE.RingGeometry(1.6,2.15,32),new THREE.MeshBasicMaterial({color:0x328cff,side:THREE.DoubleSide,transparent:true,opacity:.8}));
ring.rotation.x=-Math.PI/2;ring.position.set(x,.19,z+6.5);root.add(ring);
places.push({x,z,city,name,role,task,pay,duration,ring});}
const ui=document.createElement('div');ui.style.cssText='position:fixed;z-index:30;bottom:25%;left:50%;transform:translateX(-50%);width:min(320px,85%);background:#17232e;color:white;padding:12px;border-radius:12px;font:15px sans-serif;text-align:center;display:none';document.body.appendChild(ui);
const hud=document.createElement('div');hud.style.cssText='position:fixed;top:95px;right:8px;z-index:10;background:#17232e;color:#ffd46b;padding:6px;border-radius:8px;font:bold 14px sans-serif';document.body.appendChild(hud);
let balance=0,active=null,panel=false,shown='';
try{balance=Number(localStorage.getItem('ztl-world-money'))||0;}catch{}
function save(){hud.textContent='Lacag: 
function btn(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:4px;padding:9px;border:0;border-radius:8px;background:#e9b747;color:#17212a;font-weight:bold';b.onclick=fn;ui.appendChild(b);}
function message(s){ui.replaceChildren();const p=document.createElement('p');p.textContent=s;ui.appendChild(p);ui.style.display='block';}
function close(){panel=false;shown='';ui.style.display='none';}
function talk(p){panel=true;message(p.role+': Soo dhawoow! Ma rabtaa shaqada: '+p.task+'?');btn('Haa',()=>{active=p;close();});btn('Maya',close);}
const travel=document.createElement('button');travel.textContent='Goobaha';travel.style.cssText='position:fixed;z-index:15;top:135px;right:8px;background:#e9b747;color:#17212a;padding:7px;border:0;border-radius:8px';document.body.appendChild(travel);
travel.onclick=()=>{panel=true;message('Goobaha — dooro meesha aad u socoto');for(const p of places)btn(p.city+' · '+p.name,()=>{window.dispatchEvent(new CustomEvent('ztl-waypoint',{detail:{x:p.x,z:p.z,label:p.city+' · '+p.name}}));close();});btn('Jooji calaamadda',()=>{window.dispatchEvent(new CustomEvent('ztl-waypoint',{detail:null}));close();});btn('Xir',close);};
let working=null,started=0,inside=false;
setInterval(()=>{
if(isDriving()){working=null;inside=false;ui.style.display='none';return;}
const p=places.find(p=>Math.hypot(player.position.x-p.x,player.position.z-(p.z+6.5))<1.8);
if(!p){working=null;inside=false;if(!panel)ui.style.display='none';return;}
if(!inside){inside=true;working=p;started=Date.now();}
if(working!==p)return;
const remaining=Math.max(0,Math.ceil((p.duration-(Date.now()-started))/1000));
if(remaining>0){message(p.task+' — '+remaining+'s');}
else {balance+=p.pay;save();working=null;message('Shaqadii waa dhammaatay! +$'+p.pay);setTimeout(()=>{if(!working)ui.style.display='none';},2500);}
},250);
}
+balance;try{localStorage.setItem('ztl-world-money',String(balance));}catch{}}
window.addEventListener('ztl-earn-money',e=>{const amount=Number(e.detail?.amount)||0;if(amount>0){balance+=amount;save();}});
save();
function btn(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:4px;padding:9px;border:0;border-radius:8px;background:#e9b747;color:#17212a;font-weight:bold';b.onclick=fn;ui.appendChild(b);}
function message(s){ui.replaceChildren();const p=document.createElement('p');p.textContent=s;ui.appendChild(p);ui.style.display='block';}
function close(){panel=false;shown='';ui.style.display='none';}
function talk(p){panel=true;message(p.role+': Soo dhawoow! Ma rabtaa shaqada: '+p.task+'?');btn('Haa',()=>{active=p;close();});btn('Maya',close);}
const travel=document.createElement('button');travel.textContent='Goobaha';travel.style.cssText='position:fixed;z-index:15;top:135px;right:8px;background:#e9b747;color:#17212a;padding:7px;border:0;border-radius:8px';document.body.appendChild(travel);
travel.onclick=()=>{panel=true;message('Goobaha — dooro meesha aad u socoto');for(const p of places)btn(p.city+' · '+p.name,()=>{window.dispatchEvent(new CustomEvent('ztl-waypoint',{detail:{x:p.x,z:p.z,label:p.city+' · '+p.name}}));close();});btn('Jooji calaamadda',()=>{window.dispatchEvent(new CustomEvent('ztl-waypoint',{detail:null}));close();});btn('Xir',close);};
let working=null,started=0,inside=false;
setInterval(()=>{
if(isDriving()){working=null;inside=false;ui.style.display='none';return;}
const p=places.find(p=>Math.hypot(player.position.x-p.x,player.position.z-(p.z+6.5))<1.8);
if(!p){working=null;inside=false;if(!panel)ui.style.display='none';return;}
if(!inside){inside=true;working=p;started=Date.now();}
if(working!==p)return;
const remaining=Math.max(0,Math.ceil((p.duration-(Date.now()-started))/1000));
if(remaining>0){message(p.task+' — '+remaining+'s');}
else {balance+=p.pay;save();working=null;message('Shaqadii waa dhammaatay! +$'+p.pay);setTimeout(()=>{if(!working)ui.style.display='none';},2500);}
},250);
}

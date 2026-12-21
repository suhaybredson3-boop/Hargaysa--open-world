// Tool system: inventory, hotbar, equipment, animations, world interactions and saving.
import * as T from 'three';
import { makeModel, M } from './tool-models.js';
import { ITEMS, ITEM, STATIONS, CONTAINERS, VEHICLES, PLACEABLE, PROCESS } from './tool-data.js';

const $=id=>document.getElementById(id);
const RES=['wood','planks','stone','iron','ore','wire','fiber','cloth','soil','seeds','fertilizer','crop','fish'];
const START={mats:{wood:10,stone:6,seeds:3},tools:['pickaxe','axe','shovel','hammer','backpack']};
const DURATION={swing:.62,strike:.45,dig:.75,saw:.8,drill:.9,turn:.6,pour:.8,cast:.7,sweep:.7,point:.3,raise:.45,paint:.7};
const REST=[-.35,.4];
// Keyframes: [time, arm angle, tool angle in the world]
const POSE={
  swing:[[.4,-2.7,-.6],[.65,-.9,1.9]],strike:[[.35,-2,0],[.6,-1,1.4]],dig:[[.35,-1.1,2.4],[.55,-.55,2.9],[.8,-1.6,1.5]],
  saw:[[.2,-1.1,1.7],[.8,-1.1,1.7]],drill:[[.2,-1.5,0],[.85,-1.5,0]],turn:[[.25,-1.4,1.4],[.75,-1.4,1.4]],
  pour:[[.35,-1.2,.2],[.75,-1.5,1.2]],cast:[[.4,-2.6,-.9],[.65,-1.2,1.1]],sweep:[[.25,-1,1.9],[.75,-1,1.9]],
  point:[[.5,-1.5,1.55]],raise:[[.5,-2,0]],paint:[[.3,-2.2,.3],[.55,-.9,.9],[.8,-2.2,.3]]
};

export function setupTools(c){
  const {scene,camera,player,builds}=c;
  let mats={},owned=new Set(),wear={},hotbar=[],equipped=null,stores={},objects=[],plots=[],holes=[],ropes=[],gone=new Set(),regrow=[],ready=false,dirty=false,worked=0;
  const creative=()=>c.mode()==='creative';
  const key=()=>'of-save-v1-'+c.mode()+'-'+c.land();
  const has=cost=>creative()||Object.entries(cost).every(([k,v])=>(mats[k]||0)>=v);
  const pay=cost=>{if(!has(cost))return false;if(!creative())for(const [k,v] of Object.entries(cost))mats[k]-=v;dirty=true;worked++;return true;};
  const give=(k,n)=>{mats[k]=(mats[k]||0)+n;dirty=true;worked++;};
  const costText=cost=>Object.entries(cost).map(([k,v])=>v+' '+k).join(', ');
  const say=m=>c.status(m);

  /* ---------- world objects ---------- */
  const layer=new T.Group();scene.add(layer);
  const soilMat=new T.MeshStandardMaterial({color:0x5d4128,roughness:1}),wetMat=new T.MeshStandardMaterial({color:0x3a2819,roughness:.7});
  const flat=new T.BoxGeometry(1,1,1);
  const mk=(m,x,y,z,sx,sy,sz,parent=layer)=>{const o=new T.Mesh(flat,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;};
  function addObject(id,x,z,ry=0,store={}){const o=makeModel(id);o.position.set(x,c.ground(x,z),z);o.rotation.y=ry;layer.add(o);const rec={id,x,z,ry,store,o,follow:false};objects.push(rec);return rec;}
  function addHole(x,z){const g=new T.Group();g.position.set(x,c.ground(x,z),z);layer.add(g);mk(M.black,0,.02,0,1,.03,1,g);mk(soilMat,.75,.14,.2,.55,.28,.6,g);holes.push({x,z,g});}
  function addPlot(p){const g=new T.Group();g.position.set(p.x,c.ground(p.x,p.z),p.z);layer.add(g);p.base=mk(soilMat,0,.05,0,1.8,.1,1.8,g);for(const dz of[-.55,0,.55])mk(soilMat,0,.13,dz,1.7,.08,.22,g);p.plants=new T.Group();g.add(p.plants);p.g=g;plots.push(p);drawPlants(p);return p;}
  function drawPlants(p){p.plants.clear();p.base.material=p.water>0?wetMat:soilMat;if(!p.seed)return;const h=.15+Math.min(1,p.growth)*.75;
    for(const x of[-.5,0,.5])for(const z of[-.5,0,.5]){mk(M.green,x,.1+h/2,z,.09,h,.09,p.plants);if(p.growth>=1)mk(M.yellow,x,.14+h,z,.2,.22,.2,p.plants);}}
  function addRope(a,b){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=new T.Group();layer.add(g);for(const p of[a,b])mk(M.dark,p[0],p[1]+.5,p[2],.14,1,.14,g);
    const r=mk(M.rope,a[0]+d.x/2,a[1]+.95+d.y/2,a[2]+d.z/2,.06,.06,d.length(),g);r.lookAt(b[0],b[1]+.95,b[2]);ropes.push({a,b,g});}

  /* ---------- placed blocks ---------- */
  function blockRecord(o){return [o.userData.type,o.position.x,o.position.y,o.position.z,o.rotation.y,o.userData.paint??-1,o.userData.carved?1:0,o.scale?.x??1,o.scale?.y??1,o.scale?.z??1];}
  const PAINTS=[0xc44843,0x416bc1,0x4d8247,0xe5b63d,0xeee8da,0x8a5ab5,0x2c2f33].map(col=>new T.MeshStandardMaterial({color:col,roughness:.8}));
  const smooth=new T.MeshStandardMaterial({color:0xdcb782,roughness:.35});
  function paint(o,i){o.userData.paint=i;const material=i===99?smooth:PAINTS[i]||c.mats[o.userData.type];const meshes=[];if(o.isMesh)meshes.push(o);else if(o.traverse)o.traverse(n=>{if(n.isMesh)meshes.push(n);});for(const mesh of meshes){if(!mesh.userData.baseMaterial)mesh.userData.baseMaterial=mesh.material;const next=mesh.userData.baseMaterial.clone();if(next.color&&material.color)next.color.copy(material.color);if(i===99){next.roughness=.35;next.metalness=.08;}mesh.material=next;}dirty=true;}
  function carve(o){o.userData.carved=true;const [w,h,d]=[o.scale.x,o.scale.y,o.scale.z];
    for(const y of[-.25,.25]){const l=new T.Mesh(flat,M.black);l.position.set(0,y,0);l.scale.set(1+.02/w,.03/h,1+.02/d);o.add(l);}dirty=true;}
  function makeBlock(type,x,y,z){const [w,h,d]=c.dimensions(type);const centerY=y??c.ground(x,z)+h/2;const o=c.createBlock?c.createBlock(type,x,centerY,z,w,h,d,builds):c.box(c.mats[type],x,centerY,z,w,h,d,builds);o.userData.type=type;c.placed().push(o);dirty=true;return o;}
  const blockCost=type=>/Stone|stone|Deepslate|Andesite|Concrete|Terracotta/.test(c.types[type])?{stone:1}:{wood:1};
  function place(){const [x,y,z]=c.aim();if(y<-.9)return say('Too deep');if(c.placed().length>=300)return say('Build limit reached');
    const type=c.selected();if(!pay(blockCost(type)))return say('Need '+costText(blockCost(type)));const [,h]=c.dimensions(type);
    // Stack on a block already standing at this spot.
    const top=Math.max(y,...c.placed().filter(o=>Math.hypot(o.position.x-x,o.position.z-z)<.4).map(o=>o.position.y+o.scale.y/2));
    makeBlock(type,x,top+h/2,z);say('Placed');return true;}

  /* ---------- finders ---------- */
  const me=()=>({x:player.position.x,z:player.position.z});
  function nearest(list,max,get=o=>o){const p=me();let best=null,d=max;for(const i of list){const q=get(i),e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;best=i;}}return best;}
  const nearRes=kind=>nearest(c.harvestables.filter(h=>h.kind===kind),3.8);
  const nearBlock=(filter=()=>true)=>{const [x,,z]=c.aim();let best=null,d=3;for(const o of c.placed()){if(!filter(o))continue;const e=Math.hypot(o.position.x-x,o.position.z-z)-o.position.y*.01;if(e<d){d=e;best=o;}}return best;};
  const nearObj=(ids,max=3.8)=>nearest(objects.filter(o=>ids.includes(o.id)),max);
  const nearPlot=filter=>nearest(plots.filter(filter||(()=>true)),3.6);
  const ahead=(dist=1.8)=>{const p=me(),a=c.yaw();return [p.x-Math.sin(a)*dist,p.z-Math.cos(a)*dist];};
  function waterNear(){if(c.land()==='flat')return false;const p=me();for(let r=2;r<=18;r+=2)for(let a=0;a<6.28;a+=.4)if(c.ground(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)<-1.15)return true;return false;}
  function removeBlock(o,refund){builds.remove(o);const list=c.placed();list.splice(list.indexOf(o),1);if(refund&&!creative())for(const [k,v] of Object.entries(blockCost(o.userData.type)))give(k,v);dirty=true;}

  /* ---------- gathering ---------- */
  const bonus=()=>objects.some(o=>o.follow&&o.id==='handcart')?2:objects.some(o=>o.follow&&o.id==='wheelbarrow')?1.5:1;
  function gain(list){const out=[];for(const [k,n] of list){const v=Math.round(n*bonus());if(v){give(k,v);out.push('+'+v+' '+k);}}return out.join(' ');}
  // Trees and rocks grow back after two minutes so survival never runs out.
  function fell(h,save=true){c.world().remove(h.obj);c.harvestables.splice(c.harvestables.indexOf(h),1);
    const stump=h.kind==='wood'?mk(M.dark,h.x,c.ground(h.x,h.z)+.18,h.z,.42,.36,.42,c.world()):null;
    regrow.push({h,stump,t:120});if(save){gone.add(h.id);dirty=true;}}
  function grow(step){for(let i=regrow.length-1;i>=0;i--){const g=regrow[i];if((g.t-=step)>0)continue;regrow.splice(i,1);
    if(g.stump)c.world().remove(g.stump);g.h.hp=3;g.h.obj.scale.setScalar(1);c.world().add(g.h.obj);c.harvestables.push(g.h);gone.delete(g.h.id);dirty=true;}}
  function hit(h,power){h.hp-=power;burst(h.x,c.ground(h.x,h.z)+1,h.z,h.kind==='wood'?M.wood:M.stone);
    if(h.hp>0){h.obj.scale.multiplyScalar(.93);return false;}fell(h);return true;}
  function mine(power,yieldStone,canOre){const h=nearRes('stone');if(!h)return say('Move closer to a rock');if(h.ore&&!canOre)return say('Iron ore: needs a stone or iron pickaxe');
    if(hit(h,power))say(gain(h.ore?[['ore',yieldStone>3?4:2],['stone',1]]:[['stone',yieldStone]]));else say('Rock cracking… hit again');}

  /* ---------- UI ---------- */
  const style=document.createElement('style');style.textContent=`
#hotbar{position:absolute;left:50%;transform:translateX(-50%);bottom:10px;display:flex;gap:4px;z-index:6}
#hotbar button{width:46px;height:46px;padding:2px;position:relative}#hotbar img{width:100%;height:100%;pointer-events:none}
#hotbar .on{background:#b48b41;border-color:#ffe2a0}#hotbar i{position:absolute;left:3px;bottom:2px;height:3px;background:#59e08a;border-radius:2px}
#bar{max-width:40%!important;bottom:66px!important}#bag{padding:5px 9px}#bag svg{width:30px;height:30px;display:block;pointer-events:none}#use{min-width:72px;background:#1f7a4c;font-weight:bold}
@media(max-width:700px){#hotbar{bottom:140px}#hotbar button{width:44px;height:44px}#bar{max-width:58%!important;bottom:12px!important}}
#inv,#mapbox{position:fixed;z-index:14;inset:6% 4%;background:#17302cf5;border:1px solid #a3c9ad;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}
#inv[hidden],#mapbox[hidden]{display:none}#inv *{touch-action:pan-y}#invTabs{display:flex;gap:6px;flex-wrap:wrap}#invTabs button.on{background:#b48b41}
#invBody{overflow:auto;flex:1;min-height:0}#invBody h4{margin:8px 0 4px;color:#f1d18a}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:5px}
.grid button{display:grid;justify-items:center;gap:2px;font-size:11px;padding:5px}.grid img{width:52px;height:52px;pointer-events:none}.grid .locked{opacity:.5}.grid .on{background:#b48b41}
#invInfo{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px}#invInfo b{width:100%}
#mapbox{align-items:center;justify-content:center}#mapbox canvas{width:min(78vw,70vh);height:min(78vw,70vh)}
#panel{position:absolute;z-index:13;left:50%;transform:translateX(-50%);top:22%;background:#17302cee;border:1px solid #a3c9ad;border-radius:12px;padding:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:min(360px,90%);max-height:55%;overflow:auto}#panel[hidden]{display:none}#panel *{touch-action:pan-y}#panel b{width:100%;text-align:center}
#compassHud{position:absolute;top:60px;left:50%;transform:translateX(-50%);background:#152a26dd;padding:6px 10px;border-radius:8px;z-index:4}#compassHud[hidden]{display:none}`;
  document.head.appendChild(style);
  const el=(tag,props={},parent)=>{const e=document.createElement(tag);Object.assign(e,props);if(parent)parent.appendChild(e);return e;};
  const hot=el('div',{id:'hotbar'},document.body),inv=el('div',{id:'inv',hidden:true},document.body),mapbox=el('div',{id:'mapbox',hidden:true},document.body);
  const panel=el('div',{id:'panel',hidden:true},document.body),compassHud=el('div',{id:'compassHud',hidden:true},document.body);
  const mapCanvas=el('canvas',{width:480,height:480},mapbox);el('button',{textContent:'Close map',onclick:()=>mapbox.hidden=true},mapbox);
  $('bag').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#f6e3b4" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M9 6V4.5A1.5 1.5 0 0 1 10.500 3h3A1.500 1.500 0 0 1 15 4.500V6"/><path d="M5 11a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M8 21v-5h8v5M9 11h6M5 14H3v5h2M19 14h2v5h-2"/></svg>';
  $('bag').setAttribute('aria-label','Backpack inventory');

  // Item icons are renders of the real 3D models.
  let icons=null;
  function iconFor(id){
    if(!icons){icons={};const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(96,96,false);
      const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x776655,2.6));const l=new T.DirectionalLight(0xffffff,1.8);l.position.set(2,3,2);s.add(l);
      const cam=new T.PerspectiveCamera(30,1,.01,50),box=new T.Box3(),mid=new T.Vector3();
      for(const i of ITEMS){const m=makeModel(i.id);s.add(m);box.setFromObject(m);box.getCenter(mid);const rad=box.getSize(new T.Vector3()).length()/2;
        cam.position.set(1,.45,.7).normalize().multiplyScalar(rad*3.5).add(mid);cam.lookAt(mid);r.render(s,cam);icons[i.id]=r.domElement.toDataURL();s.remove(m);}
      r.dispose();r.forceContextLoss();}
    return icons[id];
  }
  function drawHotbar(){hot.replaceChildren();for(let i=0;i<6;i++){const id=hotbar[i];const b=el('button',{type:'button'},hot);b.setAttribute('aria-label',id?ITEM[id].name:'Empty slot');
    if(id){el('img',{src:iconFor(id),alt:''},b);if(!creative())el('i',{},b).style.width=(wear[id]??100)*.36+'px';}if(id&&equipped===id)b.className='on';
    b.onclick=()=>{if(id)equip(equipped===id?null:id);else openInv('tools');};}}
  function toHotbar(id){if(hotbar.includes(id))return;const free=[0,1,2,3,4,5].find(i=>!hotbar[i]);hotbar[free??Math.max(0,hotbar.indexOf(equipped))]=id;dirty=true;drawHotbar();}

  let tab='tools',pick=null;
  function openInv(t=tab){tab=t;inv.hidden=false;panel.hidden=true;drawInv();}
  function drawInv(){
    inv.replaceChildren();const tabs=el('div',{id:'invTabs'},inv);
    for(const [id,name] of[['tools','My tools'],['craft','Craft'],['mats','Materials'],['blocks','Blocks'],['construction','Construction'],['decoration','Decoration']])el('button',{textContent:name,className:tab===id?'on':'',onclick:()=>{pick=null;openInv(id);}},tabs);
    el('button',{textContent:'Close ✕',onclick:()=>inv.hidden=true},tabs);
    const info=el('div',{id:'invInfo'},inv),body=el('div',{id:'invBody'},inv);
    if(['blocks','construction','decoration'].includes(tab)){const sizes=el('div',{id:'buildSizeControls'},body);el('b',{textContent:'Build size: '+(c.getBuildScale?.()||1)+'×'},sizes);for(const scale of [.5,1,1.5,2,3])el('button',{textContent:scale+'×',className:(c.getBuildScale?.()||1)===scale?'on':'',onclick:()=>{c.setBuildScale?.(scale);drawInv();say('Build size set to '+scale+'×');}},sizes);}
    if(tab==='mats'){const g=el('div',{className:'grid'},body);for(const k of RES)el('button',{innerHTML:'<b>'+(creative()?'∞':mats[k]||0)+'</b><span>'+k+'</span>'},g);return;}
    if(['blocks','construction','decoration'].includes(tab)){
      const groups=Object.entries(c.catalog||{Blocks:c.types});let shown=0;
      for(const [group,names] of groups){
        const isDecor=/Plants|Lighting|Fabric|Interior|Garden|Outdoor|Home Fixtures/.test(group);
        const isBuild=/Shapes|Structural|Glass & Windows/.test(group);
        if(tab==='blocks'&&(isDecor||isBuild))continue;
        if(tab==='construction'&&!isBuild)continue;
        if(tab==='decoration'&&!isDecor)continue;
        if(!Array.isArray(names)||!names.length)continue;
        el('h4',{textContent:group},body);const g=el('div',{className:'grid'},body);
        for(const n of names){const i=c.types.indexOf(n);if(i<0)continue;shown++;el('button',{textContent:n,className:i===c.selected()?'on':'',onclick:()=>{c.select(i);inv.hidden=true;say('Selected: '+n);}},g);}
      }
      if(!shown)el('p',{textContent:'No items in this category yet.'},body);return;
    }
    const list=ITEMS.filter(i=>tab==='craft'?!creative()&&!owned.has(i.id):owned.has(i.id));
    if(!list.length)el('p',{textContent:creative()?'Creative mode: every tool is already unlocked.':tab==='craft'?'Everything is crafted.':'No tools yet. Open Craft.'},body);
    let cat='',g;for(const i of list){if(i.cat!==cat){cat=i.cat;el('h4',{textContent:cat},body);g=el('div',{className:'grid'},body);}
      const b=el('button',{className:pick===i.id?'on':tab==='craft'&&!canCraft(i)?'locked':'',onclick:()=>{pick=i.id;const s=body.scrollTop;drawInv();inv.querySelector('#invBody').scrollTop=s;}},g);
      el('img',{src:iconFor(i.id),alt:''},b);el('span',{textContent:i.name},b);}
    const i=ITEM[pick];if(!i){info.textContent='Tap an item to see actions.';return;}
    const qty=owned.has(i.id)?(creative()?'∞':'1 · condition '+(wear[i.id]??100)+'%'):'0';
    el('b',{textContent:i.name+' ×'+qty},info);el('span',{textContent:i.desc},info);
    if(tab==='craft'){el('span',{textContent:'Cost: '+costText(i.cost)+(i.at?' · near '+ITEM[i.at].name:'')},info);el('button',{textContent:'Craft',onclick:()=>craft(i)},info);}
    else{el('button',{textContent:equipped===i.id?'Unequip':'Equip',onclick:()=>{equip(equipped===i.id?null:i.id);inv.hidden=true;}},info);el('button',{textContent:'Add to hotbar',onclick:()=>{toHotbar(i.id);say(i.name+' added to hotbar');}},info);
      if(i.id==='backpack')el('button',{textContent:'Open materials',onclick:()=>openInv('mats')},info);}
  }
  const stationOk=i=>!i.at||creative()||!!nearObj([i.at],5);
  const canCraft=i=>has(i.cost)&&stationOk(i);
  function craft(i){if(!stationOk(i))return void(drawInv(),inv.querySelector('#invInfo').append(' — place a '+ITEM[i.at].name+' and stand beside it'));
    if(!pay(i.cost))return void inv.querySelector('#invInfo').append(' — not enough materials');owned.add(i.id);wear[i.id]=100;toHotbar(i.id);say('Crafted '+i.name);pick=null;openInv('tools');}
  function showPanel(title,buttons){panel.replaceChildren();el('b',{textContent:title},panel);for(const [label,fn] of buttons)el('button',{textContent:label,onclick:fn},panel);el('button',{textContent:'Close',onclick:()=>panel.hidden=true},panel);panel.hidden=false;}
  function stationMenu(rec){showPanel(ITEM[rec.id].name,[...(PROCESS[rec.id]||[]).map(r=>[r.name+' ('+costText(r.cost)+')',()=>{if(!pay(r.cost))return say('Need '+costText(r.cost));for(const [k,v] of Object.entries(r.gives))give(k,v);say('Made '+costText(r.gives));}]),['Craft tools',()=>openInv('craft')],['Pick up station',()=>pickUp(rec)]]);}
  function storeMenu(title,store,rec){
    const refresh=()=>storeMenu(title,store,rec);const rows=[];
    for(const k of RES){if(mats[k]>0)rows.push(['Store '+k+' ('+mats[k]+')',()=>{store[k]=(store[k]||0)+mats[k];mats[k]=0;dirty=true;refresh();}]);if(store[k]>0)rows.push(['Take '+k+' ('+store[k]+')',()=>{give(k,store[k]);store[k]=0;refresh();}]);}
    if(rec&&!Object.values(store).some(v=>v>0))rows.push(['Pick up',()=>pickUp(rec)]);showPanel(rows.length?title:title+' is empty',rows);}
  function pickUp(rec){layer.remove(rec.o);objects.splice(objects.indexOf(rec),1);panel.hidden=true;dirty=true;say(ITEM[rec.id].name+' picked up');}

  /* ---------- using equipment ---------- */
  let torch=null,lamp=null,lightOn={flashlight:false,lantern:false},zoom=0,fishing=null,measureA=null,ropeA=null,elevation=0,ladderAt=null;
  torch=new T.SpotLight(0xfff0c8,0,45,.45,.5,1);torch.position.set(0,1.5,.3);torch.target.position.set(0,.3,12);player.add(torch,torch.target);
  lamp=new T.PointLight(0xffb75e,0,16,1.4);lamp.position.set(0,2.2,0);player.add(lamp);

  function placeable(id){const rec=nearObj([id]);if(rec){
      if(STATIONS.includes(id))return stationMenu(rec);
      if(CONTAINERS.includes(id))return storeMenu(ITEM[id].name,rec.store,rec);
      if(VEHICLES.includes(id)){for(const o of objects)if(o!==rec)o.follow=false;rec.follow=!rec.follow;dirty=true;return say(rec.follow?'Pushing '+ITEM[id].name+' · gathering bonus on':ITEM[id].name+' parked');}
      if(id==='toolbox')return showPanel('Toolbox',[['Repair all tools',()=>{repair();panel.hidden=true;}],['Pick up',()=>pickUp(rec)]]);
      if(id==='ladder'){if(elevation){elevation=0;ladderAt=null;return say('Climbed down');}elevation=2.6;ladderAt=rec;return say('Climbed up · walk away to drop down');}
    }
    if(objects.filter(o=>o.id===id).length>=(id==='ladder'?8:3))return say('Limit reached for '+ITEM[id].name);
    const [x,z]=ahead(2.4);if(c.ground(x,z)<-.9)return say('Too deep');addObject(id,x,z,c.yaw());dirty=true;say(ITEM[id].name+' placed · press Use beside it');}
  function repair(){for(const k of owned)wear[k]=100;dirty=true;drawHotbar();say('All equipment repaired');}
  function block(fn,msg='Aim at a placed block'){const o=nearBlock();if(!o)return say(msg);fn(o);burst(o.position.x,o.position.y,o.position.z,M.light);}
  function till(){const [x,z]=ahead(2);if(c.ground(x,z)<-.2)return say('Ground too wet here');if(nearest(plots,1.8*1))return say('Already tilled here');if(plots.length>=24)return say('Plot limit reached');addPlot({x,z,seed:false,growth:0,water:0});dirty=true;burst(x,.3,z,soilMat);say('Soil ready · sow seeds');}
  function water(amount){const p=nearPlot();if(!p)return say('Move beside a tilled plot');p.water=amount;drawPlants(p);dirty=true;say(p.seed?'Crop watered':'Soil watered · sow seeds');}
  function toggleLight(id){lightOn[id]=!lightOn[id];torch.intensity=lightOn.flashlight?45:0;lamp.intensity=lightOn.lantern?22:0;dirty=true;say(ITEM[id].name+(lightOn[id]?' on':' off'));}
  function setZoom(f){zoom=zoom===f?0:f;camera.fov=zoom||62;camera.updateProjectionMatrix();}

  const ACT={
    pickaxe:()=>mine(1,2,false),stone_pickaxe:()=>mine(1,3,true),iron_pickaxe:()=>mine(3,5,true),
    sledgehammer(){if(nearRes('stone'))return mine(9,2,true);block(o=>{removeBlock(o,false);say('Block demolished');},'No rock or block in reach');},
    hand_drill(){const h=nearest(c.harvestables.filter(h=>h.ore),3.8);if(!h)return say('Find an iron ore rock (rusty colour)');if(hit(h,1))say(gain([['ore',3]]));else say('Drilling…');},
    shovel(){const [x,z]=ahead(1.9);if(c.ground(x,z)<-.9)return say('Too wet to dig');if(nearest(holes,1.5))return say('Already dug here');if(holes.length>=20)return say('Fill some holes with the rake');addHole(x,z);burst(x,.4,z,soilMat);say(gain([['soil',2]]));},
    axe(){const h=nearRes('wood');if(!h)return say('Move closer to a tree');if(hit(h,1))say(gain([['wood',4],['fiber',2],['seeds',h.id%3===0?1:0]]));else say('Chopping… '+h.hp+' more');},
    hoe:till,
    hammer(){const o=nearBlock(o=>o.userData.damaged);if(o){o.userData.damaged=false;o.rotation.z=0;dirty=true;return say('Block repaired');}place();},
    hand_saw(){if(!pay({wood:2}))return say('Need 2 wood');give('planks',4);say('+4 planks');},
    chisel(){const o=nearBlock(o=>!o.userData.carved);if(o){carve(o);return say('Block carved');}if(!pay({stone:2}))return say('Aim at a block, or carry 2 stone');const t=c.types.indexOf('Stone Bricks');c.select(t);say('Stone bricks shaped · selected for building');give('stone',2);},
    trowel(){if(!/Stone|Concrete|Terracotta|Deepslate|Andesite|Cobble/.test(c.types[c.selected()]))c.select(c.types.indexOf('Stone Bricks'));place();},
    wrench(){if(![...owned].some(k=>(wear[k]??100)<100))return say('Nothing needs repair');if(!pay({iron:1}))return say('Need 1 iron');repair();},
    screwdriver(){const o=nearBlock(o=>/Door|Trapdoor/.test(c.types[o.userData.type]));if(!o)return say('Aim at a door or trapdoor');const t=c.types[o.userData.type];
      if(/Trapdoor/.test(t))o.rotation.x=o.rotation.x?0:Math.PI/2;else o.rotation.y=o.rotation.y?0:Math.PI/2;dirty=true;say('Door turned');},
    pliers(){if(!pay({iron:1}))return say('Need 1 iron');give('wire',2);say('+2 wire');},
    measuring_tape(){const [x,,z]=c.aim();if(!measureA){measureA=[x,z];return say('Start marked · aim at the end and Use again');}say('Distance: '+Math.hypot(x-measureA[0],z-measureA[1]).toFixed(1)+' m');measureA=null;},
    paintbrush(){block(o=>{paint(o,((o.userData.paint??-1)+1)%PAINTS.length);say('Painted');});},
    paint_roller(){const a=nearBlock();if(!a)return say('Aim at a placed block');const col=((a.userData.paint??-1)+1)%PAINTS.length;let n=0;for(const o of c.placed())if(o.position.distanceTo(a.position)<4){paint(o,col);n++;}say(n+' blocks painted');},
    crowbar(){block(o=>{removeBlock(o,true);say('Removed · material returned');});},
    level(){block(o=>{const q=Math.PI/2;o.rotation.set(0,Math.round(o.rotation.y/q)*q,0);o.position.x=Math.round(o.position.x);o.position.z=Math.round(o.position.z);o.userData.damaged=false;dirty=true;say('Level and aligned · height '+(o.position.y-o.scale.y/2).toFixed(2)+' m');});},
    hand_plane(){const o=nearBlock(o=>blockCost(o.userData.type).wood);if(!o)return say('Aim at a wooden block');paint(o,99);say('Wood planed smooth');},
    watering_can:()=>water(60),
    bucket(){if(!mats.bucketWater&&!creative()){if(!waterNear())return say('Fill the bucket near water (island maps)');mats.bucketWater=3;dirty=true;return say('Bucket filled (3 pours)');}if(!nearPlot())return say('Move beside a tilled plot');if(mats.bucketWater)mats.bucketWater--;water(120);},
    garden_rake(){const h=nearest(holes,3.5);if(h){layer.remove(h.g);holes.splice(holes.indexOf(h),1);dirty=true;return say('Hole filled');}if(Date.now()<(ACT.rakeAt||0))return say('Raked already · wait a moment');ACT.rakeAt=Date.now()+8000;say(gain([['fiber',1]]));},
    garden_fork(){const p=nearPlot(p=>!p.seed);if(!p)return say('Move beside an empty plot');if(Date.now()<(p.forked||0))return say('This soil was just turned');p.forked=Date.now()+30000;say(gain([['fertilizer',1]]));},
    pruning_shears(){const h=nearRes('wood');if(!h)return say('Move closer to a tree');if(Date.now()<(h.cut||0))return say('Already trimmed');h.cut=Date.now()+30000;burst(h.x,3,h.z,M.green);say(gain([['fiber',2],['seeds',2]]));},
    scythe(){const ripe=plots.filter(p=>p.seed&&p.growth>=1&&Math.hypot(p.x-player.position.x,p.z-player.position.z)<5);if(!ripe.length)return say('No ripe crops nearby');for(const p of ripe){p.seed=false;p.growth=0;drawPlants(p);}say(gain([['crop',3*ripe.length],['seeds',2*ripe.length]]));},
    seed_bag(){const p=nearPlot(p=>!p.seed);if(!p)return say('Till soil with the hoe first');if(!pay({seeds:1}))return say('No seeds');p.seed=true;p.growth=0;drawPlants(p);dirty=true;say('Seeds sown · water them');},
    fertilizer_bag(){const p=nearPlot(p=>p.seed&&p.growth<1);if(!p)return say('No growing crop beside you');if(!pay({fertilizer:1}))return say('Need fertilizer (use the garden fork)');p.growth=Math.min(1,p.growth+.5);drawPlants(p);say('Fertilized');},
    compass(){compassHud.hidden=!compassHud.hidden;},
    map(){mapbox.hidden=false;drawMap();},
    spyglass(){setZoom(18);say(zoom?'Spyglass · Use again to lower':'Lowered');},
    binoculars(){setZoom(30);if(!zoom)return say('Lowered');const p=me();say(['wood','stone'].map(k=>{const h=nearest(c.harvestables.filter(h=>h.kind===k),999);return h?(k==='wood'?'Tree ':'Rock ')+Math.round(Math.hypot(h.x-p.x,h.z-p.z))+' m':'';}).join(' · '));},
    flashlight:()=>toggleLight('flashlight'),lantern:()=>toggleLight('lantern'),
    rope(){const [x,z]=ahead(2),pt=[x,c.ground(x,z),z];if(!ropeA){ropeA=pt;return say('First end tied · move and Use again');}if(Math.hypot(x-ropeA[0],z-ropeA[2])>20){ropeA=null;return say('Rope too short (20 m max)');}if(ropes.length>=12)return say('Rope limit reached');addRope(ropeA,pt);ropeA=null;dirty=true;say('Rope tied');},
    walking_stick(){say('Walking stick: you move faster while holding it');},
    fishing_rod(){if(fishing?.bite){fishing=null;give('fish',1);return say('Caught a fish! +1 fish');}if(fishing)return say('Wait for a bite…');if(!waterNear())return say('Go near water (choose an island map)');fishing={t:2+Math.random()*4,bite:0};say('Line cast · wait for BITE');},
    fishing_net(){if(!waterNear())return say('Go near water (choose an island map)');if(Date.now()<(ACT.netAt||0))return say('The net is still wet · wait');ACT.netAt=Date.now()+12000;say(gain([['fish',2+Math.floor(Math.random()*3)]]));},
    backpack:()=>openInv('tools'),
    portable_container:()=>storeMenu('Portable container',stores)
  };
  for(const id of PLACEABLE)ACT[id]=()=>placeable(id);

  /* ---------- character hand and animation ---------- */
  const arm=new T.Group();arm.position.set(.32,1.45,0);player.add(arm);
  c.armMesh.position.set(0,-.28,0);arm.add(c.armMesh);
  const hand=new T.Group();hand.position.set(.02,-.56,.04);arm.add(hand);
  const palm=new T.Mesh(new T.SphereGeometry(.09,8,6),c.skin);hand.add(palm);
  let held=null,pending,equipT=1,leaving=false,anim=null,holding=false;
  function show(id){if(held)hand.remove(held);held=null;if(!id)return;held=makeModel(id);held.userData.scale=PLACEABLE.includes(id)?.28:id==='backpack'||id==='map'?.9:1.15;hand.add(held);equipT=0;leaving=false;}
  function equip(id){if(id&&!owned.has(id))return;anim=null;fishing=null;if(zoom)setZoom(zoom);if(id!=='compass')compassHud.hidden=true;equipped=id;dirty=true;
    if(held){pending=id;leaving=true;equipT=1;}else show(id);
    if(id)toHotbar(id);drawHotbar();say(id?ITEM[id].name+' equipped':'Hands free · Use places blocks');}
  function use(){
    if(anim||!inv.hidden||!ready)return;
    if(!equipped){anim={style:'strike',t:0,fn:place};return;}
    if(!creative()&&(wear[equipped]??100)<=0&&equipped!=='wrench'&&equipped!=='backpack')return say('Worn out · repair with wrench or toolbox');
    // Face the way the camera looks before working.
    player.rotation.y=c.yaw()+Math.PI;
    const id=equipped;anim={style:ITEM[id].a,t:0,fn:()=>{const before=worked;ACT[id]();if(worked!==before&&!creative()&&id!=='backpack'&&id!=='wrench'&&!PLACEABLE.includes(id)){wear[id]=Math.max(0,(wear[id]??100)-1);dirty=true;}drawHotbar();}};
  }
  const lerp=(a,b,k)=>a+(b-a)*k*k*(3-2*k);
  function pose(style,t){const keys=[[0,...REST],...POSE[style],[1,...REST]];let i=1;while(i<keys.length-1&&t>keys[i][0])i++;const a=keys[i-1],b=keys[i],k=(t-a[0])/(b[0]-a[0]||1);return [lerp(a[1],b[1],k),lerp(a[2],b[2],k)];}
  let time=0;
  function animate(dt){
    time+=dt;let [a,w]=held?REST:[Math.sin(time*1.6)*.03,0],z=.06,twist=0,push=0;
    if(anim){const d=DURATION[anim.style];anim.t+=dt/d;const t=Math.min(1,anim.t);[a,w]=pose(anim.style,t);
      const s=Math.sin(t*Math.PI*6)*Math.sin(t*Math.PI);
      if(anim.style==='saw')push=s*.22;if(anim.style==='drill')twist=t*40;if(anim.style==='turn')twist=s*2;if(anim.style==='sweep')z=.06+Math.sin(t*Math.PI*4)*.55;
      if(anim.fn&&t>=.62){const fn=anim.fn;anim.fn=null;fn();if(anim&&anim.style==='pour')burst(...pointAhead(1),M.water,true);}
      if(anim&&anim.t>=1){anim=null;if(holding)use();}}
    else if(held){a+=Math.sin(time*1.8)*.035;w+=Math.sin(time*1.8+.6)*.025;}
    arm.rotation.set(a,0,z);arm.position.z=push;
    if(held){held.rotation.set(w-a,twist,0);
      if(equipT<1||leaving){equipT+=leaving?-dt*7:dt*4;equipT=Math.max(0,Math.min(1,equipT));}
      held.scale.setScalar(held.userData.scale*Math.max(.01,equipT));
      if(leaving&&equipT===0){leaving=false;show(pending);}}
  }
  const pointAhead=d=>{const [x,z]=ahead(d);return [x,c.ground(x,z)+1,z];};

  // Small pooled particles for chips, soil and water.
  const bits=Array.from({length:18},()=>{const o=mk(M.stone,0,-20,0,.1,.1,.1,scene);o.visible=false;return {o,v:new T.Vector3(),life:0};});
  let next=0;
  function burst(x,y,z,m,fall){worked++;for(let i=0;i<6;i++){const b=bits[next++%bits.length];b.o.material=m;b.o.position.set(x,y,z);b.o.visible=true;b.life=.6;b.v.set((Math.random()-.5)*2,fall?0:2+Math.random()*2,(Math.random()-.5)*2);}}

  function drawMap(){const g=mapCanvas.getContext('2d'),s=480/150,pt=(x,z)=>[240+x*s,240+z*s];g.fillStyle=c.land()==='flat'?'#71924c':'#39899d';g.fillRect(0,0,480,480);
    if(c.land()!=='flat')for(let x=-75;x<75;x+=2)for(let z=-75;z<75;z+=2)if(c.ground(x,z)>-1.1){g.fillStyle='#71924c';g.fillRect(...pt(x,z),7,7);}
    const dot=(x,z,col,r)=>{g.fillStyle=col;g.beginPath();g.arc(...pt(x,z),r,0,7);g.fill();};
    for(const h of c.harvestables)dot(h.x,h.z,h.kind==='wood'?'#234d1f':h.ore?'#c0603b':'#ddd',4);for(const o of c.placed())dot(o.position.x,o.position.z,'#9b683c',3);
    for(const p of plots)dot(p.x,p.z,'#5d4128',5);for(const o of objects)dot(o.x,o.z,'#f1d18a',5);dot(0,0,'#e44',6);dot(player.position.x,player.position.z,'#fff',7);g.fillStyle='#fff';g.font='bold 24px sans-serif';g.fillText('N',232,28);}

  /* ---------- save / load ---------- */
  function save(){if(!ready)return;dirty=false;try{localStorage.setItem(key(),JSON.stringify({v:1,mats,owned:[...owned],wear,hotbar,equipped,stores,lightOn,gone:[...gone],
    blocks:c.placed().map(blockRecord),objects:objects.map(o=>[o.id,o.x,o.z,o.ry,o.store,o.follow]),plots:plots.map(p=>[p.x,p.z,p.seed,p.growth,p.water]),holes:holes.map(h=>[h.x,h.z]),ropes:ropes.map(r=>[r.a,r.b]),pos:[player.position.x,player.position.z]}));}catch{say('Could not save: storage is full or blocked');}}
  const saved=()=>{try{return JSON.parse(localStorage.getItem(key()));}catch{return null;}};
  function start(resume){
    ready=false;const data=resume?saved():null;
    layer.clear();objects=[];plots=[];holes=[];ropes=[];gone=new Set();regrow=[];stores={};wear={};lightOn={flashlight:false,lantern:false};elevation=0;fishing=measureA=ropeA=null;
    c.harvestables.forEach((h,i)=>{h.id=i;h.hp=h.kind==='wood'?3:3;h.ore=h.kind==='stone'&&i%4===0;if(h.ore)h.obj.material=M.leather;});
    mats=creative()?{}:{...START.mats};owned=new Set(creative()?ITEMS.map(i=>i.id):START.tools);hotbar=['pickaxe','axe','shovel','hammer'];equipped=null;show(null);
    if(data){
      mats=data.mats||{};if(!creative())owned=new Set(data.owned.filter(k=>ITEM[k]));wear=data.wear||{};hotbar=data.hotbar.map(k=>ITEM[k]?k:null);stores=data.stores||{};
      for(const id of data.gone){const h=c.harvestables.find(h=>h.id===id);if(h)fell(h,false);gone.add(id);}
      for(const [type,x,y,z,ry,col,carved,sx,sy,sz] of data.blocks){const o=makeBlock(type,x,y,z);o.rotation.y=ry;if(Number.isFinite(sx)&&Number.isFinite(sy)&&Number.isFinite(sz))o.scale.set(sx,sy,sz);if(col>=0)paint(o,col);if(carved)carve(o);}
      for(const [id,x,z,ry,store,follow] of data.objects)if(ITEM[id])addObject(id,x,z,ry,store).follow=follow;
      for(const [x,z,seed,growth,water] of data.plots)addPlot({x,z,seed,growth,water});for(const [x,z] of data.holes)addHole(x,z);for(const [a,b] of data.ropes)addRope(a,b);
      c.setPosition(...data.pos);for(const id of['flashlight','lantern'])if(data.lightOn?.[id])toggleLight(id);
    }
    torch.intensity=lightOn.flashlight?45:0;lamp.intensity=lightOn.lantern?22:0;
    ready=true;drawHotbar();if(data?.equipped)equip(data.equipped);save();
  }

  const useButton=$('use');
  useButton.addEventListener('pointerdown',e=>{e.preventDefault();holding=true;use();});
  for(const t of['pointerup','pointercancel','pointerleave'])useButton.addEventListener(t,()=>holding=false);
  addEventListener('keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.repeat)use();});
  $('bag').onclick=()=>{if(!ready)return;inv.hidden?openInv():inv.hidden=true;};
  addEventListener('pagehide',save);addEventListener('beforeunload',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});

  let tick=0;
  function update(dt){
    animate(dt);
    for(const b of bits)if(b.life>0){b.life-=dt;b.v.y-=9*dt;b.o.position.addScaledVector(b.v,dt);if(b.life<=0)b.o.visible=false;}
    for(const o of objects)if(o.follow){const a=player.rotation.y,x=player.position.x+Math.sin(a)*1.7,z=player.position.z+Math.cos(a)*1.7;o.x=x;o.z=z;o.ry=a+(o.id==='handcart'?Math.PI:0);o.o.position.set(x,c.ground(x,z),z);o.o.rotation.y=o.ry;}
    if(ladderAt&&Math.hypot(ladderAt.x-player.position.x,ladderAt.z-player.position.z)>3){ladderAt=null;elevation=0;}
    if(fishing){if(!fishing.bite){fishing.t-=dt;if(fishing.t<=0){fishing.bite=1.8;say('BITE! Press Use now');}}else{fishing.bite-=dt;if(fishing.bite<=0){fishing=null;say('The fish got away');}}}
    tick+=dt;if(tick<1)return;const step=tick;tick=0;grow(step);
    for(const p of plots){if(p.water>0){p.water=Math.max(0,p.water-step);if(p.seed&&p.growth<1)p.growth=Math.min(1,p.growth+step/45);drawPlants(p);dirty=true;}}
    if(!compassHud.hidden){const h=((-c.yaw()*180/Math.PI)%360+360)%360;compassHud.textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(h/45)%8]+' '+Math.round(h)+'° · Start '+Math.round(Math.hypot(player.position.x,player.position.z))+' m';}
    if(dirty)save();
  }
  return{start,save,update,use,equip,hasSave:()=>!!saved(),
    elevation:()=>elevation,speed:()=>equipped==='walking_stick'?1.35:1,
    place,removed:()=>{dirty=true;},
    debug:{state:()=>({mats,owned:[...owned],equipped,objects:objects.map(o=>o.id),plots,blocks:c.placed().length,holes:holes.length}),give,act:id=>ACT[id](),acts:()=>Object.keys(ACT),grow,busy:()=>!!anim}};
}

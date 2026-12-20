// ZERO TO LEGEND — staged, persistent construction site.
export function setupConstruction({THREE,scene,player,buildings,isDriving}) {
  const group=new THREE.Group();scene.add(group);
  const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.88});
  const concrete=mat(0xb5aca0),brick=mat(0xa65b3e),wood=mat(0x8b6039),vest=mat(0xf4a623),dark=mat(0x26313b),skin=mat(0x80523b),white=mat(0xf1ede0);
  function part(w,h,d,m,x,y,z,parent=group){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  let x=0,z=0,found=false;
  for(let r=18;r<=120&&!found;r+=6)for(let a=0;a<Math.PI*2&&!found;a+=Math.PI/8){const xx=8+Math.cos(a)*r,zz=28+Math.sin(a)*r;if(Math.abs(xx)>270||Math.abs(zz)>270)continue;if(buildings.some(b=>Math.abs(xx-b.x)<b.w/2+7&&Math.abs(zz-b.z)<b.d/2+7))continue;x=xx;z=zz;found=true;}
  if(!found)return null;group.position.set(x,0,z);
  part(12,.2,12,concrete,0,0,0);
  for(const dx of [-5.5,5.5])for(const dz of [-5.5,5.5])part(.5,3.5,.5,concrete,dx,.2,dz);
  const worker=new THREE.Group();worker.position.set(1,.2,-1);group.add(worker);
  part(.3,.75,.35,dark,-.22,0,0,worker);part(.3,.75,.35,dark,.22,0,0,worker);part(.8,.75,.45,vest,0,.75,0,worker);part(.55,.55,.5,skin,0,1.5,0,worker);part(.7,.18,.65,white,0,2.05,0,worker);
  const handle=part(.12,.85,.12,wood,2,.2,-1);handle.rotation.z=-.18;part(.62,.18,.2,dark,2,.88,-1);
  const ui=document.createElement('div');ui.style.cssText='position:fixed;z-index:30;bottom:24%;left:50%;transform:translateX(-50%);width:min(340px,88%);background:#14202b;color:white;padding:12px;border-radius:12px;font:15px sans-serif;text-align:center;display:none;box-shadow:0 8px 24px #0008';document.body.appendChild(ui);
  const hud=document.createElement('div');hud.style.cssText='position:fixed;top:100px;right:8px;z-index:8;background:#14202b;color:#ffd46b;padding:7px;border-radius:8px;font:bold 13px sans-serif';document.body.appendChild(hud);
  const MAX=11;let saved={money:0,progress:0,propertyBuilt:false};
  try{const v=JSON.parse(localStorage.getItem('ztl-construction')||'null');if(v&&Number.isFinite(v.money)&&Number.isFinite(v.progress))saved={money:Math.max(0,v.money),progress:Math.min(MAX,Math.max(0,Math.floor(v.progress))),propertyBuilt:!!v.propertyBuilt};}catch{}
  let panel=false,working=false,last='';
  function save(){try{localStorage.setItem('ztl-construction',JSON.stringify(saved));}catch{}hud.textContent='Dhismaha: '+saved.progress+'/'+MAX+' · $'+saved.money;}
  function wall(w,h,d,dx,dy,dz){part(w,h,d,brick,dx,dy,dz);buildings.push({x:x+dx,z:z+dz,w,d,h});}
  function buildStage(n){
    if(n<=3)wall(11.6,1,.35,0,.2+n-1,-5.8);
    else if(n<=6)wall(.35,1,11.6,-5.8,.2+n-4,0);
    else if(n<=9)wall(.35,1,11.6,5.8,.2+n-7,0);
    else if(n===10){wall(4.2,1,.35,-3.9,.2,5.8);wall(4.2,1,.35,3.9,.2,5.8);}
    else{part(12,.22,12,wood,0,3.2,0);part(12,.28,.3,concrete,0,3.42,-5.85);part(12,.28,.3,concrete,0,3.42,5.85);}
  }
  for(let n=1;n<=saved.progress;n++)buildStage(n);
  function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:4px;padding:10px 14px;border:0;border-radius:8px;background:#e9b747;color:#17212a;font-weight:bold';b.onclick=fn;ui.appendChild(b);}
  function finish(){if(saved.progress<MAX||saved.propertyBuilt)return;saved.propertyBuilt=true;save();window.dispatchEvent(new CustomEvent('ztl-property-built',{detail:{id:'starter_home',x,z}}));ui.replaceChildren();const p=document.createElement('p');p.textContent='Gurigaaga koowaad waa diyaar! Albaabka hore ayaa laga geli karaa.';ui.appendChild(p);working=false;last='';}
  function talk(){panel=true;ui.style.display='block';ui.replaceChildren();const p=document.createElement('p');p.textContent='Shaqaale: Waxaan dhiseynaa guri yar. Ku caawi qalabka iyo lebenka. Marxalad kasta waxaad helaysaa $10.';ui.appendChild(p);button('Haa, shaqada bilow',()=>{panel=false;working=true;ui.style.display='none';});button('Maya',()=>{panel=false;ui.style.display='none';});}
  function show(kind){if(kind===last)return;last=kind;ui.replaceChildren();ui.style.display=kind?'block':'none';if(kind==='talk')button('La hadal shaqaalaha',talk);if(kind==='work'){const p=document.createElement('p');p.textContent='Marxaladda '+saved.progress+'/'+MAX+' — Dhis qaybta xigta ee guriga.';ui.appendChild(p);button('Dhiso qaybta xigta · +$10',()=>{if(saved.progress>=MAX){finish();return;}saved.progress++;saved.money+=10;buildStage(saved.progress);save();window.dispatchEvent(new CustomEvent('ztl-earn-money',{detail:{amount:10,reason:'construction'}}));window.dispatchEvent(new CustomEvent('ztl-construction-progress',{detail:{progress:saved.progress,max:MAX}}));if(saved.progress>=MAX)finish();else show('work');});}}
  save();finish();
  const timer=setInterval(()=>{if(isDriving()){panel=false;show('');return;}const near=Math.hypot(player.position.x-x-1,player.position.z-z+1)<4;if(!near){panel=false;show('');return;}if(saved.propertyBuilt){show('');return;}if(!panel)show(working?'work':'talk');},250);
  return{getState:()=>({...saved,maxStages:MAX}),destroy(){clearInterval(timer);ui.remove();hud.remove();scene.remove(group);}};
}

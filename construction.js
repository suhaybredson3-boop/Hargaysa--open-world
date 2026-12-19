// Construction job prototype. All dialogue is in Somali.
export function setupConstruction({THREE,scene,player,car,buildings,isDriving}) {
  const group=new THREE.Group(); scene.add(group);
  const material=c=>new THREE.MeshStandardMaterial({color:c});
  const concrete=material(0xb5aca0),brick=material(0xa65b3e),wood=material(0x8b6039),vest=material(0xf4a623),dark=material(0x26313b),skin=material(0x80523b),white=material(0xf1ede0);
  function part(w,h,d,m,x,y,z,parent=group){
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
    o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
  }
  // Find a vacant footprint near the starting point.
  let x=0,z=0,found=false;
  for(let r=18;r<=120&&!found;r+=6) for(let a=0;a<Math.PI*2&&!found;a+=Math.PI/8){
    const xx=8+Math.cos(a)*r,zz=28+Math.sin(a)*r;
    if(Math.abs(xx)>270||Math.abs(zz)>270)continue;
    if(buildings.some(b=>Math.abs(xx-b.x)<b.w/2+7&&Math.abs(zz-b.z)<b.d/2+7))continue;
    x=xx;z=zz;found=true;
  }
  if(!found)return;
  group.position.set(x,0,z);
  part(12,.16,12,concrete,0,0,0);
  // Back and side walls leave the front open for entry.
  part(12,3,.35,brick,0,.16,-5.8);
  part(.35,3,11.6,brick,-5.8,.16,0);
  part(.35,3,11.6,brick,5.8,.16,0);
  for(const [dx,dz,w,d] of [[0,-5.8,12,.35],[-5.8,0,.35,11.6],[5.8,0,.35,11.6]])
    buildings.push({x:x+dx,z:z+dz,w,d,h:3});
  for(const dx of [-5.5,5.5])for(const dz of [-5.5,5.5])part(.5,3.5,.5,concrete,dx,.16,dz);
  for(let i=0;i<4;i++)part(1.2,.35,.7,brick,-4+i*1.3,.16,-4);
  part(2,.18,1.2,wood,3,.16,-3);
  const worker=new THREE.Group();worker.position.set(1,.16,-1);group.add(worker);
  part(.3,.75,.35,dark,-.22,0,0,worker);part(.3,.75,.35,dark,.22,0,0,worker);
  part(.8,.75,.45,vest,0,.75,0,worker);
  part(.55,.55,.5,skin,0,1.5,0,worker);
  part(.7,.18,.65,white,0,2.05,0,worker);
  const ui=document.createElement('div');
  ui.style.cssText='position:fixed;z-index:20;bottom:24%;left:50%;transform:translateX(-50%);max-width:85%;background:#14202b;color:white;padding:10px;border-radius:12px;font:15px sans-serif;text-align:center;display:none';
  document.body.appendChild(ui);
  const hud=document.createElement('div');
  hud.style.cssText='position:fixed;top:100px;right:8px;z-index:8;background:#14202b;color:#ffd46b;padding:6px;border-radius:8px;font: bold 14px sans-serif';
  document.body.appendChild(hud);
  let saved={money:0,progress:0};
  try{const v=JSON.parse(localStorage.getItem('ztl-construction')||'null');if(v&&Number.isFinite(v.money)&&Number.isFinite(v.progress))saved=v;}catch{}
  let panel=false,working=false;
  function save(){try{localStorage.setItem('ztl-construction',JSON.stringify(saved));}catch{} hud.textContent='Lacag: $'+saved.money;}
  save();
  const progress=part(1.5,.1,1.5,concrete,0,.16,2);
  function updateProgress(){progress.scale.y=1+Math.min(saved.progress,10)*2;}
  updateProgress();
  function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:4px;padding:8px 12px;border:0;border-radius:8px;background:#e9b747;color:#17212a;font-weight:bold';b.onclick=fn;ui.appendChild(b);}
  function dialogue(){panel=true;ui.style.display='block';ui.replaceChildren();
    const t=document.createElement('p');t.textContent='Shaqaale: Soo dhawoow! Ma rabtaa inaad dhismaha naga caawiso?';ui.appendChild(t);
    button('Haa, shaqo ayaan rabaa',()=>{panel=false;ui.style.display='none';working=true;});
    button('Maya',()=>{panel=false;ui.style.display='none';});
  }
  let last='';
  function showPrompt(kind){if(kind===last)return;last=kind;ui.replaceChildren();ui.style.display=kind?'block':'none';
    if(kind==='talk')button('La hadal shaqaalaha',dialogue);
    if(kind==='work')button('Dhiso — +$10',()=>{saved.money+=10;saved.progress++;save();updateProgress();if(saved.progress>=10){working=false;last='';ui.textContent='Shaqadii waa dhammaatay!';}});
  }
  setInterval(()=>{
    if(isDriving()){panel=false;showPrompt('');return;}
    const px=player.position.x-x,pz=player.position.z-z;
    const near=Math.hypot(px-1,pz+1)<4;
    if(!near){panel=false;showPrompt('');return;}
    if(!panel)showPrompt(working?'work':'talk');
  },250);
}

// Hargeisa MiG-17 War Memorial — offline procedural Three.js landmark.
// Geometry is a game-ready interpretation based on public reference photographs;
// dimensions are proportioned for gameplay and are not a surveyed aircraft scan.
export function setupMiGMonument({THREE, scene, player, camera, renderer}) {
  const root = new THREE.Group();
  root.position.set(0, 0, -88);
  scene.add(root);
  const mat = (color, roughness=.72, metalness=.12) =>
    new THREE.MeshStandardMaterial({color, roughness, metalness});
  const concrete = mat(0xaaa69b,.94), edge = mat(0x77766f,.9);
  const fuselage = mat(0x9b9d98,.48,.62), darkMetal = mat(0x343b3b,.52,.55);
  const canopy = new THREE.MeshPhysicalMaterial({color:0x253f4b,roughness:.16,metalness:.55,transparent:true,opacity:.82,clearcoat:1});
  const paint = mat(0x747b76,.58,.48), white = mat(0xe5e3d9,.65,.2), black = mat(0x161b1d,.78);
  const gold = mat(0xc6a45d,.4,.6);
  const add = (geo, material, x,y,z, parent=root) => {
    const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  };
  const box=(w,h,d,m,x,y,z,parent=root)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);
  const cyl=(rt,rb,h,m,x,y,z,parent=root)=>add(new THREE.CylinderGeometry(rt,rb,h,16),m,x,y,z,parent);
  // Broad stepped plinth and paved viewing apron.
  box(31,.32,25,concrete,0,.16,0);
  box(28,.22,22,edge,0,.43,0);
  box(27,.18,21,concrete,0,.63,0);
  for(let i=-5;i<=5;i++) box(.035,.012,20,edge,i*2.4,.73,0);
  // Monument information plaque facing the approach.
  box(5.6,1.45,.22,darkMetal,0,1.38,10.1);
  box(5.25,1.12,.05,gold,0,1.4,9.96);
  const plaque=document.createElement('div');
  plaque.id='mig-history-panel';
  plaque.style.cssText='position:fixed;z-index:40;left:50%;top:50%;transform:translate(-50%,-50%);width:min(390px,88vw);background:#17232e;color:#f5f0e5;border:2px solid #c7a45d;border-radius:14px;padding:18px 20px;display:none;box-shadow:0 12px 50px #000b;font:14px/1.55 Arial,sans-serif';
  plaque.innerHTML='<div style="color:#e5c27c;font-weight:800;letter-spacing:2px">HARGEISA WAR MEMORIAL</div><h2 style="margin:8px 0">MiG-17 Fighter Aircraft</h2><p>This aircraft monument in central Hargeisa commemorates the city and the people affected by the Somaliland war of independence. The displayed MiG-17 has become one of Hargeisa’s best-known landmarks.</p><p style="font-size:12px;color:#c8c2b5">Historical note: the memorial is a place of remembrance. Please explore respectfully.</p><button id="mig-close" style="background:#d5b36b;color:#17232e;border:0;border-radius:8px;padding:9px 18px;font-weight:bold">CLOSE</button>';
  document.body.appendChild(plaque);
  plaque.querySelector('#mig-close').onclick=()=>plaque.style.display='none';
  // Plane longitudinal axis is +Z (nose points toward the front of the plinth).
  const plane=new THREE.Group();plane.position.set(0,2.1,-.4);root.add(plane);
  // Main fuselage: tapered sequence of sections and a rounded nose.
  const sections=[
    [0,0,-5.7,.34,.36],[0,0,-4.7,.52,.53],[0,0,-2.8,.68,.66],
    [0,0,-.4,.72,.69],[0,0,1.8,.62,.59],[0,0,3.5,.43,.42],[0,0,4.7,.27,.28]
  ];
  for(let i=0;i<sections.length-1;i++){
    const a=sections[i],b=sections[i+1],len=b[2]-a[2];
    const g=new THREE.CylinderGeometry(b[3],a[3],len,16,1,false);
    const m=add(g,fuselage,0,0,(a[2]+b[2])/2,plane);m.rotation.x=Math.PI/2;
  }
  add(new THREE.SphereGeometry(.28,16,12),fuselage,0,0,-5.72,plane);
  // Swept wings, made from tapered extruded planforms.
  function wing(side){
    const shape=new THREE.Shape();
    shape.moveTo(0,-1.1);shape.lineTo(side*7.5,-3.0);shape.lineTo(side*8.1,-2.25);
    shape.lineTo(side*3.3,1.55);shape.lineTo(0,2.15);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.07,bevelThickness:.05});
    const w=add(g,paint,0,-.12,0,plane);w.rotation.x=-Math.PI/2;
    // Underwing stores/pylons and aileron line.
    box(3.2,.07,.11,darkMetal,side*4.8,-.12,-1.1,plane);
    box(.16,.35,.28,darkMetal,side*4.7,-.32,-1.1,plane);
  }
  wing(-1);wing(1);
  // Tailplane and vertical fin.
  for(const s of [-1,1]){
    const tail=box(3.1,.13,.72,paint,s*1.25,.02,3.55,plane);tail.rotation.y=s*.16;
  }
  const fin=add(new THREE.BoxGeometry(.18,2.35,2.15),paint,0,1.12,3.35,plane);fin.rotation.x=-.12;
  // Engine exhaust and intake detail.
  cyl(.34,.42,.5,darkMetal,0,0,4.95,plane).rotation.x=Math.PI/2;
  cyl(.2,.31,.12,black,0,0,5.23,plane).rotation.x=Math.PI/2;
  cyl(.43,.48,.42,darkMetal,0,0,-5.65,plane).rotation.x=Math.PI/2;
  // Nose intake ring and central cone.
  cyl(.45,.49,.16,darkMetal,0,0,-5.82,plane).rotation.x=Math.PI/2;
  add(new THREE.ConeGeometry(.19,.65,16),darkMetal,0,0,-6.08,plane).rotation.x=-Math.PI/2;
  // Cockpit canopy, windscreen, and seat silhouette.
  const canopyMesh=add(new THREE.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI/2),canopy,0,.57,-2.25,plane);
  canopyMesh.scale.set(.53,.48,1.38);
  box(.08,.12,1.6,darkMetal,0,.47,-2.15,plane);
  // Landing gear: struts and three black wheels.
  function wheel(x,y,z,r=.32){
    const wh=add(new THREE.CylinderGeometry(r,r,.2,16),black,x,y,z,plane);wh.rotation.z=Math.PI/2;
    add(new THREE.CylinderGeometry(r*.48,r*.48,.21,12),darkMetal,x,y,z,plane).rotation.z=Math.PI/2;
  }
  for(const s of [-1,1]){
    const strut=add(new THREE.CylinderGeometry(.07,.09,1.15,8),darkMetal,s*2.15,-.7,-.1,plane);strut.rotation.z=s*.18;
    wheel(s*2.2,-1.23,-.08,.3);
  }
  const noseStrut=add(new THREE.CylinderGeometry(.065,.08,.9,8),darkMetal,0,-.67,-4.25,plane);noseStrut.rotation.x=-.12;
  wheel(0,-1.1,-4.3,.24);
  // National-style roundel markings and subtle panel/stripe details.
  for(const s of [-1,1]){
    const round=add(new THREE.CircleGeometry(.48,24),white,s*4.7,.02,-1.3,plane);round.rotation.x=-Math.PI/2;
    const inner=add(new THREE.CircleGeometry(.25,24),mat(0x2d754d,.55,.15),s*4.7,.035,-1.3,plane);inner.rotation.x=-Math.PI/2;
    box(1.8,.018,.05,darkMetal,s*5.3,-.01,-2.05,plane);
  }
  // Small access ladder and low perimeter bollards.
  for(let i=0;i<4;i++) box(.06,.06,1.5,gold,2.7,.9+i*.25,-1.2,root);
  for(let x=-13;x<=13;x+=4) for(const z of [-10.8,10.8]) cyl(.12,.16,.8,gold,x,1.1,z);
  // Approach paths, planted beds and low-cost trees.
  const green=mat(0x526d43,.95),soil=mat(0x897b60,.95);
  for(const x of [-12,12]){
    box(3,.12,5,soil,x,.12,0);
    for(const z of [-1.5,1.5]){
      cyl(.13,.18,1.5,mat(0x765339),x,.9,z);
      add(new THREE.SphereGeometry(1.1,8,6),green,x,2.1,z).scale.set(1,1.2,1);
    }
  }
  // Surrounding small plaza apron and sidewalk edges.
  box(45,.12,38,mat(0xaaa18f,.95),0,-.13,0);
  box(49,.08,1.2,edge,0,-.02,-19);
  box(49,.08,1.2,edge,0,-.02,19);
  // Civilian mission UI and waypoint.
  const hud=document.createElement('div');
  hud.id='mig-mission-hud';
  hud.style.cssText='position:fixed;z-index:18;top:145px;left:12px;max-width:250px;background:#14232ddd;color:#fff;padding:10px 12px;border:1px solid #c5a35f;border-radius:10px;font:12px/1.45 Arial,sans-serif;display:none';
  document.body.appendChild(hud);
  const actions=document.createElement('div');
  actions.style.cssText='position:fixed;z-index:19;left:50%;bottom:160px;transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:92%';
  document.body.appendChild(actions);
  const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='background:#d6b66f;color:#17232e;border:0;border-radius:9px;padding:9px 12px;font-weight:800;font-size:11px';b.onclick=fn;actions.appendChild(b);return b;};
  let stage=0,photoMode=false,night=false,photoCount=0,earned=false;
  const tasks=['Visit the MiG-17 monument','Read the monument information','Take a monument photograph','Sightseeing complete'];
  const waypoint=()=>window.dispatchEvent(new CustomEvent('ztl-waypoint',{detail:{x:root.position.x,z:root.position.z,label:'MiG-17 War Memorial'}}));
  function renderMission(){
    hud.style.display='block';hud.innerHTML='<b style="color:#e8c77f">SIGHTSEEING · HARGEISA</b><br>'+tasks.map((t,i)=>(i<stage?'✓ ':'○ ')+t).join('<br>')+'<br><b>Reward: $250</b>';
  }
  function complete(){
    if(stage>=3)return;stage++;
    if(stage===3&&!earned){earned=true;window.dispatchEvent(new CustomEvent('ztl-earn-money',{detail:{amount:250,reason:'MiG-17 sightseeing'}}));}
    renderMission();
    const toast=document.querySelector('#toast');if(toast)toast.textContent=stage===3?'Sightseeing mission complete · +$250':'Mission progress updated';
  }
  function distanceToPlayer(){return Math.hypot(player.position.x-root.position.x,player.position.z-root.position.z);}
  button('WAYPOINT',waypoint);
  button('READ HISTORY',()=>{if(distanceToPlayer()<23){plaque.style.display='block';if(stage===1)complete();}else{waypoint();}});
  button('PHOTO MODE',()=>{photoMode=!photoMode;document.body.style.cursor=photoMode?'crosshair':'default';const toast=document.querySelector('#toast');if(toast)toast.textContent=photoMode?'Photo mode: drag to orbit, tap PHOTO to capture':'Photo mode off';});
  button('PHOTO',()=>{if(!photoMode){photoMode=true;}photoCount++;try{const link=document.createElement('a');link.href=renderer.domElement.toDataURL('image/png');link.download='zero-to-legend-mig17-'+photoCount+'.png';link.click();}catch{}if(stage===2)complete();const toast=document.querySelector('#toast');if(toast)toast.textContent='Photo saved · '+photoCount;});
  button('DAY / NIGHT',()=>{night=!night;scene.background=new THREE.Color(night?0x101b31:0x9bc9e5);scene.fog.color.copy(scene.background);scene.traverse(o=>{if(o.isDirectionalLight)o.intensity=night ? 0.28 : 2.1;});});
  renderMission();waypoint();
  // Collision: prevent walking/driving through the plinth and aircraft footprint.
  function collides(x,z,r=.8){
    const dx=Math.abs(x-root.position.x),dz=Math.abs(z-root.position.z);
    return dx<16+r && dz<12.5+r;
  }
  let visited=false;
  function update(){
    const d=distanceToPlayer();
    if(d<20&&!visited){visited=true;if(stage===0)complete();}
    if(d<24){actions.style.display='flex';}else{actions.style.display='none';plaque.style.display='none';}
    // Keep aircraft visible and landmark waypoint active until reached.
    plane.rotation.y=Math.sin(performance.now()*.00012)*.018;
  }
  return {collides,update,root,plane};
}

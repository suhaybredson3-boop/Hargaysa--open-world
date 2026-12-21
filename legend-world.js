// ZERO TO LEGEND: lightweight, deterministic wilderness around the existing city.
export function setupLegendWorld({THREE, scene, buildings}) {
  const world = new THREE.Group();
  world.name = 'Legend wilderness';
  scene.add(world);
  let seed = 7919;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const material = color => new THREE.MeshLambertMaterial({color});
  const grass = material(0x72864c), bark = material(0x705139);
  const leaves = [material(0x4e7339), material(0x638849), material(0x789450)];
  const rock = material(0x858478), sand = material(0xc4a777);
  // The city remains untouched. Flat walkable ground matches the existing movement system.
  const land = new THREE.Mesh(new THREE.PlaneGeometry(3000,3000), grass);
  land.rotation.x = -Math.PI/2;
  land.position.y = -0.25;
  world.add(land);
  const trunk = new THREE.CylinderGeometry(.23,.42,1,7);
  const crown = new THREE.IcosahedronGeometry(1,1);
  const stone = new THREE.DodecahedronGeometry(1,0);
  const branch = new THREE.CylinderGeometry(.08,.16,1,6);
  const batches = new Map();
  const dummy = new THREE.Object3D();
  function instance(geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
    const key = geo.uuid + mat.uuid;
    if (!batches.has(key)) batches.set(key,{geo,mat,matrices:[]});
    dummy.position.set(x,y,z); dummy.scale.set(sx,sy,sz);
    dummy.rotation.set(rx,ry,rz); dummy.updateMatrix();
    batches.get(key).matrices.push(dummy.matrix.clone());
  }
  function outsideCity(x,z) { return Math.abs(x)>330 || Math.abs(z)>330; }
  for(let i=0;i<1600;i++){
    const x=(rand()-.5)*2400,z=(rand()-.5)*2400;
    if(!outsideCity(x,z)) continue;
    // Broad eastern desert; leave a natural open corridor around the city.
    if(x>500 && rand()<.83) continue;
    const h=3+rand()*3, r=1.5+rand()*1.4, a=rand()*Math.PI*2;
    instance(trunk,bark,x,h/2-.25,z,1,h,1);
    instance(branch,bark,x+.4,h*.75-.25,z,1,h*.4,1,0,a,.65);
    const leaf=leaves[Math.floor(rand()*leaves.length)];
    instance(crown,leaf,x,h-.1,z,r,r*.85,r,0,a,0);
    instance(crown,leaf,x+r*.55,h-.55,z,r*.7,r*.65,r*.7,0,a,0);
  }
  for(let i=0;i<1000;i++){
    const x=(rand()-.5)*2200,z=(rand()-.5)*2200;
    if(!outsideCity(x,z))continue;
    const r=.3+rand()*1.4;
    instance(stone,x>500?sand:rock,x,-.2+r*.35,z,r,r*.7,r*.85,0,rand()*6,0);
  }
  // Distant hills are scenery, not walkable terrain; keep them outside playable bounds.
  for(let i=0;i<65;i++){
    const a=i/65*Math.PI*2, r=1430+rand()*100;
    instance(crown,rock,Math.cos(a)*r,-12,Math.sin(a)*r,45+rand()*75,30+rand()*65,45+rand()*75,0,a,0);
  }
  for(const {geo,mat,matrices} of batches.values()){
    const mesh=new THREE.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.instanceMatrix.needsUpdate=true;
    world.add(mesh);
  }
  return world;
}

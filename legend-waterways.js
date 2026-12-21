// Phase 2: decorative wilderness waterways and trails, on flat ground.
export function setupWaterways({THREE,scene}) {
 const group=new THREE.Group(); group.name='Wilderness waterways'; scene.add(group);
 const water=new THREE.MeshPhongMaterial({color:0x397e91,shininess:45,transparent:true,opacity:.86,side:THREE.DoubleSide});
 const bank=new THREE.MeshLambertMaterial({color:0xb5a17b,side:THREE.DoubleSide});
 function ribbon(points,width,y,mat) {
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],0,p[1])));
  const verts=[],indices=[];
  for(let i=0;i<=160;i++){
   const t=i/160,p=curve.getPoint(t),d=curve.getTangent(t);
   const w=width*(.9+.1*Math.sin(t*35));
   verts.push(p.x-d.z*w,y,p.z+d.x*w,p.x+d.z*w,y,p.z-d.x*w);
   if(i<160){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,mat);group.add(mesh);
 }
 // Keep all water outside the city bounds.
 const river=[[-1050,-950],[-850,-720],[-720,-450],[-620,-100],[-700,200],[-590,470],[-650,850],[-520,1200]];
 ribbon(river,15,-.19,bank); ribbon(river,11,-.15,water);
 const pond=new THREE.Mesh(new THREE.CircleGeometry(42,48),water);
 pond.rotation.x=-Math.PI/2;pond.position.set(-660,-.13,180);group.add(pond);
 return group;
}

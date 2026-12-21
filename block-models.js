// Procedural semi-realistic construction and decoration models for the mobile sandbox.
// Every model is built from lightweight Three.js primitives; no voxel-only placeholder blocks.
export function createBlockModel(T, name, sourceMaterial) {
  const root = new T.Group();
  const base = sourceMaterial?.clone?.() || new T.MeshStandardMaterial({ color: 0x9b7856, roughness: .88 });
  const color = base.color?.getHex?.() ?? 0x9b7856;
  const wood = new T.MeshStandardMaterial({ color: 0x8b603b, roughness: .9 });
  const darkWood = new T.MeshStandardMaterial({ color: 0x513822, roughness: .94 });
  const metal = new T.MeshStandardMaterial({ color: 0x68747a, metalness: .62, roughness: .38 });
  const trim = new T.MeshStandardMaterial({ color: 0xd0b88b, roughness: .78 });
  const dark = new T.MeshStandardMaterial({ color: 0x30383b, roughness: .82 });
  const glow = new T.MeshStandardMaterial({ color: 0xffd477, emissive: 0xffa72b, emissiveIntensity: 1.15, roughness: .35 });
  const glass = new T.MeshStandardMaterial({
    color: name.toLowerCase().includes('tinted') ? 0x35586b : color,
    transparent: true, opacity: name.toLowerCase().includes('frosted') ? .58 : .34,
    roughness: .18, metalness: .16, side: T.DoubleSide, depthWrite: false
  });
  const fabric = new T.MeshStandardMaterial({ color: color || 0x9b7856, roughness: 1 });
  const add = (geo, material, x=0, y=0, z=0, sx=1, sy=1, sz=1, rz=0) => {
    const mesh = new T.Mesh(geo, material);
    mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz); mesh.rotation.z=rz;
    mesh.castShadow=true; mesh.receiveShadow=true; root.add(mesh); return mesh;
  };
  const box = (x,y,z,sx,sy,sz,m=base,rz=0) => add(new T.BoxGeometry(1,1,1),m,x,y,z,sx,sy,sz,rz);
  const cyl = (x,y,z,r,h,m=base,segments=12) => add(new T.CylinderGeometry(r*.88,r,h,segments),m,x,y,z,1,1,1);
  const sphere = (x,y,z,sx,sy,sz,m=base) => add(new T.SphereGeometry(1,10,8),m,x,y,z,sx,sy,sz);
  const lower = name.toLowerCase();

  if (/glass/.test(lower)) {
    box(0,0,0,.92,.94,.035,glass);
    if (!/pane/.test(lower)) {
      for (const x of [-.49,.49]) box(x,0,0,.045,1,.085,metal);
      for (const y of [-.49,.49]) box(0,y,0,1,.045,.085,metal);
      box(0,0,0,.025,.94,.09,metal);
    } else {
      for (const x of [-.49,.49]) box(x,0,0,.025,1,.055,metal);
    }
  } else if (/stairs/.test(lower)) {
    for(let i=0;i<4;i++) box(0,-.37+i*.24,-.36+i*.24,1,.25,.34,base);
    box(0,-.47,0,1,.08,1,trim);
  } else if (/ramp/.test(lower)) {
    box(0,0,0,1,.18,1,base,-.28);
    box(0,-.37,-.42,1,.12,.16,dark);
  } else if (/log/.test(lower)) {
    cyl(0,0,0,.45,1,wood,14);
    cyl(0,.505,0,.455,.025,trim,14); cyl(0,-.505,0,.455,.025,trim,14);
    cyl(0,.522,0,.31,.008,darkWood,12); cyl(0,-.522,0,.31,.008,darkWood,12);
  } else if (/pillar|column/.test(lower)) {
    cyl(0,0,0,.31,.86,base,12); cyl(0,-.46,0,.43,.09,trim,12); cyl(0,.46,0,.43,.09,trim,12);
  } else if (/fence|railing|gate/.test(lower)) {
    for(const x of [-.44,.44]) { box(x,0,0,.09,1,.12,wood); sphere(x,.48,0,.075,.075,.075,trim); }
    for(const y of [-.28,.24]) box(0,y,0,1,.1,.11,wood);
    if(/gate/.test(lower)){box(-.44,0,.08,.035,.78,.035,metal);box(.44,0,.08,.035,.78,.035,metal);}
  } else if (/door/.test(lower)) {
    for(const x of [-.47,.47])box(x,0,0,.07,1,.16,wood);
    box(0,.47,0,1,.07,.16,wood); box(0,-.47,0,1,.07,.16,wood);
    box(0,0,0,.82,.82,.09,base);
    box(0,0,.055,.54,.62,.025,trim);
    sphere(.34,-.02,.12,.055,.055,.055,metal);
  } else if (/window/.test(lower)) {
    box(0,0,0,.94,.94,.035,glass);
    for(const x of [-.49,.49])box(x,0,0,.07,1,.1,wood);
    for(const y of [-.49,.49])box(0,y,0,1,.07,.1,wood);
    box(0,0,0,.035,.94,.11,wood); box(0,0,0,.94,.035,.11,wood);
    box(0,-.56,.05,1.08,.08,.2,trim);
  } else if (/bed/.test(lower)) {
    for(const x of [-.4,.4])for(const z of [-.39,.39])box(x,-.34,z,.1,.3,.1,wood);
    box(0,-.18,0,1,.12,.9,wood); box(0,-.05,0,.98,.18,.88,trim);
    box(0,.055,.12,.94,.11,.64,fabric); box(-.27,.13,-.31,.36,.09,.25,trim);
    box(.24,.13,-.31,.36,.09,.25,trim);
    box(0,-.38,-.46,1,.12,.07,wood);
  } else if (/chair/.test(lower)) {
    for(const x of [-.38,.38])for(const z of [-.36,.36])box(x,-.27,z,.09,.55,.09,wood);
    box(0,.04,.05,.9,.12,.82,base); box(0,.38,-.34,.9,.62,.1,wood);
    box(0,.38,-.27,.72,.42,.035,trim);
  } else if (/table|desk|counter|bench/.test(lower)) {
    for(const x of [-.41,.41])for(const z of [-.38,.38])box(x,-.25,z,.09,.65,.09,wood);
    box(0,.12,0,1,.13,.92,base);
    if(/bench/.test(lower)){box(0,-.02,0,.88,.12,.8,trim);box(0,-.34,-.39,.95,.12,.08,wood);}
  } else if (/bookshelf/.test(lower)) {
    box(0,0,0,1,.96,.3,darkWood);
    for(const y of [-.31,0,.31])box(0,y,.17,.94,.045,.08,trim);
    const bookCols=[0x9d4236,0x355f83,0xb58a39,0x526c4c,0x694f7d];
    for(let shelf=0;shelf<3;shelf++)for(let i=0;i<5;i++){
      const bm=new T.MeshStandardMaterial({color:bookCols[(i+shelf)%bookCols.length],roughness:.88});
      box(-.36+i*.17,-.17+shelf*.31,.18,.12,.24,.07,bm,(i%2)*.04);
    }
  } else if (/wardrobe|cabinet|fridge|locker/.test(lower)) {
    box(0,0,0,.88,.96,.38,base);
    for(const x of [-.22,.22]){box(x,0,.21,.41,.88,.035,trim);sphere(x>0?-.04:-.04,.0,.245,.025,.055,.025,metal);}
    box(0,.49,0,.94,.06,.44,wood); box(0,-.49,0,.94,.06,.44,wood);
    if(/fridge/.test(lower)){box(0,.13,.24,.78,.03,.04,metal);box(.32,-.12,.26,.035,.25,.035,metal);}
  } else if (/sofa|couch/.test(lower)) {
    box(0,-.23,0,1,.25,.78,wood);box(0,-.04,.27,1,.46,.2,base);
    box(0,-.08,-.29,1,.5,.18,base);
    for(const x of [-.43,.43])box(x,-.05,0,.16,.45,.82,trim);
    box(-.23,.0,.05,.42,.18,.45,fabric);box(.23,.0,.05,.42,.18,.45,fabric);
  } else if (/sink/.test(lower)) {
    box(0,-.14,0,.9,.55,.62,wood);box(0,.19,0,1,.12,.72,trim);
    box(0,.26,0,.68,.025,.45,metal);cyl(.24,.34,-.18,.035,.32,metal);
    box(.24,.51,-.29,.04,.12,.04,metal);
  } else if (/toilet/.test(lower)) {
    box(0,-.28,-.25,.58,.32,.55,whiteMat());box(0,.03,-.28,.56,.13,.54,trim);
    box(0,.24,.28,.62,.56,.18,whiteMat());box(0,.53,.28,.62,.06,.2,metal);
  } else if (/bathtub|bath/.test(lower)) {
    box(0,-.2,0,1,.28,.72,whiteMat());box(0,-.02,0,.92,.14,.65,glass);
    for(const x of [-.43,.43])box(x,-.34,0,.07,.18,.72,trim);
  } else if (/plant|flower|fern|leaves|vines|moss|azalea|grass/.test(lower)) {
    if(/pot|planter|flower bed/.test(lower)){cyl(0,-.3,0,.36,.36,trim,12);cyl(0,-.1,0,.31,.04,dark,12);}
    const leafMat=new T.MeshStandardMaterial({color:/flower/.test(lower)?0x528d4b:0x4d8447,roughness:.95});
    cyl(0,.02,0,.035,.55,wood,7);
    for(let i=0;i<6;i++){const a=i*Math.PI/3;sphere(Math.cos(a)*.2,.22+(i%2)*.08,Math.sin(a)*.2,.18,.13,.12,leafMat);}
    if(/flower/.test(lower)){sphere(0,.42,0,.1,.1,.1,new T.MeshStandardMaterial({color:0xe4b85c}));}
  } else if (/lantern|glowstone|sea lantern|froglight|candle|lamp|chandelier|streetlight|sconce|campfire/.test(lower)) {
    if(/streetlight/.test(lower)){cyl(0,-.05,0,.055,1,metal,9);box(.0,.47,0,.42,.08,.12,metal);sphere(0,.36,0,.16,.14,.16,glow);}
    else if(/chandelier/.test(lower)){box(0,.32,0,.08,.45,.08,metal);for(const x of [-.38,0,.38]){box(x,.1,0,.5,.05,.06,metal);sphere(x,.0,0,.12,.17,.12,glow);}}
    else if(/campfire/.test(lower)){for(let i=0;i<4;i++)box(0,-.34,0,.75,.08,.09,wood,(i*Math.PI)/4);sphere(0,-.05,0,.18,.25,.18,glow);}
    else {cyl(0,-.03,0,.27,.5,metal,8);sphere(0,.04,0,.18,.22,.18,glow);box(0,.34,0,.58,.06,.58,metal);}
  } else if (/banner|curtain|tapestry|painting|mirror|clock|tv|sign|item frame|flag/.test(lower)) {
    box(0,0,0,.96,.94,.055,lower.includes('curtain')||lower.includes('banner')?fabric:darkWood);
    if(/clock/.test(lower)){cyl(0,0,.06,.34,.035,trim,24);box(0,.08,.09,.025,.25,.02,dark);box(.09,-.02,.09,.19,.025,.02,dark);}
    else if(/mirror/.test(lower)){box(0,0,.045,.78,.78,.025,glass);for(const x of [-.46,.46])box(x,0,.07,.06,1,.09,trim);}
    else if(/tv/.test(lower)){box(0,0,.06,.82,.7,.035,new T.MeshStandardMaterial({color:0x17232d,metalness:.15,roughness:.2}));box(0,-.43,.08,.24,.05,.12,metal);}
    else box(0,0,.055,.78,.76,.025,/painting/.test(lower)?fabric:trim);
  } else if (/toilet|shower|stove/.test(lower)) {
    box(0,-.15,0,.85,.7,.65,base);for(const x of [-.24,.24])cyl(x,.24,.2,.11,.04,metal,12);
  } else if (/fountain/.test(lower)) {
    cyl(0,-.3,0,.46,.16,trim,20);cyl(0,-.12,0,.31,.22,base,20);cyl(0,.08,0,.08,.2,metal,12);sphere(0,.23,0,.12,.22,.12,glass);
  } else if (/trash bin|mailbox|barrel|crate|chest/.test(lower)) {
    if(/barrel/.test(lower)){cyl(0,0,0,.43,.9,wood,12);for(const y of [-.32,.32])cyl(0,y,0,.46,.04,metal,12);}
    else {box(0,0,0,.84,.82,.72,base);for(const y of [-.4,.4])box(0,y,.37,.88,.04,.05,trim);if(/mailbox/.test(lower))box(0,.13,.38,.4,.1,.04,dark);}
  } else if (/pillar|wall|floor|roof|slab|carpet|planks|concrete|terracotta|stone|brick|sandstone|deepslate|andesite|granite|diorite|marble|basalt|quartz|mud|gravel|cobble/.test(lower)) {
    if(/floor|roof|slab|carpet/.test(lower)){box(0,0,0,1,.16,1,base);box(0,-.09,0,1,.035,1,trim);}
    else if(/roof tile/.test(lower)){box(0,0,0,1,.17,1,base);for(let z=-.35;z<=.36;z+=.23)box(0,.095,z,1,.025,.035,trim);}
    else {box(0,0,0,1,1,1,base);if(/brick|stone brick|cobble/.test(lower)){for(const y of [-.2,.2])box(0,y,.505,.94,.018,.012,trim);}}
  } else {
    box(0,0,0,1,1,1,base);
    box(0,.505,0,1.02,.035,1.02,trim);
  }
  return root;
}
function whiteMat(){ return new T.MeshStandardMaterial({ color: 0xe7e6df, roughness: .4 }); }

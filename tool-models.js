// Procedural 3D models for all tools and equipment. Geometry and materials are shared.
// Handheld convention: grip at origin, shaft along +Y, working face toward +Z.
import * as T from 'three';

const std=(color,rough=.8,metal=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});
export const M={
  wood:std(0x9b683c),dark:std(0x5f3d24),light:std(0xc99a62),steel:std(0xaab4bb,.35,.55),iron:std(0x5d666d,.45,.5),
  stone:std(0x8f8e86,.95),leather:std(0x7a4a2a,.9),black:std(0x202326,.7),red:std(0xc0433b,.6),yellow:std(0xe5b63d,.6),
  green:std(0x4d8247,.7),blue:std(0x3f6fae,.6),white:std(0xeee8da,.7),rope:std(0xc8a96a,1),brass:std(0xc8a24a,.4,.6),
  cloth:std(0x8d7a55,1),water:std(0x4aa3c4,.2),glow:new T.MeshStandardMaterial({color:0xffe09a,emissive:0xffb845,emissiveIntensity:.9}),
  lens:std(0x7fd0e8,.15,.3)
};
const G={
  box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,9),cone:new T.ConeGeometry(1,1,7),
  ball:new T.SphereGeometry(1,9,7),rock:new T.DodecahedronGeometry(1,0)
};
const rings=new Map();
function ringGeo(radius,tube,arc){const k=radius+'|'+tube+'|'+arc;if(!rings.has(k))rings.set(k,new T.TorusGeometry(radius,tube,5,16,arc));return rings.get(k);}

function kit(){
  const g=new T.Group();
  const add=(geo,m,p,s,r)=>{const o=new T.Mesh(geo,m);o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);g.add(o);return o;};
  return{g,
    b:(m,p,s,r)=>add(G.box,m,p,s,r),
    c:(m,p,rad,h,r)=>add(G.cyl,m,p,[rad,h,rad],r),
    n:(m,p,rad,h,r)=>add(G.cone,m,p,[rad,h,rad],r),
    s:(m,p,s)=>add(G.ball,m,p,s),
    k:(m,p,s)=>add(G.rock,m,p,s),
    t:(m,p,radius,tube,arc=Math.PI*2,r)=>add(ringGeo(radius,tube,arc),m,p,null,r)
  };
}
const H=Math.PI/2,P=Math.PI;
// Wooden shaft with leather grip and end cap.
function shaft(k,len=.75,m=M.wood){k.c(m,[0,len/2-.12,0],.028,len);k.c(M.leather,[0,0,0],.034,.17);k.c(M.dark,[0,-.13,0],.037,.03);}
function pick(k,m,band){shaft(k,.8);k.t(m,[0,.43,0],.28,.032,P*.6,[0,-H,P*.2]);k.n(m,[0,.60,.27],.032,.13,[P*.72,0,0]);k.n(m,[0,.60,-.27],.032,.13,[-P*.72,0,0]);k.b(band,[0,.69,0],[.09,.1,.11]);}

const build={
  pickaxe:k=>pick(k,M.light,M.dark),
  stone_pickaxe:k=>pick(k,M.stone,M.rope),
  iron_pickaxe:k=>pick(k,M.steel,M.iron),
  shovel:k=>{shaft(k,.75);k.t(M.dark,[0,-.19,0],.06,.018);k.c(M.iron,[0,.63,0],.035,.1);k.b(M.steel,[0,.78,.01],[.22,.22,.025]);k.n(M.steel,[0,.93,.01],.11,.1).scale.z=.015;k.b(M.iron,[0,.89,.025],[.23,.02,.02]);},
  axe:k=>{shaft(k,.75);k.b(M.iron,[0,.55,.03],[.075,.14,.12]);k.b(M.steel,[0,.55,.14],[.05,.2,.11]);k.b(M.steel,[0,.55,.21],[.025,.28,.04]);k.b(M.red,[0,.55,-.05],[.085,.1,.04]);},
  sledgehammer:k=>{shaft(k,.85);k.b(M.iron,[0,.72,0],[.17,.17,.34]);for(const z of[-.19,.19])k.b(M.steel,[0,.72,z],[.19,.19,.05]);k.b(M.yellow,[0,.6,0],[.07,.06,.07]);},
  hand_drill:k=>{k.b(M.red,[0,.18,0],[.09,.13,.24]);k.b(M.black,[0,.04,-.04],[.07,.17,.08],[.25,0,0]);k.c(M.iron,[0,.18,.16],.04,.08,[H,0,0]);k.c(M.steel,[0,.18,.3],.012,.22,[H,0,0]);k.n(M.steel,[0,.18,.43],.016,.05,[H,0,0]);for(let i=0;i<4;i++)k.t(M.iron,[0,.18,.23+i*.05],.016,.005);k.t(M.iron,[.07,.18,-.02],.07,.012,P*2,[0,H,0]);k.b(M.yellow,[0,.1,.04],[.02,.05,.02]);},
  hoe:k=>{shaft(k,.9);k.c(M.iron,[0,.76,0],.038,.08);k.b(M.iron,[0,.79,.08],[.04,.04,.14]);k.b(M.steel,[0,.72,.15],[.25,.14,.025],[-.25,0,0]);},
  hammer:k=>{shaft(k,.45);k.b(M.iron,[0,.34,.01],[.08,.09,.17]);k.c(M.steel,[0,.34,.13],.045,.06,[H,0,0]);for(const x of[-.022,.022])k.b(M.steel,[x,.345,-.12],[.022,.035,.11],[.5,0,0]);},
  hand_saw:k=>{k.t(M.wood,[0,.02,0],.075,.03,P*2,[0,H,0]);k.b(M.steel,[0,.34,.01],[.012,.5,.14]);k.b(M.iron,[0,.34,-.065],[.022,.5,.025]);for(let i=0;i<11;i++)k.n(M.steel,[0,.12+i*.043,.095],.018,.035,[H,0,0]).scale.x=.006;},
  chisel:k=>{k.c(M.wood,[0,.02,0],.038,.2);k.c(M.brass,[0,.13,0],.035,.035);k.c(M.steel,[0,.25,0],.015,.22);k.b(M.steel,[0,.39,0],[.055,.08,.012]);k.c(M.dark,[0,-.09,0],.042,.025);},
  trowel:k=>{k.c(M.wood,[0,0,0],.032,.17);k.c(M.iron,[0,.12,.03],.012,.12,[.6,0,0]);const n=k.n(M.steel,[0,.3,.07],.11,.3);n.scale.z=.012;k.b(M.iron,[0,.19,.075],[.04,.09,.02]);},
  wrench:k=>{k.b(M.steel,[0,.15,0],[.055,.42,.025]);k.t(M.steel,[0,.43,0],.065,.026,P*1.5,[0,0,H*1.5]);k.t(M.steel,[0,-.1,0],.04,.016);},
  screwdriver:k=>{k.c(M.red,[0,0,0],.042,.18);for(let i=0;i<4;i++)k.b(M.black,[Math.cos(i*H)*.04,0,Math.sin(i*H)*.04],[.012,.16,.012]);k.c(M.iron,[0,.11,0],.028,.04);k.c(M.steel,[0,.25,0],.012,.25);k.b(M.steel,[0,.39,0],[.03,.05,.008]);},
  pliers:k=>{for(const s of[-1,1]){k.b(M.red,[s*.045,0,0],[.032,.22,.03],[0,0,-s*.18]);k.b(M.iron,[s*.012,.15,0],[.03,.1,.028],[0,0,s*.3]);k.b(M.steel,[s*.022,.25,0],[.022,.13,.022],[0,0,-s*.06]);}k.c(M.brass,[0,.14,0],.022,.045,[H,0,0]);},
  measuring_tape:k=>{k.c(M.yellow,[0,.06,0],.11,.07,[0,0,H]);k.c(M.black,[0,.06,0],.045,.085,[0,0,H]);k.b(M.white,[0,.17,.1],[.045,.012,.2]);k.b(M.iron,[0,.165,.2],[.06,.04,.012]);for(let i=0;i<5;i++)k.b(M.black,[0,.178,.04+i*.033],[.02,.003,.004]);},
  paintbrush:k=>{k.c(M.light,[0,.03,0],.028,.26);k.b(M.steel,[0,.19,0],[.13,.07,.04]);k.b(M.cloth,[0,.27,0],[.12,.1,.032]);k.b(M.blue,[0,.33,0],[.12,.04,.034]);},
  paint_roller:k=>{k.c(M.blue,[0,0,0],.03,.2);k.c(M.steel,[0,.2,0],.012,.22);k.b(M.steel,[.07,.31,0],[.15,.015,.015]);k.b(M.steel,[.14,.37,0],[.015,.12,.015]);k.c(M.white,[0,.43,0],.065,.27,[0,0,H]);k.c(M.blue,[0,.43,0],.067,.09,[0,0,H]);},
  crowbar:k=>{k.c(M.red,[0,.22,0],.022,.75);k.t(M.red,[0,.59,.07],.07,.022,P,[0,-H,0]);k.b(M.iron,[0,.55,.15],[.06,.08,.014],[.3,0,0]);k.b(M.iron,[0,-.19,.02],[.055,.09,.012],[-.4,0,0]);},
  level:k=>{k.b(M.yellow,[0,.22,0],[.07,.6,.04]);for(const y of[-.07,.51])k.b(M.black,[0,y,0],[.085,.03,.052]);for(const y of[.06,.22,.38]){k.b(M.black,[0,y,.022],[.05,.09,.008]);k.c(M.lens,[0,y,.028],.012,.065);k.s(M.white,[0,y,.04],[.008,.008,.004]);}},
  hand_plane:k=>{k.b(M.iron,[0,.05,.02],[.11,.07,.36]);k.b(M.steel,[0,.01,.02],[.115,.015,.37]);k.b(M.steel,[0,.13,.02],[.075,.12,.015],[-.6,0,0]);k.s(M.wood,[0,.13,.15],[.04,.045,.04]);k.b(M.wood,[0,.14,-.1],[.035,.13,.06],[.35,0,0]);},
  watering_can:k=>{k.c(M.green,[0,0,0],.14,.24);k.t(M.iron,[0,.12,0],.14,.012,P*2,[H,0,0]);k.t(M.green,[0,.14,-.01],.11,.018,P,[0,H,0]);k.c(M.green,[0,.04,.22],.028,.28,[H*.65,0,0]);k.n(M.brass,[0,.11,.37],.06,.08,[-H*1.35,0,0]);},
  garden_rake:k=>{shaft(k,.95);k.b(M.iron,[0,.84,0],[.36,.04,.04]);for(let i=0;i<7;i++)k.n(M.steel,[-.165+i*.055,.84,.075],.015,.11,[H,0,0]);},
  garden_fork:k=>{shaft(k,.7);k.t(M.dark,[0,-.19,0],.06,.018);k.b(M.iron,[0,.6,0],[.22,.04,.04]);for(let i=0;i<4;i++){const x=-.095+i*.063;k.c(M.steel,[x,.74,0],.012,.26);k.n(M.steel,[x,.9,0],.012,.06);}},
  pruning_shears:k=>{for(const s of[-1,1]){k.b(M.green,[s*.055,0,0],[.03,.2,.03],[0,0,-s*.28]);k.n(M.steel,[s*.028,.23,s*.006],.028,.2,[0,0,s*.16]).scale.z=.008;k.b(M.iron,[s*.018,.11,0],[.03,.08,.02],[0,0,s*.4]);}k.c(M.brass,[0,.13,0],.022,.05,[H,0,0]);k.t(M.iron,[0,0,0],.028,.006,P);},
  scythe:k=>{k.c(M.wood,[0,.35,0],.028,1.05);for(const y of[.02,.38])k.c(M.dark,[0,y,.06],.022,.12,[H,0,0]);k.t(M.steel,[0,.62,.3],.3,.02,P*.6,[0,-H,P*.4]).scale.y=1.1;k.b(M.iron,[0,.86,0],[.07,.07,.08]);},
  seed_bag:k=>{k.s(M.cloth,[0,0,0],[.15,.17,.12]);k.c(M.cloth,[0,.19,0],.07,.09);k.t(M.rope,[0,.17,0],.075,.012,P*2,[H,0,0]);for(const [x,y] of[[-.03,.245],[.025,.25],[0,.265]])k.s(M.yellow,[x,y,0],[.018,.024,.018]);k.b(M.green,[0,0,.118],[.09,.09,.012]);},
  fertilizer_bag:k=>{k.b(M.white,[0,.02,0],[.25,.34,.11]);k.b(M.green,[0,.01,.058],[.2,.17,.008]);k.n(M.white,[0,.04,.065],.05,.09).scale.z=.01;k.b(M.iron,[0,.2,0],[.26,.025,.06]);k.s(M.leather,[0,.23,0],[.08,.03,.04]);},
  bucket:k=>{const o=k.c(M.steel,[0,-.08,0],.13,.23);o.scale.x=o.scale.z=.13;k.t(M.iron,[0,.04,0],.132,.012,P*2,[H,0,0]);k.t(M.iron,[0,-.19,0],.132,.01,P*2,[H,0,0]);k.c(M.water,[0,.04,0],.118,.01);k.t(M.iron,[0,.04,0],.135,.009,P);k.c(M.wood,[0,.175,0],.022,.09,[0,0,H]);},
  compass:k=>{k.c(M.brass,[0,.08,0],.12,.045);k.c(M.white,[0,.106,0],.1,.008);k.n(M.red,[0,.118,.045],.02,.085,[H,0,0]).scale.z=.006;k.n(M.iron,[0,.118,-.045],.02,.085,[-H,0,0]).scale.z=.006;k.c(M.brass,[0,.125,0],.012,.014);k.t(M.brass,[0,.08,-.14],.028,.008,P*2,[H,0,0]);g4(k);},
  map:k=>{k.b(M.white,[0,.12,0],[.34,.26,.008]);for(const x of[-.18,.18])k.c(M.light,[x,.12,0],.022,.29);k.b(M.water,[-.05,.12,.007],[.03,.24,.003],[0,0,.4]);k.b(M.green,[.07,.17,.007],[.09,.07,.003]);k.b(M.red,[.05,.07,.009],[.06,.012,.003],[0,0,.75]);k.b(M.red,[.05,.07,.009],[.06,.012,.003],[0,0,-.75]);},
  spyglass:k=>{k.c(M.leather,[0,.03,0],.05,.2);k.c(M.brass,[0,.2,0],.04,.17);k.c(M.brass,[0,.34,0],.031,.14);for(const [y,r] of[[-.07,.054],[.13,.056],[.28,.045],[.41,.037]])k.c(M.brass,[0,y,0],r,.022);k.c(M.lens,[0,.424,0],.028,.008);},
  flashlight:k=>{k.c(M.black,[0,.03,0],.043,.25);k.c(M.iron,[0,.19,0],.062,.08);k.c(M.glow,[0,.235,0],.05,.012);k.b(M.red,[0,.05,.043],[.022,.05,.015]);for(let i=0;i<3;i++)k.t(M.iron,[0,-.08+i*.025,0],.044,.005,P*2,[H,0,0]);},
  lantern:k=>{k.c(M.iron,[0,-.2,0],.11,.05);k.c(M.glow,[0,-.06,0],.062,.17);for(let i=0;i<4;i++)k.c(M.iron,[Math.cos(i*H+P/4)*.092,-.06,Math.sin(i*H+P/4)*.092],.008,.24);k.c(M.iron,[0,.07,0],.1,.03);k.n(M.iron,[0,.12,0],.09,.08);k.t(M.brass,[0,.13,0],.07,.009,P);},
  binoculars:k=>{for(const x of[-.065,.065]){k.c(M.black,[x,.06,0],.055,.19,[H,0,0]);k.c(M.black,[x,.06,-.12],.036,.07,[H,0,0]);k.c(M.lens,[x,.06,.1],.043,.01,[H,0,0]);k.t(M.iron,[x,.06,.095],.055,.008);}k.b(M.iron,[0,.06,0],[.05,.035,.08]);k.c(M.brass,[0,.09,0],.022,.03);},
  rope:k=>{for(let i=0;i<5;i++)k.t(M.rope,[0,.05,-.05+i*.025],.14,.018);k.t(M.leather,[0,.19,0],.045,.022,P*2,[0,H,0]);k.c(M.rope,[.13,-.13,0],.018,.2,[0,0,-.2]);},
  ladder:k=>{for(const x of[-.25,.25])k.b(M.wood,[x,1.3,0],[.07,2.6,.07]);for(let i=0;i<8;i++)k.c(M.light,[0,.25+i*.31,0],.03,.5,[0,0,H]);},
  walking_stick:k=>{k.c(M.wood,[0,-.22,0],.025,.95);k.t(M.dark,[0,.25,.06],.06,.027,P,[0,H,0]);k.c(M.leather,[0,.12,0],.031,.13);k.c(M.brass,[0,-.69,0],.029,.05);},
  fishing_rod:k=>{k.c(M.leather,[0,0,0],.032,.22);k.c(M.wood,[0,.42,.04],.016,.65,[.1,0,0]);k.c(M.dark,[0,1.02,.14],.009,.56,[.22,0,0]);k.c(M.iron,[.055,.11,0],.055,.05,[0,0,H]);k.c(M.white,[0,.86,.3],.002,.9,[-.12,0,0]);k.s(M.red,[0,.42,.36],[.028,.035,.028]);for(const [y,z] of[[.4,.06],[.75,.09],[1.28,.2]])k.t(M.brass,[0,y,z],.022,.005,P*2,[H,0,0]);},
  fishing_net:k=>{shaft(k,.7);k.t(M.iron,[0,.79,0],.22,.015);for(let i=-3;i<=3;i++){const d=i*.06,l=Math.sqrt(.048-d*d)*2;k.b(M.rope,[d,.79,0],[.007,l,.007]);k.b(M.rope,[0,.79+d,0],[l,.007,.007]);}},
  crafting_bench:k=>{k.b(M.light,[0,.8,0],[1.2,.14,1]);for(const x of[-.5,.5])for(const z of[-.4,.4])k.b(M.dark,[x,.37,z],[.13,.74,.13]);k.b(M.wood,[0,.3,0],[1,.06,.8]);for(const x of[-.2,.2])k.b(M.dark,[x,.878,0],[.025,.012,.9]);for(const z of[-.17,.17])k.b(M.dark,[0,.878,z],[1.1,.012,.025]);k.b(M.steel,[.4,.9,.3],[.3,.03,.09],[0,.5,0]);k.c(M.wood,[-.35,.91,-.28],.035,.32,[0,0,H]);k.b(M.iron,[-.19,.92,-.28],[.09,.09,.17]);},
  workbench:k=>{k.b(M.wood,[0,.82,0],[1.7,.12,.75]);for(const x of[-.75,.75]){for(const z of[-.29,.29])k.b(M.dark,[x,.38,z],[.1,.76,.1]);k.b(M.dark,[x,.2,0],[.07,.07,.6]);}k.b(M.light,[0,1.25,-.36],[1.7,.75,.05]);for(let i=0;i<4;i++){k.c(M.iron,[-.55+i*.36,1.3,-.31],.022,.36);k.b(M.red,[-.55+i*.36,1.14,-.31],[.06,.13,.05]);}k.b(M.iron,[.7,.95,.3],[.2,.14,.14]);k.c(M.steel,[.7,.95,.45],.015,.24,[H,0,0]);},
  furnace:k=>{k.b(M.stone,[0,.55,0],[1.1,1.1,1]);for(let i=0;i<10;i++)k.k(M.stone,[-.5+(i%5)*.25,i<5?1.08:.1,.48],[.13,.11,.09]);k.b(M.black,[0,.42,.505],[.5,.42,.02]);k.n(M.glow,[-.08,.34,.52],.1,.24).scale.z=.01;k.n(M.glow,[.09,.3,.525],.08,.18).scale.z=.01;for(let i=-2;i<=2;i++)k.b(M.iron,[i*.1,.42,.54],[.02,.42,.02]);k.b(M.stone,[.22,1.45,-.2],[.35,.75,.35]);k.b(M.iron,[.22,1.86,-.2],[.42,.08,.42]);},
  anvil:k=>{k.c(M.dark,[0,.22,0],.34,.44);k.b(M.iron,[0,.5,0],[.5,.12,.32]);k.b(M.iron,[0,.64,0],[.24,.18,.2]);k.b(M.steel,[0,.8,0],[.66,.16,.3]);k.n(M.steel,[.5,.8,0],.1,.36,[0,0,-H]);k.b(M.iron,[-.38,.8,0],[.12,.13,.24]);},
  loom:k=>{for(const x of[-.65,.65]){k.b(M.wood,[x,.75,0],[.1,1.5,.12]);k.b(M.dark,[x,.06,0],[.14,.12,.7]);}for(const y of[.35,1.45])k.c(M.light,[0,y,0],.055,1.4,[0,0,H]);for(let i=0;i<15;i++)k.c(M.white,[-.52+i*.074,.9,0],.008,1.1);k.b(M.red,[0,.52,.02],[1.1,.28,.02]);k.b(M.yellow,[0,.55,.032],[1.1,.05,.01]);k.b(M.dark,[0,.74,.05],[1.25,.06,.06]);},
  backpack:k=>{k.b(M.green,[0,0,0],[.36,.42,.18]);k.s(M.green,[0,.2,0],[.18,.09,.09]);k.b(M.green,[0,-.07,.12],[.27,.18,.07]);k.b(M.leather,[0,.11,.1],[.37,.17,.02]);for(const x of[-.09,.09]){k.b(M.leather,[x,0,.165],[.035,.22,.008]);k.b(M.brass,[x,.04,.172],[.045,.035,.008]);k.t(M.leather,[x,0,-.09],.16,.022,P,[0,H,H]);}k.t(M.leather,[0,.28,0],.055,.012,P);},
  wooden_chest:k=>{k.b(M.wood,[0,.25,0],[.9,.5,.55]);k.c(M.wood,[0,.5,0],.275,.9,[0,0,H]).scale.x=.18;for(const x of[-.3,.3]){k.b(M.iron,[x,.25,0],[.07,.52,.57]);k.t(M.iron,[x,.5,0],.275,.028,P,[0,H,0]).scale.y=.68;}k.b(M.brass,[0,.45,.29],[.13,.16,.03]);k.b(M.black,[0,.43,.31],[.025,.05,.01]);},
  storage_crate:k=>{k.b(M.light,[0,.38,0],[.72,.72,.72]);for(const x of[-.36,.36])for(const z of[-.36,.36])k.b(M.dark,[x,.38,z],[.09,.76,.09]);for(const y of[.04,.72])for(const s of[-.37,.37]){k.b(M.dark,[0,y,s],[.76,.08,.05]);k.b(M.dark,[s,y,0],[.05,.08,.76]);}for(const s of[-.37,.37])k.b(M.wood,[0,.38,s],[.09,.9,.03],[0,0,H/2]);},
  toolbox:k=>{k.b(M.red,[0,.13,0],[.6,.24,.28]);k.b(M.red,[0,.29,0],[.61,.08,.29]);k.b(M.black,[0,.25,0],[.62,.012,.3]);for(const x of[-.17,.17]){k.b(M.iron,[x,.4,0],[.035,.14,.035]);k.b(M.steel,[x,.24,.15],[.07,.07,.02]);}k.c(M.black,[0,.47,0],.033,.4,[0,0,H]);},
  wheelbarrow:k=>{k.b(M.green,[0,.5,.05],[.7,.06,.85]);for(const x of[-.37,.37])k.b(M.green,[x,.66,.05],[.05,.3,.9],[0,0,-Math.sign(x)*.22]);for(const z of[-.39,.49])k.b(M.green,[0,.66,z],[.76,.3,.05],[z>0?.22:-.22,0,0]);k.t(M.black,[0,.23,.68],.17,.065,P*2,[0,H,0]);k.c(M.steel,[0,.23,.68],.06,.14,[0,0,H]);for(const x of[-.28,.28]){k.b(M.iron,[x,.45,-.15],[.045,.045,1.4],[-.04,0,0]);k.b(M.black,[x,.44,-.86],[.065,.065,.18]);k.b(M.iron,[x,.22,-.3],[.04,.44,.04]);k.b(M.iron,[x*.55,.35,.55],[.035,.035,.4],[.55,0,0]);}},
  handcart:k=>{k.b(M.wood,[0,.55,0],[.95,.08,1.3]);for(const x of[-.46,.46]){k.b(M.light,[x,.74,0],[.05,.28,1.3]);k.t(M.dark,[x*1.22,.4,0],.34,.045,P*2,[0,H,0]);for(let i=0;i<4;i++)k.b(M.wood,[x*1.22,.4,0],[.04,.66,.05],[i*P/4,0,0]);k.c(M.iron,[x*1.22,.4,0],.07,.12,[0,0,H]);k.b(M.dark,[x*.7,.55,-.95],[.06,.06,.75]);}for(const z of[-.63,.63])k.b(M.light,[0,.74,z],[.95,.28,.05]);k.c(M.dark,[0,.55,-1.3],.035,.72,[0,0,H]);k.c(M.iron,[0,.4,0],.028,1.15,[0,0,H]);},
  portable_container:k=>{k.b(M.blue,[0,0,0],[.34,.3,.2]);k.b(M.white,[0,.17,0],[.36,.05,.22]);for(const x of[-.1,0,.1])k.b(M.blue,[x,0,.105],[.035,.24,.012]);k.t(M.black,[0,.19,0],.09,.015,P);for(const x of[-.17,.17])k.b(M.black,[x,.11,0],[.025,.07,.08]);}
};
// Compass lid detail.
function g4(k){k.t(M.brass,[0,.11,0],.11,.01,P*2,[H,0,0]);}

const cache=new Map();
/** Returns a new instance of the model; geometry and materials are shared. */
export function makeModel(id){
  if(!cache.has(id)){const k=kit();(build[id]||build.hammer)(k);cache.set(id,k.g);}
  return cache.get(id).clone(true);
}
export const modelIds=Object.keys(build);

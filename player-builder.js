// Modular construction catalogue. Units are world metres.
export function setupBuilder({THREE:T,scene,camera,player,buildings,isDriving}){
 const layer=new T.Group();scene.add(layer);
 const groups={
 'Construction':['Brick wall','Concrete wall','Stone wall','Wood wall','Metal wall','Glass panel','Tinted glass','Frosted glass','Foundation','Floor','Roof','Column','Beam','Stairs','Ramp','Door','Window frame','Fence','Gate','Ladder'],
 'Materials':['Stone','Sand','Dirt','Gravel','Wood log','Planks','Iron ore','Copper ore','Coal','Glass block','Metal sheet'],
 'Decoration':['Table','Chair','Bed','Sofa','Shelf','Cabinet','Lamp','Street light','Planter','Bench','Rug','Sign','Pillar'],
 'Mining & farming':['Wooden Pickaxe','Stone Pickaxe','Iron Pickaxe','Golden Pickaxe','Diamond Pickaxe','Netherite Pickaxe','Wooden Shovel','Iron Shovel','Diamond Shovel','Wooden Hoe','Iron Hoe','Diamond Hoe'],
 'Adventure':['Wooden Axe','Iron Axe','Wooden Sword','Iron Sword','Diamond Sword','Netherite Sword','Bow','Crossbow','Arrow','Trident','Shield'],
 'Utility':['Shears','Flint and Steel','Fishing Rod','Spyglass','Brush','Clock','Compass','Recovery Compass','Map','Bucket','Water Bucket','Lava Bucket','Milk Bucket','Torch','Lantern','Soul Lantern','Lead'],
 'Stations':['Crafting Table','Furnace','Blast Furnace','Smoker','Stonecutter','Smithing Table','Anvil','Grindstone','Brewing Stand','Enchanting Table','Loom','Cartography Table'],
 'Storage':['Chest','Ender Chest','Shulker Box','Barrel'],
 'Tools':['Pickaxe','Axe','Shovel','Hammer','Hoe','Saw','Wrench','Bucket','Fishing rod','Shears','Drill','Sledgehammer','Torch','Paintbrush','Scale tool']
 };
 const palette=[['Brick',0xa65338],['Concrete',0x999b99],['Wood',0x9a663c],['White',0xf1eee3],['Red',0xc33e36],['Blue',0x3267bd],['Green',0x39884b],['Yellow',0xe5b735],['Black',0x303238]];
 const mats=palette.map(c=>new T.MeshStandardMaterial({color:c[1],roughness:.85}));
 const glass=new T.MeshStandardMaterial({color:0x9ed7e5,transparent:true,opacity:.38,roughness:.15,depthWrite:false});
 const tinted=new T.MeshStandardMaterial({color:0x243c52,transparent:true,opacity:.65,roughness:.2,depthWrite:false});
 const frosted=new T.MeshStandardMaterial({color:0xd1e3e5,transparent:true,opacity:.75,roughness:.85});
 const cube=new T.BoxGeometry(1,1,1), ray=new T.Raycaster(), objects=new Map();
 let item='Brick wall',color=0,active=false,scale=1,angle=0,mode='place';
 const ghost=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x66ff99,wireframe:true,transparent:true,opacity:.7}));scene.add(ghost);ghost.visible=false;
 const panel=document.createElement('div');panel.style.cssText='position:fixed;z-index:45;bottom:90px;right:8px;background:#17232ef5;color:white;padding:8px;border-radius:12px;width:250px;max-height:45vh;overflow:auto;font:14px sans-serif;display:none';document.body.append(panel);
 const bar=document.createElement('div');bar.style.cssText='position:fixed;z-index:44;top:110px;left:8px;display:flex;gap:5px;flex-wrap:wrap;max-width:45vw';document.body.append(bar);
 function btn(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:8px;border:1px solid #ffffff55;border-radius:8px;background:#234538;color:white;font-weight:bold';b.onclick=fn;parent.append(b);return b;}
 function heading(s){const p=document.createElement('p');p.textContent=s;panel.append(p);}
 function show(group){active=true;panel.style.display='block';panel.replaceChildren();heading('Inventory · '+group);
 for(const g of Object.keys(groups))btn(panel,g,()=>show(g));
 for(const name of groups[group])btn(panel,name,()=>{if(group==='Tools'&&name==='Paintbrush'){mode='paint';show('Colors');}else if(group==='Tools'&&name==='Scale tool'){mode='scale';show('Size');}else if(group==='Tools'){item=name;mode='tool';show('Tools');}else{item=name;mode='place';show(group);}});
 if(group==='Colors')palette.forEach(([n,h],i)=>{const b=btn(panel,n,()=>{color=i;show('Colors')});b.style.background='#'+h.toString(16).padStart(6,'0');});
 if(group==='Size'){heading('Size: '+scale.toFixed(1));btn(panel,'−',()=>{scale=Math.max(.5,scale-.5);show('Size')});btn(panel,'+',()=>{scale=Math.min(5,scale+.5);show('Size')});}
 heading('Selected: '+item+' · '+mode+' · '+scale.toFixed(1)+'x');
 btn(panel,'Rotate 90°',()=>{angle=(angle+Math.PI/2)%(Math.PI*2);show(group)});
 btn(panel,'Remove mode',()=>{mode='remove';show(group)});
 btn(panel,'Close',()=>{panel.style.display='none';});
 }
 btn(bar,'Inventory',()=>show('Construction'));
 btn(bar,'Use',use);
 function dimensions(n){
 if(/wall|panel|glass|window|door|fence|gate/i.test(n))return [2,2,.18];
 if(/floor|roof|foundation|rug|sheet|ramp/i.test(n))return [2,.18,2];
 if(/column|beam|pillar|ladder|light/i.test(n))return [.35,2,.35];
 if(/table|bed|sofa|bench|shelf|cabinet/i.test(n))return [1.5,.85,1];
 if(/chair|lamp|planter/i.test(n))return [.65,.85,.65];
 return [1,1,1];
 }
 function target(){ray.setFromCamera(new T.Vector2(0,0),camera);ray.far=18;
 const ground=scene.children.find(o=>o.isMesh&&o.geometry?.type==='PlaneGeometry');
 return ray.intersectObjects([...(ground?[ground]:[]),...layer.children],false)[0];}
 function placement(h){const d=dimensions(item).map(v=>v*scale);const p=h.point.clone();const normal=h.face?.normal?.clone()||new T.Vector3(0,1,0);
 if(h.object.parent===layer)normal.transformDirection(h.object.matrixWorld);
 const extent=Math.abs(normal.x)*(angle%Math.PI?d[2]:d[0])/2+Math.abs(normal.y)*d[1]/2+Math.abs(normal.z)*(angle%Math.PI?d[0]:d[2])/2;
 p.addScaledVector(normal,extent+.015);p.x=Math.round(p.x*2)/2;p.z=Math.round(p.z*2)/2;p.y=Math.max(d[1]/2,p.y);
 return {p,d};}
 function add(x,y,z,n,c,s,a){const d=dimensions(n).map(v=>v*s);const m=n==='Tinted glass'?tinted:n==='Frosted glass'?frosted:/glass/i.test(n)?glass:mats[c]||mats[0];
 const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(...d);o.rotation.y=a;o.castShadow=!m.transparent;o.receiveShadow=true;o.userData.build={n,c,s,a};decorate(o,n);layer.add(o);objects.set(o.uuid,o);}
 // Small surface details are children of the placeable collider.
 const detailMats={dark:new T.MeshStandardMaterial({color:0x252b30}),metal:new T.MeshStandardMaterial({color:0xa6a9a6,metalness:.55,roughness:.4}),wood:new T.MeshStandardMaterial({color:0x87502e}),warm:new T.MeshStandardMaterial({color:0xe5a348,emissive:0x663000}),light:new T.MeshStandardMaterial({color:0xe0c89c})};
 function decorate(o,n){
 const part=(x,y,z,w,h,d,mat)=>{const m=new T.Mesh(cube,detailMats[mat]);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;o.add(m);};
 if(/furnace|smoker/i.test(n)){
 part(0,-.16,.505,.62,.38,.025,'dark');part(0,-.22,.525,.43,.12,.025,'warm');part(0,.28,.505,.48,.15,.025,'dark');
 }else if(/chest|barrel|shulker box/i.test(n)){
 part(0,.23,0,1.015,.045,1.015,'dark');part(0,.12,.52,.16,.22,.07,'metal');
 if(n==='Barrel'){part(0,-.28,0,1.02,.07,1.02,'metal');}
 }else if(/crafting table|smithing table|stonecutter|cartography table|loom|enchanting table/i.test(n)){
 part(0,.47,0,1.03,.09,1.03,'wood');
 for(let i=-1;i<=1;i++){part(i*.25,.522,0,.018,.012,.8,'dark');part(0,.523,i*.25,.8,.012,.018,'dark');}
 }else if(/table|chair|bench|sofa|bed/i.test(n)){
 part(0,.35,0,1,.22,1,'wood');
 }else if(/lamp|lantern|light/i.test(n)){
 part(0,.1,0,.65,.45,.65,'warm');part(0,.38,0,.85,.1,.85,'metal');
 }
 }
 function save(){try{localStorage.setItem('ztl-builder-v2',JSON.stringify([...objects.values()].map(o=>[...o.position.toArray(),o.userData.build.n,o.userData.build.c,o.userData.build.s,o.userData.build.a])));}catch{}}
 try{const saved=localStorage.getItem('ztl-builder-v2');if(saved){for(const a of JSON.parse(saved))if(a.length===7)add(...a);}else{for(const a of JSON.parse(localStorage.getItem('ztl-player-blocks')||'[]'))if(a.length===4)add(a[0],a[1],a[2],'Stone',a[3],1,0);}}catch{}
 function use(){if(!active||isDriving())return;const h=target();if(!h)return;const o=h.object;
 if(mode==='remove'){if(objects.has(o.uuid)){layer.remove(o);objects.delete(o.uuid);save();}return;}
 if(mode==='paint'){if(objects.has(o.uuid)){o.material=mats[color];o.userData.build.c=color;save();}return;}
 if(mode==='scale'){if(objects.has(o.uuid)){const b=o.userData.build;const next=Math.min(5,b.s+.5);o.scale.set(...dimensions(b.n).map(v=>v*next));b.s=next;save();}return;}
 if(mode!=='place')return;
 const {p,d}=placement(h);if(Math.hypot(p.x-player.position.x,p.z-player.position.z)<1.4+Math.max(d[0],d[2])/2)return;
 add(p.x,p.y,p.z,item,color,scale,angle);save();}
 function update(){bar.style.display=isDriving()?'none':'flex';ghost.visible=false;if(!active||isDriving()||mode!=='place')return;const h=target();if(h){const {p,d}=placement(h);ghost.visible=true;ghost.position.copy(p);ghost.scale.set(...d);ghost.rotation.y=angle;}}
 return {update,blocked(x,z,r){for(const o of objects.values()){const p=o.position,d=o.scale;const swap=Math.abs(Math.sin(o.rotation.y))>.5;const w=(swap?d.z:d.x)/2,l=(swap?d.x:d.z)/2;if(Math.abs(p.x-x)<w+r&&Math.abs(p.z-z)<l+r&&p.y-d.y/2<player.position.y+1.7&&p.y+d.y/2>player.position.y)return true;}return false;}};
}

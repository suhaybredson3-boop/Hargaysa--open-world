// Player construction: select a material, aim with crosshair, place or paint.
export function setupBuilder({THREE:T,scene,camera,player,buildings,isDriving}){
 const layer=new T.Group();scene.add(layer);
 const colors=[['Brick',0xa65338],['Concrete',0x999b99],['Wood',0x9a663c],['White',0xf1eee3],['Red',0xc33e36],['Blue',0x3267bd],['Green',0x39884b],['Yellow',0xe5b735],['Black',0x303238]];
 const mats=colors.map(c=>new T.MeshStandardMaterial({color:c[1],roughness:.85}));
 const geo=new T.BoxGeometry(1,1,1), blocks=new Map(), ray=new T.Raycaster();
 let mode='block',color=0,active=false;
 const ghost=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x66ff99,wireframe:true,transparent:true,opacity:.7}));ghost.visible=false;scene.add(ghost);
 const panel=document.createElement('div');panel.style.cssText='position:fixed;z-index:45;bottom:90px;right:8px;background:#17232eee;color:white;padding:8px;border-radius:12px;max-width:260px;font:14px sans-serif;display:none';document.body.append(panel);
 const bar=document.createElement('div');bar.style.cssText='position:fixed;z-index:44;top:110px;left:8px;display:flex;gap:5px';document.body.append(bar);
 function btn(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:9px;border:1px solid #ffffff55;border-radius:8px;background:#234538;color:white;font-weight:bold';b.onclick=fn;parent.append(b);return b;}
 function open(m){mode=m;active=true;panel.style.display='block';panel.replaceChildren();const label=document.createElement('p');label.textContent=m==='paint'?'Dooro midabka rinjiga':'Dooro block';panel.append(label);
 colors.forEach(([name,hex],i)=>{const b=btn(panel,name,()=>{color=i;open(m)});b.style.background='#'+hex.toString(16).padStart(6,'0');b.style.color=[1,3,7].includes(i)?'#111':'white';if(i===color)b.style.outline='2px solid #fff';});
 btn(panel,'Xir',()=>{panel.style.display='none';active=false;ghost.visible=false;});}
 btn(bar,'Blocks',()=>open('block'));btn(bar,'Rinji',()=>open('paint'));
 const use=btn(bar,'Isticmaal',()=>{if(!active||isDriving())return;const hit=target();if(!hit)return;
 if(mode==='paint'){if(hit.object.parent===layer){hit.object.material=mats[color];save();}return;}
 const p=hit.point.clone();if(hit.face)p.addScaledVector(hit.face.normal,.51);
 const pos=[Math.floor(p.x)+.5,Math.max(.5,Math.floor(p.y)+.5),Math.floor(p.z)+.5];
 if(Math.hypot(pos[0]-player.position.x,pos[2]-player.position.z)<1.4)return;
 add(...pos,color);save();
 });
 function key(x,y,z){return [x,y,z].join(',')}
 function add(x,y,z,i){const k=key(x,y,z);if(blocks.has(k))return;const o=new T.Mesh(geo,mats[i]||mats[0]);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;layer.add(o);blocks.set(k,o);}
 function save(){try{localStorage.setItem('ztl-player-blocks',JSON.stringify([...blocks.values()].map(o=>[o.position.x,o.position.y,o.position.z,mats.indexOf(o.material)])));}catch{}}
 try{for(const a of JSON.parse(localStorage.getItem('ztl-player-blocks')||'[]'))if(a.length===4)add(...a);}catch{}
 function target(){ray.setFromCamera(new T.Vector2(0,0),camera);ray.far=18;return ray.intersectObjects([scene.getObjectByProperty('uuid',scene.children.find(o=>o.isMesh&&o.geometry?.type==='PlaneGeometry')?.uuid),...layer.children].filter(Boolean),false)[0];}
 function update(){bar.style.display=isDriving()?'none':'flex';if(isDriving()){ghost.visible=false;return;}if(!active){ghost.visible=false;return;}const h=target();ghost.visible=!!h;if(h){const p=h.point.clone();if(h.face)p.addScaledVector(h.face.normal,.51);ghost.position.set(Math.floor(p.x)+.5,Math.max(.5,Math.floor(p.y)+.5),Math.floor(p.z)+.5);}}
 return {update,blocked(x,z,r){for(const o of blocks.values()){const p=o.position;if(Math.abs(p.x-x)<.5+r&&Math.abs(p.z-z)<.5+r&&p.y-.5<player.position.y+1.7&&p.y+.5>player.position.y)return true;}return false;}};
}

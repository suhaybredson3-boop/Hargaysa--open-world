import * as THREE from 'three';

// Small, repeatable ground texture; generated locally, no network assets.
export function makeNaturalGround(){
  const c=document.createElement('canvas'); c.width=c.height=256;
  const ctx=c.getContext('2d'); let seed=90210;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  ctx.fillStyle='#a69b7e';ctx.fillRect(0,0,256,256);
  for(let i=0;i<22000;i++){
    const x=random()*256,y=random()*256;
    ctx.fillStyle=['#91876c','#b5a98a','#c2b598','#827b65','#9b9877'][i%5];
    ctx.globalAlpha=.22+random()*.35;
    ctx.fillRect(x,y,1+random()*2,1+random()*2);
  }
  ctx.globalAlpha=1;
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.repeat.set(90,90);map.anisotropy=2;
  return new THREE.MeshStandardMaterial({map,roughness:1});
}

const pad=document.createElement('div');
pad.style.cssText='position:fixed;bottom:24px;left:24px;width:112px;height:112px;border-radius:50%;background:#142b4066;border:2px solid #ffffff88;touch-action:none;display:grid;place-items:center;z-index:5';
const knob=document.createElement('div');knob.style.cssText='width:42px;height:42px;border-radius:50%;background:#ffffffaa;pointer-events:none';pad.appendChild(knob);document.body.appendChild(pad);
let pointer=null;const active=new Set();
function set(code,on){if(on===active.has(code))return;if(on)active.add(code);else active.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));}
function move(e){const r=pad.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const len=Math.hypot(x,y);if(len>34){x*=34/len;y*=34/len;}knob.style.transform='translate('+x+'px,'+y+'px)';set('KeyW',y < -10);set('KeyS',y > 10);set('KeyA',x < -10);set('KeyD',x > 10);}
function reset(){pointer=null;for(const c of [...active])set(c,false);knob.style.transform='';}
pad.addEventListener('pointerdown',e=>{if(pointer!==null)return;pointer=e.pointerId;pad.setPointerCapture(pointer);move(e);});
pad.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e);});
pad.addEventListener('pointerup',reset);pad.addEventListener('pointercancel',reset);pad.addEventListener('lostpointercapture',reset);window.addEventListener('blur',reset);

// Test page only: the current plane beside a detailed A320 (FlightGear A320-family, GPL v2, see a320/CREDITS.txt).
(async()=>{
const head=await (await fetch('a320/a320.json?v=2')).json(),buf=await (await fetch('a320/a320.bin?v=2')).arrayBuffer();
const tex=n=>new Promise((ok,no)=>new THREE.TextureLoader().load('a320/'+n+'.jpg?v=2',t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();t.wrapS=t.wrapT=THREE.RepeatWrapping;ok(t)},undefined,no));
const jet=new THREE.Group();
for(const[n,h]of Object.entries(head)){const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buf,h.pos,h.nv*3),3));
 g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(buf,h.uv,h.nv*2),2));
 g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,h.nor,h.nv*3),3,true));
 g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf,h.idx,h.ni),1));
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial(n==='metal'?{color:lin(0x9aa2ab),metalness:.7,roughness:.4,side:THREE.DoubleSide}
  :{map:await tex(n),side:THREE.DoubleSide,roughness:n==='fuse'?.34:.55,metalness:n==='fuse'?.18:.35,envMapIntensity:n==='fuse'?1.1:.9}));
 m.castShadow=m.receiveShadow=true;jet.add(m)}

restart();modal=false;$('modal').style.display='none';flights.forEach(f=>S.remove(f.m));flights.length=0;
const park=(gate,x)=>{const f=spawn();Object.assign(f,{state:'gate',gate,dt:8,path:[]});f.m.position.set(x,0,-10);f.m.rotation.y=Math.PI/2;f.m.userData.gear.visible=true;return f};
const old=park(2,12);
const size=new THREE.Box3().setFromObject(old.m).getSize(new THREE.Vector3());
const k=size.x*1.08/35.8;jet.scale.setScalar(k);jet.position.set(-12,0,-9);jet.rotation.y=Math.PI/2;S.add(jet);
const T=13*60;const day=light;light=function(){G.t=T;G.next=1e9;G.nextEv=1e9;G.end=T+999;G.closed=0;old.dt=8;day()};
for(const list of Object.values(trucks))for(const t of list){t.visible=false}

const css=document.createElement('style');css.textContent='body>*:not(#view):not(#pick):not(script){display:none!important}#pick{position:fixed;z-index:9;left:16px;right:16px;bottom:calc(20px + env(safe-area-inset-bottom));min-height:60px;font-size:19px}';document.head.appendChild(css);
const VIEWS=[['New plane',-12,-9,.55,.34,23],['Current plane',12,-10,.55,.34,23],['Both',0,-10,.02,.6,54],['New plane, side',-12,-9,-1.55,.1,23]];
let v=0,cx,cz,a,e,r;const go=i=>{v=i;[,cx,cz,a,e,r]=VIEWS[i];btn.textContent='Looking at: '+VIEWS[i][0]+'  (tap for next)'};
const btn=document.createElement('button');btn.id='pick';btn.onclick=()=>go((v+1)%VIEWS.length);document.body.appendChild(btn);go(0);
let pinch=0;const pts=new Map();
camera=function(){const d=r*Math.max(1,.8/C.aspect);C.position.set(cx+Math.sin(a)*Math.cos(e)*d,1.5+Math.sin(e)*d,cz+Math.cos(a)*Math.cos(e)*d);C.lookAt(cx,1.4,cz);if(C.fov!==45){C.fov=45;C.updateProjectionMatrix()}};
addEventListener('pointerdown',ev=>{if(ev.target!==btn)pts.set(ev.pointerId,[ev.clientX,ev.clientY]);pinch=0});
addEventListener('pointermove',ev=>{const p=pts.get(ev.pointerId);if(!p)return;const dx=ev.clientX-p[0],dy=ev.clientY-p[1];pts.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(pts.size===1){a-=dx*.006;e=Math.max(.03,Math.min(1.35,e+dy*.004))}else{const[m,n]=[...pts.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]);if(pinch)r=Math.max(6,Math.min(110,r*pinch/d));pinch=d}});
for(const t of['pointerup','pointercancel'])addEventListener(t,ev=>{pts.delete(ev.pointerId);pinch=0});
window.planeReady=true;window.planeView=go;window.planeInfo=[size.x,size.z,k];
})();

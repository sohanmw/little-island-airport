// Test page only: switch between the current terminal and the new one.
(()=>{
const neu=buildTerminal();
restart();modal=false;$('modal').style.display='none';
let on=true,busy=()=>{};
const day=light;light=function(){G.t=13*60;G.next=1e9;G.nextEv=1e9;G.end=G.t+999;G.closed=0;day();neu.userData.night(isNight)};
const css=document.createElement('style');css.textContent='body>*:not(#view):not(#sw):not(#pick):not(script){display:none!important}#sw,#pick{position:fixed;z-index:9;left:16px;right:16px;min-height:54px;font-size:18px}#sw{bottom:calc(84px + env(safe-area-inset-bottom))}#pick{bottom:calc(20px + env(safe-area-inset-bottom))}';document.head.appendChild(css);
const sw=document.createElement('button');sw.id='sw';const pick=document.createElement('button');pick.id='pick';document.body.append(sw,pick);
const set=v=>{on=v;neu.visible=v;window.oldTerminal.visible=!v;neu.userData.signs(v);sw.textContent=v?'Showing: New terminal':'Showing: Current terminal'};sw.onclick=()=>set(!on);
const VIEWS=[['Gates',-6,-24,.5,.2,38],['Close up',-12,-25,.28,.09,17],['From above',0,-24,.35,.6,80],['Head on',0,-28,0,.08,50]];
let v=0,cx,cz,a,e,r;const go=i=>{v=i;[,cx,cz,a,e,r]=VIEWS[i];pick.textContent='View: '+VIEWS[i][0]+'  (tap for next)'};pick.onclick=()=>go((v+1)%VIEWS.length);
let pinch=0;const pts=new Map();
camera=function(){const d=r*Math.max(1,.75/C.aspect);C.position.set(cx+Math.sin(a)*Math.cos(e)*d,3+Math.sin(e)*d,cz+Math.cos(a)*Math.cos(e)*d);C.lookAt(cx,3.5,cz);if(C.fov!==45){C.fov=45;C.updateProjectionMatrix()}};
addEventListener('pointerdown',ev=>{if(ev.target.tagName!=='BUTTON')pts.set(ev.pointerId,[ev.clientX,ev.clientY]);pinch=0});
addEventListener('pointermove',ev=>{const p=pts.get(ev.pointerId);if(!p)return;const dx=ev.clientX-p[0],dy=ev.clientY-p[1];pts.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(pts.size===1){a-=dx*.006;e=Math.max(.02,Math.min(1.35,e+dy*.004))}else{const[m,n]=[...pts.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]);if(pinch)r=Math.max(8,Math.min(140,r*pinch/d));pinch=d}});
for(const t of['pointerup','pointercancel'])addEventListener(t,ev=>{pts.delete(ev.pointerId);pinch=0});
[[1,'Lotus Express'],[2,'Monsoon Jet']].forEach(([gi,n])=>{const m=planeMesh(AIR.find(x=>x[0]===n)[2],n);S.add(m);m.position.set(GX[gi],0,-10);m.rotation.y=Math.PI/2});
set(true);go(0);window.termReady=true;window.termSet=set;window.termView=go;
})();

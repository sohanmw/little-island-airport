// Test page only: switch between the current and new tower and tanks.
(()=>{
restart();modal=false;$('modal').style.display='none';
const day=light;light=function(){G.t=13*60;G.next=1e9;G.nextEv=1e9;G.end=G.t+999;G.closed=0;day()};
const css=document.createElement('style');css.textContent='body>*:not(#view):not(#sw):not(#pick):not(script){display:none!important}#sw,#pick{position:fixed;z-index:9;left:16px;right:16px;min-height:54px;font-size:18px}#sw{bottom:calc(84px + env(safe-area-inset-bottom))}#pick{bottom:calc(20px + env(safe-area-inset-bottom))}';document.head.appendChild(css);
const sw=document.createElement('button');sw.id='sw';const pick=document.createElement('button');pick.id='pick';document.body.append(sw,pick);
let on=true;const set=v=>{on=v;swapTower(v);sw.textContent=v?'Showing: New':'Showing: Current'};sw.onclick=()=>set(!on);
// name, target x, y, z, turn, tilt, distance
const VIEWS=[['Tower',84,21,-30,-.45,.12,72],['Control room',84,36,-30,-.3,.05,23],['Tower base',84,3,-30,-.3,.35,34],['Fuel depot',-83,3,-34,.3,.5,54],['Loading bay',-79,2.5,-31,.55,.2,22]];
let v=0,cx,cy,cz,a,e,r;const go=i=>{v=i;[,cx,cy,cz,a,e,r]=VIEWS[i];pick.textContent='View: '+VIEWS[i][0]+'  (tap for next)'};pick.onclick=()=>go((v+1)%VIEWS.length);
let pinch=0;const pts=new Map();
const look=camera;camera=function(dt){look(dt);const d=r*Math.max(1,.75/C.aspect);C.position.set(cx+Math.sin(a)*Math.cos(e)*d,cy+Math.sin(e)*d,cz+Math.cos(a)*Math.cos(e)*d);C.lookAt(cx,cy,cz);if(C.fov!==45){C.fov=45;C.updateProjectionMatrix()}};
addEventListener('pointerdown',ev=>{if(ev.target.tagName!=='BUTTON')pts.set(ev.pointerId,[ev.clientX,ev.clientY]);pinch=0});
addEventListener('pointermove',ev=>{const p=pts.get(ev.pointerId);if(!p)return;const dx=ev.clientX-p[0],dy=ev.clientY-p[1];pts.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(pts.size===1){a-=dx*.006;e=Math.max(.02,Math.min(1.35,e+dy*.004))}else{const[m,n]=[...pts.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]);if(pinch)r=Math.max(8,Math.min(140,r*pinch/d));pinch=d}});
for(const t of['pointerup','pointercancel'])addEventListener(t,ev=>{pts.delete(ev.pointerId);pinch=0});
set(true);go(0);window.twReady=true;window.twSet=set;window.twView=go;
})();

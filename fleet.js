// Dresses every airliner in the detailed A320 (FlightGear A320-family, GPL v2, see a320/CREDITS.txt).
// The simple plane stays as the fallback until, or unless, the files load.
(()=>{
const DIR='a320/game/',V='?v=1';
const PAINT={'Island Air':'IA','Monsoon Jet':'MJ','Coral Wings':'CW','Lotus Express':'LX','Emerald Gulf':'EG','Hopper Air':'HP','Royal Lagoon':'RL','Island Cargo':'IC'};
let kit=null;const waiting=[];
// small on screen note, so it is clear whether the new planes arrived
const note=document.createElement('div');note.style.cssText='position:fixed;z-index:99;left:50%;top:calc(4px + env(safe-area-inset-top));transform:translateX(-50%);background:#14284b;color:#fff;font:600 13px system-ui,sans-serif;padding:5px 12px;border-radius:12px;white-space:nowrap;pointer-events:none';
note.textContent='New planes: loading';document.body.appendChild(note);
const simple=planeMesh;
planeMesh=(col,name)=>{const g=simple(col,name);if(PAINT[name]){kit?dress(g,PAINT[name]):waiting.push([g,PAINT[name]])}return g};
const K=.4525/1.15,X=-1.85/1.15;   // span matches the old plane, front door stays at the air bridge
function dress(g,code){const u=g.userData;u.dressed=true;
 for(const c of[...g.children])if(c.isMesh&&c!==u.beam)g.remove(c);
 while(u.gear.children.length)u.gear.remove(u.gear.children[0]);
 u.fans=[];
 const body=new THREE.Group();g.add(body);
 for(const p of[body,u.gear]){p.scale.setScalar(K);p.position.set(X,0,0)}
 for(const[n,geo]of kit.geo){const m=new THREE.Mesh(geo,n==='fuse'||n==='fuse_legs'?kit.paint[code]:kit.mat[n.replace('_legs','')]);m.castShadow=m.receiveShadow=true;(n.endsWith('_legs')?u.gear:body).add(m)}
 const L=u.lights;L[0].position.set(-2.4,1.81,-6.9);L[1].position.set(-2.4,1.81,6.9);L[2].position.set(-9,1.97,0);L[3].position.set(0,2.65,0);u.land.position.set(5.2,1.5,0)}
(async()=>{
const head=await (await fetch(DIR+'a320.json'+V)).json(),buf=await (await fetch(DIR+'a320.bin'+V)).arrayBuffer();
const tex=n=>new Promise((ok,no)=>new THREE.TextureLoader().load(DIR+n+'.jpg'+V,t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.wrapS=t.wrapT=THREE.RepeatWrapping;ok(t)},undefined,no));
const std=(o)=>new THREE.MeshStandardMaterial(Object.assign({side:THREE.DoubleSide},o));
const geo=Object.entries(head).map(([n,h])=>{const q=new THREE.BufferGeometry();
 q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buf,h.pos,h.nv*3),3));
 q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(buf,h.uv,h.nv*2),2));
 q.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,h.nor,h.nv*3),3,true));
 q.setIndex(new THREE.BufferAttribute(new Uint32Array(buf,h.idx,h.ni),1));return[n,q]});
const paint={};await Promise.all(Object.values(PAINT).map(async c=>paint[c]=std({map:await tex(c),roughness:.34,metalness:.18,envMapIntensity:1.1})));
const mat={metal:std({color:lin(0x9aa2ab),metalness:.7,roughness:.4})};
for(const n of['static','gear','engine'])mat[n]=std({map:await tex(n),roughness:.55,metalness:.35,envMapIntensity:.9});
kit={geo,paint,mat};for(const[g,c]of waiting.splice(0))dress(g,c);
// flights already in the game when it opened were built before this file ran
for(const f of flights)if(!f.m.userData.dressed)dress(f.m,PAINT[f.air]||'IA');window.fleetReady=true;note.textContent='New planes: on';setTimeout(()=>note.remove(),8000);
})().catch(e=>{console.error('A320 not loaded, keeping simple planes',e);note.style.whiteSpace='normal';note.textContent='New planes failed: '+(e&&(e.message||e.type)||e)});
})();

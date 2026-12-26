// Test page only: one gate, switch between the current look and a clean modern look.
(async()=>{

const sc=document.createElement('canvas');sc.width=1024;sc.height=512;{const g=sc.getContext('2d'),gr=g.createLinearGradient(0,0,0,512);
[[0,'#2563c4'],[.4,'#4b90e2'],[.485,'#8cc3f1'],[.5,'#d4ebfa'],[.53,'#8fa3a8'],[1,'#56646a']].forEach(a=>gr.addColorStop(...a));g.fillStyle=gr;g.fillRect(0,0,1024,512);
for(const[x,y,w]of[[90,205,70],[330,170,55],[560,215,90],[820,185,60]])for(let i=0;i<14;i++){const cx=x+(Math.random()-.5)*w*1.8,cy=y+(Math.random()-.5)*14,rr=14+Math.random()*w*.3,c=g.createRadialGradient(cx,cy,0,cx,cy,rr);c.addColorStop(0,'rgba(255,255,255,.75)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(cx-rr,cy-rr,rr*2,rr*2)}}
const hdr=new THREE.CanvasTexture(sc);hdr.mapping=THREE.EquirectangularReflectionMapping;hdr.encoding=THREE.sRGBEncoding;
const realEnv=pmrem.fromEquirectangular(hdr).texture;

// one plane at gate 2, frozen mid turnaround
restart();modal=false;$('modal').style.display='none';flights.forEach(f=>S.remove(f.m));flights.length=0;
const f=spawn();Object.assign(f,{state:'gate',gate:1,dt:8,path:[]});f.m.position.set(-12,0,-10);f.m.rotation.y=Math.PI/2;f.m.userData.gear.visible=true;
const T=13*60;const freeze=()=>{G.t=T;G.next=1e9;G.nextEv=1e9;G.end=T+999;G.closed=0;f.dt=8};
const truck1=trucks.fuel[0];truck1.position.set(-17,0,-9);truck1.rotation.y=Math.PI/2;truck1.home.set(-17,0,-9);
const truck2=trucks.bags[0];truck2.position.set(-6,0,-6);truck2.rotation.y=Math.PI/2;truck2.home.set(-6,0,-6);

const swaps=[];const swap=(o,k,v)=>swaps.push([o,k,o[k],v]);
const canvasTex=(c,enc)=>{const t=new THREE.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();if(enc)t.encoding=THREE.sRGBEncoding;return t};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function fill(w,h,base,dots,n){const c=canvas(w,h),g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=dots[i%dots.length];g.fillRect(Math.random()*w,Math.random()*h,2,2)}return c}
// clean surface with the painted lines redrawn crisp on top
function painted(mesh,base,dots,joint){const W=mesh.geometry.parameters.width,H=mesh.geometry.parameters.height,w=4096,h=Math.round(w*H/W),px=w/W,old=canvas(w,h),og=old.getContext('2d');
 og.drawImage(mesh.material.map.image,0,0,w,h);const c=fill(w,h,base,dots,w*h/90),g=c.getContext('2d');
 if(joint){g.fillStyle='rgba(70,82,92,.28)';for(let x=0;x<w;x+=joint*px)g.fillRect(x,0,2,h);for(let y=0;y<h;y+=joint*px)g.fillRect(0,y,w,2)}
 const a=og.getImageData(0,0,w,h).data,b=g.getImageData(0,0,w,h),d=b.data;
 for(let i=0;i<d.length;i+=4){const r=a[i],gg=a[i+1],bl=a[i+2],sat=Math.max(r,gg,bl)-Math.min(r,gg,bl),lum=(r+gg+bl)/3;if(sat>45||lum>205){d[i]=r;d[i+1]=gg;d[i+2]=bl}}
 g.putImageData(b,0,0);swap(mesh,'material',new THREE.MeshStandardMaterial({map:canvasTex(c,true),roughness:.62,envMapIntensity:.45}))}
const repeat=(c,rx,ry)=>{const t=canvasTex(c,true);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t};
const tar=fill(256,256,'#3b434d',['#38404a','#3f4751'],5000);
const lawn=fill(256,256,'#ffffff',['#eeeeee','#f7f7f7'],4000);{const g=lawn.getContext('2d');g.fillStyle='rgba(0,0,0,.09)';g.fillRect(0,0,128,256)}
S.children.forEach(o=>{const q=o.geometry&&o.geometry.parameters;if(!o.isMesh||!q)return;
 if(q.width===150&&q.height===25)painted(o,'#c3c9cf',['#bfc5cb','#c8ced3'],5);
 else if(q.width===176&&q.height===12)painted(o,'#3b434d',['#38404a','#3f4751']);
 else if(q.width&&q.height>=4&&o.material.map&&o.rotation.x<0&&o.position.y>-.1&&o.position.y<=.01)swap(o,'material',new THREE.MeshStandardMaterial({map:repeat(tar,q.width/8,q.height/8),roughness:.6,envMapIntensity:.4}));
 else if(o.material.vertexColors&&q.widthSegments>100){const m=new THREE.MeshStandardMaterial({vertexColors:true,map:repeat(lawn,110,94),roughness:.9});m.color.setRGB(.82,1.08,.78);swap(o,'material',m)}});
// reflective glass and polished paint
for(const[k,v]of[['metalness',.92],['roughness',.04],['envMapIntensity',1.35]])swap(glass,k,v);
f.m.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial&&o.material.roughness<.45){swap(o.material,'roughness',o.material.roughness*.6);swap(o.material,'envMapIntensity',1.4)}});
const extra=new THREE.Group();extra.visible=false;S.add(extra);
const white=new THREE.MeshStandardMaterial({color:lin(0xf4f7f9),roughness:.28,metalness:.25}),frame=new THREE.MeshStandardMaterial({color:lin(0xdde3e8),roughness:.25,metalness:.8}),panel=new THREE.MeshStandardMaterial({color:lin(0x17305c),roughness:.15,metalness:.85}),dark=M(0x1d2b3a,.2,.7);
// slim window frames and glass entrances with thin canopies
for(let x=-40;x<=16;x+=2.8)box(.06,5.4,.14,frame,x,3.3,-23.65,extra);
for(const y of[2.6,5.7])box(56,.07,.16,frame,-12,y,-23.62,extra);
for(let x=-36;x<=12;x+=12){box(1.8,2.4,.1,dark,x+5,1.2,-23.55,extra);box(3,.1,1.3,white,x+5,2.65,-23,extra)}
// sweeping white wave roof with a wide overhang
{const geo=new THREE.BoxGeometry(58,.28,11.6,140,1,10),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+Math.sin(x*.33)*.8+Math.max(0,z-3)*.12)}geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,white);m.position.set(-12,8.3,-27.6);m.castShadow=m.receiveShadow=true;extra.add(m)}
for(let x=-38;x<=14;x+=4){const h=8.3+Math.sin((x+12)*.33)*.8;box(.14,h,.14,white,x,h/2,-22.6,extra).castShadow=true}
for(let x=-37;x<=13;x+=3.2)for(const z of[-30.2,-28]){const m=box(2.6,.07,1.7,panel,x,8.56+Math.sin((x+12)*.33)*.8,z,extra);m.rotation.z=Math.atan(Math.cos((x+12)*.33)*.26)}
// soft contact shadows only, no stains
const blot=(x,z,w,d,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:glowTex,color:0x000000,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.05,z);extra.add(m)};
blot(-12,-11,5,17,.4);blot(-12,-10.5,17,4.5,.25);blot(-17,-9,3.6,6,.35);blot(-6,-6,3.6,6,.35);

let real=true;const sky=S.children.find(o=>o.material===skyMat),cam0=sun.shadow.camera;
function tighten(on){Object.assign(cam0,on?{left:-34,right:34,top:34,bottom:-34}:{left:-125,right:125,top:80,bottom:-80});cam0.updateProjectionMatrix();sun.target.position.set(on?-12:0,0,on?-12:0);sun.target.updateMatrixWorld()}
const day=light;light=function(){freeze();day();if(!real)return;S.environment=realEnv;sun.position.set(20,48,30);sun.color.copy(lin(0xfffaf2));sun.intensity=1.9;hemi.intensity=.18;R.toneMappingExposure=.74;S.fog.color.copy(lin(0xcfe4f5))};
function set(on){real=on;for(const[o,k,a,b]of swaps){o[k]=on?b:a}extra.visible=on;S.background=on?hdr:null;sky.visible=!on;clouds.forEach(c=>c.visible=!on);envKey='';tighten(on);
 [glass,...swaps.filter(s=>s[0].isMaterial).map(s=>s[0])].forEach(m=>m.needsUpdate=true);btn.textContent=on?'Showing: Modern look':'Showing: Current look'}
const css=document.createElement('style');css.textContent='body>*:not(#view):not(#look):not(script){display:none!important}#look{position:fixed;z-index:9;left:16px;right:16px;bottom:calc(20px + env(safe-area-inset-bottom));min-height:60px;font-size:20px}';document.head.appendChild(css);
const btn=document.createElement('button');btn.id='look';btn.onclick=()=>set(!real);document.body.appendChild(btn);
let a=.38,e=.36,r=34,last=null,pinch=0;const pts=new Map();
camera=function(){const k=r*Math.max(1,.8/C.aspect);C.position.set(-12+Math.sin(a)*Math.cos(e)*k,2+Math.sin(e)*k,-12+Math.cos(a)*Math.cos(e)*k);C.lookAt(-12,2,-13);if(C.fov!==45){C.fov=45;C.updateProjectionMatrix()}};
addEventListener('pointerdown',v=>{if(v.target!==btn)pts.set(v.pointerId,[v.clientX,v.clientY]);pinch=0});
addEventListener('pointermove',v=>{const p=pts.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];pts.set(v.pointerId,[v.clientX,v.clientY]);
 if(pts.size===1){a-=dx*.006;e=Math.max(.06,Math.min(1.3,e+dy*.004))}else{const[m,n]=[...pts.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]);if(pinch)r=Math.max(14,Math.min(120,r*pinch/d));pinch=d}});
for(const t of['pointerup','pointercancel'])addEventListener(t,v=>{pts.delete(v.pointerId);pinch=0});
set(true);window.realReady=true;window.realSet=set;
})();

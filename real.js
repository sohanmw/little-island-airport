// Test page only: one gate, switch between the current look and photo textures (Poly Haven, CC0).
(async()=>{
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const P={};for(const n of['concrete_floor_worn_001','asphalt_02','aerial_grass_rock','roof_09'])for(const k of['diff','nor_gl'])P[n.split('_')[0]+(k==='diff'?'':'N')]=await img('tex/'+n+'_'+k+'_1k.jpg');
const hdr=await new Promise((ok,no)=>new THREE.RGBELoader().setDataType(THREE.UnsignedByteType).load('tex/kloofendal_48d_partly_cloudy_puresky_1k.hdr',ok,undefined,no));
hdr.mapping=THREE.EquirectangularReflectionMapping;hdr.magFilter=hdr.minFilter=THREE.LinearFilter;hdr.generateMipmaps=false;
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
function tiled(w,h,pic,size,bright=1){const c=canvas(w,h),g=c.getContext('2d');g.filter='brightness('+bright+')';for(let x=0;x<w;x+=size)for(let y=0;y<h;y+=size)g.drawImage(pic,x,y,size,size);return c}
// photo surface with the painted lines kept on top
function painted(mesh,pic,nor,metres,bright){const W=mesh.geometry.parameters.width,H=mesh.geometry.parameters.height,w=4096,h=Math.round(w*H/W),px=w/W*metres,old=canvas(w,h),og=old.getContext('2d');
 og.drawImage(mesh.material.map.image,0,0,w,h);const base=tiled(w,h,pic,px,bright),bg=base.getContext('2d'),a=og.getImageData(0,0,w,h).data,b=bg.getImageData(0,0,w,h),d=b.data;
 for(let i=0;i<d.length;i+=4){const r=a[i],g=a[i+1],bl=a[i+2],sat=Math.max(r,g,bl)-Math.min(r,g,bl),lum=(r+g+bl)/3;if(sat>45||lum>205){const wear=.72+Math.random()*.2;d[i]=r*wear+d[i]*(1-wear);d[i+1]=g*wear+d[i+1]*(1-wear);d[i+2]=bl*wear+d[i+2]*(1-wear)}}
 bg.putImageData(b,0,0);swap(mesh,'material',new THREE.MeshStandardMaterial({map:canvasTex(base,true),normalMap:canvasTex(tiled(w,h,nor,px)),roughness:.88,envMapIntensity:.6}))}
const photo=(pic,enc,rx,ry)=>{const t=new THREE.Texture(pic);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=R.capabilities.getMaxAnisotropy();if(enc)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t};
S.children.forEach(o=>{const q=o.geometry&&o.geometry.parameters;if(!o.isMesh||!q)return;
 if(q.width===150&&q.height===25)painted(o,P.concrete,P.concreteN,7,1.45);
 else if(q.width===176&&q.height===12)painted(o,P.asphalt,P.asphaltN,7,.95);
 else if(q.width&&q.height>=4&&o.material.map&&o.rotation.x<0&&o.position.y>-.1&&o.position.y<=.01)swap(o,'material',new THREE.MeshStandardMaterial({map:photo(P.asphalt,true,q.width/7,q.height/7),normalMap:photo(P.asphaltN,false,q.width/7,q.height/7),roughness:.9}));
 else if(o.material.vertexColors&&q.widthSegments>100){const m=new THREE.MeshStandardMaterial({vertexColors:true,map:photo(P.aerial,true,160,136),normalMap:photo(P.aerialN,false,160,136),roughness:.95});m.color.setScalar(2.4);swap(o,'material',m)}});
// reflective glass and polished paint
for(const[k,v]of[['metalness',.92],['roughness',.04],['envMapIntensity',1.5]])swap(glass,k,v);
f.m.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial&&o.material.roughness<.45){swap(o.material,'roughness',o.material.roughness*.6);swap(o.material,'envMapIntensity',1.4)}});
// extra detail around this gate
const extra=new THREE.Group();extra.visible=false;S.add(extra);
const frame=new THREE.MeshStandardMaterial({color:lin(0xcfd4d8),roughness:.3,metalness:.8}),dark=M(0x2b3035,.6,.4);
for(let x=-40;x<=16;x+=1.4)box(.09,5.4,.18,frame,x,3.3,-23.65,extra).castShadow=true;
for(const y of[1.1,2.6,4.2,5.7])box(56,.09,.22,frame,-12,y,-23.62,extra);
for(let x=-36;x<=12;x+=12){box(1.3,2.3,.12,dark,x+5,1.15,-23.55,extra);box(2.2,.14,1.1,frame,x+5,2.55,-23.2,extra)}
// tiled roof
const tiles=new THREE.MeshStandardMaterial({map:photo(P.roof,true,14,1.4),normalMap:photo(P.roofN,false,14,1.4),roughness:.85});
for(const s of[1,-1]){const m=box(57,.22,5.4,tiles,-12,7.45,-28.2+s*2.45,extra);m.rotation.x=s*.36;m.castShadow=m.receiveShadow=true}
box(57,.3,.45,M(0x8a4b36),-12,8.45,-28.2,extra);
// ground wear and soft contact shadows
const blot=(x,z,w,d,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:glowTex,color:0x000000,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.05,z);extra.add(m)};
for(let i=0;i<26;i++)blot(-12+(Math.random()-.5)*11,-10+(Math.random()-.5)*13,.5+Math.random()*2,.4+Math.random()*1.6,.18+Math.random()*.22);
for(const x of[-13.2,-10.8])blot(x,-2,.7,16,.3);
blot(-12,-11,5,17,.55);blot(-12,-10.5,17,4.5,.35);blot(-17,-9,3.6,6,.5);blot(-6,-6,3.6,6,.5);

let real=true;const sky=S.children.find(o=>o.material===skyMat),cam0=sun.shadow.camera;
function tighten(on){Object.assign(cam0,on?{left:-34,right:34,top:34,bottom:-34}:{left:-125,right:125,top:80,bottom:-80});cam0.updateProjectionMatrix();sun.target.position.set(on?-12:0,0,on?-12:0);sun.target.updateMatrixWorld()}
const day=light;light=function(){freeze();day();if(!real)return;S.environment=realEnv;sun.position.set(20,48,30);sun.color.copy(lin(0xfff0da));sun.intensity=2.1;hemi.intensity=.06;R.toneMappingExposure=.66;S.fog.color.copy(lin(0xb9cbd9))};
function set(on){real=on;for(const[o,k,a,b]of swaps){o[k]=on?b:a}extra.visible=on;S.background=on?hdr:null;sky.visible=!on;clouds.forEach(c=>c.visible=!on);envKey='';tighten(on);
 [glass,...swaps.filter(s=>s[0].isMaterial).map(s=>s[0])].forEach(m=>m.needsUpdate=true);btn.textContent=on?'Showing: Real look':'Showing: Current look'}
const css=document.createElement('style');css.textContent='body>*:not(#view):not(#look):not(script){display:none!important}#look{position:fixed;z-index:9;left:16px;right:16px;bottom:calc(20px + env(safe-area-inset-bottom));min-height:60px;font-size:20px}';document.head.appendChild(css);
const btn=document.createElement('button');btn.id='look';btn.onclick=()=>set(!real);document.body.appendChild(btn);
let a=.55,e=.24,r=30,last=null,pinch=0;const pts=new Map();
camera=function(){const k=r*Math.max(1,.8/C.aspect);C.position.set(-12+Math.sin(a)*Math.cos(e)*k,2+Math.sin(e)*k,-12+Math.cos(a)*Math.cos(e)*k);C.lookAt(-12,2,-13);if(C.fov!==45){C.fov=45;C.updateProjectionMatrix()}};
addEventListener('pointerdown',v=>{if(v.target!==btn)pts.set(v.pointerId,[v.clientX,v.clientY]);pinch=0});
addEventListener('pointermove',v=>{const p=pts.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];pts.set(v.pointerId,[v.clientX,v.clientY]);
 if(pts.size===1){a-=dx*.006;e=Math.max(.06,Math.min(1.3,e+dy*.004))}else{const[m,n]=[...pts.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]);if(pinch)r=Math.max(14,Math.min(120,r*pinch/d));pinch=d}});
for(const t of['pointerup','pointercancel'])addEventListener(t,v=>{pts.delete(v.pointerId);pinch=0});
set(true);window.realReady=true;window.realSet=set;
})();

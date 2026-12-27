// Realism pass: stronger sun and shadows, softer contact shading, natural trees and palms,
// tiled-roof houses with windows, and richer ground. Each part fails on its own without breaking the game.
(()=>{
const part=(n,f)=>{try{f()}catch(e){console.error('Realism: '+n,e)}};
const rand=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})();
const all=[];S.traverse(o=>all.push(o));
const inst=all.filter(o=>o.isInstancedMesh);
const M4=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),SC=new THREE.Vector3(),D=new THREE.Object3D();
const at=(im,i)=>{im.getMatrixAt(i,M4);M4.decompose(P,Q,SC)};

part('light',()=>{
 const size=R.capabilities.maxTextureSize>=4096?4096:2048;
 sun.shadow.mapSize.set(size,size);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null;sun.shadow.normalBias=.06;sun.shadow.bias=-.0004;sun.shadow.radius=2;
 S.traverse(o=>{if(!o.isMesh)return;for(const m of[].concat(o.material))if(m.isMeshStandardMaterial&&m.metalness<.3&&m.envMapIntensity===1)m.envMapIntensity=.6});
 const plain=light;
 light=function(){plain();if(!isNight){sun.intensity*=1.3;hemi.intensity*=.6;
   // sun comes from the side, so shadows are seen and not hidden behind things
   sun.position.set(sun.position.x*.45-55,Math.min(sun.position.y,68),38)}};
});

// soft dark patch where things meet the ground
const blobTex=tex(128,128,(g)=>{const r=g.createRadialGradient(64,64,6,64,64,63);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(.6,'rgba(0,0,0,.3)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const blobGeo=new THREE.PlaneGeometry(1,1);blobGeo.rotateX(-Math.PI/2);
const blobs=list=>{const im=new THREE.InstancedMesh(blobGeo,blobMat,list.length);list.forEach(([x,z,w,d,y],i)=>{D.position.set(x,y===undefined?.06:y,z);D.rotation.set(0,0,0);D.scale.set(w,1,d);D.updateMatrix();im.setMatrixAt(i,D.matrix)});S.add(im);return im};

const leafTex=(base)=>tex(256,256,(g)=>{g.clearRect(0,0,256,256);for(let i=0;i<520;i++){const a=rand()*6.283,r=Math.pow(rand(),.6)*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,l=base+(1-y/256)*22+rand()*14-7;
  g.fillStyle='hsl('+(92+rand()*28)+',48%,'+l+'%)';g.beginPath();g.ellipse(x,y,13,6,rand()*3.14,0,7);g.fill()}});

part('trees',()=>{
 const [trunks,crowns]=trees;
 // a crown is a cluster of leaf cards with rounded shading
 const pos=[],nor=[],uv=[],idx=[],n=new THREE.Vector3(),c=new THREE.Vector3(),ax=new THREE.Vector3(),bx=new THREE.Vector3();
 const centres=[[0,0,0],[.55,-.15,.25],[-.5,-.1,-.3],[.1,.55,-.1],[-.25,.05,.55],[.25,-.05,-.55],[-.55,.3,.2],[.45,.35,-.15],[0,-.45,0]];
 for(const[x,y,z]of centres){c.set(x,y,z);const yaw=rand()*6.283,pit=rand()*1.4-.7,h=.62;
  ax.set(Math.cos(yaw),0,Math.sin(yaw)).multiplyScalar(h);bx.set(-Math.sin(yaw)*Math.sin(pit),Math.cos(pit),Math.cos(yaw)*Math.sin(pit)).multiplyScalar(h);
  const k=pos.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=c.clone().addScaledVector(ax,s).addScaledVector(bx,t);pos.push(p.x,p.y,p.z);n.copy(p).setY(p.y+.55).normalize();nor.push(n.x,n.y,n.z);uv.push((s+1)/2,(t+1)/2)}
  idx.push(k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const map=leafTex(27);
 crowns.geometry=g;crowns.material=new THREE.MeshStandardMaterial({map,alphaTest:.5,roughness:.85,envMapIntensity:.6});
 crowns.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.5});
 // the leaf picture is already green, so tints only vary the shade
 const tints=[0xffffff,0xe4efd2,0xcfe0c4,0xf4f0cc,0xbdd6c0],col=new THREE.Color(),list=[];
 for(let i=0;i<crowns.instanceMatrix.count;i++){crowns.setColorAt(i,col.copy(lin(tints[rand()*5|0])));at(crowns,i);const gy=P.y-2.6*(SC.x/1.9);if(gy<.6)list.push([P.x+1,P.z-.4,SC.x*2.3,SC.z*2,Math.max(height(P.x,P.z),-.15)+.12])}
 crowns.instanceColor.needsUpdate=true;blobs(list);
});

part('palms',()=>{
 const cyl=inst.filter(o=>o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.radialSegments===6)[0];
 const leaves=inst[inst.indexOf(cyl)+1];if(!cyl||leaves.geometry.type!=='ConeGeometry')throw 'palms not found';
 const map=tex(512,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#6f8f34';g.lineWidth=5;g.beginPath();g.moveTo(0,64);g.lineTo(500,64);g.stroke();
  for(let x=12;x<490;x+=11)for(const s of[-1,1]){const len=62*Math.sin(Math.PI*(x/560+.06));g.strokeStyle='hsl('+(95+rand()*20)+',52%,'+(24+rand()*14)+'%)';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+18,64+s*len*.55,x+36,64+s*len*.95);g.stroke()}});
 const g=new THREE.PlaneGeometry(3.8,1.5,8,2);g.translate(1.9,0,0);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);p.setXYZ(i,x,.35*x-.16*x*x-Math.abs(z)*.35,z)}g.computeVertexNormals();
 leaves.geometry=g;leaves.material=new THREE.MeshStandardMaterial({map,alphaTest:.45,side:THREE.DoubleSide,roughness:.8});
 leaves.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.45});
 const list=[];for(let i=0;i<cyl.instanceMatrix.count;i++){at(cyl,i);list.push([P.x+1,P.z-.3,3.2,2.6])}blobs(list);
});

part('houses',()=>{
 const boxes=inst.filter(o=>o.geometry.type==='BoxGeometry'&&o.instanceColor),walls=boxes[0];
 const roofs=inst.find(o=>o.geometry.type==='ConeGeometry'&&o.geometry.parameters.radialSegments===4),wins=inst[inst.indexOf(roofs)+1];
 if(!walls||!roofs)throw 'houses not found';
 const win=(g,fill,frame)=>{for(const x of[24,104,184]){if(frame){g.fillStyle='#fff';g.fillRect(x-4,62,56,70)}g.fillStyle=fill;g.fillRect(x,66,48,62);if(frame){g.fillStyle='#fff';g.fillRect(x+22,66,4,62);g.fillStyle='#b9b4a8';g.fillRect(x-8,132,64,8)}}};
 const face=tex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle='rgba(120,110,95,.08)';g.fillRect(rand()*w,rand()*h,3,3)}
  win(g,'#33506b',true);g.fillStyle='#7a5638';g.fillRect(106,170,44,86);g.fillStyle='#33506b';g.fillRect(30,176,42,48);g.fillRect(184,176,42,48);g.fillStyle='#9d978a';g.fillRect(0,240,w,16)});
 const glow=tex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);win(g,'#ffd98a',false)});
 const wm=new THREE.MeshStandardMaterial({map:face,emissive:0xffffff,emissiveMap:glow,emissiveIntensity:0,roughness:.85,envMapIntensity:.6});
 walls.material=wm;wins&&(wins.visible=false);
 // pitched roof with eaves and rows of tiles
 const sh=new THREE.Shape([new THREE.Vector2(-.6,0),new THREE.Vector2(.6,0),new THREE.Vector2(0,1)]);
 const rg=new THREE.ExtrudeGeometry(sh,{depth:1.12,bevelEnabled:false});rg.translate(0,0,-.56);
 const tiles=tex(128,128,(g,w,h)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle='#a8a8a8';g.fillRect(0,y,w,4);for(let x=(y/16%2)*8;x<w;x+=16){g.fillStyle='#c4c4c4';g.fillRect(x,y,2,16)}}},1.6,3);
 roofs.geometry=rg;roofs.material=new THREE.MeshStandardMaterial({map:tiles,roughness:.75,envMapIntensity:.6});
 const list=[],e=new THREE.Euler();
 for(let i=0;i<walls.instanceMatrix.count;i++){at(walls,i);e.setFromQuaternion(Q,'YXZ');const w=SC.x,h=SC.y,d=SC.z,x=P.x,z=P.z,turn=w>d;
  D.position.set(x,h-.22,z);D.rotation.set(0,e.y+(turn?Math.PI/2:0),0);D.scale.set(turn?d:w,1.5,turn?w:d);D.updateMatrix();roofs.setMatrixAt(i,D.matrix);list.push([x+1.2,z-.5,w*2,d*2,.04])}
 roofs.instanceMatrix.needsUpdate=true;blobs(list);
 const plain=light;light=function(){plain();wm.emissiveIntensity=isNight?.9:0};
});

part('ground',()=>{
 const land=all.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.material.vertexColors&&o.material.map);if(!land)throw 'ground not found';
 const map=tex(512,512,(g,w,h)=>{g.fillStyle='#e9e9e4';g.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){const x=rand()*w,y=rand()*h,r=14+rand()*46,light=rand()<.5;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);gr.addColorStop(0,light?'rgba(255,255,236,.4)':'rgba(130,150,110,.3)');gr.addColorStop(1,'rgba(200,200,190,0)');g.fillStyle=gr;g.fillRect(x+dx-r,y+dy-r,r*2,r*2)}}
  for(let i=0;i<16000;i++){g.strokeStyle=i%2?'rgba(90,120,70,.35)':'rgba(255,255,240,.45)';g.lineWidth=1.4;const x=rand()*w,y=rand()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*4-2,y-3-rand()*5);g.stroke()}},22,19);
 land.material.map=map;land.material.needsUpdate=true;
});

part('buildings',()=>blobs([[84,-30,24,19],[-97.5,-39,11,11],[-88,-39,11,11],[-78.5,-39,11,11],[-69,-39,11,11],[-63.6,-29,8,8],[-97,-31.7,11,4],[-97,-29.1,11,4],[-82.6,-30.2,10,4],[-73.6,-30.2,10,4]].map(b=>window.newWorks?b:[0,0,0,0])));
window.realismOn=true;
})();

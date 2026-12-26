// Modern glass terminal: timber soffit, wave roof, lit interior. Replaces the simple block building.
function buildTerminal(){
const T=new THREE.Group();S.add(T);
const std=o=>new THREE.MeshStandardMaterial(o),col=(c,r,m)=>std({color:lin(c),roughness:r,metalness:m});
const white=col(0xf4f6f8,.32,.25),steel=col(0xcfd6dc,.28,.75),dark=col(0x222a33,.4,.6),stone=col(0xd8d5cf,.6,0),seat=col(0x2b4a73,.6,.1);
const rnd=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
const roofY=x=>7.5+.75*Math.cos((x+12)*Math.PI*2/24)+2.2*Math.exp(-x*x/420);
const add=(g,m,x,y,z,cast=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;T.add(o);return o};
const B=(w,h,d,m,x,y,z,c)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,c);
function many(geo,m,list,cast){const im=new THREE.InstancedMesh(geo,m,list.length),d=new THREE.Object3D();list.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.scale.set(q[3]||1,q[4]||1,q[5]||1);d.updateMatrix();im.setMatrixAt(i,d.matrix);if(q[6]!==undefined)im.setColorAt(i,new THREE.Color(q[6]).convertSRGBToLinear())});im.castShadow=!!cast;im.receiveShadow=true;im.frustumCulled=false;T.add(im);return im}
// floors and the lit back wall with shops and flight boards
B(136,.3,8.2,stone,0,.15,-28.2,false);
const wall=tex(2048,160,(g,w,h)=>{g.fillStyle='#d9cdb8';g.fillRect(0,0,w,h);
 const shops=['#1f6f78','#8c2f5b','#22456e','#b8862b','#2f6b47','#444c5c'],names=['COFFEE','DUTY FREE','BOOKS','BAKERY','TRAVEL','LOUNGE'];
 for(let x=10,i=0;x<w-90;x+=128,i++){g.fillStyle=shops[i%6];g.fillRect(x,88,104,66);g.fillStyle='#ffe9b8';g.fillRect(x+6,108,92,46);g.fillStyle='#fff';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText(names[i%6],x+52,103);
  g.fillStyle='rgba(60,50,40,.55)';for(let k=0;k<5;k++)g.fillRect(x+10+k*18,122+(k%2)*8,9,28-(k%2)*8)}
 for(let x=70;x<w;x+=384){g.fillStyle='#10202f';g.fillRect(x,14,150,50);g.fillStyle='#f7c948';g.font='11px monospace';g.textAlign='left';['LX 275  ON TIME','IA 118  BOARDING','MJ 402  LANDING','CW 031  ON TIME'].forEach((t,i)=>g.fillText(t,x+10,26+i*11))}});
const lit=std({map:wall,emissiveMap:wall,emissive:0xffffff,emissiveIntensity:.22,roughness:.9});
add(new THREE.PlaneGeometry(136,7.2),lit,0,3.7,-31.9,false);
// upper gallery with glass balustrade
B(134,.22,3.4,white,0,3.5,-30.2);B(134,.5,.08,col(0x9fc4da,.1,.8),0,3.95,-28.5,false);B(134,.06,.12,steel,0,4.22,-28.5,false);
// inside: columns, ceiling lights, seating and people
const cols=[],lights=[],seats=[],bodies=[],heads=[];
for(let x=-66;x<=66;x+=6){cols.push([x,3.6,-28.3,1,1,1]);for(const z of[-26,-29.8])lights.push([x+3,z<-29?3.36:6.7,z])}
for(let x=-64;x<=64;x+=4.6)for(let k=0;k<4;k++){seats.push([x+k*.5,.55,-26.3]);seats.push([x+k*.5,3.86,-29.6])}
const shirt=['#2d3e50','#c0392b','#2980b9','#27ae60','#8e44ad','#d35400','#ecf0f1','#34495e'];
for(let i=0;i<190;i++){const up=i%3===0,x=-66+rnd()*132,z=up?-29-rnd()*2:-24.9-rnd()*5,y=up?3.62:.3;bodies.push([x,y+.45,z,1,1,1,shirt[i%8]]);heads.push([x,y+1.08,z])}
many(new THREE.CylinderGeometry(.14,.14,7,10),white,cols);
many(new THREE.BoxGeometry(1.6,.05,.25),new THREE.MeshBasicMaterial({color:0xfff1cf}),lights);
many(new THREE.BoxGeometry(.42,.5,.45),seat,seats);
many(new THREE.CylinderGeometry(.16,.2,.9,8),std({roughness:.8}),bodies);
many(new THREE.SphereGeometry(.16,10,8),col(0xc99a78,.7,0),heads);
// glass curtain wall following the roof line
const span=(y0,z,m)=>{const g=new THREE.PlaneGeometry(136,1,272,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)>0?roofY(x)-.35:y0)}g.computeVertexNormals();return add(g,m,0,0,z,false)};
const glassM=std({color:lin(0x3d8fd0),metalness:.9,roughness:.04,transparent:true,opacity:.36,envMapIntensity:1.8,depthWrite:false});
span(.3,-24.1,glassM).receiveShadow=false;
const mull=[];for(let x=-68;x<=68;x+=1.7)mull.push([x,(roofY(x)-.35+.3)/2,-24.05,1,roofY(x)-.65,1]);
many(new THREE.BoxGeometry(.07,1,.16),steel,mull);
for(const y of[.34,2.7,5.0])B(136,.08,.18,steel,0,y,-24.05,false);
for(const x of[-68,68])B(.4,roofY(x),8,white,x,roofY(x)/2,-28);
for(let x=-54;x<=60;x+=24){B(3.2,2.3,.12,std({color:lin(0x2a5d86),metalness:.8,roughness:.08}),x,1.45,-23.98,false);B(.08,2.3,.16,steel,x,1.45,-23.96,false);B(3.8,.12,1.2,white,x,2.72,-23.6)}
// wave roof: white metal skin with seams, timber slat underside, deep overhang
const seam=tex(1024,256,(g,w,h)=>{g.fillStyle='#eef1f4';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=14){g.fillStyle='#c4ccd4';g.fillRect(x,0,2,h);g.fillStyle='#fff';g.fillRect(x+2,0,2,h)}},3,1);
const wood=tex(256,256,(g,w,h)=>{g.fillStyle='#c99b66';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle=['#d3a871','#be8f5c','#cfa26c'][(x/16)%3];g.fillRect(x,0,12,h);g.fillStyle='#6e5237';g.fillRect(x+12,0,4,h)}},24,1);
const skin=std({map:seam,roughness:.35,metalness:.45}),soffit=std({map:wood,roughness:.7,emissiveMap:wood,emissive:0xffffff,emissiveIntensity:.18});
const sheet=(z0,z1,dy,m,flip)=>{const g=new THREE.PlaneGeometry(139,z1-z0,300,10);g.rotateX(flip?Math.PI/2:-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),f=(z+(z1-z0)/2)/(z1-z0);p.setY(i,roofY(x)+dy+Math.sin(f*Math.PI)*.45)}g.computeVertexNormals();const o=add(g,m,0,0,(z0+z1)/2);o.material.side=THREE.DoubleSide;return o};
sheet(-33.2,-22.2,.22,skin,false);sheet(-33.2,-22.2,-.28,soffit,true);
for(const z of[-22.2,-33.2]){const pts=[];for(let x=-69.5;x<=69.5;x+=1)pts.push(new THREE.Vector3(x,roofY(x)-.03,z));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),280,.3,8),white,0,0,0)}
for(const x of[-69.5,69.5])B(.3,.5,11,white,x,roofY(x),-27.7);
const sky=[];for(let x=-60;x<=60;x+=8)sky.push([x,roofY(x)+.72,-28.4,1,1,1]);
many(new THREE.BoxGeometry(2.6,.12,2.2),col(0x2c5a86,.08,.9),sky);
// forked steel columns holding the overhang
for(let x=-60;x<=60;x+=24){const base=new THREE.Vector3(x,0,-22.9);for(const dx of[-2.6,2.6]){const top=new THREE.Vector3(x+dx,roofY(x+dx)-.3,-22.9),d=top.clone().sub(base),o=add(new THREE.CylinderGeometry(.13,.2,d.length(),12),white,0,0,0);o.position.copy(base).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}B(.7,.3,.7,dark,x,.15,-22.9)}
// airport name standing on the roof
const name=tex(1024,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#14284b';g.font='bold 62px sans-serif';g.textAlign='center';g.fillText('LITTLE ISLAND INTERNATIONAL',w/2,70)});
add(new THREE.PlaneGeometry(26,2.44),std({map:name,transparent:true,alphaTest:.3,roughness:.5,side:THREE.DoubleSide}),0,roofY(0)+2,-25.5,false);
for(let x=-11;x<=11;x+=5.5)B(.1,1.2,.1,steel,x,roofY(x)+.9,-25.52,false);
T.userData.night=n=>{glassM.emissive.setHex(n?0x8a5a22:0);glassM.opacity=n?.5:.36;lit.emissiveIntensity=n?1:.22;soffit.emissiveIntensity=n?.5:.18};
T.userData.signs=on=>bridges.forEach((b,i)=>{const x=b.sign.position.x,under=on&&Math.abs(x)<69;b.sign.position.y=under?roofY(x)-1.05:7.7;b.sign.position.z=under?-22:-23.4});
return T}

// New control tower and fuel farm, in the same style as the glass terminal.
function kitParts(){
 const G3=new THREE.Group();S.add(G3);
 const std=o=>new THREE.MeshStandardMaterial(o),col=(c,r,m)=>std({color:lin(c),roughness:r,metalness:m});
 const add=(g,m,x,y,z,cast=true,p=G3)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
 const B=(w,h,d,m,x,y,z,c,p)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,c,p);
 const C=(r1,r2,h,m,x,y,z,n=32,open=false,c)=>add(new THREE.CylinderGeometry(r1,r2,h,n,1,open),m,x,y,z,c);
 const ring=(r,t,m,x,y,z)=>{const o=add(new THREE.TorusGeometry(r,t,6,48),m,x,y,z,false);o.rotation.x=Math.PI/2;return o};
 const rod=(a,b,r,m)=>{const d=b.clone().sub(a),o=C(r,r,d.length(),m,0,0,0,8);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
 function many(geo,m,list){const im=new THREE.InstancedMesh(geo,m,list.length),d=new THREE.Object3D();list.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.rotation.set(0,q[3]||0,0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;G3.add(im);return im}
 return{G3,std,col,add,B,C,ring,rod,many,V:(x,y,z)=>new THREE.Vector3(x,y,z)}}

function buildTower(){
 const{G3,std,col,add,B,C,ring,rod,many,V}=kitParts(),X=84,Z=-30;
 const white=col(0xf4f6f8,.32,.2),steel=col(0xcfd6dc,.28,.75),dark=col(0x222a33,.45,.5),blue=col(0x1f5f96,.3,.4),timber=col(0xc99b66,.65,0);
 const glassM=std({color:lin(0x3d8fd0),metalness:.9,roughness:.04,transparent:true,opacity:.34,envMapIntensity:1.8,depthWrite:false,side:THREE.DoubleSide,emissive:0});
 const warm=std({color:lin(0xe8dcc4),emissive:lin(0xffd99a),emissiveIntensity:.18,roughness:.9});
 const screen=new THREE.MeshBasicMaterial({color:0x49c6e5});
 // low operations building with rounded ends and two glass floors
 const oval=(r,h,m,y,cast=true)=>{const o=C(r,r,h,m,X,y,Z,48,false,cast);o.scale.z=.72;return o};
 oval(5.6,.3,dark,.15);oval(5,3.8,warm,2.2);oval(5.45,3.6,glassM,2.1,false);
 for(const y of[.35,2.1,3.9])oval(5.55,.16,white,y);
 oval(5.9,.35,white,4.2);oval(5.3,.08,dark,4.42,false);
 const mull=[];for(let i=0;i<40;i++){const a=i/40*Math.PI*2;mull.push([X+Math.sin(a)*5.47,2.1,Z+Math.cos(a)*3.94,a])}
 many(new THREE.BoxGeometry(.07,3.7,.1),steel,mull);
 B(2.6,2.2,.2,std({color:lin(0x2a5d86),metalness:.8,roughness:.08}),X,1.25,Z+3.98);B(3.4,.14,1.4,white,X,2.55,Z+4.5);
 for(const[dx,dz]of[[-2.6,-.8],[2.8,.4],[-.8,1.9]]){B(1.5,.6,1.1,steel,X+dx,4.75,Z+dz);C(.35,.35,.1,dark,X+dx,5.1,Z+dz,12)}
 // tapered shaft: smooth curve, narrow waist, flaring into the cab
 const prof=[[2.3,4.4],[1.85,7],[1.5,11],[1.35,15],[1.5,18],[2.1,19.8],[3.1,21]].map(p=>new THREE.Vector2(p[0],p[1]));
 add(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60),40),white,X,0,Z);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const pts=new THREE.SplineCurve(prof).getPoints(30).map(q=>V(X+Math.sin(a)*(q.x+.06),q.y,Z+Math.cos(a)*(q.x+.06)));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.11,6),steel,0,0,0)}
 const slit=[];for(let y=6;y<18;y+=1.5)slit.push([X,y,Z]);
 for(const[y]of slit.map(q=>[q[1]])){const r=new THREE.SplineCurve(prof).getPoints(200).reduce((b,q)=>Math.abs(q.y-y)<Math.abs(b.y-y)?q:b).x;B(.34,.85,.08,dark,X,y,Z+r+.02,false)}
 // gallery deck with a timber underside and railing
 C(4.3,3.1,.55,timber,X,21.2,Z,16);C(4.55,4.55,.22,white,X,21.55,Z,16);ring(4.45,.05,steel,X,22.55,Z);ring(4.45,.03,steel,X,22.1,Z);
 const posts=[];for(let i=0;i<32;i++){const a=i/32*Math.PI*2;posts.push([X+Math.sin(a)*4.45,22.1,Z+Math.cos(a)*4.45])}
 many(new THREE.CylinderGeometry(.04,.04,.95,6),steel,posts);
 // control room: floor, desks, screens, controllers, then outward leaning glass
 C(3.1,3.1,.12,dark,X,21.7,Z,16);C(.7,.7,2.9,warm,X,23.2,Z,12);
 const desks=[],scr=[],body=[],head=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2,s=Math.sin(a),c=Math.cos(a);desks.push([X+s*2.65,22.15,Z+c*2.65,a]);scr.push([X+s*2.8,22.65,Z+c*2.8,a]);if(i%2===0){body.push([X+s*2,22.3,Z+c*2]);head.push([X+s*2,22.95,Z+c*2])}}
 many(new THREE.BoxGeometry(1.5,.75,.6),dark,desks);many(new THREE.BoxGeometry(.8,.45,.06),screen,scr);
 many(new THREE.CylinderGeometry(.2,.25,1,8),blue,body);many(new THREE.SphereGeometry(.19,10,8),col(0xc99a78,.7,0),head);
 C(4.1,3.25,3,glassM,X,23.25,Z,12,true,false);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;rod(V(X+Math.sin(a)*3.25,21.75,Z+Math.cos(a)*3.25),V(X+Math.sin(a)*4.1,24.75,Z+Math.cos(a)*4.1),.07,white)}
 for(const[r,y]of[[3.27,21.82],[4.1,24.75]])ring(r,.1,white,X,y,Z);
 // roof with overhang, radome, masts and a turning radar bar
 C(4.6,4.75,.32,white,X,24.98,Z,48);C(2.4,4.6,.5,white,X,25.38,Z,48);C(2.2,2.4,.3,dark,X,25.75,Z,24);
 add(new THREE.SphereGeometry(.95,24,16),white,X-1.1,26.6,Z);
 for(const[dx,dz,h]of[[1.4,.6,3.2],[1,-1.2,2.2],[2,-.4,1.4]]){C(.04,.06,h,steel,X+dx,25.9+h/2,Z+dz,8);add(new THREE.SphereGeometry(.09,8,8),dark,X+dx,25.9+h,Z+dz,false)}
 C(.16,.22,1.3,steel,X+.4,26.5,Z+.9,10);
 const spin=new THREE.Group();spin.position.set(X+.4,27.3,Z+.9);G3.add(spin);B(2.6,.28,.22,col(0xd1495b,.4,.3),0,0,0,true,spin);B(.12,.3,.12,steel,0,-.2,0,false,spin);
 const sign=tex(512,96,(g,w,h)=>{g.fillStyle='#14284b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText('TOWER',w/2,68)});
 add(new THREE.PlaneGeometry(2.4,.45),std({map:sign,roughness:.5}),X,3.25,Z+3.99,false);
 G3.userData={spin,beaconY:28,night:n=>{glassM.emissive.setHex(n?0x3a5c3a:0);warm.emissiveIntensity=n?.95:.18}};
 return G3}

function buildTanks(){
 const{G3,std,col,add,B,C,ring,rod,many,V}=kitParts(),Z=-36,xs=[-101,-92,-83,-74,-65],R0=3.35,H=5.2;
 const steel=col(0xcfd6dc,.28,.75),dark=col(0x3a424c,.5,.5),white=col(0xf4f6f8,.3,.25),concrete=col(0xc9c6bf,.85,0),yellow=col(0xf2c530,.45,.2),red=col(0xd1495b,.4,.3),silver=col(0xe4e9ed,.22,.7),blue=col(0x1f5f96,.3,.4);
 // concrete pad and low spill wall
 B(44,.12,9.4,concrete,-83,.06,Z,false);
 for(const z of[Z-4.7,Z+4.7])B(44,.7,.3,concrete,-83,.35,z);for(const x of[-105,-61])B(.3,.7,9.7,concrete,x,.35,Z);
 const steps=[],posts=[];
 xs.forEach((x,i)=>{
  const paint=tex(1024,256,(g,w,h)=>{g.fillStyle='#f3f5f7';g.fillRect(0,0,w,h);g.fillStyle='#d9dfe4';for(let k=0;k<w;k+=128)g.fillRect(k,0,3,h);g.fillRect(0,h/2,w,3);
   g.fillStyle='#1f5f96';g.fillRect(0,26,w,26);g.fillStyle='#f2a93b';g.fillRect(0,56,w,7);
   for(const u of[w/4,3*w/4]){g.fillStyle='#14284b';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText('JET A-1',u,128);g.font='bold 30px sans-serif';g.fillText('TANK '+(i+1),u,168);g.fillStyle='#d1495b';g.font='bold 20px sans-serif';g.fillText('NO SMOKING',u,200)}
   g.fillStyle='rgba(120,110,95,.12)';g.fillRect(0,h-18,w,18)});
  C(R0,R0,H,std({map:paint,roughness:.3,metalness:.3}),x,H/2+.1,Z,48,true).rotation.y=-Math.PI/2;
  const dome=add(new THREE.SphereGeometry(R0,48,12,0,Math.PI*2,0,Math.PI/2),silver,x,H+.1,Z);dome.scale.y=.3;
  C(R0+.12,R0+.12,.25,concrete,x,.22,Z,48);ring(R0,.09,white,x,H+.1,Z);ring(R0+.05,.035,yellow,x,H+1,Z);
  for(let k=0;k<20;k++){const a=k/20*Math.PI*2;posts.push([x+Math.sin(a)*(R0+.05),H+.55,Z+Math.cos(a)*(R0+.05)])}
  C(.45,.55,.45,dark,x,H+1.2,Z,12);
  // spiral stair with handrail
  const rail=[];for(let k=0;k<=18;k++){const a=.8+k*.11,y=.35+k*(H-.35)/18;steps.push([x+Math.sin(a)*(R0+.32),y,Z+Math.cos(a)*(R0+.32),a]);rail.push(V(x+Math.sin(a)*(R0+.62),y+.95,Z+Math.cos(a)*(R0+.62)))}
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),40,.045,6),yellow,0,0,0);
  // outlet pipe and valve wheel
  rod(V(x+1,.7,Z+R0-.2),V(x+1,.7,Z+5.6),.17,yellow);const w=add(new THREE.TorusGeometry(.3,.05,6,20),red,x+1,1.05,Z+4.1);w.rotation.x=Math.PI/2;C(.06,.06,.4,dark,x+1,.9,Z+4.1,8)});
 many(new THREE.BoxGeometry(.3,.07,.65),dark,steps);many(new THREE.CylinderGeometry(.03,.03,.9,6),yellow,posts);
 // main pipe run, pump house, floodlights and warning diamonds
 rod(V(-102,.7,Z+5.6),V(-61,.7,Z+5.6),.22,yellow);rod(V(-102,1.2,Z+5.6),V(-61,1.2,Z+5.6),.12,steel);
 for(let x=-101;x<=-62;x+=4.5)B(.18,1.3,.4,dark,x,.65,Z+5.6);
 for(const x of[-93,-79]){B(9,.3,4.6,white,x,3.6,-42.6);B(9.1,.35,4.7,blue,x,3.3,-42.6,false);for(const dx of[-4,4])for(const dz of[-1.8,1.8])C(.1,.1,3.2,steel,x+dx,1.6,-42.6+dz,10);
  for(const dx of[-2,2]){B(.8,1.5,.7,red,x+dx,.75,-42.6);B(.5,.4,.72,dark,x+dx,1.1,-42.6,false);rod(V(x+dx+.4,1.3,-42.6),V(x+dx+1.3,.5,-41.8),.06,dark)}}
 const lamp=new THREE.MeshBasicMaterial({color:0x777777});
 for(const x of[-105,-83,-61])for(const z of[Z-4.7]){C(.09,.13,9,steel,x,4.5,z,8);B(1.2,.3,.45,dark,x,9,z);B(1,.18,.1,lamp,x,8.95,z+.24,false)}
 const hz=tex(128,128,(g)=>{g.clearRect(0,0,128,128);g.fillStyle='#d1495b';g.beginPath();g.moveTo(64,4);g.lineTo(124,64);g.lineTo(64,124);g.lineTo(4,64);g.fill();g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('1863',64,78)});
 for(const x of[-96.5,-69.5])add(new THREE.PlaneGeometry(.8,.8),std({map:hz,transparent:true,alphaTest:.4}),x,.55,Z+4.87,false);
 G3.userData={night:n=>lamp.color.setHex(n?0xfff2c8:0x777777)};
 return G3}

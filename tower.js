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

// small props shared by both compounds
function props(K){
 const{col,add,B,C,many,std,G3}=K,white=col(0xf4f6f8,.3,.25),dark=col(0x222a33,.45,.5),tyre=col(0x15181c,.9,0),glassD=col(0x23425c,.08,.85),steel=col(0xcfd6dc,.28,.75);
 const sub=(x,z,a)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=a;G3.add(g);return g};
 const wheel=(g,x,z,r)=>{const w=add(new THREE.CylinderGeometry(r,r,.28,16),tyre,x,r,z,true,g);w.rotation.x=Math.PI/2;const h=add(new THREE.CylinderGeometry(r*.5,r*.5,.3,10),steel,x,r,z,false,g);h.rotation.x=Math.PI/2};
 return{
  car(x,z,a,c){const g=sub(x,z,a),p=col(c,.22,.55);B(2.3,.45,1.1,p,0,.55,0,true,g);B(1.25,.42,1.02,glassD,-.12,.98,0,true,g);B(1.1,.07,1,p,-.14,1.22,0,false,g);for(const dx of[-.72,.72])for(const dz of[-.52,.52])wheel(g,dx,dz,.27);return g},
  tanker(x,z,a){const g=sub(x,z,a),red=col(0xd1495b,.25,.45);B(6.2,.22,1.3,dark,-.3,.75,0,true,g);
   B(1.5,1.55,1.75,white,3,1.55,0,true,g);B(.08,.7,1.6,glassD,3.76,1.9,0,false,g);B(.9,.55,1.78,glassD,3.1,1.95,0,false,g);B(1.52,.2,1.77,red,3,1.15,0,false,g);
   const t=add(new THREE.CylinderGeometry(.88,.88,4.4,28),white,-.55,1.75,0,true,g);t.rotation.z=Math.PI/2;
   for(const dx of[-2.75,1.65]){const e=add(new THREE.SphereGeometry(.88,28,12),white,dx,1.75,0,true,g);e.scale.x=.32}
   for(const dx of[-1.9,.8]){const r=add(new THREE.TorusGeometry(.9,.05,6,32),red,dx,1.75,0,false,g);r.rotation.y=Math.PI/2}
   for(const dx of[-2.4,-1.4,3])for(const dz of[-.8,.8])wheel(g,dx,dz,.45);return g},
  people(list,shirt){many(new THREE.CylinderGeometry(.17,.22,.95,8),col(shirt,.7,0),list.map(p=>[p[0],.55,p[1]]));many(new THREE.SphereGeometry(.17,10,8),col(0xc99a78,.7,0),list.map(p=>[p[0],1.2,p[1]]))},
  fence(pts,h){const posts=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/1.6);for(let k=0;k<=n;k++)posts.push([a[0]+dx*k/n,h/2,a[1]+dz*k/n]);for(const y of[h*.55,h*.95]){const r=B(len,.06,.06,steel,(a[0]+b[0])/2,y,(a[1]+b[1])/2,false);r.rotation.y=-Math.atan2(dz,dx)}}many(new THREE.BoxGeometry(.08,h,.08),steel,posts)},
  paving(w,d,x,z,draw){const t=tex(1024,Math.round(1024*d/w),(g,W,H)=>{g.fillStyle='#b9bdc1';g.fillRect(0,0,W,H);for(let i=0;i<9000;i++){g.fillStyle=i%2?'#b0b4b9':'#c2c6ca';g.fillRect(Math.random()*W,Math.random()*H,2,2)}g.strokeStyle='rgba(70,80,90,.22)';g.lineWidth=2;for(let i=0;i<W;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,H);g.stroke()}for(let i=0;i<H;i+=64){g.beginPath();g.moveTo(0,i);g.lineTo(W,i);g.stroke()}draw&&draw(g,W/w,H/d)});
   const m=add(new THREE.PlaneGeometry(w,d),std({map:t,roughness:.8}),x,.03,z,false);m.rotation.x=-Math.PI/2}}}

function buildTower(){
 const K=kitParts(),{G3,std,col,add,B,C,ring,rod,many,V}=K,P=props(K),X=84,Z=-30;
 const white=col(0xf4f6f8,.28,.25),steel=col(0xcfd6dc,.25,.8),dark=col(0x222a33,.45,.5),timber=col(0xc99b66,.65,0),blue=col(0x1f5f96,.3,.4);
 const glassM=std({color:lin(0x3d8fd0),metalness:.92,roughness:.03,transparent:true,opacity:.34,envMapIntensity:2,depthWrite:false,side:THREE.DoubleSide,emissive:0});
 const warm=std({color:lin(0xe8dcc4),emissive:lin(0xffd99a),emissiveIntensity:.18,roughness:.9});
 const led=new THREE.MeshBasicMaterial({color:0x8fdcff}),screen=new THREE.MeshBasicMaterial({color:0x49c6e5});
 P.paving(25,19,X,-31.5,(g,sx,sz)=>{g.strokeStyle='#fff';g.lineWidth=3;for(let i=0;i<7;i++){g.strokeRect((1+i*1.6)*sx,.6*sz,1.6*sx,3*sz)}g.fillStyle='#1f5f96';g.beginPath();g.arc(12.5*sx,10*sz,7.4*sx,0,7);g.fill();g.strokeStyle='#e8ecef';g.lineWidth=10;g.stroke()});
 [0xc0392b,0x2980b9,0xecf0f1,0x2c3e50,0xf1c40f].forEach((c,i)=>P.car(X-10.7+i*1.6+(i>2?1.6:0),-38.9,Math.PI/2,c));
 // operations building: curved glass hall under a wave roof
 const oval=(r,h,m,y,cast=true)=>{const o=C(r,r,h,m,X,y,Z,56,false,cast);o.scale.z=.68;return o};
 oval(7,.4,dark,.2);oval(6.1,3.6,warm,2.1);oval(6.7,3.8,glassM,2.3,false);for(const y of[.45,2.3,4.2])oval(6.8,.14,white,y);
 const mull=[];for(let i=0;i<56;i++){const a=i/56*Math.PI*2;mull.push([X+Math.sin(a)*6.72,2.3,Z+Math.cos(a)*4.57,a])}many(new THREE.BoxGeometry(.06,3.8,.1),steel,mull);
 const wave=(r,y,th,m)=>{const g=new THREE.CylinderGeometry(r,r,th,96,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+Math.sin(Math.atan2(z,x)*4)*.38*Math.min(1,Math.hypot(x,z)/r))}g.computeVertexNormals();const o=add(g,m,X,y,Z);o.scale.z=.7;return o};
 wave(8.1,4.7,.22,timber);wave(8.2,4.93,.24,white);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.39;rod(V(X+Math.sin(a)*7.3,0,Z+Math.cos(a)*5.1),V(X+Math.sin(a)*7.6,4.6,Z+Math.cos(a)*5.3),.11,white)}
 B(3,2.6,.25,std({color:lin(0x2a5d86),metalness:.85,roughness:.06}),X,1.5,Z+4.65);
 // shaft: two sweeping white blades around a glass lift core
 const prof=[[0,3.7],[5,2.55],[12,1.75],[19,1.6],[24,2.25],[27,3.5]];
 const rad=y=>{const c=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(p[0]+4.6,p[1]))).getPoints(200);return c.reduce((a,b)=>Math.abs(b.x-y)<Math.abs(a.x-y)?b:a).y};
 for(const side of[-1,1]){const sh=new THREE.Shape(),ys=[];for(let y=4.6;y<=31.6;y+=.5)ys.push(y);
  sh.moveTo(side*(rad(4.6)+.25),4.6);ys.forEach(y=>sh.lineTo(side*(rad(y)+.25),y));ys.slice().reverse().forEach(y=>sh.lineTo(side*(.75+Math.max(0,rad(y)-2)*.35),y));
  const g=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:true,bevelSize:.18,bevelThickness:.18,bevelSegments:3,curveSegments:8});add(g,white,X,0,Z-.75);
  const edge=ys.map(y=>V(X+side*(rad(y)+.47),y,Z));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),90,.07,6),led,0,0,0,false)}
 C(.95,.95,27,glassM,X,18.1,Z+.35,24,true,false);for(let y=7;y<31;y+=2.4)ring(.98,.05,steel,X,y,Z+.35);
 for(const dx of[-.62,.62])B(.07,27,.07,steel,X+dx,18.1,Z+1.05,false);
 const lift=new THREE.Group();lift.position.set(X,6,Z+.45);G3.add(lift);add(new THREE.CylinderGeometry(.72,.72,1.5,20),warm,0,0,0,false,lift);B(1.5,.14,1.5,dark,0,.8,0,false,lift);B(1.5,.14,1.5,dark,0,-.8,0,false,lift);
 // equipment floor, open viewing deck, then the control room
 C(3.9,3,.6,timber,X,31.7,Z,48);C(4.1,4.1,.2,white,X,32.1,Z,48);C(3.3,3.3,1.7,warm,X,33.05,Z,32);C(3.6,3.6,1.7,glassM,X,33.05,Z,32,true,false);
 C(5.9,3.9,.5,timber,X,34.15,Z,48);C(6.1,6.1,.22,white,X,34.5,Z,48);
 ring(5.95,.06,steel,X,35.55,Z);ring(5.95,.03,steel,X,35.1,Z);ring(6.14,.07,led,X,34.5,Z);
 const posts=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2;posts.push([X+Math.sin(a)*5.95,35.05,Z+Math.cos(a)*5.95])}many(new THREE.CylinderGeometry(.04,.04,1,6),steel,posts);
 C(4.3,4.3,.12,dark,X,34.67,Z,32);C(.9,.9,3.6,warm,X,36.45,Z,16);
 const desks=[],scr=[],body=[],head=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.2,s=Math.sin(a),c=Math.cos(a);desks.push([X+s*3.7,35.1,Z+c*3.7,a]);scr.push([X+s*3.9,35.65,Z+c*3.9,a]);if(i%2===0){body.push([X+s*3,35.25,Z+c*3]);head.push([X+s*3,35.95,Z+c*3])}}
 many(new THREE.BoxGeometry(1.8,.8,.7),dark,desks);many(new THREE.BoxGeometry(1,.5,.06),screen,scr);many(new THREE.CylinderGeometry(.24,.3,1.1,8),blue,body);many(new THREE.SphereGeometry(.23,10,8),col(0xc99a78,.7,0),head);
 C(5.6,4.45,3.8,glassM,X,36.6,Z,16,true,false);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;rod(V(X+Math.sin(a)*4.45,34.7,Z+Math.cos(a)*4.45),V(X+Math.sin(a)*5.6,38.5,Z+Math.cos(a)*5.6),.07,white)}
 ring(4.47,.12,white,X,34.75,Z);ring(5.6,.12,white,X,38.5,Z);
 C(6.3,6.45,.35,white,X,38.75,Z,64);C(3,6.3,.75,white,X,39.3,Z,64);C(2.8,3,.45,dark,X,39.9,Z,32);ring(6.45,.08,led,X,38.62,Z);
 add(new THREE.SphereGeometry(1.25,32,20),white,X-1.4,41,Z);
 for(const[dx,dz,h]of[[1.8,.7,4.5],[1.2,-1.6,3],[2.6,-.5,2]]){C(.04,.07,h,steel,X+dx,40.1+h/2,Z+dz,8);add(new THREE.SphereGeometry(.11,8,8),dark,X+dx,40.1+h,Z+dz,false)}
 C(.2,.28,1.6,steel,X+.4,40.9,Z+1.2,12);const spin=new THREE.Group();spin.position.set(X+.4,41.85,Z+1.2);G3.add(spin);B(3.6,.4,.28,col(0xd1495b,.35,.35),0,0,0,true,spin);B(3.6,.06,.32,white,0,.23,0,false,spin);
 const sign=tex(1024,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 58px sans-serif';g.textAlign='center';g.fillText('LITTLE ISLAND TOWER',w/2,68)});
 B(5.4,.62,.12,col(0x14284b,.5,.2),X,4.2,Z+4.75,false);add(new THREE.PlaneGeometry(5.2,.49),std({map:sign,transparent:true,alphaTest:.3}),X,4.2,Z+4.83,false);
 // gardens, flags and people
 const trunk=[],crown=[];for(const[x,z]of[[73,-24],[73,-28],[73,-32],[95,-24],[95,-28],[95,-32],[95,-36],[90,-39.5],[86,-39.5]]){trunk.push([x,.8,z]);crown.push([x,2.3,z])}
 many(new THREE.CylinderGeometry(.14,.2,1.6,8),col(0x80603f,.9,0),trunk);many(new THREE.IcosahedronGeometry(1.05,2),col(0x2f8a46,.85,0),crown);
 [0x0f8b8d,0xd6336c,0x1746a2].forEach((c,i)=>{const x=X+7.6+i*.9;C(.05,.07,6,steel,x,3,-23.6,8);B(1.1,.7,.05,col(c,.6,0),x+.6,5.6,-23.6,false)});
 P.people([[X-1.5,-23.9],[X-.8,-23.7],[X+2.2,-24.2],[X-8,-36],[X+8,-37]],0x34495e);
 G3.userData={top:45,night:n=>{glassM.emissive.setHex(n?0x3a5c3a:0);warm.emissiveIntensity=n?1:.18;led.color.setHex(n?0x8ff0ff:0xbfe6f5)},
  tick:(dt,t)=>{spin.rotation.y+=dt*1.6;lift.position.y=6.2+23.5*(.5-.5*Math.cos(Math.max(0,Math.min(1,(Math.abs((t%24)-12)-2)/8))*Math.PI))}};
 return G3}

function buildTanks(){
 const K=kitParts(),{G3,std,col,add,B,C,ring,rod,many,V}=K,P=props(K);
 const steel=col(0xcfd6dc,.28,.75),dark=col(0x3a424c,.5,.5),white=col(0xf4f6f8,.28,.3),concrete=col(0xc9c6bf,.85,0),yellow=col(0xf2c530,.45,.2),red=col(0xd1495b,.35,.35),silver=col(0xe4e9ed,.2,.75),blue=col(0x1f5f96,.3,.4);
 P.paving(46,19.5,-83,-34,(g,sx,sz)=>{g.strokeStyle='#f2c530';g.lineWidth=5;for(const z of[13.6,18.6]){g.beginPath();g.moveTo(8*sx,z*sz);g.lineTo(46*sx,z*sz);g.stroke()}g.fillStyle='rgba(242,197,48,.8)';for(let x=18;x<38;x+=1.2)g.fillRect(x*sx,13.9*sz,.5*sx,.35*sz);g.fillStyle='#fff';g.font='bold '+Math.round(1.1*sx)+'px sans-serif';g.fillText('FUEL LOADING  STOP ENGINE',20*sx,19.2*sz)});
 // four large storage tanks behind a spill wall
 const Z=-39,R0=3.5,posts=[],steps=[];
 for(const z of[-43.6,-34.4])B(38.5,.65,.3,concrete,-82.7,.33,z);for(const x of[-102,-63.4])B(.3,.65,9.5,concrete,x,.33,Z);
 [[-97.5,7.6],[-88,9],[-78.5,9],[-69,7.6]].forEach(([x,H],i)=>{
  const paint=tex(1024,512,(g,w,h)=>{g.fillStyle='#f4f6f8';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){g.fillStyle='#dde2e7';g.fillRect(0,y,w,3);for(let k=(y/64%2)*64;k<w;k+=128)g.fillRect(k,y,3,64)}
   g.fillStyle='#1f5f96';g.fillRect(0,36,w,56);g.fillStyle='#f2a93b';g.fillRect(0,100,w,12);
   for(const u of[w/4,3*w/4]){g.fillStyle='#14284b';g.font='bold 66px sans-serif';g.textAlign='center';g.fillText('JET A-1',u,230);g.font='bold 40px sans-serif';g.fillText('TANK '+(i+1),u,290);g.fillStyle='#d1495b';g.font='bold 30px sans-serif';g.fillText('NO SMOKING',u,345)}
   const d=g.createLinearGradient(0,h-60,0,h);d.addColorStop(0,'rgba(90,80,70,0)');d.addColorStop(1,'rgba(90,80,70,.28)');g.fillStyle=d;g.fillRect(0,h-60,w,60)});
  C(R0,R0,H,std({map:paint,roughness:.28,metalness:.35}),x,H/2+.1,Z,64,true).rotation.y=-Math.PI/2;
  const dome=add(new THREE.SphereGeometry(R0,64,14,0,Math.PI*2,0,Math.PI/2),silver,x,H+.1,Z);dome.scale.y=.26;
  C(R0+.15,R0+.15,.3,concrete,x,.25,Z,48);ring(R0+.02,.11,white,x,H+.1,Z);ring(R0+.02,.05,steel,x,H*.55,Z);ring(R0+.08,.04,yellow,x,H+1.1,Z);ring(R0+.08,.025,yellow,x,H+.65,Z);
  for(let k=0;k<24;k++){const a=k/24*Math.PI*2;posts.push([x+Math.sin(a)*(R0+.08),H+.6,Z+Math.cos(a)*(R0+.08)])}
  C(.5,.6,.6,dark,x,H+1.15,Z,14);C(.12,.12,.9,steel,x+1.6,H+1,Z,8);
  const rail=[],n=Math.round(H*4);for(let k=0;k<=n;k++){const a=.75+k*(2/n),y=.35+k*(H-.3)/n;steps.push([x+Math.sin(a)*(R0+.34),y,Z+Math.cos(a)*(R0+.34),a]);rail.push(V(x+Math.sin(a)*(R0+.66),y+1,Z+Math.cos(a)*(R0+.66)))}
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),60,.05,6),yellow,0,0,0);
  rod(V(x-.8,.8,Z+R0-.2),V(x-.8,.8,-33.6),.2,yellow);const w=add(new THREE.TorusGeometry(.34,.06,6,20),red,x-.8,1.2,-34.9);w.rotation.x=Math.PI/2;C(.07,.07,.5,dark,x-.8,1,-34.9,8)});
 many(new THREE.BoxGeometry(.3,.07,.7),dark,steps);many(new THREE.CylinderGeometry(.03,.03,1,6),yellow,posts);
 // tank manways, ladders, valves and number plates, and tyre marks on the loading lanes
 for(const[x,H]of[[-97.5,7.6],[-88,9],[-78.5,9],[-69,7.6]]){const mh=add(new THREE.CylinderGeometry(.55,.55,.18,20),dark,x-2,.95,Z+2.97);mh.rotation.set(Math.PI/2,0,-.6,'ZXY');
  for(const dx of[-.3,.3])C(.035,.035,H+.6,steel,x+1.3+dx,(H+.6)/2,Z+3.34,6);for(let y=.5;y<H+.4;y+=.45)B(.6,.05,.05,steel,x+1.3,y,Z+3.34,false);
  for(const[vy,vz]of[[.8,-33.6]]){C(.28,.28,.14,dark,x-.8,vy,vz-.45,14).rotation.x=Math.PI/2;C(.28,.28,.14,dark,x-.8,vy,vz+.2,14).rotation.x=Math.PI/2}}
 const skid=tex(512,64,(g,w,h)=>{g.clearRect(0,0,w,h);for(const y of[14,44])for(let i=0;i<90;i++){g.fillStyle='rgba(20,22,26,'+(.05+Math.random()*.1)+')';g.fillRect(Math.random()*w-40,y+Math.random()*4,60+Math.random()*120,5)}});
 for(const[z,w]of[[-30.2,26],[-25.8,28]]){const m=add(new THREE.PlaneGeometry(w,2.2),std({map:skid,transparent:true,depthWrite:false,roughness:.6}),-79,.05,z,false);m.rotation.x=-Math.PI/2}
 // pipe rack
 rod(V(-100,.8,-33.6),V(-66,.8,-33.6),.24,yellow);rod(V(-100,1.4,-33.6),V(-66,1.4,-33.6),.14,steel);rod(V(-100,1.4,-33.2),V(-66,1.4,-33.2),.1,red);
 for(let x=-100;x<=-66;x+=3.4)B(.18,1.5,.8,dark,x,.75,-33.4);
 // horizontal day tanks
 for(const z of[-31.7,-29.1]){const t=C(1.15,1.15,6.4,white,-97,1.75,z,32);t.rotation.z=Math.PI/2;for(const dx of[-3.2,3.2]){add(new THREE.SphereGeometry(1.15,32,14),white,-97+dx,1.75,z).scale.x=.4}
  for(const dx of[-2,2])B(.4,.9,1.8,concrete,-97+dx,.45,z);for(const dx of[-1.2,1.2]){const r=add(new THREE.TorusGeometry(1.17,.07,6,36),blue,-97+dx,1.75,z,false);r.rotation.y=Math.PI/2}C(.3,.3,.4,dark,-97,2.95,z,12)}
 // loading gantry with filling arms, and tankers underneath
 B(17,.3,7,white,-78,4.9,-30.2);B(17.2,.5,7.2,blue,-78,4.55,-30.2,false);
 for(const x of[-86,-78,-70])for(const z of[-33,-27.4])C(.14,.14,4.6,steel,x,2.3,z,12);
 B(16,.12,1,dark,-78,3.3,-32.6);for(let x=-86;x<=-70;x+=1.6)C(.03,.03,.9,yellow,x,3.8,-32.1,6);rod(V(-86,4.25,-32.1),V(-70,4.25,-32.1),.04,yellow);
 for(const x of[-83,-74]){rod(V(x,1.4,-33.2),V(x,4,-32.6),.11,red);rod(V(x,4,-32.6),V(x,4,-30.2),.09,steel);rod(V(x,4,-30.2),V(x,2.75,-30.2),.08,dark);B(.5,1.2,.4,red,x+1.8,.6,-32.6)}
 P.tanker(-82.6,-30.2,0);P.tanker(-73.6,-30.2,0);
 // one tanker on its rounds between the gantry and the apron side
 const rover=P.tanker(-89,-25.8,0);
 // pump house, fence, gate hut, floodlights, crew
 B(4.2,2.8,4,white,-63.6,1.4,-29);B(4.5,.25,4.3,blue,-63.6,2.95,-29);B(1,1.8,.1,dark,-64.6,.9,-26.97,false);B(1.5,.8,.1,col(0x2a5d86,.08,.85),-62.6,1.7,-26.97,false);
 P.fence([[-61,-24],[-61,-43.9],[-105.6,-43.9],[-105.6,-29]],1.7);P.fence([[-72,-24],[-61,-24]],1.7);
 B(2,2.4,2,white,-69,1.2,-23.2);B(2.3,.2,2.3,red,-69,2.5,-23.2);const arm=B(5,.14,.14,red,-74.5,1.1,-24,false);
 const lamp=new THREE.MeshBasicMaterial({color:0x777777});
 for(const[x,z]of[[-104,-25],[-104,-43],[-83,-43.3],[-62.5,-43],[-62,-25]]){C(.1,.15,11,steel,x,5.5,z,8);B(1.4,.35,.5,dark,x,11,z);B(1.2,.2,.1,lamp,x,10.95,z+.27,false)}
 P.people([[-84.5,-28.2],[-75.5,-28.4],[-92,-29],[-66.5,-31],[-68,-23.5]],0xf08c1a);
 const hz=tex(128,128,(g)=>{g.clearRect(0,0,128,128);g.fillStyle='#d1495b';g.beginPath();g.moveTo(64,4);g.lineTo(124,64);g.lineTo(64,124);g.lineTo(4,64);g.fill();g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('1863',64,78)});
 for(const x of[-93,-73,-64])add(new THREE.PlaneGeometry(1,1),std({map:hz,transparent:true,alphaTest:.4}),x,.9,-23.9,false);
 G3.userData={night:n=>lamp.color.setHex(n?0xfff2c8:0x777777),
  tick:(dt,t)=>{const u=(t*.07)%2,f=u<1?u:2-u;rover.position.x=-89+21*f;rover.rotation.y=u<1?0:Math.PI}};
 return G3}

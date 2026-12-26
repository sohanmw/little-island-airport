// Reduces the triangle count of the game mesh. Usage: node simplify.js <folder with a320.bin and a320.json> <meshoptimizer package>
const fs=require('fs'),dir=process.argv[2],{MeshoptSimplifier:S}=require(process.argv[3]);
S.ready.then(()=>{S.useExperimentalFeatures=true;
const head=JSON.parse(fs.readFileSync(dir+'/a320.json')),buf=fs.readFileSync(dir+'/a320.bin'),out={},chunks=[];let len=0,total=0;
const add=a=>{const pad=(4-len%4)%4;chunks.push(Buffer.alloc(pad));len+=pad;const at=len;const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);chunks.push(b);len+=b.length;return at};
const view=(T,o,n)=>new T(buf.buffer.slice(buf.byteOffset+o,buf.byteOffset+o+n*T.BYTES_PER_ELEMENT));
for(const[g,h]of Object.entries(head)){const pos=view(Float32Array,h.pos,h.nv*3),uv=view(Float32Array,h.uv,h.nv*2),nor=view(Int8Array,h.nor,h.nv*3),idx=view(Uint32Array,h.idx,h.ni);
 const att=new Float32Array(h.nv*5);for(let i=0;i<h.nv;i++){att.set([nor[i*3]/127,nor[i*3+1]/127,nor[i*3+2]/127,uv[i*2],uv[i*2+1]],i*5)}
 const ratio=/legs/.test(g)?.22:/fuse/.test(g)?.6:.3;
 const[ni]=S.simplifyWithAttributes(idx,pos,3,att,5,[.5,.5,.5,2,2],null,Math.floor(h.ni*ratio/3)*3,.02,['Prune']);
 const[map,nv]=S.compactMesh(ni),P=new Float32Array(nv*3),U=new Float32Array(nv*2),N=new Int8Array(nv*3);
 for(let i=0;i<h.nv;i++){const j=map[i];if(j===0xffffffff)continue;P.set(pos.subarray(i*3,i*3+3),j*3);U.set(uv.subarray(i*2,i*2+2),j*2);N.set(nor.subarray(i*3,i*3+3),j*3)}
 out[g]={nv,ni:ni.length,pos:add(P),uv:add(U),idx:add(ni),nor:add(N)};total+=ni.length/3;console.log(g,h.ni/3,'->',ni.length/3)}
fs.writeFileSync(dir+'/a320.bin',Buffer.concat(chunks));fs.writeFileSync(dir+'/a320.json',JSON.stringify(out));console.log('triangles',total,'bytes',len)});

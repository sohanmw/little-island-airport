import numpy as np, math, sys
def load(path):
    L=open(path,encoding='latin-1').read().split('\n');i=1;out=[]
    def obj(pm,pt):
        nonlocal i
        name='';tex=None;crease=45.0;rot=np.eye(3);loc=np.zeros(3);verts=None;surfs=[];rep=(1,1);off=(0,0)
        i+=1
        while True:
            t=L[i].split();k=t[0]
            if k=='name':name=L[i].split('"')[1]
            elif k=='data':
                n=int(t[1]);got=0;i+=1
                while got<n: got+=len(L[i])+1;i+=1
                continue
            elif k=='texture':tex=tex or L[i].split('"')[1]
            elif k=='texrep':rep=(float(t[1]),float(t[2]))
            elif k=='texoff':off=(float(t[1]),float(t[2]))
            elif k=='crease':crease=float(t[1])
            elif k=='loc':loc=np.array(list(map(float,t[1:4])))
            elif k=='rot':rot=np.array(list(map(float,t[1:10]))).reshape(3,3)
            elif k=='numvert':
                n=int(t[1]);verts=np.array([L[i+1+j].split()[:3] for j in range(n)],float).reshape(n,3);i+=n
            elif k=='numsurf':
                for s in range(int(t[1])):
                    i+=1;flags=int(L[i].split()[1],16);i+=1
                    while not L[i].startswith('refs'):i+=1
                    n=int(L[i].split()[1]);r=[L[i+1+j].split() for j in range(n)];i+=n
                    if flags&0xf==0 and n>=3:surfs.append((flags,[(int(a[0]),float(a[1]),float(a[2])) for a in r]))
            elif k=='kids':
                m=pm@rot;tr=pm@loc+pt
                if verts is not None and surfs:
                    out.append(dict(name=name,tex=tex,crease=crease,v=verts@m.T+tr,s=surfs,rep=rep,off=off))
                kids=int(t[1]);i+=1
                for _ in range(kids):
                    while not L[i].startswith('OBJECT'):i+=1
                    obj(m,tr)
                return
            i+=1
    while not L[i].startswith('OBJECT'):i+=1
    obj(np.eye(3),np.zeros(3));return out
def triangles(o):
    """corner positions, normals, uvs for every triangle (crease-angle smoothing)"""
    v=o['v'];tris=[];flat=[]
    for flags,r in o['s']:
        for j in range(1,len(r)-1):tris.append((r[0],r[j],r[j+1]));flat.append(not flags&0x10)
    if not tris:return None
    idx=np.array([[c[0] for c in t] for t in tris]);uv=np.array([[c[1:] for c in t] for t in tris])*o['rep']+o['off']
    p=v[idx];fn=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);un=fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
    adj={}
    for t,row in enumerate(idx):
        for a in row:adj.setdefault(a,[]).append(t)
    cos=math.cos(math.radians(o['crease']));n=np.repeat(un[:,None,:],3,1)
    for t,row in enumerate(idx):
        if flat[t]:continue
        for c,a in enumerate(row):
            f=np.array(adj[a]);f=f[(un[f]@un[t])>=cos]
            s=fn[f].sum(0);l=np.linalg.norm(s)
            if l>1e-12:n[t,c]=s/l
    return p,n,uv

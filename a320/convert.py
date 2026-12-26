# Converts the FlightGear A320 (GPL v2) AC3D files into a small web mesh and repaints it.
import numpy as np, json, sys
from PIL import Image, ImageDraw, ImageFont
from ac import load, triangles
SRC=sys.argv[1];OUT=sys.argv[2]
SKIP=('Placards','Sharklet','sharklet','ULD45','Rat','FanSpinning','Nurbs')
GROUP={'Fuse-Main.png':'fuse','Static-Elements.png':'static','LandingGears.png':'gear','engine-CFM56.png':'engine',None:'metal'}
parts=[]
for f in('A320-216','CFM56'):
    for o in load(f'{SRC}/{f}.ac'):
        if any(s in o['name'] for s in SKIP) or o['tex'] not in GROUP: continue
        t=triangles(o)
        if t:
            p,n,uv=t
            p=p*[-1,1,-1]+[0,4.4,0];n=n*[-1,1,-1]     # nose to +x, wheels on the ground
            parts.append((o['name'],GROUP[o['tex']],p,n,uv))
# ---- livery ----
S=2048
base=np.array(Image.open(f'{SRC}/Fuse-Main.png').convert('RGB').resize((S,S),Image.LANCZOS)).astype(float)
lum=base.mean(2);sat=base.max(2)-base.min(2)
primer=(sat>18)&(lum>38)
paint=base.copy();paint[primer]=np.clip(232+(lum[primer]-150)[:,None]*.12,205,244)
detail=np.clip(paint.mean(2)/232,0,1.06)   # panel lines and windows survive the tint
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',150)
txt=Image.new('L',(1600,220),0);ImageDraw.Draw(txt).text((800,110),'LOTUS EXPRESS',font=font,fill=255,anchor='mm');txt=np.array(txt)/255.
MAG=np.array([158,24,92.]);PINK=np.array([232,92,150.]);GREY=np.array([196,202,209.]);BELLY=np.array([180,188,198.])
out=paint.copy()
for name,g,p,n,uv in parts:
    if g!='fuse':continue
    px=uv[:,:,0]*S;py=(1-uv[:,:,1])*S
    for t in range(len(p)):
        x0,y0=px[t],py[t]
        d=(y0[1]-y0[2])*(x0[0]-x0[2])+(x0[2]-x0[1])*(y0[0]-y0[2])
        if abs(d)<1e-9:continue
        xs=np.arange(max(int(x0.min())-1,0),min(int(x0.max())+2,S));ys=np.arange(max(int(y0.min())-1,0),min(int(y0.max())+2,S))
        if not len(xs) or not len(ys):continue
        X,Y=np.meshgrid(xs+.5,ys+.5)
        a=((y0[1]-y0[2])*(X-x0[2])+(x0[2]-x0[1])*(Y-y0[2]))/d;b=((y0[2]-y0[0])*(X-x0[2])+(x0[0]-x0[2])*(Y-y0[2]))/d;c=1-a-b
        m=(a>-.04)&(b>-.04)&(c>-.04)
        if not m.any():continue
        P=a[m][:,None]*p[t,0]+b[m][:,None]*p[t,1]+c[m][:,None]*p[t,2]
        yy=ys[:,None].repeat(len(xs),1)[m];xx=xs[None,:].repeat(len(ys),0)[m]
        x,y,z=P[:,0],P[:,1],P[:,2];col=out[yy,xx].copy();dt=detail[yy,xx][:,None]
        if name.startswith('Fuselage'): dt=np.where((y<3.35)[:,None],np.maximum(dt,.9),dt)
        elif name.startswith(('Wings','Flap','Fairing','EngineFairing')): dt=np.maximum(dt,.6)
        if name.startswith(('Wings','Flap','Slat','Spoiler','Aileron','Hstabs','Elevator','Fairing')):
            col=GREY*dt
        if name in('Fuselage','Rudder'):
            fin=(y>6.75)|((y>6.4)&(name=='Rudder'))
            fin=fin|((x<-10.5)&(y>6.3))
            col[fin]=(MAG*np.maximum(dt,.95))[fin]
            # white lotus ring on the fin
            r=np.hypot(x+15.6,y-9.4);ring=fin&(((r<1.35)&(r>.95))|(r<.42))
            col[ring]=(np.array([250,250,250.])*dt)[ring]
            belly=(~fin)&(y<3.35)&(name=='Fuselage');col[belly]=(BELLY*dt)[belly]
            stripe=(~fin)&(y>=3.35)&(y<3.55)&(x>-13);col[stripe]=PINK
            # lettering above the windows, readable from both sides
            sel=(~fin)&(np.abs(z)>1.2)&(y>5.15)&(y<6.15)&(x>-1)&(x<12.5)
            u=np.where(z>0,(x+1)/13.5,(12.5-x)/13.5)
            if sel.any():
                k=txt[np.clip(((6.15-y[sel])/1.0*219).astype(int),0,219),np.clip((u[sel]*1599).astype(int),0,1599)][:,None]
                col[sel]=col[sel]*(1-k)+MAG*k
        out[yy,xx]=col
Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(f'{OUT}/fuse.jpg',quality=90)
for f,g,s in(('Static-Elements','static',1024),('LandingGears','gear',1024),('engine-CFM56','engine',1024)):
    Image.open(f'{SRC}/{f}.png').convert('RGB').resize((s,s),Image.LANCZOS).save(f'{OUT}/{g}.jpg',quality=88)
# ---- mesh ----
head={};blob=bytearray()
for g in GROUP.values():
    ps=[x for x in parts if x[1]==g]
    V=np.concatenate([np.concatenate([p.reshape(-1,3),np.round(n.reshape(-1,3)*127),uv.reshape(-1,2)],1) for _,_,p,n,uv in ps]).astype(np.float32)
    U,inv=np.unique(V,axis=0,return_inverse=True)
    h={'nv':len(U),'ni':len(inv)}
    for key,arr in(('pos',U[:,:3].astype('<f4')),('uv',U[:,6:].astype('<f4')),('idx',inv.ravel().astype('<u4')),('nor',U[:,3:6].astype(np.int8))):
        while len(blob)%4:blob.append(0)
        h[key]=len(blob);blob+=arr.tobytes()
    head[g]=h
open(f'{OUT}/a320.bin','wb').write(blob);json.dump(head,open(f'{OUT}/a320.json','w'))
print(len(blob),{g:h['ni']//3 for g,h in head.items()})

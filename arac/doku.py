# Dosemeli kaya, tas duvar ve toprak dokulari (renk + normal, normalin mavisi yerine puruz tutulur)
import numpy as np, cv2, os
N=1024; R=np.random.default_rng(72); O=os.path.join(os.path.dirname(__file__),'..','varlik')
fx=np.fft.fftfreq(N)*N; fy=fx[:,None]; fx=fx[None,:]
def spek(b,ax=1,ay=1,lo=1,s=None):
    f=np.sqrt((fx*ax)**2+(fy*ay)**2); a=np.where(f>=lo,1/np.maximum(f,1)**b,0); w=np.fft.fft2(R.standard_normal((N,N)))
    r=np.real(np.fft.ifft2(w*a)); r-=r.mean(); return (r/r.std()).astype(np.float32)
def u(x,k=2.2): return np.clip(x/(2*k)+.5,0,1)
def worley(n,sx=1,sy=1):
    p=R.random((n,2))*N; q=np.concatenate([p+[i*N,j*N] for i in(-1,0,1) for j in(-1,0,1)])
    from scipy.spatial import cKDTree
    q=q*[sx,sy]; t=cKDTree(q); g=np.stack(np.meshgrid(np.arange(N)*sx,np.arange(N)*sy),-1).reshape(-1,2); d,i=t.query(g,k=2,workers=-1)
    return d[:,0].reshape(N,N).astype(np.float32),d[:,1].reshape(N,N).astype(np.float32),(i[:,0]%n).reshape(N,N)
def blur(x,s): 
    k=int(s*3)*2+1; m=k; y=np.pad(x,m,mode='wrap'); return cv2.GaussianBlur(y,(k,k),s)[m:-m,m:-m]
def warp(x,dx,dy):
    X,Y=np.meshgrid(np.arange(N),np.arange(N)); return cv2.remap(x,((X+dx)%N).astype(np.float32),((Y+dy)%N).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def yaz(ad,h,renk,guc,pur):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*guc; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*guc; l=np.sqrt(dx*dx+dy*dy+1)
    n=np.stack([np.clip(pur,0,1),dy/l*.5+.5,-dx/l*.5+.5],-1)  # BGR: puruz, y, x
    cv2.imwrite(f'{O}/{ad}_n.webp',(n*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    cv2.imwrite(f'{O}/{ad}_c.webp',(np.clip(renk[...,::-1],0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
def mix(a,b,t): return np.array(a)[None,None]*(1-t[...,None])+np.array(b)[None,None]*t[...,None]
# Kaya: yatay katmanli kirectasi
w1,w2=spek(1.8)*16,spek(1.8)*12
kat=spek(1.1,6,.6,2); kat=warp(kat,w1,w2); bas=np.round(u(kat)*9)/9; bas=blur(bas.astype(np.float32),1.6)
d1,d2,_=worley(70,1,1.9); cat=np.clip((d2-d1)/9,0,1); cat=warp(cat,w2,w1)
a1,a2,_=worley(900); oyuk=np.clip(1-a1/11,0,1)*(u(spek(1.6))>.56)
ince=u(spek(1.0,1,1,24)); bh=u(spek(1.9))
h=bas*.55+bh*.35+ince*.16+blur(cat,1.2)*.16-blur(oyuk.astype(np.float32),1)*.22
cav=np.clip((h-blur(h,9))*3+.5,0,1)
c=mix([.47,.38,.27],[.83,.73,.57],np.clip(u(kat)*.55+bh*.5,0,1)); c=c*(.52+.72*cav[...,None]); pas=np.clip(u(spek(1.7,.35,1))*2-1.15,0,1); c=c*(1-pas[...,None]*.35)+np.array([.25,.20,.16])*pas[...,None]*.35
yaz('kaya',h,c,26,.82+.18*(1-cav))
# Duvar: duzensiz kesme tas sirasi
H=np.zeros((N,N),np.float32); T=np.zeros((N,N),np.float32); y=0; sat=[70,58,78,62,74,60,72,66,78,64,76,66,68,62,70]; sat=(np.array(sat)*N/sum(sat)).round().astype(int); sat[-1]=N-sat[:-1].sum()
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); bz=spek(1.5)*1.6
for s in sat:
    e=np.cumsum(R.uniform(75,170,12)); e=e[e<N-60]; e=np.concatenate([[0],e,[N]]).astype(int); kay=int(R.integers(0,N))
    for a,b in zip(e[:-1],e[1:]):
        X=np.arange(a,b); w,hh=b-a,s; gx=np.minimum(X-a,b-1-X)[None,:]; gy=np.minimum(np.arange(s),s-1-np.arange(s))[:,None]; d=np.minimum(gx,gy).astype(np.float32)
        r=np.hypot(np.maximum(9-gx,0),np.maximum(9-gy,0)); d=np.minimum(d,9-r+2); ix=(X+kay)%N
        H[y:y+s,ix]=np.clip((d-2)/6,0,1)*(.8+.2*R.random()); T[y:y+s,ix]=R.random()
    y+=s
H=warp(H,bz,np.roll(bz,200,0)); ince2=u(spek(1.1,1,1,14)); q1,q2,_=worley(1400); delik=np.clip(1-q1/7,0,1)*(u(spek(1.5))>.5)
h=H*.6+ince2*.22+u(spek(1.7))*.18-blur(delik.astype(np.float32),.8)*.2; cav=np.clip((h-blur(h,8))*2.4+.55,0,1)
c=mix([.60,.49,.34],[.86,.76,.58],T); c*=(.45+.75*cav[...,None])*(.8+.4*u(spek(1.8))[...,None]); c=c*H[...,None]+np.array([.36,.30,.22])*(1-H[...,None])
yaz('duvar',h,c,16,.8+.2*(1-cav))
# Toprak: cakil ve kuru ot
g1,g2,gi=worley(1700); ck=np.clip((g2-g1)/8,0,1)*(R.random(1700)[gi]>.45); ck=blur(ck.astype(np.float32),1.2); ot=u(spek(.7,1,1,30)); b=u(spek(1.8))
h=ck*.45+ot*.25+b*.4; c=mix([.36,.29,.19],[.60,.50,.34],np.clip(b*.7+ot*.4,0,1)); tn=R.random(1700)[gi]; c=c*(1-ck[...,None]*.7)+mix([.50,.44,.35],[.76,.70,.58],tn)*ck[...,None]*.7
yes=np.clip(u(spek(1.6))*2.4-1.2,0,1)*(.4+.6*ot); c=c*(1-yes[...,None]*.6)+np.array([.25,.30,.14])*yes[...,None]*.6; cav=np.clip((h-blur(h,6))*2.5+.55,0,1); c*=(.5+.65*cav[...,None])
yaz('toprak',h,c,14,.9+.1*(1-cav))

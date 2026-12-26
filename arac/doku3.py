# Kesme tas duvar, kirectasi kaya ve toprak dokulari, ikinci nesil: yukseklik haritasindan kurulur, dosenebilir
# python3 doku3.py cikti_klasoru
import numpy as np,cv2,sys
from PIL import Image
O=sys.argv[1];N=2048;C=1024;R=np.random.default_rng(12);F=np.float32
fx=np.fft.fftfreq(N)*N;KX,KY=np.meshgrid(fx,fx)
def g(b=2.,lo=1,hi=1e9,ax=1.,ay=1.,t=None):
    r=np.random.default_rng(t) if t is not None else R;f=np.sqrt((KX*ax)**2+(KY*ay)**2);a=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**(b/2+.5),0);x=np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*a));return ((x-x.mean())/x.std()).astype(F)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Yy,Xx=np.mgrid[0:N,0:N].astype(F)
wr=lambda im,dx,dy:cv2.remap(im,np.mod(Xx+dx,N),np.mod(Yy+dy,N),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
bl=lambda x,s:cv2.GaussianBlur(np.pad(x,int(4*s)+1,mode='wrap'),(0,0),s)[int(4*s)+1:-int(4*s)-1,int(4*s)+1:-int(4*s)-1]
def yaz(ad,h,c,p,guc,ort,std=None):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*guc;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*guc
    # oyuk golgesi
    ao=np.clip(1+(h-bl(h,14))*2.2,.55,1.12)*np.clip(1+(h-bl(h,4))*2.0,.6,1.1);c=c*ao[...,None]
    c=c/c.mean((0,1))*np.array(ort)/255
    k=lambda x:cv2.resize(x,(C,C),interpolation=cv2.INTER_AREA);dx,dy,p,c=k(dx),k(dy),k(p.astype(F)),k(c.astype(F))
    l=np.sqrt(dx*dx+dy*dy+1);n=np.stack([-dx/l*.5+.5,dy/l*.5+.5,np.clip(p,0,1)],-1)
    Image.fromarray((np.clip(n,0,1)*255).astype(np.uint8)).save(f'{O}/{ad}_n.webp',quality=90);Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{O}/{ad}_c.webp',quality=90);print(ad,c.mean((0,1))*255,c.std((0,1))*255,'egim',np.abs(dx).mean())
ra=lambda *a:np.array(a,F)
# ---------- duvar: ince derzli kesme tas ----------
def duvar():
    M=15;hs=R.uniform(.82,1.2,M);hs=np.round(np.cumsum(hs/hs.sum())*N).astype(int);y0=0;h=np.zeros((N,N),F);c=np.zeros((N,N,3),F);kn=np.zeros((N,N),F);p=np.zeros((N,N),F)
    wx,wy=g(3,3,40)*3.2,g(3,3,40)*3.2;ince=g(1.2,30,900);orta=g(2.2,6,160);puru=g(.6,120,1000)
    pal=[ra(.70,.60,.44),ra(.64,.53,.37),ra(.74,.66,.52),ra(.58,.49,.36),ra(.66,.60,.50),ra(.55,.44,.30),ra(.78,.71,.58),ra(.60,.55,.47)];ag=np.array([5,5,4,3,3,2,2,2.]);ag/=ag.sum()
    for s in range(M):
        y1=hs[s];H=y1-y0;x=int(R.integers(0,N));bas=x;son=x+N
        while x<son:
            w=int(H*R.uniform(1.05,2.35));
            if son-x-w<H*.9: w=son-x
            xs=np.arange(x,x+w)%N;u=np.arange(w)[None];v=np.arange(H)[:,None];ix=np.ix_(np.arange(y0,y1),xs)
            r0=R.uniform(4,11);qx=np.minimum(u,w-1-u)+wx[ix]*.55;qy=np.minimum(v,H-1-v)+wy[ix]*.55;k=np.minimum(np.minimum(qx,qy),r0*1.0+0*qx) # koseler asinir
            kos=np.where((qx<r0*1.6)&(qy<r0*1.6),np.hypot(np.maximum(r0*1.6-qx,0),np.maximum(r0*1.6-qy,0)),0);d=np.minimum(k,r0*1.6-kos)-1.6-1.5*np.maximum(orta[ix],0)
            yuz=sm(-.5,5.5,d);kab=.012*R.uniform(.5,1.8);eg=(u/w-.5)*R.normal(0,.05)+(v/H-.5)*R.normal(0,.05)
            asin=R.uniform(0,1)**2;a=R.uniform(-.7,.7);tarak=np.sin((u*np.cos(a)+v*np.sin(a))*R.uniform(.45,.62)+orta[ix]*2.2)*(.010 if R.random()<.55 else .002)*(1-asin)
            t=.0+yuz*(.30+R.uniform(-.055,.06))+yuz*(kab*ince[ix]+.030*(1+asin)*orta[ix]*.6+eg+tarak)+yuz*.018*np.sin(np.pi*np.clip(u/w,0,1))*np.sin(np.pi*np.clip(v/H,0,1))
            cuk=sm(1.25-.7*asin,2.1,ince[ix]*.55+orta[ix]*.8);t=t-yuz*cuk*.075
            h[ix]=t;b=pal[R.choice(len(pal),p=ag)]*R.uniform(.80,1.16)*(1+R.normal(0,.009,3));rk=b*(1+.055*ince[ix]+.07*orta[ix])[...,None];rk=rk*(1-.34*cuk[...,None]);
            der=ra(.50,.44,.35)*(1+.10*puru[ix])[...,None];c[ix]=der*(1-yuz[...,None])+rk*yuz[...,None];kn[ix]=yuz;p[ix]=.80+.10*puru[ix]*.3;x+=w
        y0=y1
    # derz harci yer yer dolu, yer yer bosalmis
    bos=sm(-.2,1.1,g(2.4,3,60));h=np.where(kn<.5,h-.0+.13*(1-bos)+.012*puru,h);c*=(1-.38*(1-kn)*bos)[...,None]
    # yagmur izi, pas, liken
    ak=sm(.4,1.9,g(2.2,2,200,1.,.10));c*=(1-.24*ak)[...,None];ok=sm(.7,2.2,g(2.2,2,60));c=c*(1-.35*ok[...,None])+c*ra(1.18,.92,.62)*.35*ok[...,None]
    lk=sm(1.5,1.9,g(2.0,14,300))*kn;c=c*(1-.55*lk[...,None])+ra(.60,.60,.50)*.55*lk[...,None]
    h=h+.004*puru;yaz('duvar',h,np.clip(c,0,1.3),np.clip(p-.06*ak,.5,1),9.5,[150,128,97])
# ---------- kaya: tabakali kirectasi ----------
def kaya():
    w1=g(2.6,1,30)*46;w2=g(2.4,3,80)*11;ky=(Yy+w1+w2)/N;per=[(9,.5),(17,.30),(31,.16)];tab=np.zeros((N,N),F)
    for k,a in per: q=(ky*k)%1;s=np.floor(ky*k).astype(int)%k;hh=np.random.default_rng(k).uniform(0,1,k)[s];tab+=a*(hh*.8+.55*sm(0,.16,q)*(1-.55*sm(.55,1,q)))
    cat=np.zeros((N,N),F)
    for t,(ax,ay,lo) in enumerate([(1.,.45,3),(.55,1.,5),(1,1,9)]): r=np.abs(g(2.3,lo,240,ax,ay,40+t));cat=np.maximum(cat,sm(.055,.0,r)*(1-.25*t))
    mas=sm(-.3,.9,g(2.4,2,20));cat*=mas;ince=g(1.5,20,900,.45,1.);orta=g(2.2,5,160,.6,1.);oy=sm(1.0,2.0,g(2.0,16,260,.7,1.))
    h=.55*tab+.045*orta+.016*ince-.16*cat-.10*oy;t=tab-bl(tab,60)
    b=ra(.60,.51,.38);c=np.ones((N,N,1),F)*b;c=c*(1+.42*t+.09*orta+.06*ince)[...,None];a=sm(-.6,1.4,g(2.6,1,24));c=c*(1-a[...,None]*.45)+c*ra(1.16,.97,.78)*a[...,None]*.45;gr=sm(.3,1.8,g(2.4,2,40));c=c*(1-.4*gr[...,None])+ra(.52,.50,.46)*.4*gr[...,None]
    ak=sm(.4,2.0,g(2.2,2,240,1.,.12));c*=(1-.26*ak-.45*cat-.28*oy)[...,None];lk=sm(1.6,2.0,g(2.0,16,320));c=c*(1-.4*lk[...,None])+ra(.62,.62,.54)*.4*lk[...,None];yaz('kaya',h,np.clip(c,0,1.4),.86-.06*ak+.03*ince,11,[147,127,99])
# ---------- toprak: kuru zemin, cakil, ot parcalari ----------
def toprak():
    orta=g(2.3,3,120);ince=g(1.0,60,1000);kum=g(.3,300,1024);h=.05*orta+.010*ince+.006*kum;c=np.ones((N,N,1),F)*ra(.45,.37,.25);c=c*(1+.08*orta+.07*ince+.06*kum)[...,None];nem=sm(0,1.6,g(2.6,1,14));c=c*(1-.17*nem[...,None]*ra(.8,1,1.1))
    yes=sm(.1,1.4,g(2.6,1,16));c=c*(1-.22*yes[...,None])+c*ra(.74,.98,.60)*.22*yes[...,None];cat=sm(.05,0,np.abs(g(2.2,8,200)))*sm(.1,1,g(2.4,2,20));h-=.05*cat;c*=(1-.25*cat)[...,None];pr=np.full((N,N),.93,F)
    for n,(r0,r1) in [(2600,(2.2,5.)),(900,(5,10)),(230,(10,20)),(46,(20,38))]:
        for _ in range(n):
            r=R.uniform(r0,r1);x,y=R.uniform(0,N,2)
            if r>9 and R.random()<.4 and orta[int(y),int(x)]<0: continue
            m=int(r*1.8)+2;xs=(np.arange(-m,m+1)+int(x));ys=(np.arange(-m,m+1)+int(y));U,Vv=np.meshgrid(xs-x,ys-y);an=R.uniform(0,3.14);e=R.uniform(.58,.95);ca,sa=np.cos(an),np.sin(an);a=U*ca+Vv*sa;b=(-U*sa+Vv*ca)/e;th=np.arctan2(b,a);q=1+.10*np.cos(2*th+an*3)+.08*np.cos(3*th+an*7)+.05*np.cos(5*th+an*11);d=np.maximum(np.hypot(a,b)/(r*q),.80*np.abs(a*np.cos(an*5)+b*np.sin(an*5))/(r*.72)) # kirik yuz
            k=np.clip(1-d,0,1);ma=sm(0,.16,k);ix=np.ix_(ys%N,xs%N);yk=ma*(.16+.9*np.sqrt(np.clip(k,0,1)))*min(r,24)*.0105*(1+.10*ince[ix]);ton=[ra(.62,.55,.44),ra(.52,.47,.40),ra(.68,.62,.52),ra(.46,.38,.29),ra(.57,.55,.52)][R.integers(5)]*R.uniform(.72,1.12)
            h[ix]=np.maximum(h[ix]*(1-ma*.5),h[ix]*.5+yk);c[ix]=c[ix]*(1-ma[...,None])+ton*(1+.10*ince[ix]+.10*orta[ix])[...,None]*ma[...,None];c[ix]*=(1-.38*np.exp(-((d-1.02)/.16)**2)*(d>1))[...,None];pr[ix]=pr[ix]*(1-ma)+.80*ma
    im=np.zeros((N,N),np.uint8);im2=np.zeros((N,N,3),np.uint8)
    for _ in range(2600): # kuru ot kirintilari
        x,y=R.uniform(0,N,2);
        if yes[int(y),int(x)]<R.uniform(0,.9): continue
        a=R.uniform(0,6.28);l=R.uniform(10,46);b=a+R.uniform(-.7,.7);p=np.array([[x,y],[x+np.cos(a)*l*.5,y+np.sin(a)*l*.5],[x+np.cos(a)*l*.5+np.cos(b)*l*.5,y+np.sin(a)*l*.5+np.sin(b)*l*.5]]);k=[(150,132,86),(112,118,58),(176,158,108),(92,104,46)][R.integers(4)]
        for ox in(0,-N,N):
            for oy in(0,-N,N):
                q=(p+[ox,oy]).astype(int)
                if q.max(0).min()<0 or q.min()>N: continue
                cv2.polylines(im,[q],False,255,2,cv2.LINE_AA);cv2.polylines(im2,[q],False,k,2,cv2.LINE_AA)
    m=(im/255.).astype(F);h+=m*.05;c=c*(1-m[...,None])+im2/255.*m[...,None];yaz('toprak',h,np.clip(c,0,1.4),pr,10,[111,97,69])
for f in (sys.argv[2:] or ['duvar','kaya','toprak']): globals()[f]()

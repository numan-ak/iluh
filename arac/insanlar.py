# Yanki insanlari, ikinci surum: gercek beden oranlari (MakeHuman taban modeli, CC0) ustune dikilmis kiyafetler.
# Kullanim: python3 arac/insanlar.py <makehuman/data> [tip,tip]  Cikti: varlik/yanki.bin ve src/yanki_bil.js
import numpy as np, json, os, sys, bpy
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
D=sys.argv[1]; BU=os.path.dirname(os.path.abspath(__file__)); KOK=os.path.join(BU,'..'); V=lambda *a:np.array(a,float); rs=np.random.RandomState(7)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def koni(p,a,b,ra,rb):
    a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def elips(p,c,r):
    q=p-np.asarray(c,float);r=np.asarray(r,float);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/(k1+1e-9)
G=rs.rand(32,32,32)
def gn(p):
    p=np.asarray(p); i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): o=o+G[(i[...,0]+a)%32,(i[...,1]+b)%32,(i[...,2]+c)%32]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return o*2-1
# ---------- taban beden ----------
HV=[];GR={};g=None
for l in open(D+'/3dobjs/base.obj'):
    if l.startswith('v '): HV.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g=l.split()[1]; GR.setdefault(g,[])
    elif l.startswith('f '): GR[g].append([int(x.split('/')[0])-1 for x in l.split()[1:]])
HV=np.array(HV); ucg=lambda F:np.array([t for f in F for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))])
def hedef(W,yol,k):
    for l in open(D+'/targets/'+yol+'.target'):
        s=l.split()
        if len(s)==4 and s[0]!='#': W[int(s[0])]+=k*V(*map(float,s[1:]))
SK=json.load(open(D+'/rigs/default.mhskel')); AG=json.load(open(D+'/rigs/default_weights.mhw'))['weights']
BN=list(SK['bones']); BI={b:i for i,b in enumerate(BN)}; HW=np.zeros((len(HV),len(BN)))
for b,l in AG.items():
    if b in BI:
        for i,w in l: HW[i,BI[b]]=w
HW/=np.maximum(1e-9,HW.sum(1,keepdims=True))
AD=['kok','bel','gog','bas','kolL','onL','kolR','onR','uyL','blL','uyR','blR']; ANA=[-1,0,1,2,2,4,2,6,0,8,0,10]
def ait(b):
    s=b[-1] if b[-2:] in('.L','.R') else ''; c=b
    while c:
        n=c.split('.')[0]
        if n in('neck02','neck03','head'): return 'bas'
        if n.startswith('lowerarm') or n=='wrist': return 'on'+s
        if n.startswith('upperarm'): return 'kol'+s
        if n.startswith('lowerleg') or n=='foot': return 'bl'+s
        if n.startswith('upperleg'): return 'uy'+s
        if n in('spine03','spine02','spine01','clavicle','shoulder01'): return 'gog'
        if n=='spine04': return 'bel'
        if n in('spine05','pelvis','root'): return 'kok'
        c=SK['bones'][c]['parent']
    return 'kok'
KD={b:AD.index(ait(b)) for b in BN}
def rot(ek,a): K=np.array([[0,-ek[2],ek[1]],[ek[2],0,-ek[0]],[-ek[1],ek[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def cevir(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);x=np.cross(a,b);s=np.linalg.norm(x);return np.eye(3) if s<1e-6 else rot(x/s,np.arctan2(s,a@b))
def beden(cins,yas,ek=(),boy=1.72,kas='average',kilo='average'):
    W=HV.copy(); hedef(W,f'macrodetails/caucasian-{cins}-{yas}',1); hedef(W,f'macrodetails/universal-{cins}-{yas}-{kas}muscle-{kilo}weight',1)
    for y,k in ek: hedef(W,y,k)
    jt=lambda n:W[SK['joints'][n]].mean(0); H={b:jt(SK['bones'][b]['head']) for b in BN}; T={b:jt(SK['bones'][b]['tail']) for b in BN}; R={b:np.eye(3) for b in BN}
    for s,x in(('.L',1),('.R',-1)):
        h=V(np.sin(.436)*x,-np.cos(.436),0); Q=cevir(H['lowerarm01'+s]-H['upperarm01'+s],h); R['upperarm01'+s]=Q; f=Q@(H['wrist'+s]-H['lowerarm01'+s]); R['lowerarm01'+s]=cevir(f,h+V(-.05*x,0,.16)); el=R['lowerarm01'+s]@Q
        for p in range(2,6):
            for q in(1,2,3):
                b=f'finger{p}-{q}{s}'; e=np.cross(el@(T[b]-H[b]),V(-x,0,0)); R[b]=rot(e/(np.linalg.norm(e)+1e-9),(.18,.42,.30)[q-1]*(1+.10*(p-2)))
        for q in(2,3): b=f'finger1-{q}{s}'; e=np.cross(el@(T[b]-H[b]),V(-x,-.3,.2)); R[b]=rot(e/(np.linalg.norm(e)+1e-9),.22)
        R['upperleg01'+s]=cevir(H['lowerleg01'+s]-H['upperleg01'+s],V(.02*x,-1,0))
    M={}
    def al(b):
        if b not in M:
            p=SK['bones'][b]['parent']; P=al(p) if p else np.eye(4); h=(P@np.append(H[b],1))[:3]; A=np.eye(4); A[:3,:3]=R[b]; A[:3,3]=h-R[b]@h; M[b]=A@P
        return M[b]
    X=np.einsum('vb,bij,vj->vi',HW,np.stack([al(b) for b in BN]),np.c_[W,np.ones(len(W))])[:,:3]; JJ={b:(M[b]@np.append(H[b],1))[:3] for b in BN}
    F=ucg(GR['body']); kul=np.unique(F); y0=X[kul,1].min(); k=boy/(X[kul,1].max()-y0); dz=(JJ['upperleg01.L'][2]+JJ['upperleg01.R'][2])/2; N=lambda p:(p-V(0,y0,dz))*k
    X=N(X); JJ={b:N(p) for b,p in JJ.items()}
    J=np.array([JJ[b] for b in('spine05','spine04','spine02','neck02','upperarm01.L','lowerarm01.L','upperarm01.R','lowerarm01.R','upperleg01.L','lowerleg01.L','upperleg01.R','lowerleg01.R')])
    w12=np.zeros((len(X),12))
    for b in BN: w12[:,KD[b]]+=HW[:,BI[b]]
    return X,F,w12,J,JJ
def normal(v,t):
    n=np.zeros_like(v); f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3): np.add.at(n,t[:,i],f)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def sik(v,t): u,i=np.unique(t,return_inverse=True); return u,i.reshape(-1,3)
def azalt(v,t,hed,agir=None): # ucgen sayisini dusurur, normaller sik agdan gelir
    if len(t)<=hed: return v,t,normal(v,t)
    me=bpy.data.meshes.new('m'); me.from_pydata(v.tolist(),[],t.tolist()); ob=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(ob); m=ob.modifiers.new('d','DECIMATE'); m.ratio=hed/len(t); m.use_collapse_triangulate=True
    if agir is not None:
        vg=ob.vertex_groups.new(name='a')
        for i,a in enumerate(agir):
            if a>0: vg.add([i],float(a),'REPLACE')
        m.vertex_group='a'; m.invert_vertex_group=True; m.vertex_group_factor=2.
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.array([x.co[:] for x in e.vertices]); b=np.array([p.vertices[:] for p in e.polygons]); bpy.data.objects.remove(ob)
    n=normal(v,t); d,i=cKDTree(v).query(a,3); q=(n[i]/(d[...,None]+1e-4)).sum(1); return a,b,q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-9)
class Beden:
    def __init__(s,**k):
        s.X,s.F,s.w,s.J,s.JJ=beden(**k); u,F=sik(s.X,s.F); s.bv=s.X[u]; bw=s.w[u]; bn=normal(s.bv,F); c=s.bv[F]; q=[s.bv];n=[bn];ww=[bw]
        for _ in range(4):
            z=rs.rand(len(F),2); a=np.sqrt(z[:,0]);b=z[:,1]; B=np.stack([1-a,a*(1-b),a*b],1)[...,None]; q.append((c*B).sum(1)); n.append((bn[F]*B).sum(1)); ww.append((bw[F]*B).sum(1))
        s.q=np.concatenate(q); s.n=np.concatenate(n); s.ww=np.concatenate(ww); s.kd=cKDTree(s.q); s.P=[]
    def izgara(s,lo,hi,h):
        p=np.stack(np.meshgrid(*[np.arange(lo[i],hi[i]+h,h) for i in range(3)],indexing='ij'),-1); f=p.reshape(-1,3); d,i=s.kd.query(f,4,workers=-1); sg=((f[:,None]-s.q[i])*s.n[i]).sum(-1).mean(1); d=np.where(sg<0,-d[:,0],d[:,0]); return p,d.reshape(p.shape[:3]),s.ww[i].mean(1).reshape(p.shape[:3]+(12,)),np.asarray(lo,float),h
    def dik(s,I,f,hed,mat,wf=None,yum=.7):
        lo,h=I[3],I[4]; f=np.pad(gaussian_filter(f,yum),1,constant_values=.05); v,t,_,_=marching_cubes(f,0); v=(v-1)*h+lo; n=normal(v,t); u=np.argmax(v[:,0])
        if n[u][0]<0: t=t[:,::-1]
        v,t,n=azalt(v,t,hed); d,i=s.kd.query(v,24); e=np.exp(-((d-d[:,:1])/.03)**2); w=(s.ww[i]*e[...,None]).sum(1); w/=w.sum(1,keepdims=True); s.ek(v,t,n,wf(v,w) if wf else w,mat)
    def ek(s,v,t,n,w,mat,ton=0,es=0): b=lambda a:np.broadcast_to(np.asarray(a,float),(len(v),)).copy(); s.P.append(dict(v=v,t=t,n=n,w=w,m=b(mat),k=b(ton),e=b(es)))
    def deri(s,sac=0,biyik=0,sakal=0,yuz=1500,el=620,ciplak=0,kol=0,bacak=0):
        X=s.X;J=s.JJ; H=J['head']; gl=X[np.unique(ucg(GR['helper-l-eye']))]; ez=gl.mean(0); er=np.ptp(gl[:,1])/2; s.goz=ez; bas=(X[:,1]>J['neck01'][1]-.045)&((np.abs(X[:,0])<.082)|(X[:,1]>H[1]-.02))
        b=X[bas&(np.abs(X[:,0])<.006)]; bu=b[np.argmax(b[:,2])]; ag=ez[1]-(ez[1]-bu[1])*1.72
        def par(sec,hed,agf=None,ton=None):
            u,t=sik(X,s.F[sec[s.F].all(1)]); a,b,n=azalt(X[u],t,hed,agf(X[u]) if agf else None); i=cKDTree(X[u]).query(a)[1]; s.ek(a,b,n,s.w[u][i],2,ton(a) if ton else 0)
        def ton(a): # 0..1 kil, -1 dudak
            x,y,z=np.abs(a[:,0]),a[:,1],a[:,2]; o=np.zeros(len(a)); L=ez[0]; o[(np.abs(y-(ez[1]+.0205+.10*(x-L)-2.2*(x-L)**2))<.0052)&(x>.010)&(x<L+.022)&(z>ez[2]-.022)]=.9
            o[(np.abs(y-ag)<.0085)&(x<.022)&(z>bu[2]-.045)]=-1
            if biyik: o[(y>ag+.004)&(y<ag+.0165)&(x<.030)&(z>bu[2]-.05)]=.95
            if sakal: o[(y<ez[1]-.028)&(z>H[2]+.002)&(y>ag-.075)&~((np.abs(y-ag)<.007)&(x<.02))&((y<ag+.016)|(x>.040))]=.95
            return o
        par(bas,int(yuz*1.7),None,ton)
        if ciplak: # ilk koyluler: kollar ve bacaklar acik
            for S in 'LR': par((s.w[:,AD.index('on'+S)]+s.w[:,AD.index('kol'+S)]>.4)&(np.linalg.norm(X-J['wrist.'+S],axis=1)>.0)&~((X-J['wrist.'+S])@(J['wrist.'+S]-J['lowerarm01.'+S])>0),900); par((s.w[:,AD.index('uy'+S)]+s.w[:,AD.index('bl'+S)]>.6)&(X[:,1]<J['upperleg01.L'][1]-.10)&(X[:,1]>.02),900)
        if ciplak: par((X[:,1]>J['neck01'][1]-.17)&(X[:,1]<J['neck01'][1]+.03)&(np.abs(X[:,0])<.17),500)
        if kol: # kisa kollu: dirsegin biraz ustunden bilege
            for S in 'LR': u=J['lowerarm01.'+S]-J['upperarm01.'+S]; u=u/np.linalg.norm(u); par((s.w[:,AD.index('on'+S)]+s.w[:,AD.index('kol'+S)]>.5)&((X-J['lowerarm01.'+S])@u>-.13)&~((X-J['wrist.'+S])@(J['wrist.'+S]-J['lowerarm01.'+S])>0),900)
        if bacak: # sort: dizin altindan bilege
            for S in 'LR': par((s.w[:,AD.index('bl'+S)]+s.w[:,AD.index('uy'+S)]>.6)&(X[:,1]<J['lowerleg01.L'][1]+.12)&(X[:,1]>.02),800)
        for S in 'LR': o=J['wrist.'+S]; par((np.linalg.norm(X-o,axis=1)<.24)&(s.w[:,AD.index('on'+S)]>.5)&((X-o)@(o-J['lowerarm01.'+S])>-.012),el)
        for q in('helper-l-eye','helper-r-eye'):
            u,t=sik(X,ucg(GR[q])); v=X[u]; c=v.mean(0); w=np.zeros((len(v),12)); w[:,3]=1; s.ek(v,t,normal(v,t),w,10,((v[:,2]>c[2])&(np.linalg.norm((v-c)[:,:2],axis=1)<er*.62)).astype(float))
# ---------- kiyafet ----------
def kol_kat(s,p):
    o=np.zeros(p.shape[:3])
    for S in 'LR':
        a=s.JJ['upperarm01.'+S];b=s.JJ['lowerarm01.'+S];c=s.JJ['wrist.'+S]; T=np.linalg.norm(c-a); L=np.linalg.norm(b-a); u=(p-a)@((c-a)/T)+gn(p*9.+3)*.045; o=o+(np.sign(p[...,0])==np.sign(a[0]))*(.0055*np.sin(u*95)*np.exp(-((u-L)/.075)**2)+.0060*np.sin(u*120)*np.exp(-((u-T+.03)/.055)**2)+.003*np.sin(u*60))
    return o
def bacak_kat(s,p,g=1.):
    y=p[...,1]+gn(p*7.+11)*.06; kn=s.JJ['lowerleg01.L'][1]; an=s.JJ['foot.L'][1]; return g*(.006*np.sin((y+.35*p[...,2])*85)*np.exp(-((y-kn)/.09)**2)+.008*np.sin(y*105)*np.exp(-((y-an-.05)/.075)**2)+.0035*np.sin((y-.6*np.abs(p[...,0]))*48))
def govde_kat(p,b=1.): return b*(.004*gn(p*V(17,8,17))+.0035*np.sin((p[...,1]+.55*np.abs(p[...,0])+gn(p*6.)*.05)*70))
def giydir(ad):
    A=TIP[ad]; s=Beden(**A['b']); s.deri(**A.get('d',{})); JJ=s.JJ; tepe=s.bv[:,1].max(); k=tepe/1.72; bel=JJ['spine04'][1]-.005; kal=JJ['upperleg01.L'][1]; bil=JJ['foot.L'][1]; boy=JJ['neck01'][1]
    gx=np.abs(JJ['wrist.L'][0])+.12; I=s.izgara((-gx,-.01,-.37*k),(gx,boy+.09,.36*k),.0098); p,d,w=I[:3]; x,y,z=p[...,0],p[...,1],p[...,2]; ax=np.abs(x); kolw=w[...,4:8].sum(-1); bacw=w[...,8:].sum(-1); el=np.full(x.shape,-1.)
    for S,q in(('L',1),('R',-1)): c=JJ['wrist.'+S]; u=c-JJ['lowerarm01.'+S]; u/=np.linalg.norm(u); el=np.where((np.sign(x)==q)&(kolw>.4),(p-c)@u+.012,el)
    if A.get('kisa'):
        for S,q in(('L',1),('R',-1)): c=JJ['lowerarm01.'+S]; u=c-JJ['upperarm01.'+S]; u/=np.linalg.norm(u); el=np.where((np.sign(x)==q)&(kolw>.12)&(ax>.16),(p-c)@u+.075,el)
    bosl=lambda n,r:np.minimum(*[koni(p,JJ['upperarm01.'+S],JJ['wrist.'+S],r*.92,n) for S in 'LR']); s.dik(I,np.maximum(d-.0075-.004*sm(.05,0,y),y-bil-.012),760,4); gen=A.get('gen',.015)
    if A.get('ilk'): # deri gomlek: omuzdan dize, belde ip, altta duzensiz sacak
        a=np.arctan2(z,x); alt=JJ['lowerleg01.L'][1]+A.get('boyu',.05); t=np.clip((bel+.02-y)/(bel-alt),0,1); rx=.150+.075*t; rz=.118+.075*t; q_=np.sqrt((x/rx)**2+((z+.008)/rz)**2); f=(q_-1-(np.sin(a*9+gn(p*V(4,1.5,4))*2.2)*.6+np.sin(a*17)*.3)*(.02+.06*t))*np.minimum(rx,rz)*.85; f=np.maximum(f,np.maximum(y-bel-.05,alt-y+.022*np.sin(a*11)+.016*np.sin(a*27+2)))
        gv=np.where(kolw>.52,.1,d-.020-govde_kat(p,1.3)); gv=np.maximum(np.maximum(gv,bel-.04-y),y-boy+.030-.25*np.abs(x)); gv=np.maximum(gv,-(np.maximum(np.hypot(x/1.1,(y-boy+.01)/1.3)-.075,-z))); f=smin(np.where(bacw>.6,.1,gv),f,.03); kn=JJ['lowerleg01.L'][1]
        def wf(v,w0):
            t=sm(bel+.01,kal-.08,v[:,1]); l=.5+.5*np.tanh(v[:,0]/.09); ky=.42; q=np.zeros_like(w0); q[:,0]=ky; q[:,8]=(1-ky)*l; q[:,10]=(1-ky)*(1-l); t=t[:,None]; return w0*(1-t)+q*t
        s.dik(I,f,3000,12,wf); f=np.maximum(np.abs(d-.031)-.007-.003*np.sin((y+.3*x)*300),np.abs(y-bel+.012+.02*np.sin(a*2))-.012); s.dik(I,np.where(kolw>.4,.1,f),420,6)
        if A.get('kurk'): f=np.maximum(d-.040-.014*np.abs(gn(p*42))-.008*gn(p*90),np.maximum(boy-.14-.10*np.sin(a+.8)*.5-y,y-boy-.012+.15*np.abs(x)*0)); f=np.maximum(f,-np.maximum(ax-.05-.5*np.clip(boy-.02-y,0,1),-z)); s.dik(I,np.where(kolw>.75,.1,f),1500,13)
    elif A.get('etek'): # genis, pilili uzun elbise
        a=np.arctan2(z,x); alt=.055; t=np.clip((bel+.03-y)/(bel-alt),0,1); rx=.128+.150*t**.85; rz=.100+.150*t**.9; r=np.sqrt((x/rx)**2+((z+.01)/rz)**2); kat=(np.sin(a*13+gn(p*V(4,1.2,4))*1.9)*.55+np.sin(a*23+2+gn(p*V(5,1.5,5)+7)*2.4)*.3)*(.05+.105*t)*sm(0,.25,t); f=(r-1-kat*.62)*np.minimum(rx,rz)*.82; f=np.maximum(f,np.maximum(y-bel-.05,alt-y+.006*np.sin(a*13)))
        kl=np.maximum(smin(d-.016,bosl(.047*k,.062*k),.02)-kol_kat(s,p)*1.1,el); ust=np.where(bacw>.6,.1,np.where(kolw>.35,kl,d-.016-govde_kat(p,1.1))); ust=np.maximum(np.maximum(ust,bel-.03-y),y-boy-.012); f=smin(ust,f,.025); kn=JJ['lowerleg01.L'][1]
        def wf(v,w0):
            t=sm(bel+.01,kal-.10,v[:,1]); l=.5+.5*np.tanh(v[:,0]/.10); n=sm(kn+.16,kn-.16,v[:,1]); ky=.38*(1-sm(.5,.1,v[:,1])*.6); q=np.zeros_like(w0); q[:,0]=ky
            for i,m in((8,l*(1-n)),(9,l*n),(10,(1-l)*(1-n)),(11,(1-l)*n)): q[:,i]=(1-ky)*m
            t=np.where((w0[:,4:8].sum(1)>.5)&(v[:,1]>.7*k)&(np.abs(v[:,0])>.26),0,t)[:,None]; return w0*(1-t)+q*t
        s.dik(I,f,4300,1,wf); u=np.where(kolw>.5,.1,d-.030-govde_kat(p,.8)); u=np.maximum(u,np.maximum(bel-.075-y,y-boy+.012)); u=np.maximum(u,-np.maximum(ax-(.020+.36*np.clip(y-bel-.02,0,1)),-z)); s.dik(I,u,1500,5)
        f=np.maximum(np.abs(d-.032)-.007-.0035*np.sin((y+.25*x)*210),np.abs(y-bel+.035)-.030); s.dik(I,np.where(kolw>.4,.1,f),520,11)
    else:
        f=d-.0125-.010*sm(kal,bil,y)-bacak_kat(s,p,1.8 if A.get('salvar') else 1)
        if A.get('salvar'):
            for S in 'LR': a,b,c=JJ['upperleg01.'+S],JJ['lowerleg01.'+S],JJ['foot.'+S]; f=smin(f,np.minimum(koni(p,a+V(0,-.05,0),b,.118*k,.112*k),koni(p,b,c+V(0,.06,0),.112*k,.058*k))-bacak_kat(s,p,1.5),.04)
            f=smin(f,elips(p,(0,kal-.13,-.01),(.135,.13,.125))-.003*np.sin(ax*160+y*30),.07)
        f=np.where((kolw>.25)&(y>kal-.35),.1,f); s.dik(I,np.maximum(f,np.maximum(y-bel-.02,(JJ['lowerleg01.L'][1]-.02 if A.get('sort') else bil-.012)-y)),2600,1)
        gv=np.where(bacw>.75,d-gen-.012,d-gen-.007*sm(bel+.05,kal-.05,y)-govde_kat(p,1.2)); kl=np.maximum(smin(d-gen-.003,bosl(A.get('manset',.036)*k,.056*k),.02)-kol_kat(s,p)*1.15,el); f=smin(np.where(kolw>.12,np.minimum(kl,.1),.1),np.where(kolw>.75,.1,gv),.018); 
        if A.get('tunik'): # kalcadan asagi dokulen uzun ust
            alt=kal-A['tunik']; t=np.clip((bel+.04-y)/(bel-alt),0,1); rx=.138+.062*t; rz=.108+.062*t; a_=np.arctan2(z,x); q_=np.sqrt((x/rx)**2+((z+.012)/rz)**2); tn=(q_-1-(np.sin(a_*8+gn(p*V(4,1.5,4))*2)*.5+np.sin(a_*15+1)*.25)*.05*t)*np.minimum(rx,rz)*.85; tn=np.maximum(tn,np.maximum(y-bel-.06,alt-y+.006*np.sin(a_*9))); f=np.maximum(np.maximum(f,bel-.02-y),y-boy-.010); f=smin(f,tn,.03)
            def wf(v,w0):
                t=sm(bel+.01,kal-.06,v[:,1]); l=.5+.5*np.tanh(v[:,0]/.09); ky=.45; q=np.zeros_like(w0); q[:,0]=ky; q[:,8]=(1-ky)*l; q[:,10]=(1-ky)*(1-l); t=np.where((w0[:,4:8].sum(1)>.5),0,t)[:,None]; return w0*(1-t)+q*t
            s.dik(I,f,3000,0,wf)
        else: s.dik(I,np.maximum(np.maximum(f,kal-.055-y-.006*np.sin(x*25)),y-boy-.010),2500,0)
        if A.get('kapuson'): h=smin(elips(p,(0,boy-.005,-.085),(.115,.050,.062)),np.maximum(np.abs(d-.040)-.016,np.abs(y-boy+.012+.10*z)-.032),.03)-.004*gn(p*22); s.dik(I,np.where(kolw>.4,.1,np.maximum(h,.02-ax*0-(boy+.05-y)*1.)),900,0)
        f=np.maximum(np.abs(d-.015-.010*sm(boy-.02,boy+.03,y))-.0055,np.abs(y-boy-.010)-.021); f=np.maximum(f,-np.maximum(ax-.018,-z)); s.dik(I,np.where(kolw>.2,.1,f),420,0,yum=.4)
        if A.get('yelek'): u=np.where(kolw>.42,.1,d-gen-.0155-.004*sm(bel+.05,kal,y)-govde_kat(p,.8)); u=np.maximum(u,np.maximum(bel-.105-y,y-boy+.004)); s.dik(I,np.maximum(u,-np.maximum(ax-(.012+.30*np.clip(y-bel-.13,0,1)),-z)),1500,5)
        if A.get('kusak'): f=np.maximum(np.abs(d-.036)-.013-.0045*np.sin((y+.22*x+.1*z)*150+gn(p*8)*1.5),np.abs(y-bel+.030)-.062); s.dik(I,np.where(kolw>.4,.1,f),900,11)
    # ---------- baslik ve sac ----------
    H=JJ['head']; ez=s.goz; I2=s.izgara((-.24*k,H[1]-.20,-.26*k),(.24*k,tepe+.10,.24*k),.0058); q,e=I2[:2]; X,Y,Z=q[...,0],q[...,1],q[...,2]; cy,cz=ez[1]+.035,ez[2]-.085; a=np.arctan2(Z-cz,X); b=A.get('bas'); bw=lambda v,w0:np.eye(12)[np.full(len(v),3)]
    ense=np.maximum(np.maximum(e-.0085-.003*gn(q*60),np.maximum(Y-ez[1]-.050,ez[1]-.035-Y)),Z-cz-.008+.35*np.maximum(0,ez[1]-Y)); ku=.0145 # sapkanin altindan gorunen sac; kulak acik
    if b=='sac': kes=np.where(Z>cz+.030,ez[1]+.049+.012*np.cos(np.abs(X)*70)+.006*gn(q*50),np.where(Z>cz-.012,ez[1]+.020,ez[1]-.050+.012*gn(q*30))); s.dik(I2,np.maximum(e-.010-.008*gn(q*V(60,30,60))-.004*gn(q*110),kes-Y),1200,9,bw)
    if b=='uzun': # omza dusen daginik sac
        kes=np.where(Z>cz+.034,ez[1]+.046+.014*gn(q*40)+.01*np.cos(np.abs(X)*60),np.where(Z>cz+.004,ez[1]-.055,H[1]-.150+.05*gn(q*V(26,4,26)))); f=smin(e-.013,elips(q,(0,H[1]-.01,cz-.052),(.078,.135,.050)),.03)-.008*gn(q*V(52,9,52))-.004*np.sin(a*30+gn(q*12)*3); s.dik(I2,np.maximum(f,kes-Y),1900,9,bw)
    if b=='kasket':
        f=np.maximum(e-ku-.010*sm(ez[1]+.05,ez[1]+.10,Y)*sm(-.12,.05,Z-cz)-.003*gn(q*20),ez[1]+.040+.035*(cz-Z)-Y); f=smin(f,np.maximum(elips(q,(0,ez[1]+.050,ez[2]+.026),(.076,.012,.060)),cz+.05-Z),.008); s.dik(I2,f,900,3,bw); s.dik(I2,ense,360,9,bw)
    if b=='sarik': # basa dolanan pusi ve boyna atilan ucu
        f=np.maximum(e-.012,ez[1]+.040-Y)
        for i in range(4): yy=ez[1]+.056+.015*i+(.035,-.030,.018,-.012)[i]*np.sin(a+i*1.7); rr=np.hypot(X/.082,(Z-cz)/.100); f=smin(f,np.hypot((rr-1.02+.03*i)*.088,(Y-yy)*.92)-.0195-.0035*np.sin(a*9+i*2+(Y-yy)*170),.004)
        s.dik(I2,f,1900,3,bw); s.P[-1]['k'][:]=-1; f=np.maximum(np.abs(d-.036-.012*sm(boy-.08,boy,y))-.012-.004*np.sin((y*1.2+z*.7+x*.25)*120),np.abs(y-boy+.012-.10*np.minimum(.08,np.maximum(0,z)))-.042); s.dik(I,np.where(kolw>.45,.1,f),1000,3); s.P[-1]['k'][:]=-1
    if b=='ortu': # yuzu acik birakan tulbent, omza duser
        f=smin(e-.013,elips(q,(0,cy-.012,cz-.028),(.088,.112,.108)),.03)-.0032*np.sin(a*8+Y*40+gn(q*14)*2)*sm(.03,-.03,Z-cz)-.002*gn(q*25); yz=np.hypot(X/.057,(Y-ez[1]+.022)/.082)-1; f=np.maximum(f,-np.maximum(yz*.06,cz+.018-Z)); s.dik(I2,np.maximum(f,H[1]-.115-Y),2000,3,bw,yum=.6)
        a2=np.arctan2(z,x); f=np.maximum(d-.034-.022*sm(boy-.16,boy,y)*sm(.05,-.05,z)-.0045*np.sin(a2*11+y*9+gn(p*5)*2),np.maximum(boy-.055-.26*sm(.06,-.10,z)*(1-.8*sm(0,.2,ax))-y,y-boy-.02)); s.dik(I,np.where(kolw>.62,.1,f),1500,3); s.P[-1]['k'][:]=1; s.P[-2]['k'][:]=1
    if b=='baret':
        f=np.maximum(elips(q,(0,ez[1]+.050,cz+.002),(.099,.100,.122)),ez[1]+.040-Y); f=np.minimum(f,np.maximum(np.abs(Y-ez[1]-.042+.02*(Z-cz))-.0042,elips(q,(0,ez[1]+.040,cz+.028),(.106,.2,.147)))); f=np.minimum(f,np.maximum(np.abs(X)-.012,np.maximum(elips(q,(0,ez[1]+.050,cz+.002),(.105,.106,.127)),ez[1]+.05-Y))); s.dik(I2,f,1100,3,bw,yum=.45); s.P[-1]['k'][:]=.5; s.dik(I2,ense,360,9,bw)
    return s
# ---------- esyalar: eski aractan, el merkezine gore ----------
_a=open(BU+'/atli.py').read(); _y=open(BU+'/yanki.py').read(); E={'__file__':os.path.abspath(__file__)}
exec(_a[:_a.index("S=[]\n")],E); exec(_y[_y.index('KEM=['):_y.index('kok=os.path')].replace("def esya(k):","def esya(k,EL):"),E)
def esyalar(s,ad):
    l,r=[s.JJ['finger3-1.'+S]+V(x*-.02,.09,-.01) for S,x in(('L',1),('R',-1))]; EL={1:l,-1:r}
    for k in(1,2,3,4):
        if (ad=='cocuk' and k in(1,3)) or ad in('avci','ana','ufak'): continue
        Q=E['esya'](k,EL); ak=AD.index(Q[0][0]); c={1:(r[0]-.12,.25,r[2]-.28,r[0]+.10,r[1]+.02,r[2]+.3),2:(l[0]-.18,l[1]-.44,l[2]-.22,l[0]+.22,l[1]+.02,l[2]+.24),3:(-.28,1.0,-.48,.28,1.58,.16),4:(r[0]-.07,r[1]-.13,r[2]-.07,r[0]+.03,r[1],r[2]+.28)}[k]
        v,t=E['ag'](Q,c[:3],c[3:],.010 if k!=4 else .006); t=t if (normal(v,t)[np.argmax(v[:,0])][0]>0) else t[:,::-1]; v,t,n=azalt(v,t,{1:700,2:1100,3:1000,4:260}[k]); m=np.full(len(v),6.)
        if k==2: m[(v[:,1]>l[1]-.215)&(np.hypot(v[:,0]-l[0]-.02,v[:,2]-l[2]-.01)<.115)&(v[:,1]<l[1]-.13)]=7
        if k==4: m[v[:,2]>r[2]+.162]=8
        if k==3: v=v+V(0,s.JJ['spine02'][1]-1.26,-.02)
        w=np.zeros((len(v),12));w[:,ak]=1; s.ek(v,t,n,w,m,0,k)
TIP={
 'bey':dict(yeni=1,b=dict(cins='male',yas='young',boy=1.76),d=dict(biyik=1,sakal=1),bas='sac',gen=.015),
 'tisort':dict(yeni=1,kisa=1,b=dict(cins='male',yas='young',boy=1.75),d=dict(kol=1),bas='sac',gen=.018),
 'amca':dict(yeni=1,b=dict(cins='male',yas='old',ek=[('macrodetails/caucasian-male-young',.35),('macrodetails/caucasian-male-old',-.35)],boy=1.70),d=dict(biyik=1),bas='kasket',gen=.020),
 'abla':dict(yeni=1,tunik=.30,b=dict(cins='female',yas='young',boy=1.68),bas='ortu',gen=.016),
 'kiz':dict(yeni=1,kisa=1,b=dict(cins='female',yas='young',boy=1.68),d=dict(kol=1),bas='uzun',gen=.012),
 'okul':dict(yeni=1,kisa=1,sort=1,b=dict(cins='male',yas='child',boy=1.72),d=dict(kol=1,bacak=1),bas='sac',gen=.022,manset=.046),
 'dede':dict(yeni=1,b=dict(cins='male',yas='old',ek=[('macrodetails/caucasian-male-young',.35),('macrodetails/caucasian-male-old',-.35)],boy=1.70),d=dict(biyik=1,sakal=1),salvar=1,yelek=1,kusak=1,bas='sarik',gen=.017),
 'yasli':dict(b=dict(cins='male',yas='old',ek=[('macrodetails/caucasian-male-young',.35),('macrodetails/caucasian-male-old',-.35)],boy=1.70),d=dict(biyik=1,sakal=1),salvar=1,yelek=1,kusak=1,bas='sarik',gen=.017),
 'genc':dict(b=dict(cins='male',yas='young',boy=1.75),d=dict(biyik=1),yelek=1,bas='kasket'),
 'kadin':dict(b=dict(cins='female',yas='young',boy=1.70),etek=1,bas='ortu'),
 'cocuk':dict(b=dict(cins='male',yas='child',boy=1.72),bas='sac',gen=.024,manset=.046),
 'avci':dict(ilk=1,kurk=1,b=dict(cins='male',yas='young',boy=1.70),d=dict(biyik=1,sakal=1,ciplak=1),bas='uzun'),
 'ana':dict(ilk=1,b=dict(cins='female',yas='young',boy=1.66),d=dict(ciplak=1),bas='uzun',boyu=-.12),
 'ufak':dict(ilk=1,b=dict(cins='female',yas='child',boy=1.70),d=dict(ciplak=1),bas='uzun',boyu=.04),
 'isci':dict(b=dict(cins='male',yas='young',kas='max',boy=1.76),d=dict(biyik=1),bas='baret',gen=.021,manset=.042)}
def ao(v,n,B): return .30+.40*np.clip(B.query(v+n*.035)[0]/.034,0,1)+.30*np.clip(B.query(v+n*.09)[0]/.085,0,1) # kuytular karanlik
if __name__=='__main__':
    ham=b''; bil={}; KJ={}
    def yaz(a):
        global ham
        while len(ham)%4: ham+=b'\0'
        b=len(ham); ham+=a.tobytes(); return b
    for ad in (sys.argv[2].split(',') if len(sys.argv)>2 else ['yasli','genc','kadin','cocuk','isci']):
        s=giydir(ad); yeni=TIP[ad].get('yeni'); 0 if yeni else esyalar(s,ad); KJ[ad]=s.J.round(4).tolist(); AK=cKDTree(np.concatenate([q['v'] for q in s.P if q['e'][0]==0]))
        for es in(('_u','_c') if yeni else ('','_u')): # yakin ve uzak hali
            L=[]
            for q in s.P:
                q=dict(q)
                if es:
                    if q['m'][0]==10 and not(yeni and es=='_u'): continue
                    a,t,n=azalt(q['v'],q['t'],max(24 if es=='_c' else 60,int(len(q['t'])*(.045 if es=='_c' else .24 if yeni else .22 if q['e'][0]==0 else .35)))); i=cKDTree(q['v']).query(a)[1]; q=dict(v=a,t=t,n=n,**{c:q[c][i] for c in 'wmke'})
                q['o']=ao(q['v'],q['n'],AK) if q['e'][0]==0 else np.ones(len(q['v'])); L.append(q)
            b=0; T=[]
            for q in L: T.append(q['t']+b); b+=len(q['v'])
            v,n,m,k,e,o,w=[np.concatenate([q[c] for q in L]) for c in 'vnmkeow']; t=np.concatenate(T); i=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,i,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
            assert len(v)<65536; bil[ad+es]=dict(n=len(v),t=int(t.size),p=yaz((v*8000).round().astype(np.int16)),nr=yaz((n*127).round().astype(np.int8)),m=yaz(np.stack([m*18,np.clip(o,0,1)*255,e*50,k*100+100],1).round().astype(np.uint8)),i=yaz(i.astype(np.uint8)),w=yaz(w8.astype(np.uint8)),ix=yaz(t.astype(np.uint16))); print(ad+es,len(v),len(t),flush=True)
    if yeni: open(KOK+'/varlik/bugun.bin','wb').write(ham); open(KOK+'/src/bugun_bil.js','w').write('// arac/insanlar.py uretir: bugunun sehirlileri\nexport const BEK = '+json.dumps(KJ)+';\nexport const BFIG = '+json.dumps(bil)+';\n'); print(len(ham)//1024,'KB'); sys.exit()
    if len(sys.argv)>3: open(KOK+'/varlik/ilk.bin','wb').write(ham); open(KOK+'/src/ilk_bil.js','w').write('// arac/insanlar.py uretir\nexport const EKLEM = '+json.dumps(KJ)+';\nexport const FIG = '+json.dumps(bil)+';\n'); print(len(ham)//1024,'KB'); sys.exit()
    open(KOK+'/varlik/yanki.bin','wb').write(ham); open(KOK+'/src/yanki_bil.js','w').write('// arac/insanlar.py uretir\nexport const ANA = '+json.dumps(ANA)+';\nexport const EKLEM = '+json.dumps(KJ)+';\nexport const FIG = '+json.dumps(bil)+';\n'); print(len(ham)//1024,'KB')

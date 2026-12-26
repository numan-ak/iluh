# Hasan ve ati: yumusak birlesen hacimlerden (SDF) kemikli model. Cikti: varlik/atli.bin + src/atli_kemik.js
import numpy as np, json, os
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
V=lambda *a: np.array(a,float)
# x yan, y yukari, z ileri. Kemik: ad, ana, eklem yeri
KEM=[('kok',None,(0,1.28,-.42)),('bel','kok',(0,1.33,-.05)),('gogus','bel',(0,1.31,.36)),('boyun1','gogus',(0,1.42,.58)),('boyun2','boyun1',(0,1.72,.86)),('bas','boyun2',(0,2.00,1.07))]
for s,x in(('L',1),('R',-1)):
    KEM+=[('omuz'+s,'gogus',(.15*x,1.30,.50)),('dirsek'+s,'omuz'+s,(.165*x,1.00,.40)),('diz'+s,'dirsek'+s,(.155*x,.57,.44)),('topukO'+s,'diz'+s,(.15*x,.20,.42)),
          ('kalca'+s,'kok',(.15*x,1.24,-.50)),('sagri'+s,'kalca'+s,(.185*x,.96,-.30)),('ardiz'+s,'sagri'+s,(.155*x,.61,-.66)),('topukA'+s,'ardiz'+s,(.15*x,.21,-.60))]
KEM+=[('kuy1','kok',(0,1.42,-.80)),('kuy2','kuy1',(0,1.36,-1.00)),('kuy3','kuy2',(0,1.12,-1.14)),
      ('b_kok','bel',(0,1.60,.02)),('b_gov','b_kok',(0,1.80,.02)),('b_bas','b_gov',(0,2.22,.07))]
for s,x in(('L',1),('R',-1)):
    KEM+=[('b_kol'+s,'b_gov',(.20*x,2.08,.03)),('b_on'+s,'b_kol'+s,(.27*x,1.83,.13)),('b_uyl'+s,'b_kok',(.11*x,1.58,.05)),('b_bld'+s,'b_uyl'+s,(.33*x,1.36,.31))]
AD=[k[0] for k in KEM]; J={k[0]:V(*k[2]) for k in KEM}
def koni(p,a,b,ra,rb):  # yuvarlak koni uzakligi
    a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;L=(d*d).sum();t=np.clip(((p-a)@d)/L,0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def elips(p,c,r,aci=0):
    q=p-np.asarray(c,float); 
    if aci: cs,sn=np.cos(aci),np.sin(aci); q=np.stack([q[...,0],q[...,1]*cs-q[...,2]*sn,q[...,1]*sn+q[...,2]*cs],-1)
    r=np.asarray(r,float); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return k0*(k0-1)/(k1+1e-9)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
# parca: (kemik, islev, yumusaklik)
def at():
    P=[]; A=lambda k,f,y=.07:P.append((k,f,y)); C=lambda k,a,b,ra,rb,y=.06:A(k,lambda p:koni(p,a,b,ra,rb),y); Ee=lambda k,c,r,ac=0,y=.08:A(k,lambda p:elips(p,c,r,ac),y)
    Ee('bel',(0,1.20,.02),(.265,.30,.52)); Ee('gogus',(0,1.21,.38),(.245,.33,.33),.15); Ee('kok',(0,1.27,-.44),(.265,.28,.38),-.1); Ee('gogus',(0,1.45,.36),(.09,.12,.26),.1); Ee('bel',(0,1.03,-.18),(.21,.20,.40),.2)
    Ee('gogus',(0,1.13,.64),(.17,.17,.12))
    for i in range(7): # boyun: yandan yassi
        t=i/6; c=V(0,1.36,.52)*(1-t)+V(0,1.95,1.02)*t+V(0,.035,-.02)*np.sin(t*3.14); r=(.125-.055*t,.23-.105*t,.17-.055*t); Ee('boyun1' if t<.5 else 'boyun2',c,r,-.75,.06)
    C('bas',(0,1.985,1.06),(0,1.90,1.20),.098,.088,.05); C('bas',(0,1.90,1.18),(0,1.69,1.47),.075,.050,.05); C('bas',(0,1.84,1.10),(0,1.70,1.38),.080,.040,.05); Ee('bas',(0,1.665,1.495),(.052,.055,.055),0,.03); Ee('bas',(0,1.63,1.455),(.035,.03,.045),0,.02)
    for x in(1,-1):
        s='L' if x>0 else 'R'; C('bas',(.045*x,2.06,1.045),(.058*x,2.185,1.06),.030,.006,.015); Ee('bas',(.072*x,1.945,1.165),(.020,.024,.03),0,.02); Ee('bas',(.055*x,1.86,1.13),(.035,.075,.08),.4,.04)
        j=lambda k:J[k+s]
        Ee('omuz'+s,(.15*x,1.20,.47),(.105,.24,.15),.25); C('omuz'+s,j('omuz'),j('dirsek'),.11,.088); C('dirsek'+s,j('dirsek'),j('diz'),.082,.045,.05); Ee('dirsek'+s,(.172*x,.90,.43),(.055,.13,.07),0,.04); Ee('diz'+s,j('diz')+V(0,0,.008),(.046,.056,.050),0,.03); C('diz'+s,j('diz'),j('topukO'),.034,.028,.03); C('diz'+s,j('diz')-V(0,.06,.028),j('topukO')-V(0,-.04,.024),.018,.017,.02)
        Ee('topukO'+s,j('topukO'),(.037,.040,.042),0,.02); h=V(.15*x,.07,.475); C('topukO'+s,j('topukO'),h,.029,.034,.02); C('topukO'+s,(.15*x,.055,.485),(.15*x,.018,.505),.046,.064,.010)
        Ee('kalca'+s,(.145*x,1.16,-.50),(.135,.27,.24),-.25); C('kalca'+s,j('kalca'),j('sagri'),.15,.105); Ee('kalca'+s,(.13*x,1.03,-.62),(.10,.19,.12),.1); C('sagri'+s,j('sagri'),j('ardiz'),.098,.044,.05); Ee('sagri'+s,(.17*x,.84,-.46),(.062,.13,.085),-.6,.04); Ee('ardiz'+s,j('ardiz')+V(0,.01,-.012),(.040,.062,.056),0,.03); C('sagri'+s,(.155*x,.80,-.62),(.155*x,.65,-.715),.018,.018,.03); C('ardiz'+s,j('ardiz'),j('topukA'),.037,.030,.03); C('ardiz'+s,j('ardiz')-V(0,.04,.034),j('topukA')-V(0,-.04,.026),.018,.017,.02)
        Ee('topukA'+s,j('topukA'),(.037,.040,.042),0,.02); h=V(.15*x,.07,-.545); C('topukA'+s,j('topukA'),h,.029,.034,.02); C('topukA'+s,(.15*x,.055,-.535),(.15*x,.018,-.515),.046,.062,.010)
    C('kuy1',(0,1.42,-.76),(0,1.37,-.99),.055,.034,.05); C('kuy2',(0,1.37,-.98),(0,1.14,-1.12),.034,.018,.03)
    return P
def binici():
    P=[]; A=lambda k,f,y=.05:P.append((k,f,y)); C=lambda k,a,b,ra,rb,y=.05:A(k,lambda p:koni(p,a,b,ra,rb),y); Ee=lambda k,c,r,ac=0,y=.05:A(k,lambda p:elips(p,c,r,ac),y)
    Ee('b_kok',(0,1.60,.0),(.185,.14,.16)); Ee('b_gov',(0,1.80,.02),(.145,.20,.105)); Ee('b_gov',(0,2.0,.02),(.185,.17,.115)); C('b_gov',(-.15,2.10,.01),(.15,2.10,.01),.062,.062)
    Ee('b_kok',(0,1.50,-.06),(.215,.17,.20)); Ee('b_kok',(0,1.44,-.16),(.20,.12,.16))
    C('b_bas',(0,2.15,.03),(0,2.24,.06),.052,.050,.03); Ee('b_bas',(0,2.335,.085),(.078,.108,.095),0,.03); Ee('b_bas',(0,2.30,.175),(.016,.022,.022),0,.02); Ee('b_bas',(0,2.24,.125),(.05,.05,.05),0,.03)
    for a in np.linspace(0,6.283,11)[:-1]: # sarik kivrimlari
        C('b_bas',(.086*np.cos(a),2.385+.02*np.sin(a*2),.07+.10*np.sin(a)),(.086*np.cos(a+.75),2.42+.02*np.sin(a*2+2),.07+.10*np.sin(a+.75)),.034,.030,.012)
    Ee('b_bas',(0,2.43,.06),(.08,.05,.09),0,.02)
    for x in(1,-1):
        s='L' if x>0 else 'R'; j=lambda k:J[k+s]; el=V(.10*x,1.70,.42)
        C('b_kol'+s,j('b_kol'),j('b_on'),.066,.058); C('b_on'+s,j('b_on'),el,.056,.040); Ee('b_on'+s,el+V(-.005*x,-.005,.045),(.032,.040,.05),0,.02)
        d=j('b_bld'); C('b_uyl'+s,j('b_uyl'),d,.115,.082); f=V(.335*x,.92,.20); C('b_bld'+s,d,f,.082,.046); C('b_bld'+s,f+V(0,-.03,-.03),f+V(.01*x,-.05,.13),.044,.034,.03)
    return P
def ag(P,lo,hi,h):
    ax=[np.arange(l,u,h) for l,u in zip(lo,hi)]; X=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32); D=None
    for k,f,y in P: d=f(X); D=d if D is None else smin(D,d,y)
    v,t,_,_=marching_cubes(D.astype(np.float32),0,spacing=(h,h,h)); v=v+np.array(lo); return v,t
def normal(v,t):
    n=np.zeros_like(v); f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); [np.add.at(n,t[:,i],f) for i in range(3)]; return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
def agirlik(P,v,kes=.045):
    W=np.full((len(v),len(AD)),1e3)
    for k,f,y in P: i=AD.index(k); W[:,i]=np.minimum(W[:,i],f(v))
    m=W.min(1,keepdims=True); w=np.exp(-(W-m)/kes); i=np.argsort(-w,1)[:,:4]; q=np.take_along_axis(w,i,1); q/=q.sum(1,keepdims=True); return i,q
def ao(P,v,n):
    o=np.ones(len(v))
    for u in(.04,.10,.22):
        D=None
        for k,f,y in P: d=f(v+n*u); D=d if D is None else smin(D,d,y)
        o-=.42*np.clip(1-D/u,0,1)*(1 if u<.2 else .8)
    return np.clip(o,.25,1)
def sadelestir(v,t,oran):
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); m=bpy.data.meshes.new('a'); m.from_pydata(v.tolist(),[],t.tolist()); o=bpy.data.objects.new('a',m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    s=o.modifiers.new('s','SMOOTH'); s.iterations=2; s.factor=.4; d=o.modifiers.new('d','DECIMATE'); d.ratio=oran; bpy.ops.object.convert(target='MESH'); m=o.data; m.calc_loop_triangles(); return np.array([q.co[:] for q in m.vertices]),np.array([q.vertices[:] for q in m.loop_triangles])
def gur(p,o): return .5+.5*np.sin(p[:,0]*o+1.3*np.sin(p[:,1]*o*.8))*np.sin(p[:,1]*o*1.1+np.sin(p[:,2]*o*.7))*np.sin(p[:,2]*o*.9+2)
S=[]
Pa=at(); v,t=ag(Pa,(-.40,-.05,-1.25),(.40,2.30,1.62),.0125); v,t=sadelestir(v,t,.16); n=normal(v,t); i,w=agirlik(Pa,v); o=ao(Pa,v,n)
y,z,x=v[:,1],v[:,2],v[:,0]; c=np.tile([.19,.085,.040],(len(v),1))*(.75+.5*gur(v,9))[:,None]; bacak=np.clip((.78-y)/.35,0,1)[:,None]; c=c*(1-bacak)+np.array([.032,.025,.021])*bacak
for l,q in((V(.15,.12,.45),1),(V(-.15,.12,-.57),1)): b=(np.abs(x-l[0])<.09)&(np.abs(z-l[2])<.16)&(y<.27)&(y>.065); c[b]=[.42,.38,.33]
m=(y<.062); c[m]=[.05,.042,.035]; bu=np.clip((z-1.36)/.12,0,1)[:,None]*(y>1.5)[:,None]; c=c*(1-bu)+np.array([.03,.022,.02])*bu
al=(np.abs(x)<.028)&(z>1.10)&(y>1.62)&(n[:,2]+n[:,1]>.6)&(z<1.42); c[al]=[.5,.46,.40]; g=np.linalg.norm(np.abs(v)-np.array([.088,1.95,1.175]),axis=1)<.022; c[g]=[.004,.004,.005]
# semer ortusu ve eyer
er=(np.abs(z-.0)<.36)&(y>1.10)&(y<1.60)&(np.abs(x)<.33); v[er]+=n[er]*.022; q=(np.floor((z[er]+.36)/.06)%4); R=np.array([[.20,.022,.018],[.26,.16,.05],[.03,.07,.12],[.20,.022,.018]]); c[er]=R[q.astype(int)]
ey=(np.abs(z)<.25)&(y>1.42)&(np.abs(x)<.26); v[ey]+=n[ey]*.025; c[ey]=[.075,.034,.016]

S.append(('at',v,normal(v,t),c*o[:,None],i,w,t))
Pb=binici(); v,t=ag(Pb,(-.50,.80,-.25),(.50,2.55,.62),.0105); v,t=sadelestir(v,t,.14); n=normal(v,t); i,w=agirlik(Pb,v,.03); o=ao(Pb,v,n); y,z,x=v[:,1],v[:,2],v[:,0]
c=np.tile([.30,.25,.17],(len(v),1)); c[(y<1.46)&(z>.02)]=[.10,.085,.075]; c[(np.abs(x)>.24)&(y<1.16)]=[.045,.022,.012]; c[(y>1.66)&(y<1.755)&(np.abs(x)<.21)]=[.24,.03,.022]
yz=(y>2.20)&(y<2.375)&(z>.10); c[yz]=[.27,.155,.095]; el=(z>.40)&(y<1.80)&(y>1.6); c[el]=[.27,.155,.095]; c[(y>2.365)|((y>2.30)&(z<.0))]=[.36,.33,.27]; sk=(y<2.262)&(y>2.17)&(z>.10); c[sk]=[.035,.022,.016]
c*=(.8+.4*gur(v,24))[:,None]; S.append(('binici',v,n,c*o[:,None],i,w,t))
# yele, percem ve kuyruk: ince tel demetleri
rg=np.random.default_rng(7); Vt=[];Nt=[];Ct=[];It=[];Wt=[];Tt=[];Ft=[]
def tel(kok,yon,boy,gen,kem,kem2,kiv,bol=6):
    b=len(Vt); yan=np.cross(yon,V(0,0,1)); yan=yan/(np.linalg.norm(yan)+1e-6)*.35+V(0,0,1)*.9; yan/=np.linalg.norm(yan); p=np.array(kok,float); d=np.array(yon,float); r=rg.uniform(.7,1.3)
    for a in range(bol+1):
        k=a/bol; g=gen*(1-.82*k**1.6)
        for s in(-1,1): Vt.append(p+yan*g*s); Nt.append(np.cross(yan,d)/np.linalg.norm(np.cross(yan,d)) if p[0]>=0 else -np.cross(yan,d)/np.linalg.norm(np.cross(yan,d))); Ct.append(V(.030,.021,.016)*r*(.6+.9*k)); It.append([AD.index(kem),AD.index(kem2),0,0]); Wt.append([1-k*(kem!=kem2),k*(kem!=kem2),0,0]); Ft.append(k)
        if a<bol: q=b+a*2; Tt.extend([[q,q+1,q+2],[q+1,q+3,q+2]])
        p=p+d*boy/bol; d=d+kiv/bol; d/=np.linalg.norm(d)
for k in np.linspace(0,1,150):
    c0=V(0,1.36,.52)*(1-k)+V(0,1.95,1.02)*k+V(0,.035,-.02)*np.sin(k*3.14); c0=c0+V(rg.uniform(-.02,.02),.155-.07*k,-.13+.045*k); s=1 if rg.random()<.72 else -1; tel(c0,V(s*rg.uniform(.45,.9),.25,-.25),rg.uniform(.20,.33),rg.uniform(.010,.018),'boyun1' if k<.5 else 'boyun2','boyun1' if k<.5 else 'boyun2',V(s*.1,-2.0,-.25))
for _ in range(16): tel(V(rg.uniform(-.02,.02),2.075,1.06),V(rg.uniform(-.2,.2),.3,.9),rg.uniform(.13,.2),.010,'bas','bas',V(0,-1.6,.2))
for _ in range(210):
    k=rg.random(); s=rg.normal(0,.022); kok=(V(0,1.415,-.80)*(1-k)+V(0,1.36,-1.0)*k if k<.8 else V(0,1.28,-1.05))+V(s,rg.uniform(-.02,.03),0); tel(kok,V(s*6+rg.normal(0,.12),-.1,-1),rg.uniform(.62,.95),rg.uniform(.011,.021),'kuy1' if k<.5 else 'kuy2','kuy3',V(rg.normal(0,.15),-2.4,.55),9)
S.append(('kil',np.array(Vt),np.array(Nt),np.array(Ct),np.array(It),np.array(Wt),np.array(Tt)))
kok=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); ham=b''; bil={}
def ekle(a):
    global ham
    while len(ham)%4: ham+=b'\0'
    b=len(ham); ham+=a.tobytes(); return b
for ad,v,n,c,i,w,t in S:
    w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1); c8=np.clip(np.sqrt(np.clip(c,0,1))*255,0,255).astype(np.uint8)
    bil[ad]=dict(n=len(v),t=int(t.size),p=ekle((v*8000).round().astype(np.int16)),nr=ekle((n*127).round().astype(np.int8)),c=ekle(c8),i=ekle(i.astype(np.uint8)),w=ekle(w8.astype(np.uint8)),ix=ekle(t.astype(np.uint16 if len(v)<65536 else np.uint32)))
    if ad=='kil': bil[ad]['f']=ekle((np.array(Ft)*255).astype(np.uint8))
    print(ad,len(v),len(t))
open(kok+'/varlik/atli.bin','wb').write(ham); open(kok+'/src/atli_kemik.js','w').write('// arac/atli.py uretir\nexport const KEMIK = '+json.dumps([[a,AD.index(b) if b else -1,*c] for a,b,c in KEM])+';\nexport const AG = '+json.dumps(bil)+';\n'); print(len(ham)//1024,'KB')

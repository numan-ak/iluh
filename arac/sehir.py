# OpenStreetMap ve terrarium yukseklik karolarindan varlik/sehir.bin uretir.  python3 -I arac/sehir.py <ham klasoru> <cikti>
# Veri: (c) OpenStreetMap katkicilari, ODbL. Yukseklik: Mapzen/AWS Terrain Tiles.
import sys,glob,math,json,gzip,random,collections,xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
HAM,OUT=sys.argv[1:3];random.seed(5)
N={};W={}
for f in sorted(glob.glob(HAM+'/b*.osm')):
    for e in ET.parse(f).getroot():
        t={c.get('k'):c.get('v') for c in e if c.tag=='tag'}
        if e.tag=='node': N[e.get('id')]=((float(e.get('lon'))-41.125)*87870,(37.887-float(e.get('lat')))*111000,t)
        elif e.tag=='way': W[e.get('id')]=([c.get('ref') for c in e if c.tag=='nd'],t)
P=lambda w:[N[i][:2] for i in w if i in N]
X0,X1,Z0,Z1,HC=-3450,2400,-4800,4100,50;ZE=2300 # ZE: ilk haritanin guney siniri; gerisi arac/guney.json (OSM haritasindan olculdu)
import os;GNY=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'guney.json')));R2=random.Random(77)
def es(p): return X0<p[0]<X1 and Z0<p[1]<ZE
def ic(p): return X0<p[0]<X1 and Z0<p[1]<Z1
def dp(p,e):
    if len(p)<3: return p
    (ax,az),(bx,bz)=p[0],p[-1];L=math.hypot(bx-ax,bz-az)
    d=[abs((bx-ax)*(az-q[1])-(ax-q[0])*(bz-az))/L if L>1e-6 else math.hypot(q[0]-ax,q[1]-az) for q in p[1:-1]];m=max(range(len(d)),key=d.__getitem__)
    return dp(p[:m+2],e)[:-1]+dp(p[m+1:],e) if d[m]>e else [p[0],p[-1]]
sa=lambda p:sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
# --- arazi
im={}
def yuk(lat,lon):
    n=2**14*256;x=(lon+180)/360*n;y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n;a,b=int(x//256),int(y//256)
    if (a,b) not in im: im[a,b]=np.asarray(Image.open(f'{HAM}/y_{a}_{b}.png').convert('RGB')).astype(float)
    q=im[a,b][int(y)%256,int(x)%256];return q[0]*256+q[1]+q[2]/256-32768
nx,nz=(X1-X0)//HC+1,(Z1-Z0)//HC+1;H=np.zeros((nz,nx))
def gv(lat,lon):
    try: return yuk(lat,lon)
    except FileNotFoundError: return None
for j in range(nz):
    for i in range(nx):
        l=[gv(37.887-(Z0+j*HC+b)/111000,41.125+(X0+i*HC+a)/87870) for a in(-25,0,25) for b in(-25,0,25)];l=[v for v in l if v is not None];H[j,i]=np.mean(l) if l else np.nan
print('yukseklik',np.nanmin(H),np.nanmax(H),'bos',np.isnan(H).sum());H=np.where(np.isnan(H),np.nanmean(H),H)
for _ in range(3): q=np.pad(H,1,mode='edge');H=(q[1:-1,1:-1]*4+q[:-2,1:-1]*2+q[2:,1:-1]*2+q[1:-1,:-2]*2+q[1:-1,2:]*2+q[:-2,:-2]+q[2:,2:]+q[:-2,2:]+q[2:,:-2])/16
# stadyum yerleskesi iki duz sahanlik: arazi platformun altinda kalsin (src/simge/stat.js)
for j in range(nz):
    for i in range(nx):
        x,z=X0+i*HC,Z0+j*HC
        if 530<x<830 and 3210<z<3640: k=min(1,max(0,(z-3414)/44));H[j,i]=min(H[j,i],539.55+59.8*(1-k)+(64 if z<3608 else 66)*k-.9)
# --- Batman Cayi: eksen boyunca yatak, iki yanda kiyi
RI=[]
for w,t in W.values():
    if t.get('name')=='Batman Çayı':
        p=[q for q in P(w) if X0-600<q[0]<X1 and Z0-900<q[1]<Z1+900]
        for a,b in zip(p,p[1:]):
            n=max(1,int(math.dist(a,b)/12));RI+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
RA=np.array(RI);H0=H.copy()
def cayU(x,z): return float(np.sqrt(((RA-[x,z])**2).sum(1).min()))
for j in range(nz):
    for i in range(nx):
        u=cayU(X0+i*HC,Z0+j*HC)
        if u<150: k=min(1,max(0,(150-u)/80));yer=np.sort(H0[max(0,j-3):j+4,max(0,i-3):i+4].ravel())[4];H[j,i]=H[j,i]*(1-k)+(yer-2.2)*k
print('cay',len(RI),RI[0],RI[-1])
taban=float(H.min())
# --- yollar
GEN={'trunk':(11,1),'primary':(9.5,1),'secondary':(8.5,2),'tertiary':(7.5,3),'unclassified':(6,4),'residential':(6,4),'service':(3.6,5),'trunk_link':(6,1),'primary_link':(6,1),'secondary_link':(6,2),'tertiary_link':(6,3),'pedestrian':(6,6),'footway':(2.2,6),'cycleway':(2.2,6),'living_street':(5,4),'construction':(7,4)}
Y=[]
for k,(w,t) in W.items():
    h=t.get('highway')
    if h not in GEN or t.get('area')=='yes' or w[0]==w[-1] and h in('footway','pedestrian'): continue
    p=P(w)
    if len(p)<2: continue
    g,s=GEN[h];cad='zal Bul' in t.get('name','')
    if t.get('name')=='Gülistan Caddesi': g,s=15,7
    elif h=='cycleway': s=8
    if h in('secondary','tertiary') and t.get('oneway')!='yes': g+=3
    Y.append(dict(p=p,g=g,s=0 if cad else s,ow=t.get('oneway')=='yes',a=w[0],b=w[-1],ad=t.get('name','')))
ESY=len(Y)
for y in GNY['yol']: Y.append(dict(p=[tuple(q) for q in y['p']],g=y['g'],s=y['s'],ow=False,a=str(y['p'][0]),b=str(y['p'][-1]),ad=''))
for k,L in enumerate(GNY['bulvar']): L=L[::-1] if k==0 else L;Y.append(dict(p=[tuple(q) for q in L],g=9.5,s=1,ow=True,a=f'gb{k}a',b=f'gb{k}b',ad='Güney Bulvarı'))
# buyuk yola yakinlik
G=collections.defaultdict(list)
for y in Y:
    if y['s']<=3 or y['s']==7 or y['s']==6 and y['g']>5:
        for a,b in zip(y['p'],y['p'][1:]):
            n=max(1,int(math.dist(a,b)/5))
            for i in range(n+1): q=(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);G[int(q[0]//20),int(q[1]//20)].append(q)
def yakinyol(p,r):
    for q in p:
        c=(int(q[0]//20),int(q[1]//20))
        for i in(-1,0,1):
            for j in(-1,0,1):
                for s in G.get((c[0]+i,c[1]+j),()):
                    if math.dist(s,q)<r: return True
    return False
# --- binalar (elle modellenenler haric)
HARIC={'218993945','1385592624','1567641076','221191166','239294314','296667143','1030933603','1030933600','1030933601','877566748'}
B=[];top=0
for k,(w,t) in W.items():
    tank=t.get('man_made')=='storage_tank'
    if tank and 'building' not in t: t['building']='storage_tank'
    if 'building' not in t or k in HARIC or t['building'] in('roof','no','construction'): continue
    p=P(w)
    if len(p)<4: continue
    p=dp(p,.9 if tank else .45)[:-1]
    if len(p)<3 or not all(map(ic,p)) or abs(sa(p))<14: continue
    if sa(p)<0: p=p[::-1]
    A=abs(sa(p));c=(sum(q[0] for q in p)/len(p),sum(q[1] for q in p)/len(p));l=t.get('building:levels','').split(';')[0].replace(',','.')
    try: l=float(l)
    except: l=0
    cami=t['building']=='mosque' or t.get('amenity')=='place_of_worship';okul=t['building'] in('school','public','hospital','university','kindergarten') or t.get('amenity') in('school','hospital','clinic');san=t['building'] in('industrial','warehouse','hangar','garages','cowshed','stable')
    B.append(dict(p=p[:250],A=A,c=c,l=l,tip=4 if tank else 1 if cami else 2 if okul else 3 if san else 0,ap=t['building']=='apartments',y=not all(map(es,p))))
ESB=[b['c'] for b in B]
for b in GNY['bina']:
    p=[tuple(q) for q in b['p']];p=p if sa(p)>0 else p[::-1];A=abs(sa(p));c=(sum(q[0] for q in p)/len(p),sum(q[1] for q in p)/len(p))
    if any(math.dist(c,e)<7 for e in ESB) or A<20: continue
    B.append(dict(p=p,A=A,c=c,l=0,tip=1 if b['t'] else 2 if A>620 else 0,ap=False,y=True))
bil=np.array([(b['c'][0],b['c'][1],b['l']) for b in B if b['l'] and not b['tip'] and not b['y']])
for b in B:
    if b['l']: continue
    top+=1;d=np.hypot(bil[:,0]-b['c'][0],bil[:,1]-b['c'][1]);y=d<260;r=(R2 if b['y'] else random).random()
    m=float((bil[y,2]/(d[y]+25)).sum()/(1/(d[y]+25)).sum()) if y.sum()>2 else 2.6
    if b['tip']==1: b['l']=2.2
    elif b['tip']==2: b['l']=min(4,2+int(r*3))
    elif b['tip']==3: b['l']=2
    elif b['tip']==4: b['l']=3.6 if b['A']>250 else 2.6
    elif b['A']<45: b['l']=1
    elif b['ap']: b['l']=max(4,round(m+r*2-1))
    elif b['A']<130: b['l']=max(1,min(4,round(m*.5+r*1.6-.5)))
    else: b['l']=max(1,round(m*.8+r*1.8-.9))
print('bina',len(B),'kati tahmin edilen',top)
B.sort(key=lambda b:(b['y'],int((b['c'][0]-X0)//500),int((b['c'][1]-Z0)//500)))
bn=[];bh=[];bk=[];bp=[]
for b in B:
    d=not b['tip'] and yakinyol(b['p'],13+(b['l']>4)*5);bn.append(len(b['p']));bh.append(round((b['l']*3.05+(1.1 if d else .5))*10));bk.append(b['tip']|(8 if d else 0));bp+=b['p']
# --- yesil alanlar ve agaclar
gn=[];gc=[];gp=[];AG=[]
def icinde(p,x,z):
    c=False
    for (ax,az),(bx,bz) in zip(p,p[1:]+p[:1]):
        if (az>z)!=(bz>z) and x<(bx-ax)*(z-az)/(bz-az)+ax: c=not c
    return c
def serp(p,ad,tur):
    random=globals()['random'] if all(map(es,p)) else R2
    xs=[q[0] for q in p];zs=[q[1] for q in p]
    for _ in range(ad*4):
        if ad<=0: break
        x,z=random.uniform(min(xs),max(xs)),random.uniform(min(zs),max(zs))
        if icinde(p,x,z): AG.append((x,z,tur));ad-=1
KN={'grass':1,'garden':1,'park':1,'forest':2,'wood':2,'orchard':2,'meadow':1,'grassland':1,'water':3,'pitch':4,'cemetery':1,'farmland':5}
for k,(w,t) in W.items():
    if t.get('highway')=='pedestrian' and t.get('area')=='yes' and w[0]==w[-1]:
        p=dp(P(w),.8)[:-1]
        if len(p)>2 and all(map(ic,p)): gn.append(min(250,len(p)));gc.append(6);gp+=p[:250]
        continue
    s=next((KN[t[a]] for a in('natural','leisure','landuse') if t.get(a) in KN),0)
    if not s or w[0]!=w[-1]: continue
    p=dp(P(w),1.2)[:-1]
    if len(p)<3 or not all(map(ic,p)): continue
    es_=all(map(es,p))
    A=abs(sa(p));gn.append(min(250,len(p)));gc.append(s);gp+=p[:250]
    if t.get('name')=='Atatürk Parkı': serp(p,620,1)
    elif s==1 and p[0][0]<-2480 and p[0][1]<-2800 or s==1 and 300<p[0][0]<490 and -3090<p[0][1]<-2910: serp(p,int(min(26,A/95)),4)
    elif s==2: serp(p,int(min(260,A/95)),1 if (random if es_ else R2).random()<.6 else 0)
    elif s==1: serp(p,int(min(90,A/210)),0 if (random if es_ else R2).random()<.7 else 1)
for k,(w,t) in W.items():
    if t.get('natural')=='tree_row':
        p=P(w)
        for a,b in zip(p,p[1:]):
            n=int(math.dist(a,b)/7)
            for i in range(n): AG.append((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,0))
for x,z,t in N.values():
    if t.get('natural')=='tree': AG.append((x,z,0))
# --- cadde ekseni: iki gidis yolunun ortasi
CD=[y for y in Y if y['s']==0];pts=[q for y in CD for a,b in zip(y['p'],y['p'][1:]) for q in [(a[0]+(b[0]-a[0])*i/40,a[1]+(b[1]-a[1])*i/40) for i in range(40)]]
eks=[]
for z in range(-320,-1996,-12):
    l=sorted(q[0] for q in pts if abs(q[1]-z)<4)
    if l and l[-1]-l[0]>5: eks.append(((l[0]+l[-1])/2,z,(l[-1]-l[0])/2))
print('eksen',len(eks),eks[0],eks[-1],'yari aralik',np.mean([e[2] for e in eks]))
# --- lambalar: x,z,yon,tur (0 cadde, 1 ana yol, 2 sokak)
LB=[]
for i,(x,z,_) in enumerate(eks):
    if i%3==1: LB.append((x,z,0))
    elif 1: AG.append((x,z,3))
for yi,y in enumerate(Y):
    if y['s'] in(0,6,7,8): continue
    ar={1:38,2:34,3:36,4:48,5:80}[y['s']];u=ar*(random if yi<ESY else R2).random();k=0;p=y['p']
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b)
        while u<L:
            s=1 if y['s']>3 or k%2 else -1;o=y['g']/2+1;LB.append((a[0]+(b[0]-a[0])*u/L-(b[1]-a[1])/L*o*s,a[1]+(b[1]-a[1])*u/L+(b[0]-a[0])/L*o*s,1 if y['s']<3 else 2));u+=ar;k+=1
        u-=L
LB=[l for l in LB if ic(l)]
# --- araclarin yollari: uc uca eklenen ana yollar
uc=collections.defaultdict(list);ana=[y for y in Y if y['s']<=3 and y['g']>6.5]
for y in ana:
    uc[y['a']].append((y,1))
    if not y['ow']: uc[y['b']].append((y,-1))
YOL=[];kul=set()
for y in sorted(ana,key=lambda y:y['s']):
    if id(y) in kul: continue
    kul.add(id(y));p=list(y['p']);son=y['b'];iki=not y['ow']
    while len(p)<230:
        en=None;dx,dz=p[-1][0]-p[-2][0],p[-1][1]-p[-2][1];L=math.hypot(dx,dz) or 1
        for q,yn in uc[son]:
            if id(q) in kul: continue
            r=q['p'] if yn>0 else q['p'][::-1];ex,ez=r[1][0]-r[0][0],r[1][1]-r[0][1];c=(dx*ex+dz*ez)/L/(math.hypot(ex,ez) or 1)
            if c>.6 and(en is None or c>en[0]): en=(c,q,r,yn)
        if not en: break
        kul.add(id(en[1]));p+=en[2][1:];son=en[1]['b'] if en[3]>0 else en[1]['a'];iki=iki and not en[1]['ow']
    p=dp(p,.8);L=sum(math.dist(a,b) for a,b in zip(p,p[1:]))
    if L>420: YOL.append((p[:250],iki,L))
print('arac yolu',len(YOL),round(sum(y[2] for y in YOL)))
yn=[];ys=[];yg=[];yp=[]
for y in Y:
    p=dp(y['p'],.5)
    if not all(ic(q) for q in p): continue
    for i in range(0,len(p)-1,249): q=p[i:i+250];yn.append(len(q));ys.append(y['s']);yg.append(round(y['g']*10));yp+=q
GU=max((y['p'] for y in Y if y['s']==7),key=len);GU=GU if GU[0][1]>GU[-1][1] else GU[::-1]
RC=[q for q in RI[::4] if X0-200<q[0]<X1 and Z0-200<q[1]<Z1+200]
for i in range(1,14):
    L=[0]
    for a,b in zip(GU,GU[1:]): L.append(L[-1]+math.dist(a,b))
    u=L[-1]*i/14
    for a,b,l in zip(GU,GU[1:],L):
        if l<=u<l+math.dist(a,b): t=(u-l)/math.dist(a,b);AG.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,3))
print('gulistan',GU,'cay',len(RC),RC[:2],RC[-2:])
# --- yaz
def dl(p): a=np.round(np.array(p)*4).astype(np.int32);d=np.diff(a,axis=0,prepend=np.zeros((1,2),np.int32));return d.T.astype(np.int16)
AG=[a for a in AG if ic(a)];AG.sort(key=lambda a:(not es(a),a));LB.sort(key=lambda l:(l[2],not es(l),l[0]))
D={'H':np.round((H-taban)*20).astype(np.uint16),'bn':np.uint8(bn),'bh':np.uint16(bh),'bk':np.uint8(bk),'bp':dl(bp),'yn':np.uint8(yn),'ys':np.uint8(ys),'yg':np.uint8(yg),'yp':dl(yp),'gn':np.uint8(gn),'gc':np.uint8(gc),'gp':dl(gp),'ap':dl([a[:2] for a in AG]),'at':np.uint8([a[2] for a in AG]),'lp':dl([a[:2] for a in LB]),'lt':np.uint8([a[2] for a in LB]),'cn':np.uint8([len(y[0]) for y in YOL]),'ci':np.uint8([y[1] for y in YOL]),'cp':dl([q for y in YOL for q in y[0]]),'ex':dl([e[:2] for e in eks]),'gu':dl(GU),'ri':dl(RC)}
kafa={};g=b''
for k,a in D.items():
    if a.dtype==np.uint16 or a.dtype==np.int16: g+=b'\0'*(len(g)%2)
    kafa[k]=[len(g),int(a.size),{'uint8':0,'uint16':1,'int16':2}[a.dtype.name]];g+=a.tobytes()
j=json.dumps({'d':kafa,'x0':X0,'z0':Z0,'hc':HC,'nx':nx,'nz':nz,'taban':taban},separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4)
z=gzip.compress(len(j).to_bytes(4,'little')+j+g,9,mtime=0);open(OUT,'wb').write(z);print('dosya',len(z),'agac',len(AG),'lamba',collections.Counter(l[2] for l in LB),'yol',len(yn),'nokta',len(bp),len(yp))

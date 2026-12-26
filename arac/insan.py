# Kalabalik icin iki sade insan: ceketli adam, uzun etekli kadin. Cikti: varlik/insan.bin ve src/insan_bil.js
import numpy as np, json, os, re
kaynak=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'atli.py')).read()
exec(kaynak[:kaynak.index("S=[]\n")])  # ortak SDF araclari
def adam():
    P=[]; C=lambda a,b,ra,rb,y=.04:P.append(('kok',lambda p:koni(p,a,b,ra,rb),y)); Ee=lambda c,r,ac=0,y=.04:P.append(('kok',lambda p:elips(p,c,r,ac),y))
    for x in(1,-1):
        C((.09*x,.90,0),(.10*x,.48,.015),.088,.062); C((.10*x,.48,.015),(.105*x,.10,-.01),.060,.046); C((.105*x,.05,-.03),(.115*x,.035,.10),.045,.036,.02)
        C((.19*x,1.40,-.01),(.245*x,1.13,-.03),.060,.050); C((.245*x,1.13,-.03),(.235*x,.90,.06),.046,.034); Ee((.232*x,.83,.075),(.028,.055,.035),0,.015)
    Ee((0,1.0,0),(.165,.15,.115)); Ee((0,1.22,0),(.180,.24,.115)); C((-.15,1.40,-.01),(.15,1.40,-.01),.066,.066); C((0,1.44,0),(0,1.54,.015),.05,.046,.02); Ee((0,1.635,.02),(.072,.102,.088),0,.02); Ee((0,1.675,.0),(.080,.078,.094),0,.01); Ee((0,1.60,.105),(.014,.02,.02),0,.015); return P
def kadin():
    P=[]; C=lambda a,b,ra,rb,y=.05:P.append(('kok',lambda p:koni(p,a,b,ra,rb),y)); Ee=lambda c,r,ac=0,y=.05:P.append(('kok',lambda p:elips(p,c,r,ac),y))
    for x in(1,-1): C((.08*x,.92,0),(.12*x,.10,.0),.12,.15,.09); C((.165*x,1.33,-.01),(.225*x,1.09,-.01),.056,.050); C((.225*x,1.09,-.01),(.11*x,1.02,.15),.046,.034); C((.09*x,.04,.05),(.095*x,.03,.14),.04,.032,.02)
    Ee((0,.12,0),(.25,.12,.21),0,.08); Ee((0,1.02,0),(.155,.13,.115)); Ee((0,1.20,.01),(.150,.20,.115)); C((-.13,1.335,-.01),(.13,1.335,-.01),.058,.058); C((0,1.36,0),(0,1.46,.01),.05,.05,.03); Ee((0,1.555,.02),(.070,.098,.085),0,.02); Ee((0,1.575,-.015),(.090,.108,.098),0,.02); Ee((0,1.38,-.03),(.13,.10,.115),0,.04); return P
kok=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); ham=b''; bil={}
def ekle(a):
    global ham
    while len(ham)%4: ham+=b'\0'
    b=len(ham); ham+=a.tobytes(); return b
for ad,P in(('adam',adam()),('kadin',kadin())):
    v,t=ag(P,(-.36,-.03,-.30),(.36,1.80,.30),.016); v,t=sadelestir(v,t,.10); n=normal(v,t); o=ao(P,v,n); y,z,x=v[:,1],v[:,2],v[:,0]
    # maske: 0 ust giysi, 1 alt giysi, 2 ten, 3 sac ya da ortu, 4 ayakkabi
    m=np.zeros(len(v)); 
    if ad=='adam': m[y<.93]=1; m[y<.085]=4; m[(y>1.47)]=2; m[(y>1.63)&((z<.06)|(y>1.70))]=3; m[(y<.875)&(np.abs(x)>.19)&(y>.75)]=2
    else: m[y<.98]=1; m[y<.05]=4; m[y>1.34]=3; m[(y>1.47)&(y<1.635)&(z>.062)&(np.abs(x)<.062)]=2; m[(z>.125)&(y>.97)&(y<1.08)&(np.abs(x)<.13)]=2
    bil[ad]=dict(n=len(v),t=int(t.size),p=ekle((v*8000).round().astype(np.int16)),nr=ekle((n*127).round().astype(np.int8)),m=ekle(np.stack([m*40,np.clip(o,0,1)*255],1).round().astype(np.uint8)),ix=ekle(t.astype(np.uint16))); print(ad,len(v),len(t))
open(kok+'/varlik/insan.bin','wb').write(ham); open(kok+'/src/insan_bil.js','w').write('// arac/insan.py uretir\nexport const INSAN = '+json.dumps(bil)+';\n'); print(len(ham)//1024,'KB')

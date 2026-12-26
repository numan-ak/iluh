# Yanki insanlari: yumusak hacimlerden (SDF) iskeletli bes sade figur ve tasidiklari esyalar. Cikti: varlik/yanki.bin ve src/yanki_bil.js
import numpy as np, json, os
kaynak=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'atli.py')).read()
exec(kaynak[:kaynak.index("S=[]\n")])
# x sol, y yukari, z ileri. Kollar 25 derece acik durusta.
KEM=[('kok',None,(0,.95,0)),('bel','kok',(0,1.06,0)),('gog','bel',(0,1.26,0)),('bas','gog',(0,1.49,.005)),
 ('kolL','gog',(.18,1.395,0)),('onL','kolL',(.30,1.145,0)),('kolR','gog',(-.18,1.395,0)),('onR','kolR',(-.30,1.145,0)),
 ('uyL','kok',(.09,.92,0)),('blL','uyL',(.10,.49,.01)),('uyR','kok',(-.09,.92,0)),('blR','uyR',(-.10,.49,.01))]
AD=[k[0] for k in KEM]; J={k[0]:V(*k[2]) for k in KEM}; EL={1:V(.405,.915,.02),-1:V(-.405,.915,.02)}
def govde(etek=0,salvar=0,yelek=0,gen=1.,bas=1.,ortu=0,sarik=0,kasket=0,baret=0,sakal=0):
    P=[]; C=lambda k,a,b,ra,rb,y=.035:P.append((k,lambda p:koni(p,a,b,ra,rb),y)); E=lambda k,c,r,ac=0,y=.035:P.append((k,lambda p:elips(p,c,r,ac),y)); g=gen
    E('kok',(0,.965,0),(.150*g,.125,.110*g)); E('bel',(0,1.11,.004),(.140*g,.13,.098*g)); E('gog',(0,1.285,.0),(.172*g,.155,.108*g)); C('gog',(-.135*g,1.395,-.004),(.135*g,1.395,-.004),.056,.056); C('gog',(0,1.42,-.005),(0,1.50,.008),.048,.043,.02)
    for x in(1,-1):
        s='L' if x>0 else 'R'; j=lambda k:J[k+s]; e=EL[x]
        C('kol'+s,j('kol'),j('on'),.057,.045); C('on'+s,j('on'),e,.045,.032); E('on'+s,e+V(.022*x,-.052,.008),(.030,.052,.024),0,.014); C('on'+s,e+V(.0*x,-.02,.02),e+V(.002*x,-.055,.045),.012,.010,.008)
        if etek:
            C('uy'+s,(.075*x,.93,0),(.10*x,.50,.005),.118,.142,.08); C('bl'+s,(.10*x,.50,.005),(.115*x,.10,.0),.142,.158,.08); C('bl'+s,(.09*x,.035,.04),(.095*x,.03,.13),.036,.030,.02)
        else:
            C('uy'+s,j('uy'),j('bl'),.086+.030*salvar,.060+.034*salvar,.05); C('bl'+s,j('bl'),(.105*x,.11,-.012),.058+.032*salvar,.040+.012*salvar,.04); C('bl'+s,(.107*x,.05,-.035),(.118*x,.034,.105),.044,.035,.02)
    if etek: E('kok',(0,.80,0),(.185,.22,.150),0,.07)
    if salvar: E('kok',(0,.86,-.005),(.150,.14,.118),0,.06)
    if yelek: E('bel',(0,1.08,0),(.166,.15,.120),0,.02); E('gog',(0,1.27,0),(.186,.17,.119),0,.02)
    h=1.585; b=bas; E('bas',(0,h,.018),(.070*b,.098*b,.086*b),0,.018); E('bas',(0,h+.030,-.008),(.077*b,.078*b,.090*b),0,.012); E('bas',(0,h-.018,.102*b),(.012,.019,.018),0,.012); E('bas',(0,h-.066,.066*b),(.036,.028,.030),0,.02)
    if sakal: E('bas',(0,h-.075,.062),(.050,.055,.040),0,.02)
    if ortu: E('bas',(0,h+.012,-.018),(.091,.108,.100),0,.014); E('bas',(0,h-.112,-.022),(.090,.085,.085),0,.04); E('gog',(0,1.375,-.015),(.165,.085,.115),0,.05); C('gog',(.03,1.38,-.10),(.02,1.20,-.115),.07,.05,.04)
    if sarik:
        for a in np.linspace(0,6.283,10)[:-1]: C('bas',(.083*np.cos(a),h+.052+.013*np.sin(a*2),-.004+.094*np.sin(a)),(.083*np.cos(a+.8),h+.076+.013*np.sin(a*2+2),-.004+.094*np.sin(a+.8)),.027,.024,.010)
        C('gog',(-.10,1.43,.03),(.10,1.43,.03),.050,.050,.04); C('gog',(.06,1.42,.07),(.075,1.24,.115),.036,.024,.02)
    if kasket: E('bas',(0,h+.072,-.010),(.095,.036,.106),-.12,.008); E('bas',(0,h+.052,.098),(.062,.011,.045),.12,.008)
    if baret: E('bas',(0,h+.052,-.004),(.099,.080,.112),0,.006); E('bas',(0,h+.036,.030),(.108,.011,.145),0,.006)
    return P
TIP={'yasli':dict(salvar=1,yelek=1,sarik=1,sakal=1,gen=1.03),'genc':dict(yelek=1,kasket=1,gen=.98),'kadin':dict(etek=1,ortu=1,gen=.93),'cocuk':dict(gen=1.02,bas=1.30),'isci':dict(baret=1,gen=1.06,yelek=1)}
# esyalar: 1 bavul (sag el), 2 sepet (sol el), 3 bohca (sirt), 4 mum (sag el)
def esya(k):
    P=[]; C=lambda k,a,b,ra,rb,y=.01:P.append((k,lambda p:koni(p,a,b,ra,rb),y)); E=lambda k,c,r,ac=0,y=.01:P.append((k,lambda p:elips(p,c,r,ac),y)); q=EL[-1]+V(-.02,-.09,.01); w=EL[1]+V(.02,-.09,.01)
    def kutu(k,c,b,r): P.append((k,lambda p:np.linalg.norm(np.maximum(np.abs(p-np.asarray(c))-np.asarray(b)+r,0),axis=-1)-r,.01))
    if k==1: kutu('onR',q+V(0,-.22,0),(.065,.155,.225),.025); C('onR',q+V(0,-.02,-.05),q+V(0,-.02,.05),.012,.012); C('onR',q+V(0,-.02,-.05),q+V(0,-.07,-.06),.011,.011); C('onR',q+V(0,-.02,.05),q+V(0,-.07,.06),.011,.011)
    if k==2:
        P.append(('onL',lambda p:np.maximum(koni(p,w+V(0,-.24,0),w+V(0,-.12,0),.10,.155),p[...,1]-(w[1]-.13)),.01)); [E('onL',w+V(.07*np.cos(a),-.115,.07*np.sin(a)),(.042,.042,.042)) for a in(0,1.6,3.1,4.7)]; E('onL',w+V(0,-.095,0),(.045,.045,.045)); [C('onL',w+V(.115*np.cos(a),-.15+.14*np.sin(a),0),w+V(.115*np.cos(a+.53),-.15+.14*np.sin(a+.53),0),.010,.010) for a in np.linspace(0,2.62,6)]
    if k==3: E('gog',(0,1.27,-.27),(.24,.22,.17),0,.02); E('gog',(.05,1.50,-.24),(.07,.05,.05),0,.03); C('gog',(.05,1.47,-.20),(.13,1.44,.03),.025,.022,.02); C('gog',(.13,1.44,.03),(-.02,1.27,.115),.022,.018,.02)
    if k==4: C('onR',q+V(.0,.02,-.02),q+V(0,.02,.15),.014,.012); E('onR',q+V(0,.02,.195),(.014,.014,.036))
    return P
kok=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); ham=b''; bil={}
def ekle(a):
    global ham
    while len(ham)%4: ham+=b'\0'
    b=len(ham); ham+=a.tobytes(); return b
for ad,ay in TIP.items():
    P=govde(**ay); v,t=ag(P,(-.52,-.03,-.24),(.52,1.76,.26),.0125); v,t=sadelestir(v,t,.062); n=normal(v,t); i,w=agirlik(P,v,.05 if not ay.get('etek') else .09); o=ao(P,v,n); x,y,z=v.T; ko=np.abs(x)>.20
    # maske: 0 ust, 1 alt, 2 ten, 3 bas ortusu, 4 ayakkabi, 5 yelek
    m=np.zeros(len(v)); m[(y<.96)&~(ko&(y>.80))]=1; m[y<.075]=4; m[(y>1.46)]=2; m[(np.abs(x)>.375)&(y<.95)&(y>.78)]=2
    if ay.get('yelek'): m[(y>.96)&(y<1.43)&(np.abs(x)<.172)]=5
    m[(y>1.60)&((z<.045)|(y>1.655))]=3
    if ay.get('ortu'): m[(y>1.30)&(np.abs(x)<.19)]=3; m[(y>1.49)&(y<1.645)&(z>.055)&(np.abs(x)<.058)]=2
    if ay.get('sarik'): m[(y>1.605)|((y>1.36)&(y<1.475)&(np.abs(x)<.14))]=3; m[(y>1.475)&(y<1.545)&(z>.045)]=4
    if ay.get('baret'): m[y>1.612]=3
    if ay.get('kasket'): m[y>1.628]=3
    Vt=[v];Nt=[n];Mt=[m];Ot=[o];It=[i];Wt=[w];Tt=[t];Et=[np.zeros(len(v))]; b=len(v)
    for k in(1,2,3,4):
        if ad=='cocuk' and k in(1,3): continue
        Q=esya(k); ak=AD.index(Q[0][0]); c={1:(-.52,.34,-.26,-.30,.86,.30),2:(.22,.54,-.22,.62,.90,.22),3:(-.28,1.0,-.48,.28,1.58,.16),4:(-.48,.78,-.05,-.36,.92,.28)}[k]; e,q=ag(Q,c[:3],c[3:],.011 if k!=4 else .006); e,q=sadelestir(e,q,.055); en=normal(e,q); Vt.append(e);Nt.append(en);Mt.append(np.full(len(e),6.) if k!=2 else np.where(e[:,1]>.79,7.,6.) if False else np.where((e[:,1]>EL[1][1]-.215)&(np.hypot(e[:,0]-EL[1][0]-.02,e[:,2]-.03)<.115)&(e[:,1]<EL[1][1]-.13),7.,6.)); 
        if k==4: Mt[-1]=np.where(e[:,2]>EL[-1][2]+.162,8.,6.)
        Ot.append(np.ones(len(e))); I=np.zeros((len(e),4),int); I[:,0]=ak; W=np.zeros((len(e),4)); W[:,0]=1; It.append(I);Wt.append(W);Tt.append(q+b);Et.append(np.full(len(e),k)); b+=len(e)
    v,n,m,o,i,w,t,e=[np.concatenate(a) for a in(Vt,Nt,Mt,Ot,It,Wt,Tt,Et)]; w=w/w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
    bil[ad]=dict(n=len(v),t=int(t.size),p=ekle((v*8000).round().astype(np.int16)),nr=ekle((n*127).round().astype(np.int8)),m=ekle(np.stack([m*25,np.clip(o,0,1)*255,e*50],1).round().astype(np.uint8)),i=ekle(i[:,:4].astype(np.uint8)),w=ekle(w8[:,:4].astype(np.uint8)),ix=ekle(t.astype(np.uint16))); print(ad,len(v),len(t))
open(kok+'/varlik/yanki.bin','wb').write(ham); open(kok+'/src/yanki_bil.js','w').write('// arac/yanki.py uretir\nexport const KEM = '+json.dumps([[AD.index(b) if b else -1,*c] for a,b,c in KEM])+';\nexport const FIG = '+json.dumps(bil)+';\n'); print(len(ham)//1024,'KB')

# Uzak kalabalik icin insan govdelerini sadelestirir: varlik/yanki.bin -> varlik/kalabalik.bin + src/kalabalik_bil.js
import json,re,numpy as np,fast_simplification as fs
from scipy.spatial import cKDTree
import os;K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=open(K+'/src/yanki_bil.js').read();i=s.index('FIG =')+5;FIG=json.loads(s[i:s.index('};',i)+1]);ham=open(K+'/varlik/yanki.bin','rb').read()
out=bytearray();bil={}
for t in ['yasli','genc','kadin','cocuk','isci']:
    f=FIG[t+'_u'];n=f['n'];al=lambda o,k,d:np.frombuffer(ham,d,n*k,o).reshape(n,k)
    p=al(f['p'],3,np.int16)/8000.;nr=al(f['nr'],3,np.int8).astype(float);m=al(f['m'],4,np.uint8);bi=al(f['i'],4,np.uint8);w=al(f['w'],4,np.uint8);ix=np.frombuffer(ham,np.uint16,f['t'],f['ix']).reshape(-1,3).astype(int)
    es=m[:,2]/50.;ix=ix[(es[ix]<.5).all(1)] # elde tasinan esya cizilmez
    u,ters=np.unique(np.round(p,4),axis=0,return_inverse=True);ters=ters.ravel();q=ters[ix];q=q[(q[:,0]!=q[:,1])&(q[:,1]!=q[:,2])&(q[:,0]!=q[:,2])]
    pv,pf=fs.simplify(u.astype(np.float32),q.astype(np.int32),target_count=640,agg=4)
    pv=pv.astype(float);fn=np.cross(pv[pf[:,1]]-pv[pf[:,0]],pv[pf[:,2]]-pv[pf[:,0]]);vn=np.zeros_like(pv)
    for a in range(3):np.add.at(vn,pf[:,a],fn)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
    kull=np.unique(ix);tr=cKDTree(p[kull]);_,j=tr.query(pv);j=kull[j]
    o={'n':len(pv),'t':len(pf)*3}
    for ad,a in [('p',np.round(pv*8000).astype(np.int16)),('m',m[j]),('i',bi[j]),('w',w[j]),('ix',pf.astype(np.uint16)),('nr',np.round(vn*127).astype(np.int8))]:
        while len(out)%4:out.append(0)
        o[ad]=len(out);out+=a.tobytes()
    bil[t]=o;print(t,len(pv),len(pf))
open(K+'/varlik/kalabalik.bin','wb').write(out);open(K+'/src/kalabalik_bil.js','w').write('// arac/kalabalik.py uretir\nexport const KFIG = '+json.dumps(bil)+';\n');print(len(out))

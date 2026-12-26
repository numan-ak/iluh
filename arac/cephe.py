# Batman apartmanlarinin cephe parcalari: pencere, balkon, panjur, klima, dukkan vitrini.
# Blender'da gercek hacimlerle kurulur, gokyuzu isigiyla pisirilir. Cikti: varlik/cephe_c.webp, cephe_n.webp (renk+boya maskesi ayri dosya)
#   python3 arac/cephe.py <gecici klasor>
import bpy,sys,os,math,random
import numpy as np
TMP=sys.argv[1];os.makedirs(TMP,exist_ok=True);R=random.Random(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
# ad: (renk, boya, cam, ikincil)
MT={'duvar':((.86,.86,.86),1,0,0),'ikinci':((.86,.86,.86),0,0,1),'pvc':((.82,.82,.80),0,0,0),'cam':((.030,.038,.046),0,1,0),'perde':((.60,.57,.50),0,.55,0),'perde2':((.50,.36,.28),0,.55,0),'ic':((.10,.085,.07),0,0,0),'beton':((.52,.50,.47),0,0,0),
 'demir':((.10,.10,.11),0,0,0),'klima':((.74,.74,.70),0,0,0),'izgara':((.16,.16,.16),0,0,0),'panjur':((.66,.63,.56),0,0,0),'panjur2':((.42,.30,.20),0,0,0),'cam2':((.05,.075,.085),0,1,0),'alu':((.46,.47,.48),0,0,0),'ahsap':((.30,.17,.09),0,0,0),
 'k1':((.55,.08,.06),0,0,0),'k2':((.08,.18,.42),0,0,0),'k3':((.78,.72,.60),0,0,0),'k4':((.12,.34,.20),0,0,0),'k5':((.75,.50,.10),0,0,0),'yesil':((.10,.22,.06),0,0,0),'cicek':((.65,.10,.12),0,0,0),'canak':((.70,.70,.68),0,0,0),'boru':((.62,.61,.57),0,0,0),
 'tezgah':((.40,.26,.15),0,0,0),'raf':((.34,.33,.32),0,0,0),'zemin':((.40,.38,.35),0,0,0),'isik':((1,.93,.80),0,0,0),'kara':((.03,.03,.033),0,0,0)}
MAT={}
for k,(c,b,g,i) in MT.items():
    m=bpy.data.materials.new(k);m.use_nodes=True;n=m.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');d=n.nodes.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(*c,1)
    e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(b,g,i,1);n.links.new(d.outputs[0],o.inputs[0]);m['m']=1;MAT[k]=(m,d,e,o)
    if k=='isik': q=n.nodes.new('ShaderNodeEmission');q.inputs[0].default_value=(*c,1);q.inputs[1].default_value=1.6;n.links.new(q.outputs[0],o.inputs[0]);MAT[k]=(m,q,e,o)
G={}
def ham(k,v,f):
    a=G.setdefault(k,([],[]));b=len(a[0]);a[0].extend(v);a[1].extend([[i+b for i in q] for q in f])
def kutu(k,x0,x1,y0,y1,z0,z1): # x yatay, y yukari, z disari
    v=[(x,-z,y) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];ham(k,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
def sil(k,x,y,z,r,h,eks='y',n=14,r2=None):
    v=[];r2=r if r2 is None else r2
    for t,q in((0,r),(h,r2)):
        for i in range(n):
            a=i/n*math.tau;c,s=math.cos(a)*q,math.sin(a)*q;p=(x+c,y+t,z+s) if eks=='y' else (x+c,y+s,z+t) if eks=='z' else (x+t,y+c,z+s);v.append((p[0],-p[2],p[1]))
    ham(k,v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))])
W,H=3.2,3.05
class C: # hucre
    def __init__(s,i,w=W,h=H,D=1.7): s.x=(i%4)*(w+1)+0;s.y=-(i//4)*(h+1);s.w=w;s.h=h;s.D=D
    def k(s,m,x0,x1,y0,y1,z0,z1): kutu(m,s.x+x0,s.x+x1,s.y+y0,s.y+y1,z0,z1)
    def sl(s,m,x,y,z,r,h,e='y',n=14,r2=None): sil(m,s.x+x,s.y+y,z,r,h,e,n,r2)
    def duvar(s,del_): # bosluklu duvar: [x0,x1,y0,y1]
        xs=sorted({-.5,s.w+.5,*[a for d in del_ for a in d[:2]]});ys=sorted({-.5,s.h+.5,*[a for d in del_ for a in d[2:]]})
        for a,b in zip(xs,xs[1:]):
            for c,e in zip(ys,ys[1:]):
                mx,my=(a+b)/2,(c+e)/2
                if not any(d[0]<mx<d[1] and d[2]<my<d[3] for d in del_): s.k('duvar',a,b,c,e,-.30,0)
        s.k('ic',-.5,s.w+.5,-.5,s.h+.5,-2.6,-2.5)
    def pencere(s,x0,x1,y0,y1,z=-.17,n=2,perde=None,sill=True,pan=0,pk='panjur'):
        f=.055;s.k('pvc',x0,x1,y0,y0+f,z-.05,z+.03);s.k('pvc',x0,x1,y1-f,y1,z-.05,z+.03)
        for i in range(n+1): a=x0+(x1-x0-f)*i/n;s.k('pvc',a,a+f,y0,y1,z-.05,z+.034)
        for i in range(n):
            a=x0+(x1-x0-f)*i/n+f;b=x0+(x1-x0-f)*(i+1)/n
            if i%2==0: # acilir kanat
                for q in((a,b,y0+f,y0+f+.04),(a,b,y1-f-.04,y1-f),(a,a+.04,y0+f+.04,y1-f-.04),(b-.04,b,y0+f+.04,y1-f-.04)): s.k('pvc',*q,z-.03,z+.05)
        s.k('cam',x0,x1,y0,y1,z-.03,z-.02)
        if perde:
            m=26
            for a,b in perde:
                for j in range(m): u=a+(b-a)*j/m;s.k('perde' if R.random()<.99 else 'perde2',u,u+(b-a)/m*.92,y0+.05,y1-.04,z-.02,z-.016+.004*(j%2))
        if sill: s.k('beton',x0-.08,x1+.08,y0-.07,y0,-.2,.09)
        if pan:
            s.k('pvc',x0,x1,y1-.02,y1+.19,-.16,-.01);t=y1-(y1-y0)*pan;y=y1
            while y>t: s.k(pk,x0+.03,x1-.03,y-.045,y-.006,-.10,-.075);y-=.05
    def klima(s,x,y,z=.0):
        s.k('klima',x,x+.80,y,y+.56,z+.08,z+.36);s.sl('izgara',x+.29,y+.28,z+.361,.225,.006,'z',24)
        for r in range(6): s.sl('klima' if r%2 else 'izgara',x+.29,y+.28,z+.392-.004*r,.04+.035*r,.002,'z',24)
        for i in range(9): s.k('izgara',x+.58,x+.76,y+.10+i*.04,y+.112+i*.04,z+.36,z+.364)
        for a in(.1,.66): s.k('demir',x+a,x+a+.04,y-.05,y,z,z+.34)
        s.k('boru',x+.80,x+.84,y+.1,s.h+.5 if y>1.3 else y+1.2,z,z+.05)
    def balkon(s,x0,x1,tur,D=1.25):
        s.duvar([(x0,x1,.0,2.72)]);s.k('beton',x0,x1,-.14,.0,-1.4,.02);s.k('duvar',x0,x1,2.72,H+.1,-1.4,0)
        for a in((x0-.02,x0),(x1,x1+.02)): s.k('duvar',*a,0,2.72,-1.4,0)
        z=-1.35;s.k('duvar',x0,x1,0,2.72,z-.12,z-.06)
        w=x1-x0;a=x0+w*.10;s.pencere(a,a+.95,.03,2.2,z,1,[(a+.1,a+.4)],False);b=x0+w*.52;s.pencere(b,min(b+1.2,x1-.12),.95,2.2,z,2,[(b,b+.3)],True)
    def dem(s,x0,x1,z=0,y0=.02,y1=1.02,ad=.11):
        s.k('demir',x0,x1,y1-.05,y1,z-.03,z+.03);s.k('demir',x0,x1,y0+.06,y0+.09,z-.015,z+.015);n=int((x1-x0)/ad)
        for i in range(n+1): a=x0+(x1-x0-.016)*i/n;s.k('demir',a,a+.016,y0,y1,z-.008,z+.008)
# ---- 16 cephe hucresi
c=C(0);c.duvar([(.7,2.5,.92,2.35)]);c.pencere(.7,2.5,.92,2.35,n=2,perde=[(.76,1.25),(2.05,2.44)])
c=C(1);c.duvar([(.55,1.75,.92,2.35)]);c.pencere(.55,1.75,.92,2.35,n=2,perde=[(.6,1.0)]);c.klima(2.05,1.35)
c=C(2);c.duvar([(.7,2.5,.92,2.35)]);c.pencere(.7,2.5,.92,2.35,n=2,pan=.55,perde=[(.76,2.4)])
c=C(3);c.duvar([(.8,2.4,.12,2.35)]);c.pencere(.8,2.4,.12,2.35,n=2,perde=[(.86,1.5)],sill=False);c.dem(.72,2.48,.10,.12,1.05);c.k('beton',.7,2.5,.02,.12,-.2,.14)
c=C(4);c.balkon(.12,3.08,0);c.k('ikinci',.12,3.08,0,1.0,-.10,.0);c.k('beton',.08,3.12,1.0,1.06,-.14,.04);c.klima(2.15,1.9,-1.28)
c=C(5);c.balkon(.12,3.08,1);c.dem(.12,3.08,-.03)
for i,k in enumerate(['k1','k3','k2','k3','k5','k3']): c.k(k,.45+i*.38,.45+i*.38+.32,1.42-.1*(i%3),2.05,-.28,-.27)
c.k('demir',.15,3.05,2.05,2.06,-.28,-.27);c.k('k2',.4,.8,.0,.75,-.9,-.5)
c=C(6);c.duvar([(.12,3.08,.0,2.72)]);c.k('beton',.12,3.08,-.14,0,-1.4,.02);c.k('duvar',0,W,2.72,H+.1,-1.4,0);c.k('ikinci',.12,3.08,0,.95,-.12,-.02);c.pencere(.12,3.08,.95,2.72,-.06,4,[(.2,.8),(1.7,2.2)],False)
c=C(7);c.balkon(.12,3.08,0);c.k('ikinci',.12,3.08,0,.72,-.10,.0);c.dem(.12,3.08,-.05,.72,1.05,.5);c.sl('canak',2.5,1.55,.05,.36,.05,'z',22,.30);c.k('demir',2.49,2.52,1.0,1.55,0,.05)
for i in range(4): c.k('cicek' if i%2 else 'yesil',.3+i*.42,.62+i*.42,1.04,1.26,-.16,.12);c.k('ahsap',.28+i*.42,.64+i*.42,.86,1.06,-.02,.16)
c=C(8);c.duvar([(.5,1.05,1.55,2.3),(1.75,2.75,1.0,2.35)]);c.pencere(.5,1.05,1.55,2.3,n=1);c.pencere(1.75,2.75,1.0,2.35,n=2,perde=[(1.8,2.7)]);c.sl('boru',1.4,-.4,.07,.055,4)
c=C(9);c.duvar([]);c.klima(.5,1.45);c.klima(1.9,1.45)
c=C(10);c.duvar([(.35,2.85,.75,2.4)]);c.pencere(.35,2.85,.75,2.4,n=3,perde=[(.42,.95),(2.25,2.78)])
c=C(11);c.k('cam2',-.5,3.7,-.5,3.6,-.2,-.05)
for i in range(3): c.k('alu',-.03+i*1.6,.03+i*1.6,-.5,3.6,-.05,.05)
c.k('alu',-.5,3.7,-.03,.03,-.05,.04);c.k('alu',-.5,3.7,.86,.90,-.05,.02);c.k('kara',-.5,3.7,0,.86,-.06,-.045)
c=C(12);c.duvar([(1.15,2.05,-.6,3.7)]);c.k('cam2',1.15,2.05,-.6,3.7,-.2,-.15);[c.k('alu',1.15,2.05,y,y+.05,-.16,-.1) for y in(0,1.0,2.0,3.0)];c.k('alu',1.58,1.62,-.5,3.6,-.16,-.1)
c=C(13);c.duvar([(.7,2.5,.92,2.35)]);c.pencere(.7,2.5,.92,2.35,n=2,pan=1.0,pk='panjur')
c=C(14);c.duvar([])
c=C(15);c.balkon(.12,3.08,1);c.k('beton',.12,3.08,.98,1.05,-.12,.03)
for i in range(16): c.k('ikinci',.16+i*.184,.27+i*.184,0,.98,-.09,-.03)
c.klima(.3,1.75,-1.25)
def nesne():
    for o in list(bpy.data.objects):
        if o.type=='MESH': bpy.data.objects.remove(o)
    for k,(v,f) in G.items():
        m=bpy.data.meshes.new(k);m.from_pydata(v,[],f);m.materials.append(MAT[k][0]);S.collection.objects.link(bpy.data.objects.new(k,m))
    G.clear()
cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));S.collection.objects.link(cam);S.camera=cam;cam.data.type='ORTHO'
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree;N.nodes.clear();o=N.nodes.new('ShaderNodeOutputWorld');b=N.nodes.new('ShaderNodeBackground');tc=N.nodes.new('ShaderNodeTexCoord');sp=N.nodes.new('ShaderNodeSeparateXYZ');rp=N.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.40;rp.color_ramp.elements[0].color=(.50,.47,.43,1);rp.color_ramp.elements[1].position=.62;rp.color_ramp.elements[1].color=(1.45,1.5,1.58,1)
mp=N.nodes.new('ShaderNodeMapRange');mp.inputs[1].default_value=-1;N.links.new(tc.outputs['Generated'],sp.inputs[0]);N.links.new(sp.outputs[2],mp.inputs[0]);N.links.new(mp.outputs[0],rp.inputs[0]);N.links.new(rp.outputs[0],b.inputs[0]);N.links.new(b.outputs[0],o.inputs[0])
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=True;S.view_settings.view_transform='Raw';S.render.image_settings.file_format='PNG';S.render.image_settings.color_depth='16';S.cycles.max_bounces=3;S.render.film_transparent=False
S.view_layers[0].use_pass_normal=True
def cek(ad,i,cw,ch,px):
    cam.location=((i%4)*(cw+1)+cw/2,-20,-(i//4)*(ch+1)+ch/2);cam.rotation_euler=(math.pi/2,0,0);cam.data.ortho_scale=max(cw,ch);S.render.resolution_x=px;S.render.resolution_y=int(round(px*ch/cw));S.render.pixel_aspect_x=1
    if ch/cw>1: cam.data.ortho_scale=ch
    S.render.filepath=f'{TMP}/{ad}_{i:02d}.png';bpy.ops.render.render(write_still=True)
def al(ad,n,cw,ch,px,sec=None):
    for i in (sec or range(n)):
        S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.max_bounces=3
        for m,d,e,o in MAT.values(): m.node_tree.links.new(d.outputs[0],o.inputs[0])
        w.node_tree.nodes['Background'].inputs[1].default_value=1
        cek(ad+'_c',i,cw,ch,px)
        S.cycles.samples=16;S.cycles.use_denoising=False;S.cycles.max_bounces=0
        for m,d,e,o in MAT.values(): m.node_tree.links.new(e.outputs[0],o.inputs[0])
        cek(ad+'_m',i,cw,ch,px)
        # derinlik: disari dogru konum (-1.5 .. +.5)
        for m,d,e,o in MAT.values():
            t=m.node_tree
            if not t.nodes.get('gn'):
                x=t.nodes.new('ShaderNodeNewGeometry');x.name='gn';p=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(x.outputs['Position'],p.inputs[0]);r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=1.5;r.inputs[2].default_value=-.5;t.links.new(p.outputs[1],r.inputs[0]);q=t.nodes.new('ShaderNodeEmission');q.name='ne';t.links.new(r.outputs[0],q.inputs[0])
            t.links.new(t.nodes['ne'].outputs[0],o.inputs[0])
        cek(ad+'_n',i,cw,ch,px)
hangi=sys.argv[2] if len(sys.argv)>2 else 'hd';sec=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
if 'h' in hangi: nesne();al('h',16,W,H,512,sec)
G.clear()
# ---- 12 dukkan: 5.2 x 4.15 metre. Tabela bandi 2.95 - 3.95 (ikincil maske), yazisi oyunda basilir
DW,DH=5.2,4.15;KR=['k1','k2','k3','k4','k5','ikinci2']
MT2=[(.80,.78,.74),(.62,.10,.10),(.10,.30,.50),(.85,.62,.20),(.25,.45,.22),(.75,.45,.50),(.20,.20,.24),(.60,.40,.25),(.90,.88,.84),(.35,.12,.30)]
for j,c in enumerate(MT2):
    m=bpy.data.materials.new('u%d'%j);m.use_nodes=True;n=m.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');d=n.nodes.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(*c,1);e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(0,0,0,1);n.links.new(d.outputs[0],o.inputs[0]);MAT['u%d'%j]=(m,d,e,o)
class D(C):
    def __init__(s,i): super().__init__(i,DW,DH)
    def kasa(s,x0=.32,x1=4.88,ust=2.85,cam=True,kapi=None,der=-3.2,duv='u8'):
        s.duvar([(x0,x1,0,ust)]);s.k('beton',-.5,x0,-.5,2.93,0,.05);s.k('beton',x1,DW+.5,-.5,2.93,0,.05)
        s.k('zemin',x0,x1,-.5,0,der,.2);s.k(duv,x0,x1,0,ust+.4,der-.1,der);s.k(duv,x0-.1,x0,0,ust+.4,der,-.3);s.k(duv,x1,x1+.1,0,ust+.4,der,-.3);s.k('u8',x0,x1,ust+.3,ust+.4,der,-.3)
        for a in(.25,.62): s.k('isik',x0+(x1-x0)*a,x0+(x1-x0)*a+.6,ust+.27,ust+.3,-2.6,-.7)
        s.k('ikinci',.06,DW-.06,2.96,3.94,-.05,.13);s.k('alu',.03,DW-.03,2.93,2.97,-.05,.16);s.k('alu',.03,DW-.03,3.93,3.97,-.05,.16);s.k('duvar',-.5,DW+.5,3.97,DH+.5,-.3,0)
        if cam:
            for a in(x0,(x0+x1)/2,x1-.05)+((kapi,kapi+.95) if kapi else ()): s.k('alu',a,a+.05,0,ust,-.22,-.15)
            s.k('alu',x0,x1,ust-.06,ust,-.22,-.153);s.k('alu',x0,x1,0,.08,-.22,-.153);s.k('alu',x0,x1,2.15,2.19,-.21,-.155)
            if kapi: s.k('alu',kapi+.82,kapi+.86,.95,1.35,-.15,-.10)
    def raf(s,x0,x1,z,kat=5,y=.15,ust=2.3,r=None):
        s.k('raf',x0,x1,0,ust,z-.42,z-.38)
        for k in range(kat):
            Y=y+k*(ust-y)/kat;s.k('raf',x0,x1,Y,Y+.03,z-.4,z);a=x0+.03
            while a<x1-.1: w=R.uniform(.07,.22);h=R.uniform(.12,(ust-y)/kat*.8);s.k('u%d'%(r[R.randrange(len(r))] if r else R.randrange(10)),a,min(a+w*.93,x1),Y+.03,Y+.03+h,z-.3,z-.04);a+=w
    def manken(s,x,z,k,b='k3'):
        for a in(-.09,.09): s.sl(b,x+a,.12,z,.065,.8,'y',10,.09)
        s.sl(k,x,.88,z,.15,.62,'y',12,.21);s.sl(k,x,.55,z,.22,.4,'y',12,.15);[s.sl(k,x+q*.25,.92,z,.05,.55,'y',8) for q in(-1,1)];s.sl('u8',x,1.5,z,.05,.12,'y',8);s.sl('u8',x,1.6,z,.095,.24,'y',12,.08);s.sl('raf',x,.08,z,.25,.04)
d=D(0);d.kasa(kapi=3.7);[d.manken(.85+i*.72,-.75,k,b) for i,(k,b) in enumerate([('u1','u6'),('u2','u8'),('u5','u6'),('u3','u6')])];d.raf(.5,4.7,-2.9,4)
d=D(1);d.kasa(cam=False,duv='u7');d.raf(.5,4.7,-2.6,6)
for i in range(6):
    for j in range(3):
        x=.4+i*.74;y=.25+j*.30;z=.15-j*.42;d.k('ahsap',x,x+.70,y,y+.20,z-.40,z);c=['u3','u4','u7','k1','u9','k5'][(i*2+j)%6]
        for q in range(26): d.sl(c,x+.06+R.random()*.58,y+.17,z-.05-R.random()*.3,.045,.06,'y',7,.02)
d.k('u4',.1,5.1,2.72,2.78,-.1,1.0)
d=D(2);d.kasa(kapi=2.2);d.raf(.45,4.75,-1.9,6,r=[8,8,0,2,5]);d.k('u8',2.9,4.7,0,1.05,-1.3,-.9);d.k('k1',.6,1.5,1.1,1.35,-.33,-.30);d.k('k1',.93,1.17,.85,1.6,-.33,-.30)
d=D(3);d.kasa(kapi=3.7,duv='u6')
for k in range(4):
    d.k('u6',.4,3.6,.35+k*.36,.38+k*.36,-1.1+.0,-.35)
    for i in range(22): d.sl('k5',.5+i*.142,.40+k*.36,-.5,.035,.12+.07*R.random(),'y',8,.05)
d=D(4);d.kasa(kapi=None,duv='u8');d.k('alu',.5,3.2,0,1.05,-.75,-.3);d.sl('alu',1.0,1.05,-.9,.03,1.6);d.sl('u7',1.0,1.25,-.9,.14,1.05,'y',14,.24);d.k('u1',.6,1.4,1.05,2.5,-1.3,-1.2);[d.k('u%d'%c,1.6+i*.28,1.84+i*.28,1.05,1.18,-.7,-.4) for i,c in enumerate([4,1,3,8,4])];[d.k('ahsap',3.5,4.6,.70,.75,-1.0-q,-.6-q) for q in(0,1.1)]
d=D(5);d.kasa(cam=False)
for q in range(57): y=.02+q*.05;d.k('alu' if q%2 else 'klima',.32,4.88,y,y+.05,-.15,-.13+.02*(q%2))
d.k('demir',2.4,2.8,.15,.2,-.12,-.07)
d=D(6);d.kasa(kapi=.8,duv='u6');d.raf(2.1,4.7,-.9,5,r=[6,6,2,8]);d.k('u2',.5,4.7,2.3,2.7,-1.2,-1.1)
d=D(7);d.kasa(cam=False,duv='u7');d.k('ahsap',.5,2.4,0,1.1,-1.9,-1.4)
for x in(1.0,2.6,4.1):
    d.k('ahsap',x-.35,x+.35,.70,.74,-.9,-.2);d.sl('demir',x,0,-.55,.03,.7)
    for q in(-1,1): d.k('ahsap',x+q*.62-.18,x+q*.62+.18,.42,.46,-.75,-.38);d.k('ahsap',x+q*.78-.02,x+q*.78+.02,.0,.85,-.75,-.38)
d=D(8);d.kasa(kapi=3.7,duv='u8');[(d.k('cam2',.7+i*1.15,1.5+i*1.15,1.0,2.1,-2.9,-2.85),d.k('u6',.85+i*1.15,1.4+i*1.15,.5,.65,-2.0,-1.5),d.k('u6',.85+i*1.15,1.4+i*1.15,.6,1.4,-1.55,-1.45)) for i in range(3)]
d=D(9);d.kasa(kapi=3.7,duv='u7')
for k in range(4):
    d.k('ahsap',.4,3.6,.5+k*.42,.53+k*.42,-1.0,-.4)
    for i in range(15): d.sl('u7' if i%3 else 'k5',.5+i*.21,.60+k*.42,-.75,.075,.17,'x',9)
d=D(10);d.kasa(kapi=3.7,duv='u2');d.k('u2',.4,1.5,0,2.2,-.28,-.12);d.k('cam2',.7,1.2,1.15,1.5,-.12,-.11);d.k('alu',.7,1.2,.85,1.0,-.2,-.04);d.raf(2.0,3.5,-2.6,3)
d=D(11);d.duvar([(1.9,3.3,0,2.5)]);d.k('beton',-.5,1.9,-.5,2.93,0,.03);d.k('beton',3.3,5.7,-.5,2.93,0,.03);d.k('demir',1.9,3.3,0,2.5,-.25,-.2);d.k('cam2',2.0,2.55,.9,2.4,-.2,-.19);d.k('cam2',2.65,3.2,.9,2.4,-.2,-.19);d.k('beton',1.7,3.5,2.55,2.68,0,.8);d.k('ikinci',.06,DW-.06,2.96,3.94,-.05,.02);d.k('alu',3.6,3.85,1.2,1.75,.03,.05)
if 'd' in hangi: nesne();al('d',12,DW,DH,512,sec)

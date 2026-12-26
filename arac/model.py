# Blender modelleri: yarasa, at ve binici, puhu, leylek, minare, turbe, kopru, sarkit. Cikti: varlik/modeller.glb
import bpy, bmesh, math, os, random
from mathutils import Vector, noise
random.seed(72); D=bpy.data; C=bpy.context; pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
def aktif(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; return o
def nesne(ad,bm):
    m=D.meshes.new(ad); bm.to_mesh(m); bm.free(); o=D.objects.new(ad,m); C.collection.objects.link(o); return o
def uygula(o):
    aktif(o); bpy.ops.object.convert(target='MESH'); return C.view_layer.objects.active
def birles(l,ad):
    aktif(l[0]); [x.select_set(True) for x in l]; bpy.ops.object.join(); o=C.view_layer.objects.active; o.name=ad; return o
def meta(ad,top,coz=.02,esik=.35):
    mb=D.metaballs.new(ad); mb.resolution=coz; mb.render_resolution=coz; mb.threshold=esik; o=D.objects.new(ad,mb); C.collection.objects.link(o)
    for p,r,s in top:
        e=mb.elements.new(type='ELLIPSOID'); e.co=p; e.radius=r; e.size_x,e.size_y,e.size_z=s
    C.view_layer.update(); o=uygula(o); o.name=ad; return o
def yumusak(o,n=6,f=.5):
    m=o.modifiers.new('s','SMOOTH'); m.iterations=n; m.factor=f; return uygula(o)
def seyrelt(o,oran):
    m=o.modifiers.new('d','DECIMATE'); m.ratio=oran; return uygula(o)
def boya(o,fn):
    me=o.data; me.update(); a=me.color_attributes.get('Renk') or me.color_attributes.new('Renk','FLOAT_COLOR','POINT'); me.color_attributes.active_color=a
    for i,v in enumerate(me.vertices): a.data[i].color=(*fn(v.co,v.normal),1)
    for p in me.polygons: p.use_smooth=True
def ao(o,guc=1.,mes=6,ornek=40):  # isin atarak ortam karartmasi, tepe rengine carpilir
    from mathutils.bvhtree import BVHTree
    me=o.data; bm=bmesh.new(); bm.from_mesh(me); t=BVHTree.FromBMesh(bm); a=me.color_attributes['Renk']
    yon=[]; 
    for i in range(ornek):
        z=1-(i+.5)/ornek; r=math.sqrt(1-z*z); f=i*2.39996; yon.append(Vector((r*math.cos(f),r*math.sin(f),z)))
    for i,v in enumerate(me.vertices):
        n=v.normal; q=Vector((0,0,1)).rotation_difference(n); k=0.
        for y in yon:
            h=t.ray_cast(v.co+n*mes*.004,q@y,mes)
            if h[0] is not None: k+=(1-h[3]/mes)
        s=max(.12,1-guc*1.25*k/ornek); c=a.data[i].color; a.data[i].color=(c[0]*s,c[1]*s,c[2]*s,1)
    bm.free()
# ---- Yarasa: ileri +Y, kanatlar oyunda kemiklerden kurulur
g=meta('govde',[((0,0,0),.15,(.8,1.25,.75)),((0,.10,.015),.15,(.85,1.,.8)),((0,-.13,-.01),.11,(.8,1.2,.72)),((0,.215,.035),.105,(.8,.9,.8)),((0,.285,.045),.095,(.86,.9,.8)),((0,.345,.028),.056,(.85,1.2,.72)),((0,.39,.018),.036,(1.1,.9,.7)),((.05,.33,.02),.035,(.8,1,.8)),((-.05,.33,.02),.035,(.8,1,.8)),((.13,.08,.03),.06,(1.4,1,.7)),((-.13,.08,.03),.06,(1.4,1,.7))],.009,.32)
g=yumusak(g,4)
def tuy(co,n):
    k=min(1,max(0,-n.z*.9+.35-co.z*4)); y=min(1,max(0,(co.y-.31)*16)); nn=noise.noise(co*30)*.06
    s=Vector((.20,.145,.10)); b=Vector((.62,.56,.47)); c=s.lerp(b,k)*(1+nn*3); c=c.lerp(Vector((.23,.13,.105)),y); return c
boya(g,tuy); govde=seyrelt(g,.55); govde.name='yarasa_govde'
def kulak(sx):
    bm=bmesh.new(); nu,nv=11,13; V=[]
    for j in range(nv):
        t=j/(nv-1); w=.052*math.sin(pi*(.17+.80*t))**.8*(1-.35*t)
        for i in range(nu):
            s=i/(nu-1)*2-1; V.append(bm.verts.new((sx*(.050+.038*t+s*w*.8), .262-.050*t+.045*(s*s)*(1-t*.5)-.02+.02*t*t, .092+.185*t)))
    for j in range(nv-1):
        for i in range(nu-1): bm.faces.new([V[j*nu+i],V[j*nu+i+1],V[j*nu+nu+i+1],V[j*nu+nu+i]])
    o=nesne('k',bm); m=o.modifiers.new('k','SOLIDIFY'); m.thickness=.006; o=uygula(o); return o
def tragus(sx):
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.011,radius2=.002,depth=.075,location=(sx*.052,.285,.135),rotation=(-.15,sx*.1,0)); return C.object
kl=birles([kulak(1),kulak(-1),tragus(1),tragus(-1)],'yarasa_kulak'); boya(kl,lambda c,n:Vector((.30,.19,.15))*(1.1-.8*max(0,(c.z-.12)*3)))
gz=[]
for s in(1,-1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=10,radius=.0135,location=(s*.047,.338,.062)); gz.append(C.object)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=8,radius=.008,location=(s*.012,.408,.026)); gz.append(C.object)
gz=birles(gz,'yarasa_goz'); boya(gz,lambda c,n:(.012,.010,.010))
ay=[]
for s in(1,-1):
    for k in range(4):
        bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.007,radius2=.002,depth=.06,location=(s*(.055+.008*k),-.27-.004*k,-.02),rotation=(pi/2,0,s*(.1*k-.15))); ay.append(C.object)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.011,depth=.12,location=(s*.052,-.20,-.012),rotation=(pi/2,0,s*.15)); ay.append(C.object)
ay=birles(ay,'yarasa_ayak'); boya(ay,lambda c,n:(.20,.13,.11))
# ---- Skin degistiricisiyle iskeletten govde
def deri(ad,nok,ken,alt=2):
    me=D.meshes.new(ad); me.from_pydata([n[0] for n in nok],ken,[]); o=D.objects.new(ad,me); C.collection.objects.link(o); aktif(o)
    m=o.modifiers.new('sk','SKIN'); m.use_smooth_shade=True
    for i,n in enumerate(nok): v=me.skin_vertices[0].data[i]; v.radius=n[1]; v.use_root=(i==0)
    s=o.modifiers.new('ss','SUBSURF'); s.levels=alt; s.render_levels=alt; o=uygula(o); o.name=ad; return o
N=[((0,0,1.35),(.30,.34)),((0,.45,1.38),(.29,.36)),((0,.75,1.5),(.22,.30)),((0,1.05,1.9),(.13,.20)),((0,1.25,2.12),(.11,.15)),((0,1.5,1.98),(.09,.11)),((0,1.72,1.80),(.07,.075)),((0,-.45,1.38),(.29,.34)),((0,-.72,1.36),(.22,.26))]
E=[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(0,7),(7,8)]
for sx in(.17,-.17):
    b=len(N); N+=[((sx,.62,1.15),(.13,.16)),((sx,.66,.72),(.065,.075)),((sx,.62,.36),(.045,.045)),((sx,.68,.06),(.06,.07))]; E+=[(1,b),(b,b+1),(b+1,b+2),(b+2,b+3)]
    b=len(N); N+=[((sx,-.72,1.12),(.15,.19)),((sx,-.62,.75),(.08,.10)),((sx,-.80,.40),(.05,.05)),((sx,-.72,.06),(.06,.07))]; E+=[(7,b),(b,b+1),(b+1,b+2),(b+2,b+3)]
b=len(N); N+=[((0,-.98,1.36),(.05,.05)),((0,-1.25,1.12),(.10,.10)),((0,-1.38,.72),(.04,.04))]; E+=[(8,b),(b,b+1),(b+1,b+2)]
at=deri('at1',N,E)
N=[((0,-.02,1.72),(.17,.14)),((0,.02,2.05),(.19,.13)),((0,.10,2.35),(.20,.12)),((0,.16,2.52),(.06,.06)),((0,.20,2.68),(.11,.12)),((0,.20,2.84),(.12,.12)),((0,.20,2.95),(.04,.04))]; E=[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6)]
for sx in(1,-1):
    b=len(N); N+=[((sx*.24,.12,2.33),(.07,.07)),((sx*.30,.34,2.10),(.05,.05)),((sx*.12,.58,2.06),(.04,.04))]; E+=[(2,b),(b,b+1),(b+1,b+2)]
    b=len(N); N+=[((sx*.30,.16,1.62),(.10,.10)),((sx*.36,.10,1.18),(.07,.07)),((sx*.37,.24,1.06),(.05,.05))]; E+=[(0,b),(b,b+1),(b+1,b+2)]
bn=deri('bn',N,E); pl=[]
bpy.ops.mesh.primitive_grid_add(x_subdivisions=10,y_subdivisions=14,size=1); p=C.object
for v in p.data.vertices: x,y=v.co.x,v.co.y; v.co=Vector((x*(.5+.5*(.5-y)),-.10-(.5-y)*1.15,2.42-(.5-y)*.45+.10*math.sin((.5-y)*9+x*3)-.25*x*x))
atb=birles([at,bn,p],'at'); boya(atb,lambda c,n:(.6,.5,.4))
# ---- Puhu
pu=meta('pu',[((0,0,0),.30,(.95,1.3,.9)),((0,.30,.10),.23,(1.05,.95,.95)),((0,-.35,-.02),.18,(1.1,1.4,.45)),((0,-.62,-.03),.15,(1.3,1.3,.25))],.028,.3); pu=yumusak(pu,3)
def tp(c,n):
    k=.5+.5*math.sin(c.y*42+noise.noise(c*9)*5); a=Vector((.20,.125,.07)).lerp(Vector((.52,.38,.22)),k*.8); return a.lerp(Vector((.6,.47,.3)),max(0,-n.z)*.5)
boya(pu,tp); ek=[]
for s in(1,-1):
    bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=.045,radius2=.004,depth=.22,location=(s*.14,.30,.33),rotation=(.35,s*.45,0)); ek.append(C.object)
bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.035,radius2=.004,depth=.13,location=(0,.525,.07),rotation=(-pi/2-.6,0,0)); ek.append(C.object)
ek=birles(ek,'ek'); boya(ek,lambda c,n:(.12,.08,.05)); puhu=birles([pu,ek],'puhu_govde')
gz=[]
for s in(1,-1): bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.05,location=(s*.095,.475,.15)); gz.append(C.object)
gz=birles(gz,'puhu_goz'); boya(gz,lambda c,n:(1,.5,.06))
# ---- Leylek (yuvada)
N=[((0,0,.95),(.16,.17)),((0,.22,1.05),(.12,.14)),((0,.32,1.35),(.05,.05)),((0,.30,1.6),(.045,.045)),((0,.36,1.72),(.065,.065)),((0,.62,1.62),(.022,.022)),((0,.86,1.5),(.008,.008)),((0,-.32,.9),(.09,.08)),((0,-.5,.84),(.03,.03)),((.06,0,.5),(.018,.018)),((.06,.02,.02),(.02,.02)),((-.06,0,.5),(.018,.018)),((-.06,.02,.02),(.02,.02))]
ly=deri('leylek',N,[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(0,7),(7,8),(0,9),(9,10),(0,11),(11,12)],1)
boya(ly,lambda c,n:(.75,.16,.08) if (c.z<.66 or c.y>.45) else ((.05,.05,.06) if c.y<-.2 else (.88,.87,.83)))
bm=bmesh.new()
for i in range(230):
    a=random.random()*6.28; r=.55+random.random()*.45; z=random.random()*.45; d=Vector((-math.sin(a),math.cos(a),random.uniform(-.25,.25)))*random.uniform(.3,.6); p=Vector((math.cos(a)*r,math.sin(a)*r,z)); u=Vector((0,0,.022)); v=Vector((math.cos(a),math.sin(a),0))*.022
    q=[bm.verts.new(p+s*d+k) for s in(-1,1) for k in(u,v-u*.5,-v-u*.5)]
    for k in range(3): bm.faces.new([q[k],q[(k+1)%3],q[3+(k+1)%3],q[3+k]])
yv=nesne('yuva',bm); boya(yv,lambda c,n:Vector((.24,.17,.10))*(.5+c.z*1.3))
# ---- Yapilar
def torna(pr,seg=56):
    bm=bmesh.new(); R=[]
    for r,z in pr: R.append([bm.verts.new((r*math.cos(i/seg*2*pi),r*math.sin(i/seg*2*pi),z)) for i in range(seg)])
    for a,b in zip(R,R[1:]):
        for i in range(seg): bm.faces.new([a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]])
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); return bm
def kup(w,d,h,x,y,z,rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2),rotation=(0,0,rz)); o=C.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(location=False,scale=True,rotation=False); return o
def kemer(w,h,der,seg=10):  # sivri kemer kesici, der: y derinligi, taban ortasi orijin
    p=[(-w/2,0)]; hs=h*.45
    for i in range(seg+1):
        t=i/seg; p.append((-w/2*math.cos(t*pi/2)**.9 if t<1 else 0,hs+(h-hs)*(math.sin(t*pi/2)**.85)))
    p+= [(-x,z) for x,z in p[::-1][1:]]
    bm=bmesh.new(); a=[bm.verts.new((x,-der/2,z)) for x,z in p]; b=[bm.verts.new((x,der/2,z)) for x,z in p]; n=len(p)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new([a[i],b[i],b[(i+1)%n],a[(i+1)%n]])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return nesne('kes',bm)
def yer(o,x,y,z,rz=0): o.location=(x,y,z); o.rotation_euler=(0,0,rz); aktif(o); bpy.ops.object.transform_apply(); return o
def kes(o,l):
    k=birles(l,'k') if len(l)>1 else l[0]; m=o.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=k; m.solver='EXACT'; o=uygula(o); D.objects.remove(k); return o
def bitir(o,ad,bol,asin=.05,ton=(1,1,1),mes=5):
    m=o.modifiers.new('bv','BEVEL'); m.width=.06; m.segments=1; m.limit_method='ANGLE'; m.angle_limit=.6; o=uygula(o)
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces)
    for _ in range(7):
        e=[x for x in bm.edges if x.calc_length()>bol]
        if not e: break
        bmesh.ops.subdivide_edges(bm,edges=e,cuts=1); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002)
    for v in bm.verts: v.co+=noise.noise_vector(v.co*.9)*asin
    bm.normal_update(); bm.to_mesh(o.data); bm.free(); boya(o,lambda c,n:Vector(ton)*(.93+.14*noise.noise(c*.5)))
    for p in o.data.polygons: p.use_smooth=False
    ao(o,1.05,mes); aktif(o); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); bpy.ops.object.shade_smooth_by_angle(angle=.6); o.name=ad; print(ad,len(o.data.vertices)); return o
# Er Rizk minaresi (kare kaide, bezemeli bolmeler, mukarnasli serefe)
pr=[(2.55,6)]; z=6.
for i in range(5):
    r=2.5-.07*i; pr+=[(r,z+.02),(r,z+3.7),(r+.22,z+3.8),(r+.22,z+4.15),(r-.05,z+4.25)]; z+=4.25
pr+=[(2.15,z+.4),(2.45,z+.8),(2.5,z+1.1),(2.8,z+1.45),(2.85,z+1.7),(3.15,z+2.05),(3.2,z+2.3)]; zs=z+2.3
gv=nesne('g',torna(pr)); K=[]
for i in range(5):
    n=[8,12,10,16,9][i]; h=[2.9,2.5,2.9,2.2,2.6][i]; r=2.5-.07*i
    for k in range(n): a=k/n*2*pi+.2*i; K.append(yer(kemer(2*pi*r/n*.68,h,.36),-math.sin(a)*(r+.02),math.cos(a)*(r+.02),6+4.25*i+.45,a))
gv=kes(gv,K); kd=kup(5.6,5.6,6.3,0,0,0); kd=kes(kd,[yer(kemer(3.2,4.6,.5),0,2.8,.6),yer(kemer(3.2,4.6,.5),0,-2.8,.6),yer(kemer(3.2,4.6,.5),2.8,0,.6,pi/2),yer(kemer(1.3,2.6,1.4),-2.8,0,.0,pi/2)])
kr=nesne('kr',torna([(3.2,zs),(3.2,zs+1.05),(3.3,zs+1.1),(3.3,zs+1.25),(3.,zs+1.25),(3.,zs+.1),(1.6,zs+.1),(1.55,zs+4.2),(1.8,zs+4.35),(1.8,zs+4.7),(1.6,zs+4.8),(1.5,zs+5.4),(1.15,zs+6.),(.6,zs+6.35),(.05,zs+6.45)],40))
kr=kes(kr,[yer(kemer(.9,2.2,1.6),0,1.5,zs+.15)]); mn=bitir(birles([kd,gv,kr],'m'),'minare',1.0,.03)
# Zeynel Bey Turbesi
al=nesne('al',torna([(6.,0),(6.,.5),(5.7,.7),(5.65,4.5),(5.5,4.6)],48)); po=birles([kup(4.2,1.7,6.6,0,5.4,0),kup(4.2,1.7,6.6,0,-5.4,0)],'po'); po=kes(po,[yer(kemer(2.5,5.2,3.2),0,5.9,.3),yer(kemer(2.5,5.2,3.2),0,-5.9,.3)])
ta=bitir(birles([al,po],'t'),'turbe_tas',1.0,.035)
cg=nesne('cg',torna([(5.45,4.6),(5.45,11.2),(5.65,11.35),(5.65,11.7),(5.1,11.8),(4.5,12.1),(4.45,14.9),(4.6,15.),(4.6,15.2),(4.45,15.3),(4.75,16.2),(4.75,17.1),(4.35,18.2),(3.4,19.4),(2.1,20.3),(1.,20.95),(.35,21.6),(.05,22.4)],64))
cg=kes(cg,[yer(kemer(1.1,2.3,1.6),-math.sin(a)*4.45,math.cos(a)*4.45,12.35,a) for a in(0,pi/2,pi,3*pi/2)]); cg=bitir(cg,'turbe_cini',.9,.02)
# Artuklu Koprusu (uzunluk Y ekseni), butun hali
def yan(L):
    bm=bmesh.new(); a=[bm.verts.new((-3.6,y,z)) for y,z in L]; b=[bm.verts.new((3.6,y,z)) for y,z in L]; n=len(L); bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new([a[i],b[i],b[(i+1)%n],a[(i+1)%n]])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return nesne('kp',bm)
ust=lambda y:15+17*max(0,1-abs(y)/88)**1.25
kp=yan([(-88,0)]+[(y,ust(y)) for y in range(-88,89,4)]+[(88,0)]); K=[]
for y,w,h in((0,40,26.5),(-43,26,19),(43,26,19),(-70,13,11.5),(69,10,10)): k=kemer(w,h,12,16); K.append(yer(k,0,y,-.02,pi/2))
kp=kes(kp,K); P=[kp]
for y in(-25,25):
    bm=torna([(5.4,0),(5.1,16),(3.4,18.5),(.3,21)],3); o=nesne('sel',bm); P.append(yer(o,-4.6,y,0,pi)); P.append(yer(nesne('kul',torna([(4.4,0),(4.2,17),(2.4,19.5),(.2,20.5)],14)),4.0,y,0))
    for q in(-1,1): # kabartma figurler
        f=meta('fg',[((0,0,1.75),.22,(1,.7,1)),((0,0,1.15),.34,(1,.6,1.3)),((0,0,.5),.3,(1.15,.55,1.4)),((.25,.12,1.15),.14,(1.6,1,1))],.09,.3); f.scale=(1.3,1.3,1.3); P+=[yer(f,-6.6,y+q*2.0,9,pi/2+q*.52)]
for x in(-3.4,3.4):
    for y in range(-86,87,4): P.append(kup(.45,3.4,1.25+.2*random.random(),x,y+random.uniform(-.1,.1),ust(y)-.15))
kp=bitir(birles(P,'kp'),'kopru',3.2,.09,mes=9)
# Sarkit
for i in range(3):
    pr=[(.04,0)]; L=[3.2,5.,2.][i]
    for k in range(1,15): t=k/14; pr.append((.05+.55*t**1.9*(1+.22*math.sin(k*2.3+i)),L*t))
    s=nesne('s',torna(pr,16))
    for v in s.data.vertices: q=noise.noise_vector(v.co*1.3+Vector((i*9,0,0)))*.16*min(1,v.co.z); v.co+=Vector((q.x,q.y,0))
    s.name=f'sarkit{i}'; boya(s,lambda c,n:Vector((1,.95,.88))*(.8+.2*noise.noise(c*2)))
for o in D.objects: print(o.name,len(o.data.vertices)); o.data.materials.clear()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','varlik','modeller.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,export_materials='NONE',export_texcoords=False,export_animations=False,export_yup=True)

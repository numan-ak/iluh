# Batman Ataturk Meydani aniti (2019): Ataturk, bayrak tutan genc, cicekli kiz cocugu, arkada basakli kadin ve dalgali bayrak.
# Yumusak birlesen hacimlerden (SDF) yontulur. Olcu: insan boyu birim (1 = 1 m), oyunda 2.1 katina buyutulur. Cikti: src/simge/carsi_heykel.js
import numpy as np, base64, json, os, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
KABA = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
V = lambda *a: np.array(a, float)
class Alan:
    def __init__(s, lo, hi, h): s.lo = V(*lo); s.h = h*KABA; s.n = np.ceil((V(*hi)-s.lo)/s.h).astype(int)+1; s.f = np.full(s.n, 9., np.float32)
    def bol(s, lo, hi, m):
        a = np.clip(np.floor((np.asarray(lo)-m-s.lo)/s.h).astype(int), 0, s.n); b = np.clip(np.ceil((np.asarray(hi)+m-s.lo)/s.h).astype(int)+1, 0, s.n)
        if (b <= a).any(): return None, None
        sl = tuple(slice(i, j) for i, j in zip(a, b)); g = np.stack(np.meshgrid(*[s.lo[k]+np.arange(a[k], b[k])*s.h for k in range(3)], indexing='ij'), -1); return sl, g
    def kat(s, fn, lo, hi, k=.03, cik=0, m=None):  # cik: 1 cikar, 2 kesistir
        sl, p = s.bol(lo, hi, m if m is not None else max(k, .02)+.02)
        if sl is None: return
        d = fn(p).astype(np.float32); a = s.f[sl]
        if cik == 1: d = -d; s.f[sl] = np.maximum(a, d)
        elif k: h = np.clip(.5+.5*(a-d)/k, 0, 1); s.f[sl] = a*(1-h)+d*h-k*h*(1-h)
        else: s.f[sl] = np.minimum(a, d)
    def koni(s, a, b, ra, rb, k=.03, cik=0):
        a, b = V(*a), V(*b); d = b-a; L = (d*d).sum(); R = max(ra, rb)
        s.kat(lambda p: (lambda t: np.linalg.norm(p-a-t[..., None]*d, axis=-1)-(ra+(rb-ra)*t))(np.clip(((p-a)@d)/L, 0, 1)), np.minimum(a, b)-R, np.maximum(a, b)+R, k, cik)
    def elips(s, c, r, k=.03, cik=0, rx=0, ry=0, rz=0):
        c, r = V(*c), V(*r); M = don(rx, ry, rz)
        def f(p): q = (p-c)@M; k0 = np.linalg.norm(q/r, axis=-1); k1 = np.linalg.norm(q/(r*r), axis=-1); return k0*(k0-1)/(k1+1e-9)
        R = r.max(); s.kat(f, c-R, c+R, k, cik)
    def kutu(s, c, r, y=.005, k=.01, cik=0, rx=0, ry=0, rz=0):
        c, r = V(*c), V(*r)-y; M = don(rx, ry, rz)
        def f(p): q = np.abs((p-c)@M)-r; return np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0)-y
        R = np.linalg.norm(r)+y; s.kat(f, c-R, c+R, k, cik)
    def bukum(s, pts, rs, k=.02): 
        for i in range(len(pts)-1): s.koni(pts[i], pts[i+1], rs[i], rs[i+1], k)
    def kirisik(s, lo, hi, fn, gen):  # yuzeye yakin yerde kumas kirisigi
        sl, p = s.bol(lo, hi, 0); a = s.f[sl]; w = np.exp(-(a/.03)**2); w *= np.prod([np.clip(np.minimum(p[..., i]-lo[i], hi[i]-p[..., i])/.05, 0, 1) for i in range(3)], 0); s.f[sl] = a-gen*w*fn(p)
    def ag(s, hedef):
        f = s.f; f = np.pad(f, 1, constant_values=1.); v, t, n, _ = marching_cubes(f, 0, gradient_direction='descent'); v = s.lo+(v-1)*s.h

        if len(t) > hedef*KABA: v, t = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_reduction=1-hedef/len(t), agg=4)
        return v, t
def don(rx, ry, rz):
    c, s = np.cos, np.sin; X = V([1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]); Y = V([c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]); Z = V([c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]); return Y@X@Z
def yerles(v, o=(0, 0, 0), ry=0, olc=1): return (v*olc)@don(0, ry, 0).T+V(*o)
PAR = []
def kum(tx, sk=(1., 1., 1.), ton=3):  # bukulmus sinus toplami: duzensiz kumas kivrimi
    rn = np.random.default_rng(tx); W = [(rn.normal(size=3)*V(*sk)*rn.uniform(14, 30), rn.uniform(0, 6.28), rn.normal(size=3)*9, rn.uniform(0, 6.28)) for _ in range(ton)]
    return lambda p: sum(np.sin(p@w+f+1.5*np.sin(p@u+g))**3 for w, f, u, g in W)*.8
def el(A, c, yon, yan, kav=0.):  # avuc ve dort parmak. yon: parmak yonu, yan: avuc eni, kav: kavrama
    c, y, x = V(*c), V(*yon)/np.linalg.norm(yon), V(*yan)/np.linalg.norm(yan); z = np.cross(x, y)
    A.koni(c, c+y*.055, .030, .030, .02); A.koni(c+x*.018, c+x*.022+y*.06, .020, .020, .02); A.koni(c-x*.018, c-x*.022+y*.06, .020, .020, .02)
    for i, u in enumerate((-.030, -.010, .010, .030)):
        l = (.066, .078, .074, .058)[i]; a = c+x*u+y*.065; m = a+y*l*.5*np.cos(kav*.7)+z*l*.5*np.sin(kav*.7); b = m+y*l*.5*np.cos(kav*1.7)+z*l*.5*np.sin(kav*1.7); A.koni(a, m, .0115, .0105, .006); A.koni(m, b, .0105, .0085, .004)
    a = c-x*.03+y*.01; A.koni(a, a-x*.022+y*.038+z*.016, .014, .012, .012); A.koni(a-x*.022+y*.038+z*.016, a-x*.020+y*.068+z*.024, .0115, .009, .004)
def ayak(A, x, z, a, by=1.):  # bagcikli ayakkabi, a: disa donus
    d = V(np.sin(a), 0, np.cos(a)); o = V(x, 0, z); p = lambda u, y: o+d*u+V(0, y, 0)
    A.koni(p(-.055*by, .046), p(.03*by, .050), .044, .044, .03); A.koni(p(.02, .046), p(.135*by, .034), .044, .033, .03); A.koni(p(-.06*by, .012), p(.14*by, .012), .040, .038, .004); A.kutu(p(-.055*by, .010), (.036, .012, .032), .004, .006, ry=a)
def bas(A, c, ry=0., yas=0, sac=0):
    # yerel koordinat: y yukari, z yuz yonu; A zaten basa gore kurulur
    e = lambda q, r, k=.015, cik=0, **w: A.elips(V(*q)+V(*c), r, k, cik, **w); kn = lambda a, b, ra, rb, k=.01, cik=0: A.koni(V(*a)+V(*c), V(*b)+V(*c), ra, rb, k, cik)
    cocuk = yas == 2
    e((0, .045, -.012), (.073, .083, .093)); e((0, .01, .022), (.063, .075, .068), .03); e((0, -.045, .030), (.050, .050, .055), .03); e((0, -.082, .060), (.022, .018, .020), .025)
    for x in (1, -1):
        kn((.052*x, -.020, .000), (.030*x, -.078, .050), .016, .013, .025); e((.040*x, -.012, .062), (.018, .013, .016), .018)     # cene, elmacik
        kn((.012*x, .0295, .0845), (.046*x, .0325, .066), .0095 if yas == 1 else .0080, .0065, .009); e((.027*x, .013, .083), (.0148, .0092, .011), .008, 1); e((.0272*x, .0118, .0700), (.0135, .0092, .0105), .002)   # kas, goz cukuru, goz
        kn((.014*x, .020, .0745), (.041*x, .016, .068), .0035, .003, .003); kn((.015*x, .004, .0765), (.040*x, .006, .069), .0032, .0028, .003)   # goz kapaklari
        e((.0735*x, .004, -.008), (.010, .030, .018), .006, rz=-.1*x, ry=.35*x); e((.080*x, .006, -.004), (.006, .018, .009), .004, 1)     # kulak
        e((.011*x, -.019, .088), (.008, .007, .009), .006); pass
    kn((0, .022, .082), (0, -.012, .103), .0085, .0095, .010); e((0, -.018, .101), (.0095, .0085, .010), .008); e((0, .034, .078), (.020, .010, .010), .012)   # burun
    kn((-.018, -.046, .077), (.018, -.046, .077), .0055, .0055, .006); kn((-.014, -.0565, .0775), (.014, -.0565, .0775), .0065, .0065, .005); kn((-.021, -.0510, .0835), (.021, -.0510, .0835), .0022, .0022, 0, 1); e((0, -.0725, .086), (.016, .0045, .007), .008, 1); e((0, -.088, .066), (.020, .014, .014), .012)
    kn((0, -.05, -.02), (0, -.17, -.03), .052 if not cocuk else .040, .056 if not cocuk else .042, .03)
    B = A
    if sac in (1, 3): A = Alan((0, 0, 0), (1, 1, 1), 1); A.lo, A.h, A.n, A.f = B.lo, B.h, B.n, np.full(B.n, 9., np.float32); e = lambda q, r, k=.015, cik=0, **w: A.elips(V(*q)+V(*c), r, k, cik, **w); kn = lambda a, b, ra, rb, k=.01, cik=0: A.koni(V(*a)+V(*c), V(*b)+V(*c), ra, rb, k, cik)
    if sac == 1:   # geriye tarali, sakaklari acik sac
        e((0, .050, -.022), (.0785, .086, .090), .008)
        A.kat(lambda p: np.maximum(p[..., 2]-c[2]-.046+1.15*np.clip(.088-(p[..., 1]-c[1]), 0, 1), -.005-p[..., 2]*0), A.lo, A.lo+A.n*A.h, 0, 1)
        A.kat(lambda p: np.maximum(p[..., 1]-c[1]-.022+.9*np.clip(-.030-(p[..., 2]-c[2]), 0, .075)*1.15, -p[..., 2]*0-.005) , A.lo, A.lo+A.n*A.h, 0, 1)
        rn = np.random.default_rng(3)
        for i in range(46):
            a = -1.30+2.60*(i+.5)/46; f0 = .92-.62*abs(a)**2+.04*rn.normal(); F = np.linspace(f0, -1.95+.35*abs(a), 9); w = .05*rn.normal(); pt = [(np.sin(a+w*k/8)*.0800, .050+.0875*np.cos(a+w*k/8)*np.cos(f), -.022+.0915*np.cos(a+w*k/8)**.6*np.sin(f)) for k, f in enumerate(F)]
            for k in range(8): kn(pt[k], pt[k+1], .0046, .0046, .003)
        for x in (1, -1): kn((.071*x, .035, .010), (.0715*x, .002, .006), .007, .004, .006)
    if sac == 2:   # kayik sapka
        e((0, .035, -.030), (.078, .070, .080), .008); A.kat(lambda p: (lambda q: np.maximum(np.maximum(np.abs(q[..., 0])-np.clip((.155-q[..., 1])*1.0, .006, .081)*np.sqrt(np.clip(1-((q[..., 2]+.005)/.118)**2, 0, 1)), np.abs(q[..., 1]-.100)-.050), np.abs(q[..., 2]+.005)-.115)*.7)(p-V(*c)), V(*c)+V(-.1, .03, -.14), V(*c)+V(.1, .17, .13), .004)
        kn((-.079, .068, .02), (-.079, .068, -.03), .006, .006, .004); kn((.079, .068, .02), (.079, .068, -.03), .006, .006, .004)
    if sac == 3:   # kakul ve kuyt sac, tac
        rn = np.random.default_rng(5); e((0, .050, -.022), (.088, .085, .092), .01); 
        for i in range(54):
            a = -2.35+4.7*i/53+np.pi; x, z = np.sin(a), np.cos(a); kn((x*.078, .060, z*.085-.015), (x*(.090+.006*rn.random()), -.060-.02*rn.random(), z*.088-.018), .012, .010, .006)
        for i in range(11): a = (i-5)*.16; kn((np.sin(a)*.070, .088, np.cos(a)*.078-.01), (np.sin(a)*.074, .038+.006*rn.random(), np.cos(a)*.092-.008), .010, .008, .005)
        e((0, -.010, .088), (.060, .064, .060), 0, 1)
        for i in range(26): a = i/26*6.283; e((np.sin(a)*.088, .088+.012*np.cos(a), np.cos(a)*.088-.02), (.014, .012, .014), .003)
    if B is not A: B.f = np.minimum(B.f, A.f); A = B
    if sac == 4:   # basortu
        e((0, .030, -.030), (.090, .098, .095), .01); e((0, -.085, -.035), (.082, .085, .070), .03); [kn((.075*x, .05, .030), (.050*x, -.100, .050), .017, .020, .02) for x in (1, -1)]; kn((0, -.11, .045), (.012, -.155, .066), .018, .011, .02)
def ekle(v, t): PAR.append((v, t))
# ------------------------------------------------------------ ATATURK: takim elbise, yelek, kravat
def ataturk():
    A = Alan((-.50, -.02, -.28), (.48, 1.62, .42), .0065)
    # pantolon: agirlik solda, sag ayak yarim adim onde
    SL, SG = (.095, .03), (-.115, .13)
    A.koni((.085, .90, 0), (.095, .50, .010), .098, .077, .05); A.koni((.095, .50, .010), (.098, .10, .000), .077, .072, .05); A.koni((-.085, .90, 0), (-.105, .50, .085), .098, .078, .05); A.koni((-.105, .50, .085), (-.118, .10, .100), .078, .073, .05)
    A.elips((0, .93, 0), (.165, .13, .118), .05)
    for x, z in ((.095, .0), (-.113, .09)): A.koni((x, .86, z*.2+.095), (x*1.03, .14, z+.072), .006, .005, .012); A.elips((x*1.03, .085, z+.004), (.078, .030, .086), .02)
    ayak(A, .108, .040, .32, 1.05); ayak(A, -.128, .145, -.28, 1.05)
    # yelek ve govde
    A.elips((0, 1.12, .012), (.158, .22, .112), .05); A.elips((0, 1.27, .008), (.170, .15, .112), .05)
    A.kirisik((-.2, .1, -.2), (.2, .88, .3), kum(21, (.5, 1.5, .5)), 0.0030)
    # ceket: dis kabuk, onu acik
    C = Alan((-.50, -.02, -.28), (.48, 1.62, .42), .0065)
    C.elips((0, 1.25, -.002), (.202, .20, .142), .05); C.elips((0, 1.06, .002), (.186, .25, .143), .07); C.elips((0, .83, .006), (.202, .20, .152), .08); C.koni((-.178, 1.400, -.012), (.178, 1.400, -.012), .060, .060, .06); C.koni((-.09, 1.455, -.015), (.09, 1.455, -.015), .055, .055, .05)
    C.kat(lambda p: .735+.010*np.sin(p[..., 0]*19)-p[..., 1], (-.3, .60, -.3), (.3, .76, .3), 0, 2) if False else None
    sl = C.bol((-.5, -.1, -.3), (.5, .76, .45), 0); C.f[sl[0]] = np.maximum(C.f[sl[0]], .738+.008*np.sin(sl[1][..., 0]*17)-sl[1][..., 1])
    def yar(p):  # on aciklik: yukarida dar V, asagida genisler
        y = p[..., 1]; g = np.interp(y, [.70, .88, 1.02, 1.10, 1.30, 1.42, 1.50], [.120, .096, .076, .072, .082, .060, .034]); return np.maximum(np.abs(p[..., 0]-.004)-g, .02-p[..., 2])
    C.kat(yar, (-.12, .68, .0), (.13, 1.52, .3), 0, 1, .03)
    ic = np.maximum(C.f, -(C.f+.020)) ; zz = C.lo[2]+np.arange(C.n[2])*C.h; yy = C.lo[1]+np.arange(C.n[1])*C.h
    C.f = np.where((zz[None, None, :] > .03) & (yy[None, :, None] < 1.50), ic, C.f)
    for x in (1, -1):   # klapa: yakadan asagi daralan iki parca, centikli
        C.kat(lambda p, x=x: (lambda q: np.maximum.reduce([np.abs(q[..., 2])-.009, (np.abs(q[..., 0]-.000)-np.interp(q[..., 1], [-.17, -.10, .055, .085], [.004, .020, .042, .020])), np.abs(q[..., 1]+.04)-.13]))((p-V(.098*x, 1.315, .124))@don(-.16, .46*x, .10*x)), (-.2, 1.1, .03), (.2, 1.5, .2), .004)
        C.kat(lambda p, x=x: (lambda q: np.maximum.reduce([np.abs(q[..., 2])-.007, np.abs(q[..., 0])-.026, np.abs(q[..., 1])-.040]))((p-V(.084*x, 1.428, .086))@don(-.62, .60*x, -.35*x)), (-.2, 1.3, .0), (.2, 1.52, .2), .004)
        C.kutu((.135*x, .905, .122), (.045, .014, .012), .004, .004, ry=.55*x, rz=-.06*x)
        C.koni((.092*x, .93, .135), (.112*x, .745, .135), .007, .008, .01)
    C.kutu((.118, 1.275, .118), (.032, .008, .006), .003, .004, ry=.45, rz=.12)
    for y in (.985, 1.065): C.elips((.064, y, .136), (.0095, .0095, .006), .002)
    # kollar. sag kol (izleyene gore solda) hafif onde asagida, cocugun cicegine uzanir; sol kol yanda
    C.bukum([(-.200, 1.392, -.01), (-.262, 1.120, .020), (-.300, .985, .150)], [.065, .053, .043], .03); C.bukum([(.200, 1.392, -.01), (.272, 1.130, -.015), (.312, .905, .045)], [.065, .054, .044], .03)
    C.elips((-.307, .980, .155), (.050, .030, .050), .01, rx=.5); C.elips((.319, .895, .047), (.050, .026, .050), .01)
    C.kirisik((-.45, .85, -.2), (-.17, 1.42, .3), kum(22, (.5, 1.5, .5)), 0.0036); C.kirisik((.17, .85, -.2), (.45, 1.42, .3), kum(23, (.5, 1.5, .5)), 0.0036)
    C.kirisik((-.2, .75, -.25), (.2, 1.3, -.02), kum(24, (.5, 1.5, .5)), 0.0030); C.kirisik((-.22, .9, .02), (.22, 1.2, .2), kum(25, (.5, 1.5, .5)), 0.0030)
    A.f = np.minimum(A.f, C.f); del C
    for x in (1, -1): A.koni((.332*x if x > 0 else -.316, .872 if x > 0 else .965, .055 if x > 0 else .175), (.334*x if x > 0 else -.322, .850 if x > 0 else .952, .062 if x > 0 else .20), .032, .030, .01)
    el(A, (.335, .838, .066), (.02, -1, .18), (.25, .1, 1), .55); el(A, (-.328, .945, .215), (-.25, -.18, 1), (1, .1, .25), .35)
    # yaka, kravat, yelek dugmesi
    for x in (1, -1): A.kutu((.030*x, 1.468, .068), (.030, .020, .007), .003, .004, rx=-.5, ry=.45*x, rz=-.5*x)
    A.koni((0, 1.500, -.012), (0, 1.465, -.006), .064, .070, .01); A.elips((0, 1.385, .018), (.105, .10, .078), .02); A.elips((0, 1.450, .082), (.017, .016, .013), .004); A.kat(lambda p: np.maximum(np.maximum(np.abs(p[..., 0])-np.interp(p[..., 1], [1.20, 1.44], [.030, .013]), np.abs(p[..., 2]-np.interp(p[..., 1], [1.20, 1.44], [.119, .087]))-.010), np.abs(p[..., 1]-1.33)-.12), (-.04, 1.19, .05), (.04, 1.46, .16), .005)
    for i in range(5): A.elips((.004, 1.16-i*.055, .124-.0*i), (.0100, .0100, .008), .002)
    for x in (1, -1): A.koni((.030*x, 1.27, .118), (.050*x, 1.40, .090), .005, .005, .006); A.koni((.004, .905, .118), (.040*x, .865, .116), .006, .006, .006)
    v, t = A.ag(15000); ekle(v, t)
    H = Alan((-.13, 1.40, -.16), (.13, 1.82, .16), .0036); bas(H, (0, 0, 0), 0, 1, 1) if False else None
    H = Alan((-.13, -.19, -.16), (.13, .17, .16), .0034); bas(H, (0, 0, 0), 0, 1, 1); v, t = H.ag(13000); ekle(yerles(v, (0, 1.632, .012), -.06, 1.0), t)
# ------------------------------------------------------------ GENC: kayik sapka, gomlek, kemer, bayrak diregi
def genc():
    A = Alan((-.42, -.02, -.42), (.42, 1.48, .50), .0065)
    A.koni((.075, .82, 0), (.085, .46, .09), .090, .068, .05); A.koni((.085, .46, .09), (.088, .10, .12), .068, .062, .05); A.koni((-.075, .82, 0), (-.090, .46, -.05), .090, .068, .05); A.koni((-.090, .46, -.05), (-.095, .10, -.16), .068, .062, .05); A.elips((0, .86, 0), (.150, .11, .110), .05)
    ayak(A, .092, .155, .12, .95); ayak(A, -.100, -.13, -.2, .95); [A.elips((x, .085, z), (.068, .028, .074), .02) for x, z in ((.088, .12), (-.095, -.158))]
    A.elips((0, 1.06, .0), (.150, .20, .105), .05); A.elips((0, 1.18, .0), (.168, .14, .112), .05); A.koni((-.165, 1.27, -.01), (.165, 1.27, -.01), .058, .058, .05)
    A.kat(lambda p: np.maximum((np.hypot(p[..., 0]/1.30, p[..., 2])-.1175)*.9, np.abs(p[..., 1]-.915)-.019), (-.2, .88, -.15), (.2, .95, .15), .004); A.kutu((0, .915, .124), (.022, .017, .008), .003, .003)
    # kollar diregi kavrar: direk govdenin sol onunde
    A.bukum([(.19, 1.255, -.005), (.245, 1.02, .07), (.085, 1.045, .245)], [.062, .050, .038], .03); A.bukum([(-.19, 1.255, -.005), (-.255, 1.00, .05), (-.085, .845, .205)], [.062, .050, .038], .03)
    A.kirisik((-.3, .9, -.2), (.3, 1.3, .3), kum(26, (.5, 1.5, .5)), 0.0030); A.kirisik((-.2, .08, -.3), (.2, .85, .3), kum(27, (.5, 1.5, .5)), 0.0030)
    for x in (1, -1): A.kutu((.030*x, 1.338, .060), (.030, .022, .008), .003, .004, rx=-.45, ry=.45*x, rz=-.45*x); A.kutu((.075*x, 1.165, .108), (.034, .036, .006), .003, .003, ry=.3*x)
    el(A, (.055, 1.050, .262), (-1, .06, .30), (.0, 1, .0), 1.1); el(A, (-.050, .828, .222), (1, -.06, .30), (.0, -1, .0), 1.1)
    v, t = A.ag(8500); O = (-.735, 0, -.10); R = -1.25; ekle(yerles(v, O, R), t)
    H = Alan((-.13, -.19, -.16), (.13, .18, .16), .0038); bas(H, (0, 0, 0), 0, 0, 2); v, t = H.ag(4500); ekle(yerles(yerles(v, (0, 1.478, .012), 0, .95), O, R), t)
    return V(*O)+don(0, R, 0)@V(.0, 0, .285)
# ------------------------------------------------------------ KIZ COCUGU: pilili etek, buyuk cicek demeti
def kiz():
    A = Alan((-.36, -.02, -.28), (.36, 1.06, .42), .0060)
    for x in (1, -1): A.koni((.055*x, .48, 0), (.060*x, .30, .008), .050, .038, .03); A.koni((.060*x, .30, .008), (.060*x, .07, -.004), .040, .028, .03); ayak(A, .064*x, .012, .2*x, .72); A.elips((.061*x, .105, -.004), (.034, .012, .035), .006)
    def etek(p): a = np.arctan2(p[..., 0], p[..., 2]); y = p[..., 1]; R = np.interp(y, [.385, .46, .60, .665], [.212, .176, .098, .084]); R = R*(1+.055*np.sin(a*15+.4*np.sin(a*3))*np.clip((.66-y)/.1, 0, 1)); d = (np.hypot(p[..., 0], p[..., 2]*1.12)-R)*.75; return np.maximum(np.maximum(d, -(d+.016)) if False else d, np.maximum(.385+.008*np.sin(a*15)-y, y-.68))
    A.kat(etek, (-.24, .36, -.24), (.24, .69, .24), .01)
    A.elips((0, .735, 0), (.088, .11, .068), .03); A.koni((-.095, .815, -.005), (.095, .815, -.005), .038, .038, .03); [A.elips((.118*x, .795, .0), (.046, .048, .046), .012) for x in (1, -1)]
    A.bukum([(.13, .79, 0), (.165, .665, .045), (.05, .625, .165)], [.032, .026, .021], .015); A.bukum([(-.13, .79, 0), (-.165, .665, .045), (-.07, .60, .165)], [.032, .026, .021], .015); el(A, (.035, .622, .172), (-1, .1, .25), (0, 1, .2), .9); el(A, (-.05, .598, .172), (1, .1, .25), (0, -1, .2), .9)
    for x in (1, -1): A.elips((.030*x, .855, .045), (.032, .011, .022), .004, rz=-.25*x)
    rn = np.random.default_rng(11); d = V(.95, .30, .10); d /= np.linalg.norm(d)   # demet: saplar sol altta, cicekler sagda
    o = V(-.06, .60, .20)
    for i in range(22): q = rn.normal(size=3)*.030; A.koni(o-d*.15+q*.5, o+d*.10+q*1.1, .0075, .0065, .004)
    for i in range(95): u = rn.random()**.7; q = rn.normal(size=3); q /= np.linalg.norm(q); R = .045+.042*u; c = o+d*(.02+.30*u)+q*R*rn.random()**.6*V(.8, 1.05, .9); r = .016+.012*rn.random(); A.elips(c, (r, r*.8, r), .003, rx=rn.random()*3, rz=rn.random()*3); A.elips(c+q*r*.7, (r*.5, r*.5, r*.5), 0, 1)
    for i in range(34): u = rn.random(); q = rn.normal(size=3); q /= np.linalg.norm(q); c = o+d*(.0+.30*u)+q*.085; A.elips(c, (.032, .006, .013), .003, rx=rn.random()*3, ry=rn.random()*3, rz=rn.random()*3)
    v, t = A.ag(9500); O = (-.560, 0, .215); R = .10; ekle(yerles(v, O, R), t)
    H = Alan((-.13, -.19, -.16), (.13, .17, .16), .0040); bas(H, (0, 0, 0), 0, 2, 3); v, t = H.ag(4200); ekle(yerles(yerles(v, (0, .985, .012), .18, .84), O, R), t)
# ------------------------------------------------------------ KADIN: uzun etek, basortu, kolunda basak demeti (arka sag)
def kadin():
    A = Alan((-.38, -.02, -.34), (.38, 1.42, .40), .0070)
    def etek(p): a = np.arctan2(p[..., 0], p[..., 2]); y = p[..., 1]; R = np.interp(y, [.26, .55, .84, .92], [.225, .190, .140, .112]); R = R*(1+.05*np.sin(a*11+.7*np.sin(a*2+y*3))*np.clip((.9-y)/.3, 0, 1)); return np.maximum((np.hypot(p[..., 0], p[..., 2]*1.15)-R)*.75, np.maximum(.26+.01*np.sin(a*11)-y, y-.95))
    A.kat(etek, (-.26, .24, -.26), (.26, .96, .26), .015)
    for x in (1, -1): A.koni((.075*x, .40, .01), (.080*x, .09, .00), .055, .050, .03); ayak(A, .085*x, .02, .25*x, .9)
    A.elips((0, 1.03, 0), (.130, .17, .100), .05); A.elips((0, 1.13, .01), (.150, .11, .112), .05); A.koni((-.150, 1.215, -.01), (.150, 1.215, -.01), .052, .052, .05)
    A.bukum([(.175, 1.205, 0), (.235, .99, .05), (.06, .98, .20)], [.058, .050, .036], .03); A.bukum([(-.175, 1.205, 0), (-.235, .97, .02), (-.05, .93, .19)], [.058, .050, .036], .03); el(A, (.03, .982, .205), (-1, .1, .2), (0, 1, .2), .9); el(A, (-.02, .925, .20), (1, .1, .2), (0, -1, .2), .9)
    A.kirisik((-.3, .8, -.2), (.3, 1.25, .2), kum(28, (.5, 1.5, .5)), 0.0036)
    rn = np.random.default_rng(4); d = V(.55, 1., .02); d /= np.linalg.norm(d); o = V(.03, .93, .17)
    for i in range(46): q = rn.normal(size=3)*V(1, .4, .7); e = o+d*(.34+.10*rn.random())+q*.060; A.koni(o-d*.28+q*.020, e, .006, .005, .003); A.koni(e, e+d*.055+q*.018, .011, .007, .003)
    v, t = A.ag(6500); O = (.275, 0, -.42); R = .55; ekle(yerles(v, O, R), t)
    H = Alan((-.13, -.22, -.16), (.13, .17, .16), .0046); bas(H, (0, 0, 0), 0, 0, 4); v, t = H.ag(2600); ekle(yerles(yerles(v, (0, 1.415, .012), .1, .93), O, R), t)
def bayrak(dr):
    # direk ve ruzgarda dalgalanan kumas; ustunde ay yildiz kabartmasi
    alt, ust = V(-.955, .255, dr[2]), V(-.816, 2.37, dr[2]-.02); A = Alan((-1.03, .20, dr[2]-.48), (.28, 2.50, dr[2]+.30), .0085)
    A.koni(alt, ust, .0165, .0150, 0); A.elips(ust+V(0, .035, 0), (.026, .034, .026), .004)
    def bz(p):
        y0 = np.interp(p[..., 1], [alt[1], ust[1]], [alt[0], ust[0]]); u = (p[..., 0]-y0)/1.00; U = np.clip(u, 0, 1)
        dal = .060*np.sin(U*7.6-.5)*U**.6+.028*np.sin(U*15+p[..., 1]*5)*U; us = 2.34-.30*U-.10*np.sin(U*5.2)*U**.5; al = 1.56-.36*np.sin(np.clip(U*1.25, 0, 1)*1.9)*U**.9+.17*np.clip(U-.55, 0, 1)
        z = dr[2]-.02+dal-.24*U**1.4; v = np.clip((us-p[..., 1])/(us-al), 0, 1)   # v yukaridan asagi 0..1
        X, Y = u*1.5-.5, v-.5; ay = np.maximum(np.hypot(X, Y)-.25, .20-np.hypot(X-.0625, Y)); a = np.arctan2(Y, -(X-.3208)); k = (a+np.pi/5) % (2*np.pi/5)-np.pi/5; rr = np.hypot(X-.3208, Y); ka = np.abs(k); yl = (rr*np.cos(ka)-.125)*.5257+rr*np.sin(ka)*.8507*.4490/.5257*1.0 if False else (rr*np.cos(ka)-.125)*.0281+rr*np.sin(ka)*.0864; yl = yl/.0909
        kab = .016*np.clip(-np.minimum(ay, yl)/.006, 0, 1); return np.maximum.reduce([(np.abs(p[..., 2]-z)-.011-kab)*.62, (p[..., 1]-us)*.8, (al-p[..., 1])*.8, (p[..., 0]-y0-1.00-.02*np.sin(p[..., 1]*9)), y0-p[..., 0]])
    A.kat(bz, A.lo, A.lo+A.n*A.h, .004); v, t = A.ag(7000); ekle(v, t)
def taban():
    A = Alan((-1.12, -.16, -.72), (.66, .03, .52), .010); rn = np.random.default_rng(2); A.kat(lambda p: np.maximum.reduce([np.abs(p[..., 0]+.22)-.84, np.abs(p[..., 2]+.10)-.56, p[..., 1]-.006-.006*np.sin(p[..., 0]*21+np.sin(p[..., 2]*17)*2), -.09-p[..., 1]])+.01, A.lo, A.lo+A.n*A.h, 0); v, t = A.ag(900); ekle(v, t)
ataturk(); dr = genc(); kiz(); kadin(); bayrak(dr); taban()
v = np.concatenate([p[0] for p in PAR]); k = np.cumsum([0]+[len(p[0]) for p in PAR[:-1]]); t = np.concatenate([p[1]+o for p, o in zip(PAR, k)])
fn = np.cross(v[t[:, 1]]-v[t[:, 0]], v[t[:, 2]]-v[t[:, 0]]); n = np.zeros_like(v, dtype=float); [np.add.at(n, t[:, i], fn) for i in range(3)]; n /= np.linalg.norm(n, axis=1)[:, None]+1e-12
# kabaca ortam kapanmasi: normal yonunde birkac adim izgara doluluk sorgusu
from scipy.spatial import cKDTree
ag = cKDTree(v); ao = np.ones(len(v))
for s in (.03, .07, .14): d, _ = ag.query(v+n*s, workers=2); ao -= .34*np.clip(1-d/s, 0, 1)
ao = np.clip(ao, .25, 1)
q = np.round(v*10000).astype(np.int16); nb = np.round(n*127).astype(np.int8); ab = np.round(ao*255).astype(np.uint8); ix = t.astype(np.uint32 if len(v) > 65535 else np.uint16)
b = lambda a: base64.b64encode(a.tobytes()).decode()
kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); yol = kok+'/varlik/heykel.bin'
# kaba ag: uzaktan gorunus
vk, tk = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_reduction=.94, agg=6); fk = np.cross(vk[tk[:, 1]]-vk[tk[:, 0]], vk[tk[:, 2]]-vk[tk[:, 0]]); nk = np.zeros_like(vk); [np.add.at(nk, tk[:, i], fk) for i in range(3)]; nk /= np.linalg.norm(nk, axis=1)[:, None]+1e-12
import gzip
open(yol, 'wb').write(gzip.compress(json.dumps(dict(p=b(q), n=b(nb), o=b(ab), i=b(ix), g=4 if ix.dtype == np.uint32 else 2, kp=b(np.round(vk*10000).astype(np.int16)), kn=b(np.round(nk*127).astype(np.int8)), ki=b(tk.astype(np.uint16)))).encode(), 9))
print(len(v), 'nokta', len(t), 'ucgen', len(tk), 'kaba', os.path.getsize(yol)//1024, 'KB')

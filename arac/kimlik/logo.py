# İluh kimliği: U harfi kanatlarını kaldırmış bir yarasadır. Simge: aynı yarasa, ay, at başı petrol pompası ve şehrin ışıkları.
import os,sys,cairosvg
SOL=[('L',[(-4.5,110)]),('C',[(-6,100),(-10,91),(-17,84)]),('C',[(-20,95),(-20,106),(-16,116)]), # kulak
 ('C',[(-15,121),(-17,125),(-21,125)]),('C',[(-37,123),(-45,106),(-46,82)]),                      # boyun, on kol
 ('C',[(-46,70),(-46,60),(-48,51)]),('C',[(-45,47),(-41,44),(-35,43)]),('C',[(-40,37),(-49,36),(-54,41)]), # bilek ve basparmak
 ('C',[(-57,30),(-62,19),(-71,8)]),                                                             # kanat ucu
 ('C',[(-67,30),(-71,50),(-85,66)]),('C',[(-72,72),(-67,88),(-73,112)]),('C',[(-57,112),(-46,124),(-43,146)]),('C',[(-31,137),(-17,141),(-11,153)]),('C',[(-8,160),(-5,168),(0,180)])]
def yarasa(cx=0,cy=0,o=1,goz=True):
    n=lambda p,s=1:f'{cx+s*p[0]*o:.4g} {cy+p[1]*o:.4g}'
    d='M'+n((0,109))+''.join(c+' '.join(n(p) for p in q) for c,q in SOL)
    uc=[(0,109)]+[q[-1] for _,q in SOL]
    for i in range(len(SOL)-1,-1,-1):
        c,q=SOL[i]; d+=('L'+n(uc[i],-1)) if c=='L' else 'C'+' '.join(n(p,-1) for p in (q[1],q[0],uc[i]))
    d+='Z'
    if goz:
        for s in(-1,1): r=2.3*o;x,y=cx+s*6.2*o,cy+118*o; d+=f'M{x-r:.4g} {y:.4g}a{r:.3g} {r:.3g} 0 1 0 {2*r:.3g} 0a{r:.3g} {r:.3g} 0 1 0 {-2*r:.3g} 0Z'
    return d
# Harfler: taşa kazınmış gibi uçları açılan gövdeler. Tepe 40, taban 148, orta 94; yarasa 8..180, ortası yine 94.
U,A,M=40,148,94
def govde(x,k=7,u=11.5): # ortasi ince, uclari acik dik cizgi
    return f'M{x-u} {U}H{x+u}C{x+k+.8} {U+9} {x+k} {U+22} {x+k} {U+36}V{A-36}C{x+k} {A-22} {x+k+.8} {A-9} {x+u} {A}H{x-u}C{x-k-.8} {A-9} {x-k} {A-22} {x-k} {A-36}V{U+36}C{x-k} {U+22} {x-k-.8} {U+9} {x-u} {U}Z'
HARF=(f'M22 6.500a10.500 10.500 0 1 1 0 21a10.500 10.500 0 1 1 0 -21Z'+govde(22)
     +govde(74)+f'M74 {A}V{A-13}H104C116 {A-13} 123 {A-18} 126 {A-28}L122.500 {A}Z'
     +govde(334)+govde(400)+f'M334 {M-6.5}V{M+6.5}C352 {M+5} 382 {M+5} 400 {M+6.5}V{M-6.5}C382 {M-5} 352 {M-5} 334 {M-6.5}Z')
YAZI=f'<g fill="currentColor">{''.join(f'<path d="{p}Z"/>' for p in HARF.split("Z") if p)}</g><path class="yar" fill="currentColor" fill-rule="evenodd" d="{yarasa(214,0)}"/>'
def yazi(renk='#e9e2d0',g=424): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 424 188" width="{g}" height="{g*188/424:.0f}" color="{renk}">{YAZI}</svg>'
def pompa(x,y,o): # at basi, saga bakar
    return f'''<g transform="translate({x} {y}) scale({o})" fill="#070b16" stroke="#070b16" stroke-linejoin="round">
<rect x="-78" y="-8" width="150" height="14" stroke="none"/><path d="M-4 -98L-26 -6M-4 -98L24 -6" stroke-width="9" fill="none"/>
<rect x="-72" y="-34" width="30" height="28" stroke="none"/><path d="M-52 -34L-66 -76" stroke-width="7"/><path d="M-66 -46a26 26 0 0 1 36 -4z" stroke-width="4"/>
<g transform="rotate(-11 -4 -98)"><path d="M-76 -98H50" stroke-width="13" fill="none"/><path d="M44 -128C74 -118 82 -88 66 -58C58 -66 48 -78 44 -84Z" stroke-width="4"/></g></g>'''
def simge(b=512,kose=0,olc=1):
    ev='';import random;r=random.Random(5);x=-20
    while x<300:
        w=r.choice([18,22,26]);h=r.choice([16,24,34,46]) if x>30 else 14
        ev+=f'<rect x="{x}" y="{432-h}" width="{w+1}" height="{h+90}" fill="#070b16"/>'
        for q in range(1,int(h//11)+1):
            for u in(4,w-8):
                if r.random()<.62: ev+=f'<rect x="{x+u}" y="{432-h+q*11-6}" width="4.500" height="6" fill="#ffb45c"/>'
        x+=w
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{b}" height="{b}"><defs>
<radialGradient id="g" cx=".5" cy=".43" r=".72"><stop offset="0" stop-color="#4a6492"/><stop offset=".5" stop-color="#1c2c4c"/><stop offset="1" stop-color="#0a1122"/></radialGradient>
<radialGradient id="a" cx=".44" cy=".38" r=".68"><stop offset="0" stop-color="#fff4dc"/><stop offset=".7" stop-color="#f4deb6"/><stop offset="1" stop-color="#e6c48c"/></radialGradient>
<radialGradient id="h" cx=".5" cy=".5" r=".5"><stop offset=".62" stop-color="#ffdca0" stop-opacity=".45"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/></radialGradient>
<clipPath id="k"><rect width="512" height="512" rx="{kose}"/></clipPath></defs><g clip-path="url(#k)"><rect width="512" height="512" fill="url(#g)"/><g transform="translate(256 256) scale({olc}) translate(-256 -256)">
<circle cx="256" cy="226" r="285" fill="url(#h)"/><circle cx="256" cy="226" r="194" fill="url(#a)"/>
<g fill="#cfa772" opacity=".25"><ellipse cx="256" cy="86" rx="40" ry="18"/><ellipse cx="256" cy="150" rx="18" ry="12"/><ellipse cx="102" cy="250" rx="16" ry="26"/><ellipse cx="400" cy="270" rx="18" ry="30"/></g>
{ev}<path d="M-200 440C40 424 150 446 270 436S420 410 712 424V800H-200Z" fill="#070b16"/>{pompa(402,424,1.16)}
<path d="{yarasa(256,34,1.86,False)}" fill="#070b16"/><g fill="#ffb45c"><circle cx="244.500" cy="253.500" r="5.500"/><circle cx="267.500" cy="253.500" r="5.500"/></g></g></g></svg>'''
if __name__=='__main__':
    h=sys.argv[1];os.makedirs(h,exist_ok=True);P=lambda s,f,**k:cairosvg.svg2png(s.encode(),write_to=f'{h}/{f}',**k)
    for b in(180,192,512): P(simge(b),f'{b}.png')
    P(simge(512,olc=.82),'maske.png');open(f'{h}/simge.svg','w').write(simge(512,112));P(yazi(g=1664),'yazi.png')
    open(f'{h}/yazi.svg','w').write(yazi())

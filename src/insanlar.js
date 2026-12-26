// Yanki insanlari: sesin uyandirdigi eski gunler. Iskelet her karede hesaplanir, butun figurler tip basina tek cizimdir.
import * as THREE from 'three';
import { ANA, EKLEM, FIG } from './yanki_bil.js';
import { EKLEM as EKLEM2, FIG as FIG2 } from './ilk_bil.js';
import { U, GLSL_GURULTU, clamp, smooth, lerp } from './ortak.js';
import { AY } from './dunya.js';
const NK = ANA.length, sin = Math.sin, cos = Math.cos, PI = Math.PI; let ham, ham2;
export async function yankiYukle(yol) { if (ham) return; ham = await (await fetch(yol('yanki.bin') + '?v=2')).arrayBuffer(); }
export async function ilkYukle(yol) { if (ham2) return; const r = await fetch(yol('ilk.bin') + '?v=2'); if (!r.ok) throw new Error('ilk.bin yok'); ham2 = await r.arrayBuffer(); }
// ---------- Duruslar: her kemik icin x, y, z donusu. Eklemler: 0 kok 1 bel 2 gogus 3 bas 4 kolL 5 onL 6 kolR 7 onR 8 uylukL 9 baldirL 10 uylukR 11 baldirR ----------
const A = (o, k, x = 0, y = 0, z = 0) => { o[k * 3] = x; o[k * 3 + 1] = y; o[k * 3 + 2] = z; };
const asagi = (o, l = 0, r = 0) => { A(o, 4, l, 0, -.33); A(o, 6, r, 0, .33); A(o, 5, -.18, 0, -.06); A(o, 7, -.18, 0, .06); };
const adim = (o, f, g, e = 1) => { const s = sin(f), c = cos(f); A(o, 8, -.50 * g * s); A(o, 9, g * (.12 + .75 * Math.max(0, c)) ); A(o, 10, .50 * g * s); A(o, 11, g * (.12 + .75 * Math.max(0, -c))); A(o, 1, .04 * g, .07 * g * s * e); A(o, 2, .03, -.12 * g * s * e); o.y = -.018 * g + .024 * g * Math.abs(c); };
export const VURUS = { b: 0 }; // sarkinin vurusu, halay buna uyar
const POZ = {
  dur(o, t) { asagi(o, .03 * sin(t * .9), -.03 * sin(t * .9)); A(o, 2, .02 + .018 * sin(t * 1.5)); A(o, 3, .05 * sin(t * .43), .16 * sin(t * .31)); A(o, 8, 0, 0, .03); A(o, 10, 0, 0, -.03); },
  yuru(o, t, f) { const p = f.faz; adim(o, p, 1); asagi(o, .42 * sin(p), -.42 * sin(p)); A(o, 3, .03, .05 * sin(p * .5)); },
  agir(o, t, f) { const p = f.faz; adim(o, p, .72); asagi(o, .22 * sin(p), -.16 * sin(p)); A(o, 2, .20, -.05 * sin(p)); A(o, 3, .10, .04 * sin(p * .5)); }, // yukle, yorgun
  tasi(o, t, f) { const p = f.faz; adim(o, p, .75); A(o, 1, .22); A(o, 2, .16); A(o, 3, -.18); A(o, 4, -.95, 0, -.25); A(o, 5, -1.75); A(o, 6, -.15 - .2 * sin(p), 0, .33); A(o, 7, -.25); }, // bohca sirtta
  kos(o, t, f) { const p = f.faz; adim(o, p, 1.5); A(o, 1, .16); A(o, 4, .85 * sin(p), 0, -.22); A(o, 5, -1.3); A(o, 6, -.85 * sin(p), 0, .22); A(o, 7, -1.3); A(o, 3, -.14); o.y += .05 * Math.abs(cos(p)); },
  topla(o, t) { const u = (t % 5) / 5, k = smooth(0, .28, u) * smooth(.62, .42, u), s = smooth(.62, .78, u) * smooth(1, .88, u); A(o, 4, -.12, 0, -.24); A(o, 5, -.14); A(o, 6, -2.75 * k - .55 * s - .1, .9 * s, .20 * k + .28); A(o, 7, -.35 * k - .9 * s - .15); A(o, 1, -.06 * k + .08 * s); A(o, 2, -.10 * k + .10 * s, .20 * k + .18 * s); A(o, 3, -.42 * k + .38 * s, .12 * k + .22 * s); o.y = .035 * k; A(o, 8, .05 * k); A(o, 10, -.05 * k); },
  kapi(o, t) { const n = .02 * sin(t * 1.1); A(o, 1, .14 + n); A(o, 2, .16 + n); A(o, 3, .46 + n); A(o, 4, -1.62, -.25, -.40); A(o, 5, -.55); A(o, 6, -1.30, .35, .36); A(o, 7, -.72); A(o, 8, -.10); A(o, 9, .10); A(o, 10, .16); A(o, 11, .06); },
  diz(o, t) { const n = .025 * sin(t * 1.0); o.y = -.455; A(o, 1, .22 + n); A(o, 2, .24 + n); A(o, 3, .40); A(o, 8, -1.52, 0, .06); A(o, 9, 1.60); A(o, 10, .08); A(o, 11, 1.50); A(o, 4, -.80, -.5, -.36); A(o, 5, -.60); A(o, 6, -1.0, .4, .36); A(o, 7, -.45); },
  el(o, t) { POZ.dur(o, t); A(o, 6, -.25, 0, -1.95 + .10 * sin(t * 5)); A(o, 7, 0, 0, -.55 + .42 * sin(t * 5)); A(o, 3, -.10, .05 * sin(t)); },
  cagir(o, t) { const k = smooth(.15, .35, (t * .35) % 1) * smooth(.95, .75, (t * .35) % 1); A(o, 1, -.05 - .07 * k); A(o, 2, -.06 - .10 * k); A(o, 3, -.12 - .16 * k); A(o, 4, -.95, -1.05, -.10); A(o, 5, -2.05); A(o, 6, -.95, 1.05, .10); A(o, 7, -2.05); A(o, 8, -.16); A(o, 9, .12); A(o, 10, .14); },
  saril(o, t) { const n = .03 * sin(t * 1.3); A(o, 1, .06 + n); A(o, 2, .08); A(o, 3, .16, 0, .24); A(o, 4, -1.10, -.75, -.34); A(o, 5, -.95); A(o, 6, -.75, .95, .34); A(o, 7, -1.25); A(o, 8, 0); A(o, 10, 0); o.y = .012 * sin(t * 1.3); },
  halay(o, t, f) { const b = VURUS.b, i = Math.floor(b) % 4, u = b % 1, h = Math.abs(sin(u * PI)), k = smooth(0, .45, u) * smooth(1, .6, u); o.y = -.03 + .055 * h; o.x = .10 * sin(b * PI / 2); A(o, 4, -.12, 0, .10); A(o, 5, -1.55, 0, .55); A(o, 6, -.12, 0, -.10); A(o, 7, -1.55, 0, -.55); A(o, 1, .05 * h); A(o, 2, -.05, .06 * sin(b * PI / 2)); A(o, 3, -.06, .08 * sin(b * PI / 2)); A(o, 8, i === 3 ? -.95 * k : -.22 * h); A(o, 9, i === 3 ? .75 * k : .35 * h); A(o, 10, i === 1 ? -.80 * k : -.18 * h); A(o, 11, i === 1 ? .85 * k : .30 * h); },
  alkis(o, t) { const p = Math.abs(sin(VURUS.b * PI)); POZ.dur(o, t); A(o, 4, -.80, -.70 - .30 * p, -.20); A(o, 5, -1.35); A(o, 6, -.80, .70 + .30 * p, .20); A(o, 7, -1.35); A(o, 3, -.06, .1 * sin(t)); o.y = .02 * p; },
  calis(o, t) { const s = sin(t * 2.1); A(o, 1, .20 + .16 * s); A(o, 2, .14 + .12 * s); A(o, 3, .12); A(o, 4, -1.15 + .35 * s, -.45, -.34); A(o, 5, -.70 - .30 * s); A(o, 6, -1.05 + .35 * s, .45, .34); A(o, 7, -.75 - .30 * s); A(o, 8, -.45); A(o, 9, .40); A(o, 10, .35); A(o, 11, .12); o.y = -.05; },
  bekle(o, t) { asagi(o, .02, 0); A(o, 7, -.04); A(o, 2, .05 + .02 * sin(t * 1.2)); A(o, 3, .10 * sin(t * .5), .55 * sin(t * .37)); }, // yabanci sehirde, elinde bavul
  mum(o, t, f) { if (f.hiz > .05) { adim(o, f.faz, .6); } A(o, 4, -.40, -.95, -.26); A(o, 5, -1.40); A(o, 6, -.50, .45, .28); A(o, 7, -1.10); A(o, 3, .14); A(o, 2, .05 + .015 * sin(t * 1.3)); },
  bak(o, t) { POZ.dur(o, t); A(o, 6, -1.45, .95, -.10); A(o, 7, -2.0); A(o, 3, -.16, .12 * sin(t * .4)); A(o, 2, -.06); },
  elele(o, t) { POZ.dur(o, t); A(o, 4, -.05, 0, -.02); A(o, 6, -.05, 0, .02); A(o, 3, -.10, .22 * sin(t * .3)); },
};
// tip, esya ve kiyafet renkleri (alt, ust)
const RENK = [[.25, .20, .15], [.13, .15, .20], [.33, .085, .07], [.11, .20, .17], [.34, .26, .14], [.20, .10, .15], [.38, .35, .30], [.09, .11, .16]];
const TIPLER = ['yasli', 'genc', 'kadin', 'cocuk', 'isci'];
const V3 = THREE.Vector3, _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _e = new THREE.Euler(), _d = Array.from({ length: NK }, () => new THREE.Matrix4());
const EK = Object.fromEntries(Object.entries({ ...EKLEM, ...EKLEM2 }).map(([k, l]) => [k, l.map(a => new V3(...a))])), YAKIN = 17; // bu uzakliktan sonra hafif model
export class Insanlar {
  constructor(sahne, kal) {
    this.g = new THREE.Group(); sahne.add(this.g); this.l = []; this.uni = { uTime: U.uTime, uAy: { value: AY }, uSis: { value: new THREE.Color() }, uSisY: { value: 0 }, uIs: { value: new THREE.Color(1.5, 1.2, .8) }, uOr: { value: new THREE.Color(.24, .27, .36) }, uKen: { value: new THREE.Color(1, .62, .26) }, uAtes: { value: new THREE.Vector4() } };
    this.M = { dusuk: 48, orta: 72, yuksek: 96 }[kal.ad]; this.tip = {};
    this.kume(TIPLER, FIG, ham);
  }
  ilkler() { if (!this.tip.avci) this.kume(['avci', 'ana', 'ufak'], FIG2, ham2); }
  kume(L, FIG, ham) {
    const M = this.M; for (const tad of L) for (const ek of ['', '_u']) { const ad = tad + ek, f = FIG[ad], g = new THREE.InstancedBufferGeometry(), B = (T, o, k, n) => new THREE.BufferAttribute(new T(ham, o, f.n * k), k, n); g.index = new THREE.BufferAttribute(new Uint16Array(ham, f.ix, f.t), 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(new Int16Array(ham, f.p, f.n * 3)).map(x => x / 8000), 3)); g.setAttribute('normal', B(Int8Array, f.nr, 3, true)); g.setAttribute('aM', B(Uint8Array, f.m, 4, false)); g.setAttribute('aI', B(Uint8Array, f.i, 4, false)); g.setAttribute('aW', B(Uint8Array, f.w, 4, true));
      const a = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4), s = new THREE.InstancedBufferAttribute(new Float32Array(M), 1); a.usage = b.usage = s.usage = THREE.DynamicDrawUsage; g.setAttribute('iP', a); g.setAttribute('iA', b); g.setAttribute('iS', s); const d = new Float32Array(NK * 3 * M * 4), tx = new THREE.DataTexture(d, NK * 3, M, THREE.RGBAFormat, THREE.FloatType); tx.needsUpdate = true;
      const m = new THREE.Mesh(g, this.mat(tx)); m.frustumCulled = false; m.renderOrder = 8; m.visible = false; g.instanceCount = 1; this.g.add(m); this.tip[ad] = { m, g, a, b, s, d, tx, J: EK[tad] }; }
  }
  mat(tx) {
    return new THREE.ShaderMaterial({ uniforms: { ...this.uni, tK: { value: tx }, uR: { value: RENK.map(r => new V3(...r)) } }, transparent: true, depthWrite: true, vertexShader: `
      attribute vec4 aM,aI,aW,iP,iA;attribute float iS;uniform sampler2D tK;varying vec3 vN,vW,vL;varying vec3 vM;varying vec4 vA;varying float vS;varying vec3 vL0;
      mat4 kem(float k){int x=int(k+.5)*3;vec4 a=texelFetch(tK,ivec2(x,gl_InstanceID),0),b=texelFetch(tK,ivec2(x+1,gl_InstanceID),0),c=texelFetch(tK,ivec2(x+2,gl_InstanceID),0);return transpose(mat4(a,b,c,vec4(0.,0.,0.,1.)));}
      void main(){float es=aM.z/50.;vA=iA;vS=iS;vM=vec3(aM.x/18.,aM.y/255.,aM.w/100.-1.);vL0=position;if(iA.x<.004||es>.5&&abs(es-iA.y)>.5){gl_Position=vec4(9.);return;}
      vec4 w=aW/(aW.x+aW.y+aW.z+aW.w);mat4 m=kem(aI.x)*w.x+kem(aI.y)*w.y;if(w.z>.01)m+=kem(aI.z)*w.z+kem(aI.w)*w.w;vec4 q=m*vec4(position,1.);vec3 n=mat3(m)*normal;vL=q.xyz;float c=cos(iP.w),s=sin(iP.w);mat3 y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vW=iP.xyz+y*q.xyz*iS;vN=y*n;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: GLSL_GURULTU + `uniform float uTime,uSisY;uniform vec4 uAtes;uniform vec3 uAy,uSis,uIs,uOr,uKen,uR[8];varying vec3 vN,vW,vL,vM,vL0;varying vec4 vA;varying float vS;
      void main(){float a=vA.x;vec3 q=vL*vec3(9.,7.,9.);float n=gn(q+vec3(0.,-uTime*.6,vA.z*37.))*.7+gn(q*2.7+vA.z*9.)*.3,e=a*1.45-.18-(vL.y/1.75)*.24-n*.95+.05;if(e<0.&&a<.995)discard;
       vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-vW);int m=int(vM.x+.5);float h=fract(vA.z*7.31),h2=fract(vA.z*3.17+.4),h3=fract(vA.z*5.7),uz=length(cameraPosition-vW),yk=smoothstep(16.,5.,uz);
       vec3 u=uR[int(h*7.99)],k=uR[int(h2*7.99)],ten=mix(vec3(.50,.31,.20),vec3(.34,.20,.125),h3),sac=mix(vec3(.030,.022,.018),vec3(.30,.28,.26),step(.86,fract(vA.z*11.7)));float pr=.86,par2=.03;
       vec3 c=m==0?mix(u,vec3(.52,.49,.43),step(.5,h3)*.75):m==1?mix(k*.72,vec3(.10,.095,.10)+.10*h3,vS<.0?0.:.35):m==2?ten:m==3?(vM.z>.8?mix(vec3(.60,.57,.52),uR[int(h3*7.99)],.18):vM.z>.2?mix(vec3(.55,.36,.05),vec3(.55,.54,.50),step(.5,h2)):vM.z<-.5?vec3(.52,.49,.44):mix(vec3(.10,.085,.07),vec3(.17,.15,.13),h2)):m==4?vec3(.055,.04,.032):m==5?u*.40:m==6?vec3(.25,.15,.08):m==7?vec3(.55,.05,.03):m==8?vec3(1.,.75,.35):m==9?sac:m==10?mix(vec3(.55,.53,.50),vec3(.035,.018,.010),clamp(vM.z,0.,1.)):m==12?mix(vec3(.30,.19,.105),vec3(.44,.33,.20),h):m==13?mix(vec3(.13,.085,.05),vec3(.30,.24,.17),h2):mix(vec3(.45,.12,.08),k,.45);
       if(m==2){float kl=clamp(vM.z,0.,1.);c=mix(c,vec3(.42,.17,.13),clamp(-vM.z,0.,1.)*.55);c*=1.+.10*(gn(vL0*60.)-.5)+.06*(gn(vL0*190.)-.5)*yk;c=mix(c,sac*1.2,kl*(.55+.45*gn(vL0*vec3(260.,120.,260.))));pr=.55;par2=.10*(1.-kl);}
       else if(m==10){pr=.12;par2=.9;}else if(m==9){c*=.7+.7*gn(vL0*vec3(210.,40.,210.));pr=.5;par2=.16;}
       else if(m==12){c*=.62+.75*gn(vL0*vec3(9.,6.,9.))*.9;c*=.86+.28*gn(vL0*70.);c=mix(c,vec3(.10,.06,.035),smoothstep(.62,.80,gn(vL0*5.+vA.z*30.))*.5);pr=.7;par2=.05;}else if(m==13){c*=.45+1.1*gn(vL0*vec3(150.,45.,150.));}
       else if(m==4){pr=.45;par2=.12;}else if(m<6||m==11){ // dokuma, kirlenme ve desen
        vec3 q=vL0*vec3(26.,9.,26.);c*=.86+.24*gn(q);vec2 dk=vec2(atan(vL0.z,vL0.x)*70.,vL0.y*330.);c*=1.+yk*.07*(sin(dk.x*4.)*sin(dk.y));
        if(m==1&&h3<.5)c*=1.-.28*smoothstep(.80,.95,sin(vL0.x*150.+vL0.z*40.));if(m==3&&vM.z>.8){float ds=smoothstep(.62,.80,sin(vL0.x*130.+vL0.y*130.)*sin(vL0.x*130.-vL0.y*130.+vL0.z*70.));c=mix(c,uR[int(h2*7.99)]*.8,ds*.6*step(.35,h));}if(m==3&&vM.z<-.5){vec2 pq=vec2(atan(vL0.z,vL0.x)*9.,vL0.y*38.+vL0.x*14.);float ds=max(smoothstep(.78,.92,sin(pq.x*6.+pq.y*3.)),smoothstep(.78,.92,sin(pq.x*6.-pq.y*3.)));c=mix(c,h3<.5?vec3(.05):vec3(.30,.03,.03),ds*.75);}if(m==3&&vM.z>.2&&vM.z<.8){pr=.35;par2=.22;}if(m==11)c=mix(c,vec3(.62,.50,.28),.7*step(.62,fract(vL0.y*42.+vL0.x*4.)));c*=mix(1.,.70+.3*gn(vL0*14.),smoothstep(.55,.0,vL0.y));
        vec3 eg=vec3(gn(vL0*150.),gn(vL0*150.+9.),gn(vL0*150.+17.))-.5;N=normalize(N+eg*.06*yk);}
       vec3 L0=normalize(uAy);float d0=dot(N,L0),d=clamp(d0*.75+.25,0.,1.);d*=d;if(m==2)d=mix(d,clamp(d0*.6+.4,0.,1.),.4);float ol=vM.y,oo=ol*ol;vec3 r=c*(uOr*(.55+.45*N.y)*1.75*(.25+.75*ol)+uIs*1.15*d*(.30+.70*ol));if(m==2)r+=c*vec3(.9,.25,.10)*uIs*.10*pow(1.-abs(dot(N,V)),1.5);
       vec3 HH=normalize(L0+V);r+=uIs*par2*pow(max(0.,dot(N,HH)),mix(90.,8.,pr))*max(0.,d0+.2)*ol;
       if(uAtes.w>.01){vec3 L=uAtes.xyz-vW;float l2=dot(L,L);r+=c*vec3(1.,.58,.24)*uAtes.w*(.18+.82*max(0.,dot(N,L)/sqrt(l2)))*16./(3.+l2)*(.4+.6*oo);}
       float kn=pow(1.-clamp(dot(N,V),0.,1.),2.6),ya=smoothstep(.13,0.,e)*step(a,.995);float par=.55+.45*sin(uTime*1.3+vA.z*40.);r+=uKen*(kn*(.42+.18*par)*(1.-.45*vA.w)+ya*2.2);if(m==8)r+=vec3(3.2,1.9,.7)*(.8+.2*sin(uTime*13.+vA.z*50.));r+=uKen*vA.w*(.10+.55*kn);
       float s=1.-exp(-uz*uz*uSisY*uSisY);r=mix(r,uSis,s);gl_FragColor=vec4(r,smoothstep(0.,.06,e+step(.995,a)));}` });
  }
  // f: {tip, p, yaw, poz, es, sc, hiz, yol}
  ekle(o) { const f = { tip: 'genc', p: new V3(), yaw: 0, poz: 'dur', es: 0, sc: 1, hiz: 0, faz: Math.random() * 6.28, t0: Math.random() * 9, a: 0, hed: 1, r: Math.random(), par: 0, kar: 1, gor: true, sn: .9, ...o }; f.yawH = f.yaw; f.o = new Float32Array(NK * 3); f.o.y = f.o.x = 0; f.e = new Float32Array(NK * 3); f.e.y = f.e.x = 0; f.pe = f.poz; if ((f.tip === 'cocuk' || f.tip === 'ufak') && !o.sc) f.sc = .66 + Math.random() * .1; else if (!o.sc) f.sc = (f.tip === 'kadin' ? .95 : 1) * (.96 + Math.random() * .08); this.l.push(f); return f; }
  sil(f) { f.hed = 0; f.ol = 1; }
  temizle(hemen) { for (const f of this.l) { f.hed = 0; f.ol = 1; if (hemen) f.a = 0; } if (hemen) { this.l.length = 0; for (const k in this.tip) this.tip[k].m.visible = false; } }
  guncelle(dt, kam, sis, sisY) {
    if (sis) { this.uni.uSis.value.copy(sis); this.uni.uSisY.value = sisY; } const t = U.uTime.value, say = {}; for (const k in this.tip) say[k] = 0; this.kare = (this.kare || 0) + 1;
    for (let q = this.l.length - 1; q >= 0; q--) { const f = this.l[q]; f.a += clamp(f.hed - f.a, -dt / f.sn, dt / f.sn); if (f.ol && f.a <= 0) { this.l.splice(q, 1); continue; } if (f.gun) f.gun(dt, f); if (f.hiz) { f.faz += dt * f.hiz * (f.poz === 'kos' ? 3.0 : 4.3) / f.sc; if (!f.kendi) { f.p.x += sin(f.yaw) * f.hiz * dt; f.p.z += cos(f.yaw) * f.hiz * dt; } } if (f.yer) f.p.y = f.yer(f.p.x, f.p.z); f.yaw += Math.atan2(sin(f.yawH - f.yaw), cos(f.yawH - f.yaw)) * (1 - Math.exp(-dt * 4)); }
    this.l.forEach((f, q) => { if (f.a <= 0) return; const uz = kam ? Math.hypot(f.p.x - kam.x, f.p.y - kam.y, f.p.z - kam.z) : 0; if (uz > (f.uzak || 420)) return; const ta = f.tip + (uz > YAKIN + (f.uza ? -2 : 2) ? '_u' : ''), T = this.tip[ta], i = say[ta]; if (i >= this.M) return; if (f.ta !== ta) { f.ta = ta; f.uza = ta !== f.tip; f.ic = -1; } say[ta]++; T.a.setXYZW(i, f.p.x, f.p.y, f.p.z, f.yaw); T.b.setXYZW(i, f.a, f.es, f.r, f.par); T.s.setX(i, f.sc);
      if (f.poz !== f.pe) { f.pe = f.poz; f.e.set(f.o); f.e.y = f.o.y; f.e.x = f.o.x; f.kar = 0; } f.kar = Math.min(1, f.kar + dt * 2.2); const o = f.o; if (uz < 90 || (this.kare + q) % 3 === 0 || !f.k0) { f.k0 = 1; o.fill(0); o.y = o.x = 0; POZ[f.poz](o, t + f.t0, f); if (f.kar < 1) { const k = smooth(0, 1, f.kar); for (let a = 0; a < o.length; a++) o[a] = lerp(f.e[a], o[a], k); o.y = lerp(f.e.y, o.y, k); o.x = lerp(f.e.x, o.x, k); } if (f.basY) o[10] += f.basY; this.kemik(o, T.d, i, T.J); } else this.tasiK(T, i, f); f.ic = i; });
    for (const k in this.tip) { const T = this.tip[k], n = say[k]; T.g.instanceCount = n; T.m.visible = n > 0; if (n) { T.a.needsUpdate = T.b.needsUpdate = T.s.needsUpdate = true; T.tx.needsUpdate = true; } }
  }
  tasiK(T, i, f) { if (f.ic === i || f.ic === undefined) return; this.kemik(f.o, T.d, i, T.J); }
  kemik(o, d, i, J) { let k0 = i * NK * 12; for (let k = 0; k < NK; k++) { const j = J[k], a = ANA[k]; _e.set(o[k * 3], o[k * 3 + 1], o[k * 3 + 2], 'ZXY'); _r.makeRotationFromEuler(_e); _r.elements[12] = j.x + (k ? 0 : o.x || 0); _r.elements[13] = j.y + (k ? 0 : o.y || 0); _r.elements[14] = j.z; _m.makeTranslation(-j.x, -j.y, -j.z); _d[k].multiplyMatrices(_r, _m); if (a >= 0) _d[k].premultiply(_d[a]); const e = _d[k].elements; for (let s = 0; s < 3; s++) { d[k0++] = e[s]; d[k0++] = e[4 + s]; d[k0++] = e[8 + s]; d[k0++] = e[12 + s]; } } }
}

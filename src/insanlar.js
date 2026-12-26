// Yanki insanlari: sesin uyandirdigi eski gunler. Iskelet her karede hesaplanir, butun figurler tip basina tek cizimdir.
import * as THREE from 'three';
import { KEM, FIG } from './yanki_bil.js';
import { U, GLSL_GURULTU, clamp, smooth, lerp } from './ortak.js';
import { AY } from './dunya.js';
const NK = KEM.length, sin = Math.sin, cos = Math.cos, PI = Math.PI; let ham;
export async function yankiYukle(yol) { if (ham) return; ham = await (await fetch(yol('yanki.bin'))).arrayBuffer(); }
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
const RENK = [[.30, .25, .20], [.17, .20, .27], [.40, .12, .10], [.14, .27, .25], [.42, .33, .18], [.28, .16, .30], [.46, .44, .40], [.12, .15, .22]];
const TIPLER = ['yasli', 'genc', 'kadin', 'cocuk', 'isci'];
const V3 = THREE.Vector3, _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _e = new THREE.Euler(), _d = Array.from({ length: NK }, () => new THREE.Matrix4()), J = KEM.map(k => new V3(k[1], k[2], k[3]));
export class Insanlar {
  constructor(sahne, kal) {
    this.g = new THREE.Group(); sahne.add(this.g); this.l = []; this.uni = { uTime: U.uTime, uAy: { value: AY }, uSis: { value: new THREE.Color() }, uSisY: { value: 0 }, uIs: { value: new THREE.Color(1.5, 1.2, .8) }, uOr: { value: new THREE.Color(.24, .27, .36) }, uKen: { value: new THREE.Color(1, .62, .26) }, uAtes: { value: new THREE.Vector4() } };
    const M = this.M = { dusuk: 48, orta: 72, yuksek: 96 }[kal.ad]; this.tip = {};
    for (const ad of TIPLER) { const f = FIG[ad], g = new THREE.InstancedBufferGeometry(), B = (T, o, k, n) => new THREE.BufferAttribute(new T(ham, o, f.n * k), k, n); g.index = new THREE.BufferAttribute(new Uint16Array(ham, f.ix, f.t), 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(new Int16Array(ham, f.p, f.n * 3)).map(x => x / 8000), 3)); g.setAttribute('normal', B(Int8Array, f.nr, 3, true)); g.setAttribute('aM', B(Uint8Array, f.m, 3, false)); g.setAttribute('aI', B(Uint8Array, f.i, 4, false)); g.setAttribute('aW', B(Uint8Array, f.w, 4, true));
      const a = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4), s = new THREE.InstancedBufferAttribute(new Float32Array(M), 1); a.usage = b.usage = s.usage = THREE.DynamicDrawUsage; g.setAttribute('iP', a); g.setAttribute('iA', b); g.setAttribute('iS', s); const d = new Float32Array(NK * 3 * M * 4), tx = new THREE.DataTexture(d, NK * 3, M, THREE.RGBAFormat, THREE.FloatType); tx.needsUpdate = true;
      const m = new THREE.Mesh(g, this.mat(tx)); m.frustumCulled = false; m.renderOrder = 8; m.visible = false; g.instanceCount = 1; this.g.add(m); this.tip[ad] = { m, g, a, b, s, d, tx }; }
  }
  mat(tx) {
    return new THREE.ShaderMaterial({ uniforms: { ...this.uni, tK: { value: tx }, uR: { value: RENK.map(r => new V3(...r)) } }, transparent: true, depthWrite: true, vertexShader: `
      attribute vec3 aM;attribute vec4 aI,aW,iP,iA;attribute float iS;uniform sampler2D tK;varying vec3 vN,vW,vL;varying vec3 vM;varying vec4 vA;varying float vS;
      mat4 kem(float k){int x=int(k+.5)*3;vec4 a=texelFetch(tK,ivec2(x,gl_InstanceID),0),b=texelFetch(tK,ivec2(x+1,gl_InstanceID),0),c=texelFetch(tK,ivec2(x+2,gl_InstanceID),0);return transpose(mat4(a,b,c,vec4(0.,0.,0.,1.)));}
      void main(){float es=aM.z/50.;vA=iA;vS=iS;vM=vec3(aM.x/25.,aM.y/255.,es);if(iA.x<.004||es>.5&&abs(es-iA.y)>.5){gl_Position=vec4(9.);return;}
      vec4 w=aW/(aW.x+aW.y+aW.z+aW.w);mat4 m=kem(aI.x)*w.x+kem(aI.y)*w.y;if(w.z>.01)m+=kem(aI.z)*w.z+kem(aI.w)*w.w;vec4 q=m*vec4(position,1.);vec3 n=mat3(m)*normal;vL=q.xyz;float c=cos(iP.w),s=sin(iP.w);mat3 y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vW=iP.xyz+y*q.xyz*iS;vN=y*n;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: GLSL_GURULTU + `uniform float uTime,uSisY;uniform vec4 uAtes;uniform vec3 uAy,uSis,uIs,uOr,uKen,uR[8];varying vec3 vN,vW,vL,vM;varying vec4 vA;varying float vS;
      void main(){float a=vA.x;vec3 q=vL*vec3(9.,7.,9.);float n=gn(q+vec3(0.,-uTime*.6,vA.z*37.))*.7+gn(q*2.7+vA.z*9.)*.3,e=a*1.45-.18-(vL.y/1.75)*.24-n*.95+.05;if(e<0.&&a<.995)discard;
       vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-vW);int m=int(vM.x+.5);float h=fract(vA.z*7.31),h2=fract(vA.z*3.17+.4);vec3 u=uR[int(h*7.99)],k=uR[int(h2*7.99)],c=m==0?u:m==1?k*.75:m==2?vec3(.46,.29,.19):m==3?mix(vec3(.58,.54,.47),uR[int(fract(vA.z*5.7)*7.99)],.35):m==4?vec3(.05,.04,.035):m==5?u*.42:m==6?vec3(.25,.15,.08):m==7?vec3(.55,.05,.03):vec3(1.,.75,.35);
       if(m<6&&m!=2){c*=.82+.30*gn(vL*vec3(26.,9.,26.));}float d=clamp(dot(N,normalize(uAy))*.6+.4,0.,1.);d*=d;float ol=vM.y;vec3 r=c*(uOr*(.55+.45*N.y)*1.6+uIs*d)*(.35+.65*ol);if(uAtes.w>.01){vec3 L=uAtes.xyz-vW;float l2=dot(L,L);r+=c*vec3(1.,.58,.24)*uAtes.w*(.25+.75*max(0.,dot(N,L)/sqrt(l2)))*16./(3.+l2)*(.5+.5*ol);}
       float kn=pow(1.-clamp(dot(N,V),0.,1.),2.6),ya=smoothstep(.13,0.,e)*step(a,.995);float par=.55+.45*sin(uTime*1.3+vA.z*40.);r+=uKen*(kn*(.75+.25*par)*(1.-.45*vA.w)+ya*2.2);if(m==8)r+=vec3(3.2,1.9,.7)*(.8+.2*sin(uTime*13.+vA.z*50.));r+=uKen*vA.w*(.10+.55*kn);
       float uz=length(cameraPosition-vW),s=1.-exp(-uz*uz*uSisY*uSisY);r=mix(r,uSis,s);gl_FragColor=vec4(r,smoothstep(0.,.06,e+step(.995,a)));}` });
  }
  // f: {tip, p, yaw, poz, es, sc, hiz, yol}
  ekle(o) { const f = { tip: 'genc', p: new V3(), yaw: 0, poz: 'dur', es: 0, sc: 1, hiz: 0, faz: Math.random() * 6.28, t0: Math.random() * 9, a: 0, hed: 1, r: Math.random(), par: 0, kar: 1, gor: true, sn: .9, ...o }; f.yawH = f.yaw; f.o = new Float32Array(NK * 3); f.o.y = f.o.x = 0; f.e = new Float32Array(NK * 3); f.e.y = f.e.x = 0; f.pe = f.poz; if (f.tip === 'cocuk' && !o.sc) f.sc = .66 + Math.random() * .1; else if (!o.sc) f.sc = (f.tip === 'kadin' ? .95 : 1) * (.96 + Math.random() * .08); this.l.push(f); return f; }
  sil(f) { f.hed = 0; f.ol = 1; }
  temizle(hemen) { for (const f of this.l) { f.hed = 0; f.ol = 1; if (hemen) f.a = 0; } if (hemen) { this.l.length = 0; for (const k in this.tip) this.tip[k].m.visible = false; } }
  guncelle(dt, kam, sis, sisY) {
    if (sis) { this.uni.uSis.value.copy(sis); this.uni.uSisY.value = sisY; } const t = U.uTime.value, say = {}; for (const k in this.tip) say[k] = 0; this.kare = (this.kare || 0) + 1;
    for (let q = this.l.length - 1; q >= 0; q--) { const f = this.l[q]; f.a += clamp(f.hed - f.a, -dt / f.sn, dt / f.sn); if (f.ol && f.a <= 0) { this.l.splice(q, 1); continue; } if (f.gun) f.gun(dt, f); if (f.hiz) { f.faz += dt * f.hiz * (f.poz === 'kos' ? 3.0 : 4.3) / f.sc; if (!f.kendi) { f.p.x += sin(f.yaw) * f.hiz * dt; f.p.z += cos(f.yaw) * f.hiz * dt; } } if (f.yer) f.p.y = f.yer(f.p.x, f.p.z); f.yaw += Math.atan2(sin(f.yawH - f.yaw), cos(f.yawH - f.yaw)) * (1 - Math.exp(-dt * 4)); }
    this.l.forEach((f, q) => { if (f.a <= 0) return; const T = this.tip[f.tip], i = say[f.tip]; if (i >= this.M) return; const uz = kam ? Math.hypot(f.p.x - kam.x, f.p.y - kam.y, f.p.z - kam.z) : 0; if (uz > (f.uzak || 420)) return; say[f.tip]++; T.a.setXYZW(i, f.p.x, f.p.y, f.p.z, f.yaw); T.b.setXYZW(i, f.a, f.es, f.r, f.par); T.s.setX(i, f.sc);
      if (f.poz !== f.pe) { f.pe = f.poz; f.e.set(f.o); f.e.y = f.o.y; f.e.x = f.o.x; f.kar = 0; } f.kar = Math.min(1, f.kar + dt * 2.2); const o = f.o; if (uz < 90 || (this.kare + q) % 3 === 0 || !f.k0) { f.k0 = 1; o.fill(0); o.y = o.x = 0; POZ[f.poz](o, t + f.t0, f); if (f.kar < 1) { const k = smooth(0, 1, f.kar); for (let a = 0; a < o.length; a++) o[a] = lerp(f.e[a], o[a], k); o.y = lerp(f.e.y, o.y, k); o.x = lerp(f.e.x, o.x, k); } if (f.basY) o[10] += f.basY; this.kemik(o, T.d, i); } else this.tasiK(T, i, f); f.ic = i; });
    for (const k in this.tip) { const T = this.tip[k], n = say[k]; T.g.instanceCount = n; T.m.visible = n > 0; if (n) { T.a.needsUpdate = T.b.needsUpdate = T.s.needsUpdate = true; T.tx.needsUpdate = true; } }
  }
  tasiK(T, i, f) { if (f.ic === i || f.ic === undefined) return; this.kemik(f.o, T.d, i); }
  kemik(o, d, i) { let k0 = i * NK * 12; for (let k = 0; k < NK; k++) { const j = J[k], a = KEM[k][0]; _e.set(o[k * 3], o[k * 3 + 1], o[k * 3 + 2], 'ZXY'); _r.makeRotationFromEuler(_e); _r.elements[12] = j.x + (k ? 0 : o.x || 0); _r.elements[13] = j.y + (k ? 0 : o.y || 0); _r.elements[14] = j.z; _m.makeTranslation(-j.x, -j.y, -j.z); _d[k].multiplyMatrices(_r, _m); if (a >= 0) _d[k].premultiply(_d[a]); const e = _d[k].elements; for (let s = 0; s < 3; s++) { d[k0++] = e[s]; d[k0++] = e[4 + s]; d[k0++] = e[8 + s]; d[k0++] = e[12 + s]; } } }
}

// Hasankeyf vadisi: arazi, su, gokyuzu ve yapilar. 1 birim = 1 metre, x dogu, z guney.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as Y from './yapi.js';
import { UH, GLSL_HALKA, halka } from './etki.js';
import { suru } from './yarasa.js';
import { Atli, insanGeo } from './atli.js';
import { U, yama, GLSL_GURULTU, GLSL_SONAR, smooth, lerp, rng, f2, n2, clamp, kaynak, al } from './ortak.js';

export const YER = {
  kopru: new THREE.Vector3(75, -46, 12), minare: new THREE.Vector3(15, -31, 88),
  turbe: new THREE.Vector3(-70, -33, -92), kale: new THREE.Vector3(-120, 72, 128), han: new THREE.Vector3(-88, -28, 66), yTurbe: new THREE.Vector3(122, 7, -224), yMinare: new THREE.Vector3(172, 7, -226), yeni: new THREE.Vector3(150, 24, -232),
};
// Son gunun dort avlusu: nar agaci, kapi, mezar, cocuklar
export const AVLU = [[4, 74], [46, 128], [100, 104], [142, 96]];
export const nehirZ = (x) => 14 * Math.sin(x * .009) + 5 * Math.sin(x * .023);
// Kale kayasi: yuvarlatilmis dikdortgen uzakligi
export function kaleSd(x, z) {
  const w = 9 * (f2(x * .035, z * .035) - .5) * 2 + 3 * (n2(x * .15, z * .15) - .5);
  const qx = Math.abs(x + 120) - 72, qz = Math.abs(z - 128) - 26;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 32 + w;
}
export function yukseklik(x, z, dar = 0) {
  const zc = nehirZ(x), dz = z - zc, g = f2(x * .012 + 7, z * .012 + 3), k = f2(x * .05, z * .05);
  let h;
  if (dz > 0) { // guney yaka
    h = lerp(-47, -32 + 3 * k, smooth(38, 50, dz));
    h += 12 * smooth(80, 190, dz);
    const sinir = 232 + 60 * (g - .5) - 26 * Math.sin(x * .021);
    const ust = 58 + 44 * g + 10 * k;
    h = lerp(h, ust, smooth(sinir, sinir + 12 + 14 * k, dz));
    const kany = Math.abs(((x + 60 * Math.sin(z * .011) + 1040) % 190) - 95);
    if (dz > sinir) h = lerp(-14, h, smooth(9, 22 + 8 * k, kany));
  } else {
    h = lerp(-47, -34 + 3 * k, smooth(38, 52, -dz));
    h += 16 * smooth(110, 190, -dz);
    h = lerp(h, 30 + 52 * g + 8 * k, smooth(195 + 50 * (g - .5), 245 + 60 * k, -dz));
  }
  { const tx = Math.max(Math.abs(x - 205) - 112, 0), tz = Math.max(Math.abs(z + 250) - 36, 0), dT = Math.hypot(tx, tz) + 6 * (k - .5); h = lerp(7 + 1.2 * k + 5 * smooth(-232, -285, z), h, smooth(0, 30, dT)); }
  const s = kaleSd(x, z) + dar;
  if (s < 14) {
    const ust = 70 + 5 * k + 6 * smooth(-60, -170, x);
    h = Math.max(h, lerp(ust, h, smooth(-1, 9, s)));
    if (s > -3 && s < 9) h -= 3 * n2(x * .3, z * .3);
  }
  return h;
}
const _n = new THREE.Vector3();
export function yuzeyNormal(x, z) { const e = 1.2; return _n.set(yukseklik(x - e, z) - yukseklik(x + e, z), 2 * e, yukseklik(x, z - e) - yukseklik(x, z + e)).normalize(); }


const yerel = (o, v) => { if (!v) return o; const c = o.renk.replace(/length\(cameraPosition-vW\)/g, '1.').replace(/\bvW\b/g, 'vL').replace(/\buAni\b/g, '.9'); return { ...o, ad: o.ad + 'mini', renk: c, vBas: (o.vBas || '') + 'varying vec3 vL;', vKod: (o.vKod || '') + 'vL=position;', fBas: (o.fBas || '') + 'varying vec3 vL;' }; };
export const araziMat = (ev = true, mini = false) => yama(new THREE.MeshStandardMaterial({ metalness: 0, vertexColors: true }), yerel({
  ad: 'arazi' + ev, doku: 1,
  renk: `float dik=1.-abs(gN.y);float yamac=smoothstep(.16,.42,dik+.12*(gn(vW*.4)-.5));
   vec3 k1=vec3(0.),k2=vec3(0.),t1=vec3(0.),t2=vec3(0.),dk=vec3(0.),dt=vec3(0.);float p1=.9,p2=.9,pz;
   if(yamac>.01){yanDoku(tKc,tKn,vec3(vW.x,vW.y*.36+3.*gn(vW*.04),vW.z),gN,.062,1.0,k1,dk,p1);yanDoku(tKc,tKn,vW.zyx*vec3(1.,1.,1.)+17.,gN.zyx,.0125,.9,k2,dk,pz);k1=k1*(.35+1.1*dot(k2,vec3(.5)));}
   if(yamac<.99){ustDoku(tTc,tTn,vW,.11,.8,t1,dt,p2);ustDoku(tTc,tTn,vW+31.,.017,.35,t2,dt,pz);t1*=.45+1.35*dot(t2,vec3(.5));}
   vec3 kc=mix(t1,k1,yamac);dN=normalize(gN+mix(dt,dk,yamac)*smoothstep(520.,60.,length(cameraPosition-vW)));pur=mix(p2,p1,yamac);
   float bnt=gn(vec3(vW.x*.006,vW.y*.16+gn(vW*.05)*1.6,vW.z*.006)),bn2=gn(vec3(vW.x*.02,vW.y*.55,vW.z*.02));kc*=mix(vec3(1.),mix(vec3(.72,.66,.60),vec3(1.16,1.06,.92),smoothstep(.3,.7,bnt))*(.82+.36*bn2),yamac);
   float ak1=smoothstep(.56,.80,gn(vec3(vW.x*.55,vW.y*.028,vW.z*.55)))*smoothstep(.25,.6,gn(vW*.045+7.));kc*=mix(1.,.42,ak1*yamac);{float lu=dot(kc,vec3(.35,.45,.2));kc=mix(kc,lu*vec3(1.24,1.06,.84),.5*yamac);}kc=mix(kc,kc*vec3(1.22,1.02,.78),smoothstep(.55,.8,gn(vW*.07+21.))*.6*yamac);
   // Su cizgisindeki beyaz kirec izi ve islak bant
   float ay=uAni;kc=mix(kc,vec3(.80,.77,.70),smoothstep(5.,2.2,vW.y)*smoothstep(.4,1.4,vW.y)*.45*yamac*(1.-ay));kc*=mix(1.,.45,smoothstep(1.1,.1,vW.y)*(1.-ay));pur=mix(pur,.35,smoothstep(1.,.1,abs(vW.y-.1))*(1.-ay));
   diffuseColor.rgb*=kc;
   // Kayaya oyulmus magara evler
   if(${ev ? 'dik>.5' : 'false'}){vec2 q=vec2(abs(gN.z)>abs(gN.x)?vW.x:vW.z,vW.y);vec2 hc=vec2(6.4,5.6);float sat=floor(q.y/hc.y);q.x+=h21(vec2(sat,3.))*6.;
    vec2 id=floor(q/hc),f=(fract(q/hc)-.5)*hc;float r=h21(id),bol=smoothstep(.40,.58,gn(vec3(vW.x*.025,vW.y*.04,vW.z*.025)));
    float kale=smoothstep(330.,210.,length(vW.xz-vec2(-90.,120.)));
    if(r<.66*bol*kale){f.x-=(h21(id+7.)-.5)*2.;f.y-=(h21(id+3.)-.5)*1.4;float gen=.8+h21(id+5.)*1.,yuk=1.15+h21(id+6.)*.9;
     f+=.12*(vec2(gn(vW*2.),gn(vW*2.+9.))-.5)*2.;float d=f.y>0.?length(vec2(f.x/gen,f.y/yuk))-1.:max(abs(f.x)/gen-1.,-f.y/yuk-1.);
     float w=fwidth(q.x)+.02,a=1.-smoothstep(-.04,.04+w,d),cer=smoothstep(.22,.0,abs(d))*(1.-a);diffuseColor.rgb*=1.+.30*cer;
     // is lekesi ve esik
     diffuseColor.rgb*=1.-.45*smoothstep(gen*.8,0.,abs(f.x))*smoothstep(yuk+2.2,yuk*.8,f.y)*step(yuk*.8,f.y)*step(h21(id+13.),.6);
     float yan=step(h21(id+11.),.5)*uAni;
     // Oda icine bakis: goz isini oda kutusuyla kesistirilir
     bool xk=abs(gN.z)>abs(gN.x);vec3 I=-gV;vec3 r3=vec3(xk?I.x:I.z,I.y,max(.06,-(xk?I.z*sign(gN.z):I.x*sign(gN.x))));vec3 o3=vec3(f,0.);vec3 bx=vec3(gen+.5+h21(id+8.),yuk+.1,2.4+2.2*h21(id+9.));
     vec3 tt=vec3((sign(r3.x)*bx.x-o3.x)/(abs(r3.x)<.001?.001:r3.x),((r3.y>0.?yuk+.35:-yuk)-o3.y)/(abs(r3.y)<.001?.001:r3.y),bx.z/r3.z);float ti=clamp(min(tt.x,min(tt.y,tt.z)),0.,14.);vec3 hp=o3+r3*ti;
     float tasi=.55+.6*gn(vec3(hp.xy*1.6,hp.z*1.6)+r*40.);float nis=smoothstep(.06,.0,max(abs(hp.x-.4)-.28,abs(hp.y-.1)-.3))*step(bx.z-.02,hp.z);tasi*=1.-.6*nis;
     vec3 kan=vec3(.5*bx.x*(h21(id+14.)-.5),-yuk+.55,bx.z*.62);float ld=length(hp-kan);float ay2=exp(-hp.z*1.15)*(.35+.65*step(hp.y,-yuk+.02));
     vec3 icr=vec3(.62,.50,.36)*tasi;vec3 is=icr*(vec3(1.,.50,.16)*yan*2.6/(1.+ld*ld*.9)*(.88+.12*sin(uTime*7.+r*90.)));is+=vec3(1.,.66,.28)*yan*smoothstep(.16,.05,length(hp.xy-kan.xy-vec2(0.,.1)))*step(.3,hp.z)*.0;
     // Bazi agizlar orme duvarla kapali: kucuk kapi ve pencere
     float orme=step(h21(id+17.),.34);float kp=max(abs(f.x+gen*.35)-.34,abs(f.y+yuk-.85)-.85),pn=max(abs(f.x-gen*.42)-.20,abs(f.y-.05)-.26);float ac=orme>.5?1.-smoothstep(0.,.03+w*.5,min(kp,pn)):1.;
     vec2 tq=vec2(f.x/.46+step(1.,mod(floor(f.y/.24),2.))*.5,f.y/.24);vec2 tf=fract(tq);float dz2=smoothstep(.0,.10,min(min(tf.x,1.-tf.x),min(tf.y,1.-tf.y)*.6));vec3 orc=kc*(.80+.35*h21(floor(tq)))*mix(.55,1.,dz2)*(1.-.35*smoothstep(-.25,0.,d));
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(orc,icr*ay2*.30,ac),a);ekIsik+=is*a*ac;}}`,
}, mini));
export const COZ = 'float cz=gn(vW*.5)*.6+gn(vW*1.7)*.4;float kz=uCoz*1.25-.12;if(cz>kz)discard;ekIsik+=vec3(1.,.58,.22)*smoothstep(.042,.0,kz-cz)*step(uCoz,.99)*1.15;';
export const cozlu = (m, u) => { const f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.uniforms.uCoz = u; }; return m; };
export const tasMat = (ton = 0xffffff, renkli = false, coz = null, mini = false) => cozlu(yama(new THREE.MeshStandardMaterial({ color: ton, vertexColors: renkli }), yerel({
  ad: 'tas' + renkli + !!coz, doku: 1, fBas: 'uniform float uCoz;',
  renk: (coz ? COZ : '') + `vec3 c1=vec3(0.),c2=vec3(0.),d1=vec3(0.),d2=vec3(0.);float q1,q2,ust=smoothstep(.55,.8,abs(gN.y));
   yanDoku(tDc,tDn,vW,gN,.155,1.1,c1,d1,q1);ustDoku(tKc,tKn,vW,.12,.7,c2,d2,q2);
   dN=normalize(gN+mix(d1,d2,ust));pur=mix(q1,q2,ust);float ak=smoothstep(.5,.8,gn(vec3(vW.x*.9,vW.y*.10,vW.z*.9)));
   diffuseColor.rgb*=mix(c1,c2,ust)*mix(1.,.62,ak*(1.-ust))*(.8+.4*gn(vW*.35));`,
}, mini)), coz || { value: 1 });
// Zeynel Bey: tugla ustune firuze ve lacivert sirli zikzak kusaklar (yazisiz)
export const ciniMat = (coz = null, mini = false) => cozlu(yama(new THREE.MeshStandardMaterial({ vertexColors: true }), yerel({
  ad: 'cini' + !!coz, doku: 1, vBas: 'varying vec3 vY;', vKod: 'vY=position;', fBas: 'varying vec3 vY;uniform float uCoz;',
  renk: (coz ? COZ : '') + `float a=atan(vY.z,vY.x)/6.28318,y=vY.y;float ust=step(11.25,y),kub=step(15.3,y);vec2 b=vec2(a*(kub>.5?84.:108.),y/.150);b.x+=kub*step(1.,mod(floor(b.y),2.))*.5;vec2 id=floor(b),f=fract(b);
   vec3 tug=mix(vec3(.55,.36,.22),vec3(.68,.50,.33),h21(id))*(.80+.35*gn(vW*.9)),c=tug;float sir=0.,p1=mod(id.x+id.y,18.),p2=mod(id.x-id.y+900.,18.);vec2 e=min(f,1.-f);float ic=smoothstep(.05,.15,min(e.x,e.y)),nok=smoothstep(.16,.24,min(e.x,e.y));
   vec3 fir=vec3(.025,.34,.35)*(.65+.8*h21(id+3.)),lac=vec3(.022,.045,.20)*(.7+.9*h21(id+5.));
   if(kub<.5){float ana=(p1<2.||p2<2.)?1.:0.,ic2=((p1>4.5&&p1<6.5&&p2>4.5)||(p2>4.5&&p2<6.5&&p1>4.5))?1.:0.;float dot2=(mod(id.x,2.)<.5&&mod(id.y,2.)<.5)?1.:0.;
     if(ana>.5){c=mix(tug*.8,fir,ic);sir=ic;}else if(ic2>.5){c=mix(tug,mix(fir,lac,step(.5,h21(floor(id/9.)))),ic);sir=ic;}else if(dot2>.5){c=mix(tug,ust>.5?fir:lac,nok);sir=nok;}
     float bnt=smoothstep(.10,.0,abs(y-11.05)-.16)+smoothstep(.10,.0,abs(y-4.85)-.12)+smoothstep(.10,.0,abs(y-14.75)-.14);if(bnt>.5){float zk=abs(mod(id.x,6.)-3.);c=mix(tug*.8,mod(id.y+zk,4.)<2.?fir:lac,ic);sir=ic;}}
   else{float dil=.5+.5*cos(a*6.28318*24.);c*=.72+.42*dil;if(y<15.9&&mod(id.x+id.y,4.)<1.){c=fir;sir=ic;}}
   float dok=step(gn(vW*.8+4.),.80)*step(h21(id+11.),.95);sir*=dok;c=mix(tug*.86,c,max(dok,kub));float uz=clamp(fwidth(b.y)*1.2,0.,1.);c*=mix(mix(.55,1.,ic),.93,uz);
   dN=normalize(gN+(1.-uz)*.22*vec3(h21(id)-.5,h21(id+1.)-.5,h21(id+2.)-.5));pur=mix(.92,.20,sir);diffuseColor.rgb*=c;`,
}, mini)), coz || { value: 1 });
export const evMat = (yeni) => yama(new THREE.MeshStandardMaterial({ vertexColors: true }), {
  ad: 'ev' + yeni, doku: 1, vBas: 'attribute float aI;varying float vI,vS;varying vec3 vY;', vKod: 'vI=aI;vY=position;vec4 _i=instanceMatrix[3];vS=fract(_i.x*.713+_i.z*.317);', fBas: 'varying float vI,vS;varying vec3 vY;',
  renk: `vec3 c1=vec3(.5),d1=vec3(0.);float q1=.9;if(vI<.5){if(abs(gN.y)>.6)ustDoku(tTc,tTn,vW,.2,.6,c1,d1,q1);else yanDoku(tDc,tDn,vW,gN,.26,1.1,c1,d1,q1);c1*=mix(vec3(.92,.86,.78),vec3(1.12,1.06,.96),vS)*(.78+.4*gn(vW*.5));c1*=mix(.62,1.,smoothstep(-.4,1.1,vY.y));${yeni ? 'c1=mix(c1,vec3(.62,.55,.43),.45);' : ''}}
   else if(vI>1.5)c1=vec3(1.)*(.7+.5*gn(vW*vec3(9.,2.,9.)));dN=normalize(gN+d1);pur=q1;diffuseColor.rgb*=c1;
   if(vI>.5&&vI<1.5){float od=floor(vY.x/3.1)+floor(vY.y/3.05)*7.,y=step(h21(vec2(vS*91.,od)),${yeni ? '.42' : '.62'});diffuseColor.rgb*=.05;ekIsik+=vec3(1.,.53,.19)*y*${yeni ? '.55*(1.-uSafak)' : 'uAni*.72'}*(.55+.6*gn(vec3(vW.xz*1.1,vY.y*1.3)))*(.93+.07*sin(uTime*6.+od*9.));}`,
});

function kutu(w, h, d, x, y, z, ry = 0) { const g = new THREE.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y, z); return g; }
const sade = (g) => { const k = g.index ? g.toNonIndexed() : g.clone(); for (const a of Object.keys(k.attributes)) if (!['position', 'normal', 'uv'].includes(a)) k.deleteAttribute(a); return k; };
const birlestir = (l) => mergeGeometries(l.map(sade));
const sil = (rt, rb, h, y, s = 28) => { const g = new THREE.CylinderGeometry(rt, rb, h, s, 1); g.translate(0, y + h / 2, 0); return g; };

// Isiktan yanki heykeli: yuzeyden ornek noktalar
export function yankiNokta(geo, adet, boy = 1, atGibi = false) {
  const m = new THREE.Mesh(geo); const s = new MeshSurfaceSampler(m).build(); const p = new Float32Array(adet * 3), r = new Float32Array(adet), v = new THREE.Vector3(); const rr = rng(adet); s.setRandomGenerator?.(rr);
  for (let i = 0; i < adet; i++) { s.sample(v); v.toArray(p, i * 3); r[i] = rr(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(r, 1)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(adet).fill(1e6), 1)); g.computeBoundingBox(); const b = g.boundingBox;
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uAc: { value: 0 }, uAltin: { value: 0 }, uTaban: { value: new THREE.Vector2(b.min.y, b.max.y - b.min.y) }, uBoy: { value: boy }, uKos: { value: 0 }, uSoluk: { value: 1 }, uPx: { value: 1 }, uTaslak: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL_GURULTU + GLSL_SONAR.replace(/fwidth\(v\)/g, '.1') + `attribute float aR,aB;uniform float uTaslak,uAc,uAltin,uBoy,uKos,uSoluk,uPx;uniform vec2 uTaban;varying vec3 vC;
    void main(){vec3 p=position;float y=(p.y-uTaban.x)/uTaban.y;
     ${atGibi ? 'float b=max(0.,.95-p.y);p.z+=sin(uKos+(p.z>0.?0.:2.4)+(p.x>0.?.6:0.))*b*.75;p.y+=max(0.,cos(uKos+(p.z>0.?0.:2.4)+(p.x>0.?.6:0.)))*b*.3;' : ''}
     float ac=smoothstep(y*.85+aR*.1,y*.85+aR*.1+.12,uAc);float by=smoothstep(0.,.9,uTime-aB);ac=max(ac,by);float yeni=by*exp(-max(0.,uTime-aB)*1.6);p+=(1.-ac)*vec3(sin(aR*90.),2.5+aR*4.,cos(aR*70.))*mix(1.,.35,uTaslak);p+=.05*sin(uTime*1.3+aR*60.);
     vec3 w=(modelMatrix*vec4(p,1.)).xyz;vec2 s=sonar(w);vec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;
     float cephe=smoothstep(.12,0.,abs(y-uAc))*step(uAc,.99);
     float par=ac*(.32+.25*sin(uTime*2.+aR*40.)*aR+cephe*2.)*uSoluk+yeni*1.5+s.y*mix(.55,.05,uTaslak)+s.x*mix(1.8,.3,uTaslak)+uTaslak*.045*(1.-ac);
     vC=mix(vec3(.13,.72,.70),vec3(1.,.62,.24),clamp(uAltin,0.,1.))*par;float ps=uBoy*uPx*(34.+30.*aR)/-mv.z;vC*=clamp(ps,.35,1.);gl_PointSize=clamp(ps,1.4,4.6);}`,
    fragmentShader: `varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC*(1.-d*1.7),1.);}`
  });
  const n = new THREE.Points(g, mat); n.frustumCulled = false; return n;
}

// Ses dalgasinin degdigi noktalari kalici olarak boyar, boyanan orani dondurur
export function boya(n, p, R) { const a = n.geometry.attributes.position.array, b = n.geometry.attributes.aB, B = b.array, o = n.position, t = U.uTime.value; let c = 0, y = 0; for (let i = 0; i < B.length; i++) { if (B[i] < 1e5) { c++; continue; } const d = Math.hypot(a[i * 3] + o.x - p.x, a[i * 3 + 1] + o.y - p.y, a[i * 3 + 2] + o.z - p.z); if (d < R) { B[i] = t + d / 85; c++; y++; } } b.needsUpdate = true; return { oran: c / B.length, yeni: y / B.length }; }
export function boyaTamam(n) { const B = n.geometry.attributes.aB.array, t = U.uTime.value; for (let i = 0; i < B.length; i++) if (B[i] > 1e5) B[i] = t + Math.random() * 1.4; n.geometry.attributes.aB.needsUpdate = true; }
export function boyaSil(n) { n.geometry.attributes.aB.array.fill(1e6); n.geometry.attributes.aB.needsUpdate = true; }
export function gokyuzu(sahne) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uAy: { value: AY } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: GLSL_GURULTU + `varying vec3 d;uniform vec3 uAy;uniform float uAyB,uTime,uSafak,uAni;
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.050,.078,.135),vec3(.007,.012,.032),pow(y,.5));
     float ufuk=exp(-y*7.);c+=vec3(.022,.034,.05)*ufuk;
     float m=dot(v,uAy);c+=vec3(.20,.26,.34)*pow(max(m,0.),24.)*.42+vec3(.5,.55,.6)*pow(max(m,0.),420./uAyB)*.6;
     vec3 ek=normalize(vec3(.4,.55,.73));float sam=exp(-pow(dot(v,ek)*3.1,2.));float toz=fbm(v*5.+.6*fbm(v*11.));c+=vec3(.050,.056,.085)*sam*smoothstep(.32,.75,toz)*smoothstep(0.,.35,y);
     for(int k=0;k<2;k++){vec3 q=v*(k==0?95.:190.);vec3 id=floor(q),f=fract(q)-.5;float r=h31(id+float(k)*17.);if(r>.968-.02*sam){vec3 o=(vec3(h31(id+1.),h31(id+2.),h31(id+3.))-.5)*.6;float s=smoothstep(.16,.0,length(f-o));c+=mix(vec3(.7,.8,1.),vec3(1.,.85,.65),h31(id+5.))*s*(k==0?1.1:.5)*(.7+.3*sin(uTime*2.+r*900.))*smoothstep(.0,.2,y)*(1.-uSafak);}}
     float dd=acos(clamp(m,-1.,1.));float disk=smoothstep(.034*uAyB,.0325*uAyB,dd);if(disk>0.){vec3 p=v*28./uAyB;float l=.80+.30*fbm(p*2.)-.35*smoothstep(.45,.65,gn(p*1.3+4.));c=mix(c,vec3(1.15,1.12,1.02)*l*(1.-.2*(uAyB-1.)),disk);}
     vec3 g=normalize(vec3(.9,.02,-.42));float gm=max(dot(v,g),0.);vec3 s=mix(vec3(.16,.20,.34),vec3(.95,.46,.22),exp(-y*4.5)*(.35+.65*pow(gm,2.)));s+=vec3(1.,.7,.35)*pow(gm,60.)*.9;c=mix(c,s,uSafak);
     c=mix(c,c*vec3(1.15,.98,.85),uAni*.5);gl_FragColor=vec4(c,1.);}` });
  const g = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), m); g.frustumCulled = false; g.renderOrder = 3; sahne.add(g); return g;
}
export const AY = new THREE.Vector3(.52, .50, -.69).normalize();

export function su(yansima) {
  const sh = {
    name: 'su', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: new THREE.Matrix4() }, uHalka: { value: null }, uYan: { value: yansima ? 1 : 0 }, uAy: { value: AY }, uSis: { value: new THREE.Color() }, uSisY: { value: .002 }, uGkU: { value: new THREE.Color(.050, .078, .135) }, uGkZ: { value: new THREE.Color(.010, .016, .04) }, uYnM: { value: .30 }, uDipR: { value: new THREE.Color(.006, .022, .034) }, uSpR: { value: new THREE.Color(.95, .95, .9) } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: GLSL_GURULTU + GLSL_SONAR + GLSL_HALKA + `uniform vec3 color;uniform sampler2D tDiffuse;uniform float uYan,uSisY,uYnM;uniform vec3 uAy,uSis,uGkU,uGkZ,uDipR,uSpR;varying vec4 vU;varying vec3 vW;
    vec2 dl(vec2 p){float t=uTime;vec2 e=vec2(.35,0.);
     #define YY(q) (gn(vec3((q)*.16+t*vec2(.10,.04),t*.13))*1.5+gn(vec3((q)*.55-t*vec2(.12,.2),t*.3))*.5+gn(vec3((q)*1.7+t*.3,t*.5))*.26)
     float h=YY(p);return vec2(h-YY(p+e.xy),h-YY(p+e.yx))/.35;}
    void main(){vec3 V=cameraPosition-vW;float uz=length(V);V/=uz;vec2 g=dl(vW.xz)*mix(1.,.25,smoothstep(40.,420.,uz));if(uz<110.)g+=halkaEgim(vW.xz)*3.2;
     vec3 N=normalize(vec3(g.x*.24,1.,g.y*.24));float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
     vec3 R=reflect(-V,N);float ry=max(R.y,0.);vec3 gk=mix(uGkU,uGkZ,pow(ry,.5));gk=mix(gk,mix(vec3(.2,.24,.36),vec3(.9,.45,.24),exp(-ry*4.)),uSafak);
     vec3 yn=gk;if(uYan>.5){vec4 u=vU;u.xy+=g*vec2(.10,.22)*u.w*.35;yn=min(texture2DProj(tDiffuse,u).rgb,vec3(uYnM));}
     vec3 dip=mix(uDipR,vec3(.03,.045,.04),uAni);vec3 c=mix(dip,yn,clamp(fr*1.25+.05,0.,1.));
     float sp=pow(max(dot(R,uAy),0.),260.)*.6+pow(max(dot(R,uAy),0.),30.)*.05;c+=uSpR*sp*(1.-uSafak*.8);
     vec2 s=sonar(vW);float hal=sin(vW.x*.7+g.x*3.)*sin(vW.z*.7+g.y*3.);c+=mix(vec3(.12,.75,.72),vec3(1.,.62,.25),uAni*.8)*(s.x*(.75+.4*hal)+s.y*.035);
     float a=mix(.93,.80,clamp(s.y,0.,1.));a=mix(a*.72,1.,fr);
     c=mix(c,uSis,1.-exp(-uz*uz*uSisY*uSisY));gl_FragColor=vec4(c,a);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }` };
  const geo = new THREE.PlaneGeometry(2400, 2400); let m;
  if (yansima) m = new Reflector(geo, { textureWidth: yansima, textureHeight: yansima, clipBias: .02, shader: sh, multisample: 0 });
  else m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...sh, uniforms: THREE.UniformsUtils.clone(sh.uniforms) }));
  const u = m.material.uniforms; for (const k in U) u[k] = U[k]; u.uHalka = UH.uHalka; u.uAy.value = AY; m.material.transparent = true; m.material.depthWrite = false; m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}

export async function modeller(yol) { // glb icindeki her agin yerini geometriye isle
  const g = await new GLTFLoader().parseAsync(await al(yol('modeller.glb') + '?v=3'), ''), o = {}; g.scene.updateMatrixWorld(true); g.scene.traverse(m => { if (m.isMesh) { const k = m.geometry; k.applyMatrix4(m.matrixWorld); if (k.attributes.color?.itemSize === 4) { const c = k.attributes.color, y = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { y[i * 3] = c.getX(i); y[i * 3 + 1] = c.getY(i); y[i * 3 + 2] = c.getZ(i); } k.setAttribute('color', new THREE.BufferAttribute(y, 3)); } o[m.name || m.parent.name] = k; } }); return o;
}
export const bitkiMat = (eski) => yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), { ad: 'bitki' + eski, sonarGuc: '.7', vBas: 'attribute float aS;uniform vec4 uYel;uniform vec3 uYelV;varying vec2 vT;uniform float uTime,uAni;', fBas: 'varying vec2 vT;uniform sampler2D tY;',
      vKod: `vT=uv;vec3 _k=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;float _t=uTime*1.4+_k.x*.09+_k.z*.07;vec3 _s=vec3(sin(_t)+.4*sin(_t*2.7+position.y),0.,cos(_t*.8)+.3*sin(_t*3.1))*.10*aS;vec3 _u=_k-uYel.xyz;float _e=uYel.w*exp(-dot(_u,_u)*.10);_s+=(normalize(_u+vec3(.001))*vec3(1.,.25,1.)+uYelV*.05)*_e*aS*1.5;transformed+=(transpose(mat3(instanceMatrix))*_s)/max(.05,dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz));${eski ? 'transformed*=smoothstep(.35,.8,uAni);' : ''}`,
      renk: 'if(vT.x>=0.){vec4 yp=texture2D(tY,vT);vec2 yg=fwidth(vT*vec2(2048.,1024.));float ym=max(0.,log2(max(yg.x,yg.y)));float yn=gn(vW*8.5),yb=gn(vW*21.);if(yp.a*(1.+ym*.20)*(.72+.56*mix(yb,yn,.4))<.40)discard;yp.rgb/=max(yp.a,.25);diffuseColor.rgb*=(.30+.62*yp.r)*mix(1.,.45+1.1*yn,.7)*(.80+.40*yb);diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.04,.66),smoothstep(.55,.9,yb));}else{float bk=gn(vec3(vW.xz*7.,vW.y*1.3))*.6+gn(vec3(vW.xz*26.,vW.y*5.))*.4;diffuseColor.rgb*=.35+1.1*bk;}ekIsik+=vec3(.05,.07,.03)*max(0.,dot(-gN,vec3(.52,.5,-.69)))*.5;' });
export class Dunya {
  constructor(sahne, kalite, mod) {
    this.mod = mod;
    this.g = new THREE.Group(); sahne.add(this.g); this.suY = 0; this.suHedef = 0; this.nokta = [];
    const N = kalite.arazi, B = 1000, geo = new THREE.PlaneGeometry(B, B, N, N); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - 40, z = p.getZ(i) + 40; let h = yukseklik(x, z, 5); const n = yuzeyNormal(x, z), q = 1 - Math.abs(n.y); const o = q * 5 * (f2((x + z) * .06, h * .05 + 5) - .5) + q * 1.6 * (n2(h * .33, (x - z) * .10) - .5); p.setXYZ(i, x + n.x * o, h, z + n.z * o); }
    geo.computeVertexNormals();
    { const W = N + 1, H = new Float32Array(W * W), col = new Float32Array(W * W * 3); for (let i = 0; i < W * W; i++) H[i] = p.getY(i); const ort = (rad) => { let A = H, o = new Float32Array(W * W); for (let y = 0; y < W; y++) { for (let x = 0; x < W; x++) { let t = 0, c = 0; for (let d = -rad; d <= rad; d++) { const X = x + d; if (X >= 0 && X < W) { t += A[y * W + X]; c++; } } o[y * W + x] = t / c; } } const q = new Float32Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let t = 0, c = 0; for (let d = -rad; d <= rad; d++) { const Y = y + d; if (Y >= 0 && Y < W) { t += o[Y * W + x]; c++; } } q[y * W + x] = t / c; } return q; };
      const m = B / N, a1 = ort(3), a2 = ort(9); for (let i = 0; i < W * W; i++) { const v = clamp(1 - .10 * Math.max(0, a1[i] - H[i]) / m * 2.4 - .055 * Math.max(0, a2[i] - H[i]) / m * 1.6, .28, 1) + .10 * clamp((H[i] - a1[i]) / m); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    const a = new THREE.Mesh(geo, araziMat()); a.receiveShadow = true; a.castShadow = true; this.g.add(a);
    // Uzak daglar: Raman sirti
    const ring = new THREE.CylinderGeometry(1, 1, 1, 160, 5, true), rp = ring.attributes.position;
    for (let i = 0; i < rp.count; i++) { const t = (Math.floor(i / 161)) / 5, k = (i % 161) % 160 / 160 * 6.2832, R = lerp(1050, 470, t), dag = 50 + 110 * f2(Math.cos(k) * 4 + 9, Math.sin(k) * 4 + 9) + 60 * Math.max(0, -Math.sin(k)); rp.setXYZ(i, -40 + Math.cos(k) * R, lerp(dag, -40, Math.pow(t, 1.3)) + 14 * n2(k * 30, t * 6), 40 + Math.sin(k) * R); }
    ring.computeVertexNormals(); ring.setAttribute('color', new THREE.BufferAttribute(new Float32Array(rp.count * 3).fill(.9), 3)); const rm = araziMat(); rm.side = THREE.DoubleSide; this.g.add(new THREE.Mesh(ring, rm));
    // Yapilar
    const M3 = this.mod, tas = tasMat(0xffffff, true), kal = tasMat(0xe8dcc8), ek = (geo, mat, y, rot = 0) => { const m = new THREE.Mesh(geo, mat); m.position.copy(y); m.rotation.y = rot; m.castShadow = m.receiveShadow = true; this.g.add(m); return m; };
    const mg = M3.minare, tg = { tas: M3.turbe_tas = M3.turbe_tas.kapi ? M3.turbe_tas : Object.assign(Y.birles([M3.turbe_tas, Y.portal()], ['position', 'normal', 'color']), { kapi: 1 }), cini: M3.turbe_cini }, kg = M3.kopru, cini = ciniMat();
    ek(Y.kaleUst(kaleSd, yukseklik), kal, new THREE.Vector3()).kati = 1; ek(Y.kaleYuz(kaleSd, yukseklik, kalite.ad), araziMat(), new THREE.Vector3());
    const dv = (w, h, t, x, z, ry, o) => { const g = Y.duvar(w, h, t, o); g.rotateY(ry || 0); g.translate(x, 0, z); return g; }, dz = (n, w, y, a, b) => Array.from({ length: n }, (_, i) => [(i + .5) / n * w - w / 2, y, a, b]), camiGeo = birlestir([dv(24, 6.4, .9, 17, -2.2, 0, { delik: dz(5, 24, 2, 1, 2.2) }), dv(24, 6.4, .9, 17, 10.2, 0, { delik: dz(5, 24, .05, 3.2, 5) }), dv(11.6, 6.4, .9, 5.4, 4, 1.5708, {}), dv(11.6, 6.4, .9, 28.6, 4, 1.5708, { delik: dz(2, 11.6, 2, 1, 2.2) }), kutu(23.4, .35, 11.8, 17, 6.1, 4), dv(26, 2.6, .6, 16.4, 21, 0, { delik: [[-7, 0, 2, 2.4]] }), dv(10.4, 2.6, .6, 29.2, 15.7, 1.5708, {}), dv(7.4, 9.4, 1.8, 6.2, 17.5, 0, { delik: [[0, .05, 3.4, 6.6]] }), kutu(7.4, .5, 2.2, 6.2, 9.5, 17.5), (() => { const g = new THREE.SphereGeometry(3.6, 26, 12, 0, 6.2832, 0, 1.5708); g.translate(17, 6.2, 4); return g; })(), sil(3.8, 3.9, 1.1, 5.9)].map((g, i) => i === 10 ? g.translate(17, 0, 4) : g));
    this.eski = [ek(mg, tas, YER.minare), ek(kg, tas, YER.kopru), ek(tg.tas, tas, YER.turbe), ek(tg.cini, cini, YER.turbe), ek(camiGeo, kal, YER.minare)];
    // Yeni Hasankeyf: kultur parki, muze ve yeni evler
    this.yeni = new THREE.Group(); this.g.add(this.yeni); const yk = (geo, mat, y, rot = 0) => { const m = ek(geo, mat, y, rot); m.kati = 1; this.yeni.add(m); return m; }, otur = (v) => { v.y = yukseklik(v.x, v.z) - .5; return v; }; otur(YER.yTurbe); otur(YER.yMinare);
    { const mey = yama(new THREE.MeshStandardMaterial(), { ad: 'meydan', doku: 1, vBas: 'varying vec3 vL;', vKod: 'vL=position;', fBas: 'varying vec3 vL;', renk: 'vec3 c=vec3(0.),d=vec3(0.);float q;if(gN.y>.6)ustDoku(tKc,tKn,vW,.34,.5,c,d,q);else yanDoku(tDc,tDn,vW,gN,.2,1.,c,d,q);dN=normalize(gN+d);pur=q;float r=length(vL.xz),k=floor(r/.62),n=max(8.,floor(k*6.283*1.05)),a=atan(vL.z,vL.x)/6.28318*n+mod(k,2.)*.5;vec2 f=vec2(fract(a),fract(r/.62));vec2 e=min(f,1.-f);float s=smoothstep(.03,.11,min(e.x,e.y));if(gN.y>.6)c=mix(c*.35,c*(.75+.5*h21(vec2(floor(a),k)))*mix(vec3(1.05,1.,.92),vec3(.62,.58,.54),step(4.5,mod(k,6.))),s);diffuseColor.rgb=c*1.15;' }); for (const [v, R] of [[YER.yTurbe, 15], [YER.yMinare, 9]]) { const g = new THREE.CylinderGeometry(R, R + .5, 3, 72, 1); const m = new THREE.Mesh(g, mey); m.position.set(v.x, v.y - .9, v.z); m.receiveShadow = true; m.kati = 1; this.yeni.add(m); } }
    this.yTurbe = [yk(tg.tas, tas, YER.yTurbe), yk(tg.cini, cini, YER.yTurbe)]; yk(mg, tas, YER.yMinare); yk(camiGeo, kal, YER.yMinare);
    const leyl = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }); yama(leyl, { ad: 'duz' }); for (const t of [YER.yMinare]) { const q = t.clone(); q.y += 37.2; yk(M3.yuva, leyl, q).scale.setScalar(1.5); q.y += .2; yk(M3.leylek, leyl, q, 2.4).scale.setScalar(1.35); }
    { const q = otur(new THREE.Vector3(232, 0, -230)); const mz = Y.duvar(46, 9, 1, { delik: Array.from({ length: 9 }, (_, i) => [(i - 4) * 4.8, .05, 3.2, 6.6]) }); mz.translate(0, 0, 9.4); yk(birlestir([kutu(46, 9, 15, 0, 4.5, 0), kutu(16, 13, 16, -8, 6.5, -1), mz, kutu(50, .7, 23, 0, 9.3, 0), kutu(17.4, .7, 18, -8, 13.2, -1)]), kal, q, .06); }
    // Aninin icinden dirilen gercek yapilar
    this.diri = {}; for (const [k, l] of [['kopru', [[kg, 0]]], ['minare', [[mg, 0]]], ['turbe', [[tg.tas, 0], [tg.cini, 1]]]]) { const u = { value: 0 }, G = new THREE.Group(); for (const [g, c] of l) { const m = new THREE.Mesh(g, c ? ciniMat(u) : tasMat(0xffffff, true, u)); m.castShadow = m.receiveShadow = true; G.add(m); } G.position.copy(YER[k]); G.visible = false; G.u = u; this.g.add(G); this.diri[k] = G; }
    { const t = Y.tasiyici(), dm = yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .3 }), { ad: 'duz' }); this.tasit = new THREE.Group(); const a = new THREE.Mesh(t.govde, dm), b = new THREE.InstancedMesh(t.teker, dm, t.yer.length); a.castShadow = b.castShadow = true; this.tasit.teker = b; this.tasit.yer = t.yer; this.tasit.add(a, b); this.tasit.visible = false; this.g.add(this.tasit); this.tasitDon(0); }
    this.lamba = [];
    // Asagi sehir evleri
    const r = rng(11), yer = []; for (let i = 0; i < 1500 && yer.length < 230; i++) { const x = -60 + r() * 260, z = 62 + r() * 130, h = yukseklik(x, z); if (h > -18 || h < -36 || kaleSd(x, z) < 12 || Math.hypot(x - YER.minare.x - 10, z - YER.minare.z - 5) < 24 || Math.abs(x - 75) < 7 && z < 112 || AVLU.some(q => Math.hypot(q[0] - x, q[1] + 2 - z) < 12.5)) continue; if (yer.some(e => Math.abs(e[0] - x) < 10.5 && Math.abs(e[2] - z) < 10.5)) continue; yer.push([x, h, z]); }
    for (let i = 0; i < 400 && yer.length < 290; i++) { const x = -160 + r() * 330, z = -70 - r() * 90, h = yukseklik(x, z); if (h > -20 || Math.hypot(x - YER.turbe.x, z - YER.turbe.z) < 30 || Math.abs(x - 75) < 8 || yer.some(e => Math.abs(e[0] - x) < 16 && Math.abs(e[2] - z) < 16)) continue; yer.push([x, h, z]); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), YU = new THREE.Vector3(0, 1, 0), evler = [], TUR = 6, evG = Array.from({ length: TUR }, (_, i) => Y.ev(i)), em = evMat(0), em2 = evMat(1);
    const diz = (l, mat, hedef) => { for (let t = 0; t < TUR; t++) { const k = l.filter((_, i) => i % TUR === t), m = new THREE.InstancedMesh(evG[t], mat, k.length); k.forEach((e, i) => { Q.setFromAxisAngle(YU, e[3]); M.compose(new THREE.Vector3(e[0], e[1], e[2]), Q, new THREE.Vector3(e[4] || 1, e[4] || 1, e[4] || 1)); m.setMatrixAt(i, M); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; hedef.add(m); } };
    this.evYer = yer; yer.forEach((e, i) => { const a = Math.round(r() * 4) * 1.5708 + (r() - .5) * .35; e[3] = a; e[4] = .92 + r() * .2; const w = 7, h = i % 2 ? 3.4 : 6.2; evler.push(kutu(w, h, 6, e[0], e[1] + h / 2, e[2], a), kutu(4, 3, 4, e[0] + 4 * Math.cos(a), e[1] + 1.5, e[2] - 4 * Math.sin(a), a)); });
    this.ev = new THREE.Group(); this.g.add(this.ev); diz(yer, em, this.ev); this.evYer = yer;
    { const yy = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const x = 104 + i * 17.5 + (j % 2) * 7, z = -256 - j * 17; yy.push([x + r() * 2, yukseklik(x, z) - .1, z + r() * 2, (r() - .5) * .12]); } diz(yy, em2, this.yeni);
      const lp = []; for (let i = 0; i < 26; i++) { const x = 100 + i * 8.4, z = -211 - 3 * Math.sin(i * .5); lp.push(x, yukseklik(x, z) + 4.2, z); if (i % 2) lp.push(x, yukseklik(x, -243) + 5, -243); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(900./-m.z,3.,46.);}', fragmentShader: 'uniform float uSafak;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.70,.38)*(exp(-d*4.5)*.8+smoothstep(.16,.1,d)*2.)*step(d,1.)*(1.-uSafak*.8),1.);}' }); this.yeni.add(new THREE.Points(g, m));
      for (const [x, z, s] of [[122, -208, 260], [172, -208, 320], [232, -212, 300]]) { const l = kaynak(0xffb066, s, 46, 1.7); l.position.set(x, yukseklik(x, z) + 5, z); this.yeni.add(l); } }
    this.canli(yer, kalite, r); this.bitki(yer, kalite, r); this.sisler();
    // Su altindaki sehrin yanki izi
    this.iz = yankiNokta(birlestir(evler), kalite.nokta * 2, 1.5); this.g.add(this.iz);
    const ty = birlestir([tg.tas, tg.cini]); this.yanki = { minare: yankiNokta(mg, kalite.nokta * 1.6 | 0, 1.3), kopru: yankiNokta(kg, kalite.nokta * 4, 2.1), turbe: yankiNokta(ty, kalite.nokta * 1.8 | 0, 1.3) };
    for (const k in this.yanki) { this.yanki[k].position.copy(YER[k]); this.g.add(this.yanki[k]); }
    // Yolgecen Hani agzi
    const ag = new THREE.Mesh(new THREE.CircleGeometry(9, 28, 0, Math.PI), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=position.xy/9.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uAni,uTime;varying vec2 u;void main(){float d=length(u-vec2(0.,.12));vec3 c=vec3(.006,.006,.009)+uAni*vec3(1.,.42,.10)*exp(-d*3.2)*(1.05+.12*sin(uTime*6.));gl_FragColor=vec4(c,1.);}' })); this.han = ag; ag.scale.y = 1.35; ag.position.set(YER.han.x, -31, YER.han.z); this.g.add(ag);
    const sicak = kaynak(0xff9a3c, 0, 60, 1.6); sicak.position.set(YER.han.x, -24, YER.han.z - 6); this.g.add(sicak); this.hanIsik = sicak;
    for (let z = 50; z < 95; z += .5) if (yukseklik(YER.han.x, z) > -26) { YER.han.z = z - .6; break; } ag.position.z = YER.han.z - .2; ag.rotation.y = Math.PI; sicak.position.z = YER.han.z - 7;
    this.su = su(kalite.yansima); this.g.add(this.su); this.izKur(kalite);
    // Son gunun esyalari simdiden kurulur ve derlenir: su cekilirken oyun takilmasin
    { const q = {}; ['nar', 'kapi', 'mezar', 'cocuk'].forEach((k, i) => { const [x, z] = AVLU[i]; q[k] = new THREE.Vector3(x, yukseklik(x, z), z); }); this.sonGun(q); this.sg.visible = false; }
  }
  canli(yer, kalite, r) {
    // Goldeki kayiklar: fenerli, agir agir suzulen
    const gv = new THREE.SphereGeometry(1, 22, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), p = gv.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * 3.3, p.getY(i) * .75 + .55 * x * x * x * x, p.getZ(i) * 1.05 * (1 - .25 * x * x)); } gv.computeVertexNormals();
    const hm = yama(new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: .85, side: THREE.DoubleSide }), { ad: 'duz' }), dg = birlestir([sil(.045, .05, 2.4, -.3, 8), kutu(1.0, .1, 1.7, -1.3, -.12, 0), kutu(.5, .1, 1.8, 1.1, -.12, 0)]);
    const fn = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'void main(){vec4 m=modelViewMatrix*vec4(0.,2.0,0.,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(900./-m.z,4.,120.);}', fragmentShader: 'uniform float uTime;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.62,.26)*(exp(-d*4.)*.7+smoothstep(.16,.08,d)*2.)*step(d,1.)*(.9+.1*sin(uTime*9.)),1.);}' }), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
    const tm = yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, side: THREE.DoubleSide }), { ad: 'duz' }), tg2 = Y.tekne(), ti = new THREE.BufferGeometry(); ti.setAttribute('position', new THREE.Float32BufferAttribute(Y.tekneIsik(), 3)); const tim = fn.clone(); tim.uniforms = U; tim.vertexShader = 'void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(300./-m.z,2.,15.);}'; this.kayik = [[20, -70, 40, 26, .021, 0], [120, -40, 55, 34, -.016, 2], [-60, -120, 38, 24, .018, 4]].map((k, i) => { const g = new THREE.Group(), t = i !== 2, a = new THREE.Mesh(t ? tg2 : gv, t ? tm : hm), c = new THREE.Points(t ? ti : fg, t ? tim : fn); a.castShadow = true; c.frustumCulled = false; g.add(a, c); if (!t) g.add(new THREE.Mesh(dg, hm)); g.t = t; g.k = k; this.g.add(g); return g; });
    { const l = kaynak(0xffb060, 90, 26, 1.7); l.position.y = 4; this.kayik[0].add(l); }
    // Eski sehrin sakinleri: evden eve kandil tasirlar
    const n = kalite.ad === 'dusuk' ? 60 : 150, fig = insanGeo('kadin'), ig = new THREE.InstancedBufferGeometry(); ig.index = fig.index; ig.attributes.position = fig.attributes.position; ig.attributes.normal = fig.attributes.normal; ig.attributes.aM = fig.attributes.aM;
    const A = new Float32Array(n * 3), B = new Float32Array(n * 3), F = new Float32Array(n), lp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = yer[Math.floor(r() * yer.length)]; let b = null, m = 1e9; for (const e of yer) { const d = Math.hypot(e[0] - a[0], e[2] - a[2]); if (d > 9 && d < m && r() < .55) { m = d; b = e; } } b = b || a; const o = () => 5.6 + r() * 1.4, y = (x, z) => yukseklik(x, z); const ax = a[0] + o(), az = a[2] + r() * 3, bx = b[0] + o(), bz = b[2] - r() * 3; A.set([ax, y(ax, az), az], i * 3); B.set([bx, y(bx, bz), bz], i * 3); F[i] = r(); }
    const u = { ...U }, yol = 'attribute vec3 aA,aB;attribute float aF;uniform float uTime,uAni;varying float vA;vec3 yer(out vec2 y){float t=uTime*.045*(.7+aF*.6)+aF*9.;float k=abs(fract(t)*2.-1.);vec2 d=normalize(aB.xz-aA.xz+vec2(.001));y=fract(t)<.5?-d:d;vA=smoothstep(.55+aF*.35,.7+aF*.3,uAni);return mix(aA,aB,k);}';
    ig.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 3)); ig.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 3)); ig.setAttribute('aF', new THREE.InstancedBufferAttribute(F, 1)); ig.instanceCount = n;
    const im = new THREE.ShaderMaterial({ uniforms: u, vertexShader: yol + 'attribute vec2 aM;varying vec3 vC;varying vec3 vN2;varying vec3 vP;void main(){vec2 y;vec3 w=yer(y);vec3 p=position;float _k=floor(aM.x+.5);vC=(_k<.5?mix(vec3(.5,.12,.08),vec3(.42,.36,.26),step(.5,aF)):_k<1.5?mix(vec3(.12,.15,.26),vec3(.30,.22,.14),step(.4,fract(aF*7.))):_k<2.5?vec3(.62,.40,.28):vec3(.62,.58,.50))*aM.y;p.xz=mat2(y.y,-y.x,y.x,y.y)*p.xz;p.x+=.03*sin(uTime*6.+aF*50.)*p.y;vP=p-vec3(y.x*.35,.95,y.y*.35);vN2=normal;vN2.xz=mat2(y.y,-y.x,y.x,y.y)*vN2.xz;gl_Position=projectionMatrix*viewMatrix*vec4(w+p*vA*1.05,1.);}', fragmentShader: 'varying vec3 vC;varying vec3 vN2;varying vec3 vP;varying float vA;void main(){vec3 n=normalize(vN2);float l=max(dot(n,normalize(-vP))*.8+.2,0.)/(1.+dot(vP,vP)*2.);gl_FragColor=vec4(vC*(vec3(.09,.10,.15)*(.6+.4*n.y)+vec3(1.,.55,.22)*l*2.6),1.);}' });
    this.halk = new THREE.Group(); const ins = new THREE.Mesh(ig, im); ins.frustumCulled = false; const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); pg.setAttribute('aA', new THREE.BufferAttribute(A, 3)); pg.setAttribute('aB', new THREE.BufferAttribute(B, 3)); pg.setAttribute('aF', new THREE.BufferAttribute(F, 1));
    const pm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: yol + 'void main(){vec2 y;vec3 w=yer(y);w+=vec3(y.x*.4,1.15,y.y*.4);vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(300./-m.z,3.,60.)*vA;}', fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.60,.24)*(exp(-d*4.)*.6+smoothstep(.2,.1,d)*1.6)*step(d,1.)*vA,1.);}' }); const pt = new THREE.Points(pg, pm); pt.frustumCulled = false; this.halk.add(ins, pt); this.halk.visible = false; this.g.add(this.halk);
    // Turbeyi bekleyenler: yeni meydanin cevresinde, bir evden digerine bakar gibi kipirdayan halk
    { const N = kalite.ad === 'dusuk' ? 40 : 95, D = new THREE.Object3D(), m = yama(new THREE.MeshStandardMaterial({ roughness: .9 }), { ad: 'seyirci', vBas: 'attribute vec2 aM;varying vec2 vM;varying float vH;uniform float uTime;', fBas: 'varying vec2 vM;varying float vH;', vKod: 'vM=aM;vH=fract(instanceMatrix[3].x*.773+instanceMatrix[3].z*1.317);float _y=smoothstep(.3,1.6,position.y);transformed.x+=.035*sin(uTime*(.8+vH)+vH*40.)*_y;transformed.z+=.022*sin(uTime*(.6+vH)+vH*70.)*_y;',
      renk: 'float h2=fract(vH*17.3),h3=fract(vH*41.7);vec3 us=h2<.22?vec3(.05,.07,.13):h2<.40?vec3(.30,.05,.05):h2<.55?vec3(.36,.33,.27):h2<.70?vec3(.06,.16,.12):h2<.85?vec3(.10,.10,.11):vec3(.30,.20,.09);vec3 al=h3<.4?vec3(.05,.055,.075):h3<.7?vec3(.10,.085,.07):vec3(.16,.05,.10);vec3 ba=h3<.35?vec3(.62,.60,.55):h3<.6?vec3(.20,.03,.10):vec3(.030,.024,.020);float k=floor(vM.x+.5);vec3 c=k<.5?us:k<1.5?al:k<2.5?vec3(.42,.26,.18):k<3.5?ba:vec3(.03);diffuseColor.rgb=c*vM.y*(.8+.35*gn(vW*24.));' }), G = new THREE.Group(), yr = []; for (let i = 0; i < 4000 && yr.length < N; i++) { const a = r() * 6.283, R = 16.5 + r() * r() * 12, x = YER.yTurbe.x + Math.cos(a) * R, z = YER.yTurbe.z + Math.sin(a) * R; if (z > YER.yTurbe.z + 4 && Math.abs(x - YER.yTurbe.x + (z - YER.yTurbe.z) * .35) < 11 || Math.hypot(x - YER.yMinare.x, z - YER.yMinare.z) < 10 || yukseklik(x, z) < 1 || yr.some(q => Math.hypot(q[0] - x, q[1] - z) < .62)) continue; yr.push([x, z]); }
      ['adam', 'kadin'].forEach((ad, t) => { const l = yr.filter((_, i) => i % 2 === t), k = new THREE.InstancedMesh(insanGeo(ad), m, l.length); l.forEach(([x, z], i) => { D.position.set(x, yukseklik(x, z), z); D.rotation.y = Math.atan2(YER.yTurbe.x - x, YER.yTurbe.z - z) + (r() - .5) * .9; const s = .92 + r() * .16; D.scale.setScalar(s); D.updateMatrix(); k.setMatrixAt(i, D.matrix); }); k.castShadow = true; k.frustumCulled = false; G.add(k); }); G.visible = false; this.g.add(G); this.seyirci = G; }
    // Kopruden gecen kervan
    this.kervan = [0, 1, 2].map(i => { const m = new Atli({ altin: 1, pelerin: i === 0 }).sahneye(this.g); m.d.yuru = 1; m.g.scale.setScalar(1.12); m.gorun(false); m.n = i; return m; });
  }
  tasitDon(a) { const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, 0)), b = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(); this.tasit.yer.forEach((y, i) => this.tasit.teker.setMatrixAt(i, m.compose(p.set(...y), q, b))); this.tasit.teker.instanceMatrix.needsUpdate = true; }
  bitki(yer, kalite, r) { // kavak, dut, cali ve sazlar: ruzgarda ve Iluh'un yelinde sallanir
    const doku = Y.yaprakDoku(), mat = bitkiMat, k = { dusuk: .35, orta: .7, yuksek: 1 }[kalite.ad]; const kur = (m) => { const f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.uniforms.tY = { value: doku }; s.uniforms.uYel = this.yel; s.uniforms.uYelV = this.yelV; }; return m; }; this.yel = { value: new THREE.Vector4(0, -999, 0, 0) }; this.yelV = { value: new THREE.Vector3() }; const m0 = kur(mat(0)), m1 = kur(mat(1)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), YU = new THREE.Vector3(0, 1, 0);
    const dik = (g, mt, l, golge) => { const m = new THREE.InstancedMesh(g, mt, l.length); l.forEach((e, i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(e[0], e[1], e[2]), Q.setFromAxisAngle(YU, r() * 6.28), new THREE.Vector3(e[3], e[3], e[3])))); m.frustumCulled = false; m.castShadow = golge; m.receiveShadow = true; this.g.add(m); return m; };
    const A = [[], [], [], []], B = [[], []]; const uz = (x, z) => yer.some(e => Math.hypot(e[0] - x, e[2] - z) < 7.5);
    for (let i = 0; i < 9000 && A[3].length < 620 * k; i++) { const x = -330 + r() * 640, z = -250 + r() * 420, h = yukseklik(x, z), n = yuzeyNormal(x, z).y; if (h > -.6 && h < .8 && n > .55 && n2(x * .05, z * .05) > .38) A[3].push([x, h - .1, z, .8 + r() * .7]); }
    for (let i = 0; i < 9000 && A[2].length < 900 * k; i++) { const x = -330 + r() * 640, z = -300 + r() * 620, h = yukseklik(x, z), n = yuzeyNormal(x, z).y; if (h < 2 || n < .72 || kaleSd(x, z) < 0 && Math.abs(z - 119) < 5 && x < -140 || n2(x * .03 + 5, z * .03) < .42) continue; A[2].push([x, h - .1, z, .5 + r() * 1.1]); }
    for (let i = 0; i < 26; i++) { const x = 96 + i * 8.9 + r() * 3, z = -204 + 3 * Math.sin(i); A[i % 3 ? 0 : 1].push([x, yukseklik(x, z), z, .75 + r() * .4]); } for (let i = 0; i < 40; i++) { const x = 98 + r() * 220, z = -240 - r() * 70; if (Math.abs(((x - 104) % 17.5)) > 11) A[1].push([x, yukseklik(x, z), z, .6 + r() * .4]); }
    for (let i = 0; i < 1500 && B[0].length < 130 * k; i++) { const x = -190 + r() * 400, y = r() < .5 ? 1 : -1, z = nehirZ(x) + y * (44 + r() * 14), h = yukseklik(x, z); if (h < -38 || h > -24 || uz(x, z) || Math.abs(x - 75) < 9) continue; B[0].push([x, h, z, .8 + r() * .5]); }
    for (let i = 0; i < 2500 && B[1].length < 170 * k; i++) { const e = yer[Math.floor(r() * yer.length)], a = r() * 6.28, x = e[0] + Math.cos(a) * 8.5, z = e[2] + Math.sin(a) * 8.5; if (yer.some(q => q !== e && Math.hypot(q[0] - x, q[2] - z) < 7)) continue; B[1].push([x, yukseklik(x, z), z, .6 + r() * .5]); }
    const G = [0, 1, 2].map(Y.agac); dik(G[0], m0, A[0], true); dik(G[1], m0, A[1], true); dik(G[2], m0, A[2], false); dik(Y.saz(), m0, A[3], false); this.eskiBitki = [dik(G[0], m1, B[0], true), dik(G[1], m1, B[1], true)];
  }
  sisler() { // goldeki alcak sis: yavas akan yumusak perdeler
    const n = 26, g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1), r = rng(77); g.index = p.index; g.attributes.position = p.attributes.position; g.attributes.uv = p.attributes.uv; const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([-330 + r() * 600, 1.5 + r() * 5, -150 + r() * 210, r()], i * 4); g.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aO;uniform float uTime;varying vec2 u;varying float vF,vU;void main(){u=uv;vF=aO.w;vec3 c=aO.xyz;c.x=mod(c.x+330.+uTime*(.6+aO.w),600.)-330.;vec4 v=viewMatrix*vec4(c,1.);vU=-v.z;v.xy+=position.xy*vec2(120.+80.*aO.w,15.+9.*aO.w);gl_Position=projectionMatrix*v;}', fragmentShader: GLSL_GURULTU + 'uniform float uTime,uAni,uSafak;varying vec2 u;varying float vF,vU;void main(){vec2 q=u*2.-1.;float k=smoothstep(1.,.1,abs(q.x))*smoothstep(1.,.0,abs(q.y));float f=fbm(vec3(u*vec2(5.,2.)+vF*30.-uTime*.02,uTime*.03));float a=k*smoothstep(.30,.75,f)*.34*smoothstep(8.,50.,vU)*(1.-uAni*.8);gl_FragColor=vec4(mix(vec3(.17,.23,.33),vec3(.75,.50,.40),uSafak),a);}' }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; this.g.add(o); this.sis = o;
  }
  canliGun(dt) {
    const t = U.uTime.value, a = U.uAni.value; for (const g of this.kayik) { const [x, z, rx, rz, h, f] = g.k, w = t * h + f; g.visible = a < .08; g.position.set(x + Math.cos(w) * rx, this.suY + .10 + .06 * Math.sin(t * .9 + f), z + Math.sin(w) * rz); g.rotation.set(.03 * Math.sin(t * .8 + f), Math.atan2(-Math.cos(w) * rz * h, -Math.sin(w) * rx * h), .04 * Math.sin(t * .7 + f)); }
    this.halk.visible = a > .5; for (const b of this.eskiBitki) b.visible = a > .35; for (const b of this.ev.children) b.castShadow = a > .2; for (const m of this.kervan) { m.gorun(a > .8); if (a <= .8) continue; const d = ((t * 1.9 - m.n * 6.5 + 400) % 172) - 86; m.g.position.set(YER.kopru.x, YER.kopru.y + 15.2 + 17 * Math.max(0, 1 - Math.abs(d) / 88) ** 1.25, YER.kopru.z + d); m.g.rotation.y = 0; m.coz(smooth(86, 76, Math.abs(d)) * smooth(.8, 1, a)); m.guncelle(dt, 1.9); }
  }
  // Son gunun esyalari: nar agaci, kilitlenen kapi, tasinan mezar
  sonGun(yer) { if (this.sg) { this.sg.visible = true; return; } const L = [], bo = Y.boyali, G = this.sg = new THREE.Group(), at = ['position', 'normal', 'color', 'aI'], koy = (g, k, e = 0) => L.push(bo(g, k, e)); { const p = yer.nar, r = rng(5), t = new THREE.CylinderGeometry(.07, .12, 1.5, 7); t.translate(p.x, p.y + .7, p.z); koy(t, [.20, .15, .10]); for (let i = 0; i < 5; i++) { const f = i * 1.257 + .3, b = new THREE.CylinderGeometry(.025, .05, 1.2, 5); b.translate(0, .6, 0); b.rotateZ(.75); b.rotateY(f); b.translate(p.x, p.y + 1.35, p.z); koy(b, [.20, .15, .10]); } for (let i = 0; i < 460; i++) { const f = r() * 6.283, v = r() * 1.9 - .55, R = 1.3 * Math.cbrt(.2 + .8 * r()), g = new THREE.TetrahedronGeometry(.075 + r() * .06); g.scale(1, .35, .7); g.rotateX(r() * 6); g.rotateY(r() * 6); g.translate(p.x + Math.cos(f) * Math.cos(v) * R, p.y + 2.35 + Math.sin(v) * R * .85, p.z + Math.sin(f) * Math.cos(v) * R); koy(g, [.10 + .08 * r(), .20 + .10 * r(), .05]); } for (let i = 0; i < 26; i++) { const f = r() * 6.283, R = .95 + r() * .35, g = new THREE.SphereGeometry(.075, 8, 6); g.translate(p.x + Math.cos(f) * R, p.y + 1.65 + r() * 1.0, p.z + Math.sin(f) * R); koy(g, [.70, .07, .04], .35); } }
    { const p = yer.kapi, k = (w, h, d, x, y, z, c) => koy(Y.kutu(w, h, d, p.x + x, p.y + y, p.z + z), c), T = [.62, .53, .40], A2 = [.24, .13, .07]; k(1.5, 3.2, .6, -1.45, 1.5, -.45, T); k(1.5, 3.2, .6, 1.45, 1.5, -.45, T); k(4.4, .8, .62, 0, 3.3, -.45, T); k(1.5, .22, .9, 0, -.02, -.2, T); k(1.36, 2.8, .10, 0, 1.4, -.42, A2); for (const x of [-.45, 0, .45]) k(.05, 2.7, .04, x, 1.4, -.35, [.14, .08, .05]); for (const y of [.6, 1.4, 2.2]) k(1.3, .10, .05, 0, y, -.34, [.12, .10, .09]); k(.10, .16, .08, .48, 1.28, -.32, [.55, .42, .18]); }
    { const p = yer.mezar, k = (w, h, d, x, y, z, c, b = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(b); g.translate(p.x + x, p.y + y, p.z + z); koy(g, c); }, T = [.70, .66, .58]; k(.62, 1.5, .16, 0, .6, -1.1, T, .04); k(.40, .8, .14, .02, .3, 1.0, T, -.05); k(1.0, .30, 2.0, 0, .06, 0, [.34, .26, .18]); k(.52, .10, .05, 0, 1.0, -1.0, [.45, .42, .36]); }
    const m = new THREE.Mesh(Y.birles(L, at), yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), { ad: 'songun', doku: 1, renk: 'float tas=step(.5,diffuseColor.r)*step(.45,diffuseColor.g);if(tas>.5){vec3 c1=vec3(0.),d1=vec3(0.);float q1;yanDoku(tDc,tDn,vW,gN,.34,1.2,c1,d1,q1);diffuseColor.rgb*=c1*1.9;dN=normalize(gN+d1);pur=q1;}else diffuseColor.rgb*=.75+.5*gn(vW*5.);ekIsik+=diffuseColor.rgb*.13;' })); m.castShadow = m.receiveShadow = true; G.add(m); this.g.add(G); }
  // Koloninin izi: anlatici yolu soyleyince altin bir suru o yonde gecer, suya deydigi yerde halka birakir
  izKur(kalite) { const r = rng(31), g = suru(kalite.ad === 'dusuk' ? 60 : 110, (i, a) => { for (let k = 0; k < 4; k++) a[i * 4 + k] = r(); }), m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uT: { value: 0 }, uP: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) } },
    vertexShader: 'attribute vec4 aO;uniform float uTime,uT;uniform vec3 uP[4];varying float vA;vec3 yol(float t){float k=1.-t;return k*k*k*uP[0]+3.*k*k*t*uP[1]+3.*k*t*t*uP[2]+t*t*t*uP[3];}void main(){float t=clamp(uT*1.38-aO.x*.38,0.,1.);vec3 c=yol(t),d=normalize(yol(min(t+.02,1.02))-yol(t-.02));float a=aO.y*6.283+uTime*(.7+aO.z),R=1.+5.5*aO.w;c+=vec3(-d.z,0.,d.x)*cos(a)*R+vec3(0.,1.,0.)*(sin(a*1.3)*.5+.55)*R*.5;vec3 p=position*1.15;p.y+=sin(uTime*18.+aO.z*40.)*abs(p.x)*.75;vec3 s=normalize(vec3(-d.z,0.,d.x)+vec3(1e-4)),u=cross(s,d);p=s*p.x+u*p.y-d*p.z;vA=smoothstep(0.,.10,t)*smoothstep(1.,.86,t)*(.55+.45*sin(uTime*5.+aO.z*30.));gl_Position=projectionMatrix*viewMatrix*vec4(c+p,1.);}', fragmentShader: 'varying float vA;void main(){gl_FragColor=vec4(vec3(1.,.60,.22)*1.25*vA,1.);}' });
    this.izS = new THREE.Mesh(g, m); this.izS.frustumCulled = false; this.izS.visible = false; this.g.add(this.izS); }
  izUcur(yol, sn = 9) { const u = this.izS.material.uniforms; yol.forEach((p, i) => u.uP.value[i].copy(p)); u.uT.value = 0; this.izSn = sn; this.izH = 0; this.izS.visible = true; }
  izGun(dt) { if (!this.izS.visible) return; const u = this.izS.material.uniforms, t = u.uT.value += dt / this.izSn; if (t >= 1) { this.izS.visible = false; return; } if ((this.izH -= dt) < 0) { this.izH = .16; const q = clamp(t * 1.38 - Math.random() * .38), k = 1 - q, P = u.uP.value, b = (e) => k * k * k * P[0][e] + 3 * k * k * q * P[1][e] + 3 * k * q * q * P[2][e] + q * q * q * P[3][e]; if (q > .05 && q < .95 && b('y') - this.suY < 6) halka(b('x') + (Math.random() - .5) * 7, b('z') + (Math.random() - .5) * 7, .7); } }
  cisim() { // su cekilince carpisilacak basit silindirler
    if (this._c) return this._c; return this._c = [[YER.minare.x, YER.minare.z, 3.6, -31, 5], [YER.turbe.x, YER.turbe.z, 6.4, -33, -12], [YER.yTurbe.x, YER.yTurbe.z, 6.4, 0, 30], [YER.yMinare.x, YER.yMinare.z, 3.6, 0, 45], [75, 12 - 24.5, 6.5, -46, -22], [75, 12 + 24.5, 6.5, -46, -22]];
  }
  yelAl(p, v, k) { this.yel.value.set(p.x, p.y, p.z, k); this.yelV.value.copy(v); }
  guncelle(dt, sisRenk, sisY) {
    this.suY = lerp(this.suY, this.suHedef, 1 - Math.exp(-dt * .28)); this.su.position.y = this.suY; const u = this.su.material.uniforms; u.uSis.value.copy(sisRenk); u.uSisY.value = sisY; this.hanIsik.intensity = 420 * U.uAni.value; this.yeni.visible = U.uAni.value < .5; this.canliGun(dt); this.izGun(dt);
  }
}

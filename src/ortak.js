// Butun malzemelerin paylastigi degerler ve sonar golgelendirmesi
import * as THREE from 'three';
export const PING = 5, HIZ = 85;
export const U = {
  uTime: { value: 0 },
  uPing: { value: Array.from({ length: PING }, () => new THREE.Vector4(0, 0, 0, -99)) },
  uGuc: { value: new Array(PING).fill(0) },
  uAni: { value: 0 },          // 0: bugun, 1: eski sehir
  uSafak: { value: 0 },
  uAyB: { value: 1 },          // ayin gorunen boyu
};
let sira = 0;
export function ping(p, guc = 1) {
  U.uPing.value[sira].set(p.x, p.y, p.z, U.uTime.value);
  U.uGuc.value[sira] = guc; sira = (sira + 1) % PING;
}
export const GLSL_GURULTU = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return gn(p)*.55+gn(p*2.1)*.28+gn(p*4.3)*.17;}`;
export const GLSL_SONAR = `
uniform float uTime,uAni,uSafak;uniform vec4 uPing[${PING}];uniform float uGuc[${PING}];
// x: dalga cephesi, y: arkada kalan iz
vec2 sonar(vec3 w){vec2 o=vec2(0.);
 for(int i=0;i<${PING};i++){float t=uTime-uPing[i].w;if(t>7.)continue;
  float d=distance(w,uPing[i].xyz),s=t-d/${HIZ}.;if(s<0.)continue;
  float a=uGuc[i]*exp(-d*.0085);
  o.x+=a*exp(-s*13.);o.y+=a*exp(-s*.62);}
 return min(o,vec2(1.3,1.));}
float esCizgi(float v,float k){float f=fwidth(v)*k+1e-4;float a=abs(fract(v-.5)-.5);return (1.-smoothstep(f*.6,f*1.6,a))*clamp(1.4-f*2.5,0.,1.);}
vec3 sonarRenk(vec3 w,vec3 n,vec3 v){vec2 s=sonar(w);if(s.y<.004)return vec3(0.);
 float dik=1.-abs(n.y);
 float dal=1.6*gn(w*.13)+.35*gn(w*.7);float c=esCizgi((w.y+dal)*.5,.8)*(.25+.75*dik)*(.35+.65*gn(w*.6+3.))+.55*smoothstep(.70,.84,gn(w*11.))*smoothstep(34.,5.,length(cameraPosition-w));
 float k=pow(1.-abs(dot(n,v)),2.);
 vec3 fir=mix(vec3(.16,.85,.82),vec3(1.,.66,.26),uAni*.8);
 return fir*(s.y*(.018+.32*c+.15*k)+s.x*(.42+.7*c))*(1.-uAni*.62);}`;
export const AYAR = { detay: 1 }; // dusuk kalitede yakin doku kapali
// Hazir bir three malzemesine sonar, dunya konumu ve istege bagli renk kodu ekler
export function yama(m, o = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, o.doku ? TX : {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vNw;' + (o.vBas || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vKod || ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
       vec4 _w=vec4(transformed,1.);
       #ifdef USE_INSTANCING
       _w=instanceMatrix*_w;
       #endif
       vW=(modelMatrix*_w).xyz;vec3 _n=objectNormal;
       #ifdef USE_INSTANCING
       _n=mat3(instanceMatrix)*_n;
       #endif
       vNw=normalize(mat3(modelMatrix)*_n);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + (AYAR.detay ? '#define DETAY\n' : '') + 'varying vec3 vW;varying vec3 vNw;' + GLSL_GURULTU + GLSL_SONAR + (o.doku ? GLSL_DOKU : '') + (o.fBas || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 gN=normalize(vNw)*(gl_FrontFacing?1.:-1.);vec3 dN=gN;float pur=.93;vec3 gV=normalize(cameraPosition-vW);vec3 ekIsik=vec3(0.);\n' + (o.renk || ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=' + (o.doku || o.sd ? 'pur' : 'roughness') + ';')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.doku || o.nor ? 'normal=normalize((viewMatrix*vec4(dN,0.)).xyz);' : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=ekIsik+sonarRenk(vW,gN,gV)*' + (o.sonarGuc || '1.') + ';');
  };
  m.customProgramCacheKey = () => o.ad || 'yama';
  return m;
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Tekrarlanabilir gurultu (arazi ve yerlesim icin)
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hh = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function n2(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return lerp(lerp(hh(i, j), hh(i + 1, j), f), lerp(hh(i, j + 1), hh(i + 1, j + 1), f), g); }
export const f2 = (x, y) => n2(x, y) * .55 + n2(x * 2.1, y * 2.1) * .28 + n2(x * 4.3, y * 4.3) * .17;

// Ortak indirme: her dosya bir kez iner, gzip ise acilir. Arkada indirilen, sirasi gelince hazir bekler
const AL = new Map();
export const al = (u) => { let p = AL.get(u); if (!p) { p = (async () => { const r = await fetch(u); if (!r.ok) throw new Error(u); const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; })(); p.catch(() => AL.delete(u)); AL.set(u, p); } return p; };
export const alBirak = (u) => AL.delete(u);

// Uc yonlu dokular: kaya, duvar, toprak
export const TX = { tKc: { value: null }, tKn: { value: null }, tDc: { value: null }, tDn: { value: null }, tTc: { value: null }, tTn: { value: null } };
export async function dokular(yol, aniso) {
  const l = new THREE.TextureLoader(); const y = { tKc: 'kaya_c', tKn: 'kaya_n', tDc: 'duvar_c', tDn: 'duvar_n', tTc: 'toprak_c', tTn: 'toprak_n' };
  await Promise.all(Object.entries(y).map(async ([k, a]) => { const t = await l.loadAsync(yol(a + '.webp')); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (k.endsWith('c')) t.colorSpace = THREE.SRGBColorSpace; TX[k].value = t; }));
}
const GLSL_DOKU = `
uniform sampler2D tKc,tKn,tDc,tDn,tTc,tTn;
vec3 agirlik(vec3 n){vec3 w=pow(abs(n),vec3(5.));return w/(w.x+w.y+w.z);}
float yakD(vec3 p){return smoothstep(26.,5.,length(cameraPosition-p));}
// yan yuzler (iki izdusum) ve istege bagli ust yuz. Yakinda ince tas dokusu, genis alanda leke ve akinti eklenir
void yanDoku(sampler2D c,sampler2D n,vec3 p,vec3 N,float ol,float guc,inout vec3 r,inout vec3 dn,inout float pr){
 vec2 w=pow(abs(N.xz),vec2(4.))+1e-4;w/=w.x+w.y;vec2 a=p.zy*ol,b=p.xy*ol;
 vec3 ca=texture2D(c,a).rgb,cb=texture2D(c,b).rgb,na=texture2D(n,a).rgb,nb=texture2D(n,b).rgb;
 r=ca*w.x+cb*w.y;vec2 ta=na.xy*2.-1.,tb=nb.xy*2.-1.;dn+=guc*(vec3(0.,ta.y,ta.x)*w.x+vec3(tb.x,tb.y,0.)*w.y);pr=na.z*w.x+nb.z*w.y;
 float m1=gn(p*vec3(.11,.17,.11)+3.),m2=gn(vec3(p.x*.9,p.y*.10,p.z*.9)+9.);r*=.80+.42*m1;r=mix(r,r*vec3(.58,.55,.52),smoothstep(.60,.86,m2)*.45);
 #ifdef DETAY
 float yk=yakD(p);vec2 e=p.zy*1.35+.37,g=p.xy*1.35+.61;vec4 gx=vec4(dFdx(e),dFdx(g)),gy=vec4(dFdy(e),dFdy(g));
 if(yk>.01){vec3 da=textureGrad(tKn,e,gx.xy,gy.xy).rgb,db=textureGrad(tKn,g,gx.zw,gy.zw).rgb,dc=textureGrad(tKc,e,gx.xy,gy.xy).rgb*w.x+textureGrad(tKc,g,gx.zw,gy.zw).rgb*w.y;vec2 ea=da.xy*2.-1.,eb=db.xy*2.-1.;dn+=yk*.75*(vec3(0.,ea.y,ea.x)*w.x+vec3(eb.x,eb.y,0.)*w.y);r*=mix(1.,.62+1.05*dot(dc,vec3(.4,.4,.2)),yk*.8);
  float lk=smoothstep(.66,.78,gn(p*2.1+5.)*.7+gn(p*9.)*.3)*yk;r=mix(r,vec3(.50,.47,.30)*(.6+.6*gn(p*24.)),lk*.38);}
 #endif
}
void ustDoku(sampler2D c,sampler2D n,vec3 p,float ol,float guc,inout vec3 r,inout vec3 dn,inout float pr){
 vec2 a=vec2(p.x,-p.z)*ol;r=texture2D(c,a).rgb;vec3 na=texture2D(n,a).rgb;vec2 t=na.xy*2.-1.;pr=na.z;
 #ifdef DETAY
 // ikinci, dondurulmus ornek: doseme izi kaybolur
 vec2 a2=vec2(a.x*.6157-a.y*.788,a.x*.788+a.y*.6157)*.71+.29;vec2 g1=dFdx(a2),g2=dFdy(a2);if(length(cameraPosition-p)<110.){float k=smoothstep(.36,.64,gn(vec3(a*1.7,ol*9.)));if(k>.01){vec3 r2=textureGrad(c,a2,g1,g2).rgb,n2=textureGrad(n,a2,g1,g2).rgb;vec2 t2=n2.xy*2.-1.;t2=vec2(t2.x*.6157+t2.y*.788,-t2.x*.788+t2.y*.6157);r=mix(r,r2,k);t=mix(t,t2,k);}}
 float yk=yakD(p);vec2 e=vec2(p.x,-p.z)*1.1+.17,gx=dFdx(e),gy=dFdy(e);if(yk>.01){vec3 d=textureGrad(tTn,e,gx,gy).rgb,q=textureGrad(tTc,e,gx,gy).rgb;t+=(d.xy*2.-1.)*.6*yk;r*=mix(1.,.55+1.35*dot(q,vec3(.4,.4,.2)),yk*.7);}
 #endif
 dn+=guc*vec3(t.x,0.,-t.y);}
// cimen: ruzgarla yatmis ince yapraklar. x: aydinlik, yz: egim
vec3 cimen(vec2 p,float uz){float y1=smoothstep(60.,8.,uz),y2=smoothstep(22.,4.,uz);vec2 q=vec2(p.x*.82-p.y*.57,p.x*.57+p.y*.82),z=vec2(p.x*.5+p.y*.866,p.y*.5-p.x*.866);float a=gn(vec3(q*vec2(21.,4.5),1.)),b=gn(vec3(z*vec2(33.,7.),4.)),c=gn(vec3(q.yx*vec2(58.,13.),7.)),o=gn(vec3(p*1.6,2.));
 float v=.5+(a-.5)*.45*y1+(b-.5)*.50*y1+(c-.5)*.75*y2+(o-.5)*.5;return vec3(clamp(v,.05,1.2),(vec2(a,b)-.5)*y1*.6);}`;
// ---------- Isik havuzu ----------
// Sahnedeki nokta isik sayisi degisirse butun malzemeler yeniden derlenir ve oyun donar. Kaynaklar yalniz tanimdir, HAVUZ kadar gercek isik onlari paylasir.
export const HAVUZ = 5; const KAYNAK = []; let havuz; const _w = new THREE.Vector3();
export function kaynak(renk, guc, uzak, sonum) { const o = Object.assign(new THREE.Object3D(), { color: new THREE.Color(renk), intensity: guc, distance: uzak, decay: sonum }); KAYNAK.push(o); return o; }
export function havuzKur(sahne) { havuz = Array.from({ length: HAVUZ }, () => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.7); sahne.add(l); return l; }); }
export function havuzGun(kam) { const a = []; for (const k of KAYNAK) { if (k.intensity < .01) continue; let p = k, g = 1; while (p) { if (!p.visible) { g = 0; break; } if (!p.parent && !p.isScene) { g = 0; break; } p = p.parent; } if (!g) continue; k.getWorldPosition(_w); a.push([_w.distanceTo(kam) - k.distance, k, _w.x, _w.y, _w.z]); }
  a.sort((x, y) => x[0] - y[0]); for (let i = 0; i < HAVUZ; i++) { const l = havuz[i], q = a[i]; if (!q) { l.intensity = 0; continue; } const k = q[1]; l.position.set(q[2], q[3], q[4]); l.color.copy(k.color); l.intensity = k.intensity; l.distance = k.distance; l.decay = k.decay; } }

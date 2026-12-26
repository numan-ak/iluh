// Hasan ve ati: kemikli model, dort nala kosu, sahlanma, atlayis ve kumas pelerin
import * as THREE from 'three';
import { U, yama, lerp, clamp, smooth } from './ortak.js';
import { INSAN } from './insan_bil.js';
import { KEMIK, AG } from './atli_kemik.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
let ham, hamI; export async function atliYukle(yol) { [ham, hamI] = await Promise.all(['atli.bin', 'insan.bin'].map(async a => (await fetch(yol(a))).arrayBuffer())); }
// Kalabalik figuru: aM.x parca (0 ust, 1 alt, 2 ten, 3 bas ortusu, 4 ayakkabi), aM.y ortam karartmasi
export function insanGeo(ad) { const q = INSAN[ad], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(new Int16Array(hamI, q.p, q.n * 3)).map(x => x / 8000), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(new Int8Array(hamI, q.nr, q.n * 3)).map(x => x / 127), 3)); g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(new Uint8Array(hamI, q.m, q.n * 2)).map((x, i) => i % 2 ? x / 255 : x / 40), 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(hamI, q.ix, q.t), 1)); return g; }
const egri = (l) => { const n = l.length; return (p) => { p = ((p % 1) + 1) % 1; let i = n - 1; while (i > 0 && l[i][0] > p) i--; const a = l[i], b = i + 1 < n ? l[i + 1] : [1 + l[0][0], l[0][1]], o = i ? l[i - 1] : [l[n - 1][0] - 1, l[n - 1][1]], c = i + 2 < n ? l[i + 2] : [1 + l[(i + 2) % n][0], l[(i + 2) % n][1]]; const t = (p - a[0]) / (b[0] - a[0]), d = b[0] - a[0], m0 = (b[1] - o[1]) / (b[0] - o[0]) * d, m1 = (c[1] - a[1]) / (c[0] - a[0]) * d, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * m1; }; };
// Acilar: + geri, - ileri. Evre 0 ayagin yere degdigi an.
const KOS = {
  on: [egri([[0, -.62], [.14, .02], [.27, .60], [.36, .62], [.52, .02], [.68, -.62], [.84, -.98], [.94, -.80]]), egri([[0, .02], [.14, 0], [.26, .06], [.36, .80], [.50, 1.42], [.64, 1.30], [.80, .42], [.92, .04]]), egri([[0, -.10], [.13, -.62], [.26, -.05], [.36, .95], [.52, 1.15], [.72, .70], [.90, .12]])],
  ar: [egri([[0, -.60], [.14, -.05], [.27, .58], [.35, .66], [.50, .20], [.66, -.50], [.82, -.92], [.93, -.80]]), egri([[0, .10], [.14, .10], [.27, -.16], [.36, .16], [.50, .82], [.66, .92], [.82, .42], [.93, .16]]), egri([[0, -.10], [.14, -.16], [.27, .22], [.36, -.30], [.52, -1.02], [.68, -.98], [.84, -.30], [.94, -.10]]), egri([[0, .1], [.13, -.55], [.26, .10], [.36, 1.0], [.52, 1.05], [.72, .60], [.90, .15]])],
};
const FAZ = { kalcaL: 0, kalcaR: .13, omuzL: .40, omuzR: .55 };
export class Atli {
  constructor({ binici = true, pelerin = true, golge = true, altin = 0 } = {}) {
    this.g = new THREE.Group(); this.k = {}; this.r0 = {}; this.t = Math.random() * 9; this.faz = 0;
    const kem = KEMIK.map(([ad, a, x, y, z]) => { const b = new THREE.Bone(); b.name = ad; this.k[ad] = b; b.w0 = V(x, y, z); return b; }); KEMIK.forEach(([, a], i) => { const b = kem[i]; if (a < 0) { b.position.copy(b.w0); this.g.add(b); } else { b.position.copy(b.w0).sub(kem[a].w0); kem[a].add(b); } b.p0 = b.position.clone(); });
    this.g.updateMatrixWorld(true); this.isk = new THREE.Skeleton(kem);
    this.u = { uCoz: { value: 1 }, uAltin: { value: altin }, uRuzG: { value: 1 } };
    const mat = (kil, purz, ad) => { const m = yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: purz, side: kil ? THREE.DoubleSide : THREE.FrontSide }), { ad: 'atli' + ad, sonarGuc: '.10',
      vBas: `uniform float uRuzG;${kil ? 'uniform float uTime;' : ''}varying vec3 vO;${kil ? 'attribute float aF;' : ''}`, vKod: 'vO=position;' + (kil ? 'float sl=aF*aF;transformed+=vec3(.05*sin(uTime*9.+position.z*9.+position.y*7.),.035*sin(uTime*12.+position.z*14.),-.05+.05*sin(uTime*7.+position.x*60.))*sl*uRuzG;' : ''), fBas: 'uniform float uCoz,uAltin;varying vec3 vO;',
      renk: `float cz=gn(vO*7.)*.6+gn(vO*19.)*.4;float kz=uCoz*1.25-.12;if(cz>kz)discard;ekIsik+=vec3(1.,.55,.18)*smoothstep(.09,.0,kz-cz)*step(uCoz,.99)*2.6;ekIsik+=(vec3(.34,.42,.55)*(1.-uAltin)+vec3(.9,.5,.2)*uAltin)*pow(1.-abs(dot(gN,gV)),3.)*${kil ? '.05' : '.16'};` }); const es = m.onBeforeCompile; m.onBeforeCompile = (s) => { es(s); Object.assign(s.uniforms, this.u); }; return m; };
    this.ag = {}; for (const [ad, q] of Object.entries(AG)) { if (ad === 'binici' && !binici) continue; const g = new THREE.BufferGeometry(), p = new Float32Array(new Int16Array(ham, q.p, q.n * 3)).map(x => x / 8000), c = new Float32Array(new Uint8Array(ham, q.c, q.n * 3)).map(x => (x / 255) ** 2); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(new Int8Array(ham, q.nr, q.n * 3)).map(x => x / 127), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(new Uint8Array(ham, q.i, q.n * 4)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(ham, q.w, q.n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ham, q.ix, q.t), 1)); if (q.f !== undefined) g.setAttribute('aF', new THREE.BufferAttribute(new Uint8Array(ham, q.f, q.n), 1, true));
      const m = new THREE.SkinnedMesh(g, mat(ad === 'kil', ad === 'at' ? .52 : .85, ad)); m.bind(this.isk, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = golge; this.g.add(m); this.ag[ad] = m; }
    if (pelerin && binici) this._pelerin(mat);
    this.d = { kos: 0, yuru: 0, sah: 0, atla: 0, dal: 0 }; // durus agirliklari
  }
  _pelerin(mat) { // Verlet kumas: omuzlardan baglanir
    const A = 11, B = 13; this.pl = { A, B, p: [], o: [], b: 0 }; for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const x = (i / (A - 1) - .5) * lerp(.38, 1.1, j / (B - 1)); const q = V(x, 2.13 - j * .078, -.10 - j * .035); this.pl.p.push(q); this.pl.o.push(q.clone()); }
    const g = new THREE.BufferGeometry(), idx = []; for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) { const q = j * A + i; idx.push(q, q + 1, q + A, q + 1, q + A + 1, q + A); } g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(A * B * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(A * B * 3), 3)); const c = new Float32Array(A * B * 3); for (let i = 0; i < A * B; i++) { const k = Math.floor(i / A) / (B - 1), e = k > .90 || i % A === 0 || i % A === A - 1 ? 1 : 0; c.set(e ? [.34, .19, .06] : [.19 * (1 - .3 * k), .022, .020], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = mat(false, .9, 'pel'); m.side = THREE.DoubleSide; const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.castShadow = true; this.pel = me; this.pelG = new THREE.Group(); this.pelG.add(me); this.ilk = true;
  }
  sahneye(s) { s.add(this.g); if (this.pelG) s.add(this.pelG); return this; }
  gorun(v) { this.g.visible = v; if (this.pelG) this.pelG.visible = v; if (!v) this.ilk = true; }
  coz(v) { this.u.uCoz.value = v; }
  // hiz: m/sn, d: durus agirliklari
  guncelle(dt, hiz = 0) {
    const k = this.k, d = this.d, G = d.kos, Y = d.yuru, S = d.sah, A = d.atla, T = this.t += dt, X = (ad, x, y = 0, z = 0) => k[ad].rotation.set(x, y, z); this.faz = (this.faz + dt * lerp(hiz / 4.4 + .1, hiz / 6.9, clamp((hiz - 3) / 8))) % 1; const f = this.faz, dn = f * 6.2832, bos = Math.max(0, 1 - G - Y - S - A);
    const sol = Math.sin(T * 1.7) * bos; k.kok.position.copy(k.kok.p0); k.kok.position.y += G * (.075 * Math.sin(dn - 1.2) - .02) + Y * .018 * Math.sin(dn * 2) - S * .10 + A * .02 + .006 * sol; k.kok.position.z += S * .12;
    X('kok', G * (.085 * Math.sin(dn + .5)) - S * .80 - A * .12, 0, Y * .025 * Math.sin(dn)); X('bel', G * (-.10 * Math.cos(dn + .2)) - S * .06 + A * .10); X('gogus', G * (.06 * Math.sin(dn + 2.2)) + A * .04);
    const by = G * (.13 * Math.sin(dn + 2.7) + .22) + Y * (.05 * Math.sin(dn * 2 + 1)) + S * (.10 + .10 * Math.sin(T * 7)) + A * .30 + .03 * Math.sin(T * .8) * bos; X('boyun1', by * .7, .08 * Math.sin(T * .5) * bos); X('boyun2', by * .5, .14 * Math.sin(T * .5 + .5) * bos); X('bas', -by * .75 + S * .35 + .05 * sol - A * .1, 0, S * .10 * Math.sin(T * 6));
    for (const s of ['L', 'R']) {
      const p = f + FAZ['omuz' + s], q = f + FAZ['kalca' + s], y = f + (s === 'L' ? .25 : .75), z = f + (s === 'L' ? 0 : .5), yan = s === 'L' ? 1 : -1; // yuruyus: dort tempolu
      const yo = -.34 * Math.cos(y * 6.2832), yk = .75 * Math.max(0, Math.sin(y * 6.2832)) ** 1.5, ya = -.30 * Math.cos(z * 6.2832), yak = Math.max(0, Math.sin(z * 6.2832)) ** 1.5, sp = Math.sin(T * 9 + yan) * .28, es = bos * (s === 'L' ? Math.max(0, Math.sin(T * .9)) ** 6 : 0);
      X('omuz' + s, G * KOS.on[0](p) * .62 + Y * yo * .7 - S * (.75 + sp) - A * (1.05 + .10 * yan) - es * .5); X('dirsek' + s, G * KOS.on[0](p) * .42 + Y * (yo * .3 + yk * .2) - S * .25 - A * .28 ); X('diz' + s, G * KOS.on[1](p) + Y * yk + S * (1.45 + sp) + A * (1.45 + .2 * yan) + es * 1.0); X('topukO' + s, G * KOS.on[2](p) + Y * yk * .7 + S * .9 + A * .95 + es * .5);
      X('kalca' + s, G * KOS.ar[0](q) + Y * ya + S * (.62 + .06 * yan) + A * (.92 - .10 * yan)); X('sagri' + s, G * KOS.ar[1](q) + Y * yak * .45 + S * .22 - A * .12); X('ardiz' + s, G * KOS.ar[2](q) - Y * yak * .6 - S * .18 + A * .22); X('topukA' + s, G * KOS.ar[3](q) + Y * yak * .5 + S * .02 + A * .75);
    }
    const ku = G * .55 + A * 1.0 + S * .25; X('kuy1', ku * .75 + .10 * sol, .12 * Math.sin(T * 1.3)); X('kuy2', ku * .35 + G * .12 * Math.sin(dn - 1), .15 * Math.sin(T * 1.3 - .7)); X('kuy3', ku * .30 + G * .18 * Math.sin(dn - 2), .2 * Math.sin(T * 1.3 - 1.4));
    if (this.ag.binici) { k.b_kok.position.copy(k.b_kok.p0); k.b_kok.position.y += G * (.045 + .035 * Math.sin(dn - 2.0)) + A * .10 + S * .02; k.b_kok.position.z += G * .03 + A * .05; X('b_kok', G * .16 + S * .55 + A * .22); X('b_gov', G * (.24 + .06 * Math.sin(dn + 1)) + S * .18 + A * .28 + .02 * sol, .05 * Math.sin(T * .4) * bos); X('b_bas', -G * .34 - S * .45 - A * .30, .25 * Math.sin(T * .4) * bos);
      for (const s of ['L', 'R']) { const y = s === 'L' ? 1 : -1; X('b_kol' + s, G * (-.18 + .10 * Math.sin(dn)) - S * .35 - A * .45, 0, y * .08); X('b_on' + s, -G * (.08 + .10 * Math.sin(dn + 1)) - S * .15 - A * .1); X('b_uyl' + s, -G * .12 - S * .30 - A * .25, 0, 0); X('b_bld' + s, G * .22 + S * .55 + A * .45); } }
    this.g.updateMatrixWorld(true); if (this.pel) this._kumas(dt, hiz);
  }
  _kumas(dt, hiz) {
    const c = this.pl, { A, B, p, o } = c, M = this.g.matrixWorld, sc = this.g.scale.x, gv = this.k.b_gov.matrixWorld, om = this.k.b_kok.matrixWorld, e = V(), h = Math.min(dt, .033), w = (i) => e.set((i / (A - 1) - .5) * .37, 2.13 - .02 * Math.abs(i - 5) * .4, -.085 + .010 * Math.abs(i - 5)).sub(this.k.b_gov.w0).applyMatrix4(gv);
    if (this.ilk) { this.ilk = false; for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const q = p[j * A + i]; q.copy(w(i)); q.y -= j * .078 * sc; o[j * A + i].copy(q); } }
    const t = U.uTime.value; for (let i = A; i < A * B; i++) { const q = p[i], r = o[i], x = q.x - r.x, y = q.y - r.y, z = q.z - r.z; r.copy(q); const u = .5 + .5 * Math.sin(t * 7 + i * .7) ; q.x += x * .962 + (Math.sin(t * 5.3 + i * 1.7) * .9 + Math.sin(t * 9.7 + Math.floor(i / A) * .9 + (i % A) * .35) * 2.2) * h * h * (1 + hiz * .35); q.y += y * .962 - 7.5 * h * h + Math.sin(t * 8.1 + i * .9) * h * h * hiz * .35 + u * hiz * .10 * h * h; q.z += z * .962 + Math.sin(t * 8.3 - Math.floor(i / A) * .8 + (i % A) * .5) * h * h * hiz * .5; }
    const ty = .078 * sc, hiza = V(), nr = V(); const sr = [[this.k.b_kok, .27, V(0, .12, 0)], [this.k.kok, .33, V(0, .06, -.02)], [this.k.bel, .33, V(0, -.05, -.12)], [this.k.b_gov, .19, V(0, .05, 0)]].map(([b, r, f]) => ({ m: f.clone().applyMatrix4(b.matrixWorld), r: r * sc }));
    for (let it = 0; it < 7; it++) { for (let i = 0; i < A; i++) p[i].copy(w(i)); for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const q = j * A + i; if (i < A - 1) bag(p[q], p[q + 1], lerp(.038, .105, j / (B - 1)) * sc, j ? .5 : 0, j ? .5 : 0); if (j < B - 1) bag(p[q], p[q + A], ty, j ? .5 : 0, j ? .5 : 1); if (j < B - 2) bag(p[q], p[q + 2 * A], ty * 2, j ? .15 : 0, .15); }
      for (let i = A; i < A * B; i++) for (const s of sr) { const x = p[i].distanceTo(s.m); if (x < s.r) p[i].sub(s.m).multiplyScalar(s.r / x).add(s.m); } }
    const a = this.pel.geometry.attributes.position; for (let i = 0; i < A * B; i++) a.setXYZ(i, p[i].x, p[i].y, p[i].z); a.needsUpdate = true; this.pel.geometry.computeVertexNormals();
  }
}
const _d = new THREE.Vector3(); function bag(a, b, L, wa, wb) { _d.subVectors(b, a); const l = _d.length() || 1e-6, k = (l - L) / l; a.addScaledVector(_d, k * wa); b.addScaledVector(_d, -k * wb); }

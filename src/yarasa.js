// Yarasa: Blender govdesi, kurk katmanlari ve kemiklerden kurulan canli kanat zari
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { yama, U, GLSL_GURULTU, lerp } from './ortak.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const NU = 9, NV = 7, A0 = V(0, 0, 0);
export class Yarasa {
  constructor(mod, kurk = 12) {
    this.g = new THREE.Group(); this.ic = new THREE.Group(); this.g.add(this.ic); this.ic.scale.setScalar(.95);
    const duz = yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), { ad: 'yderi', sonarGuc: '.25' });
    const goz = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .08 });
    const kulak = duz.clone(); yama(kulak, { ad: 'ykulak', sonarGuc: '.25', renk: 'ekIsik+=vec3(.35,.12,.07)*.10*pow(1.-abs(dot(gN,gV)),1.5);' }); kulak.side = THREE.DoubleSide;
    this.ic.add(new THREE.Mesh(mod.yarasa_govde, duz), new THREE.Mesh(mod.yarasa_kulak, kulak), new THREE.Mesh(mod.yarasa_goz, goz), new THREE.Mesh(mod.yarasa_ayak, duz));
    this.km = [];
    for (let i = 1; i <= kurk; i++) {
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), k = i / kurk;
      yama(m, { ad: 'kurk', sonarGuc: '.12', vBas: 'uniform float uK;uniform vec3 uRuz;varying vec3 vO;', vKod: 'vO=position;float bur=smoothstep(-.33,-.29,position.z);transformed+=normal*uK*.034*bur+uRuz*uK*uK*.028*bur;', fBas: 'uniform float uK;varying vec3 vO;',
        renk: 'float tl=h31(floor(vO*230.));float kal=.92-uK*.95;if(tl>kal||(vO.z<-.31&&uK>.01))discard;diffuseColor.rgb*=.42+uK*.95;ekIsik+=diffuseColor.rgb*uK*.05*pow(1.-abs(dot(gN,gV)),2.);' });
      const es = m.onBeforeCompile; const uK = { value: k }, uRuz = this.ruz = this.ruz || { value: V(0, 0, 1) }; m.onBeforeCompile = (s) => { es(s); s.uniforms.uK = uK; s.uniforms.uRuz = uRuz; };
      const me = new THREE.Mesh(mod.yarasa_govde, m); this.ic.add(me); this.km.push(me);
    }
    // Zar: her kanatta 4 yama (govde, 5. parmak, 4. parmak, 3. parmak)
    const zar = yama(new THREE.MeshStandardMaterial({ color: 0x4a3027, roughness: .62, side: THREE.DoubleSide }), { ad: 'zar', sonarGuc: '.3', fBas: 'varying vec2 vZ;', vBas: 'attribute vec2 aZ;varying vec2 vZ;', vKod: 'vZ=aZ;',
      renk: 'float dm=smoothstep(.52,.60,gn(vec3(vZ*vec2(5.,15.),1.)))*.5+smoothstep(.05,.0,abs(gn(vec3(vZ*vec2(9.,5.),7.))-.5))*.55;diffuseColor.rgb*=(.8+.35*gn(vec3(vZ*34.,2.)))*(1.-.45*dm);float ark=max(dot(-gN,vec3(.52,.5,-.69)),0.);ekIsik+=vec3(.60,.22,.12)*(ark*.42+uSafak*.10+uAni*.05)*(1.-.75*dm)+vec3(.12,.14,.17)*pow(1.-abs(dot(gN,gV)),3.)*.35;' });
    this.kanat = [1, -1].map(s => this._kanat(s, zar, duz));
    this.faz = 0; this.guc = 1; this.golge = [];
    this.ic.traverse(o => { if (o.isMesh && !this.km.includes(o)) o.castShadow = true; });
  }
  _kanat(s, zar, deri) {
    const n = 4 * NU * NV, geo = new THREE.BufferGeometry(), idx = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const z = new Float32Array(n * 2);
    for (let q = 0; q < 4; q++) for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const k = q * NU * NV + j * NU + i; z[k * 2] = q + i / (NU - 1); z[k * 2 + 1] = j / (NV - 1); if (i < NU - 1 && j < NV - 1) idx.push(k, k + 1, k + NU, k + 1, k + NU + 1, k + NU); }
    geo.setAttribute('aZ', new THREE.BufferAttribute(z, 2)); geo.setIndex(idx); const m = new THREE.Mesh(geo, zar); m.frustumCulled = false; this.ic.add(m);
    const kg = new THREE.CylinderGeometry(.6, 1, 1, 7, 1); kg.translate(0, .5, 0); kg.setAttribute('color', new THREE.Float32BufferAttribute(new Array(kg.attributes.position.count).fill([.42, .28, .22]).flat(), 3)); const kem = []; for (let i = 0; i < 11; i++) { const b = new THREE.Mesh(kg, deri); b.frustumCulled = false; this.ic.add(b); kem.push(b); }
    return { s, m, kem };
  }
  poz(w, f, topla, dt) { // f: cirpma fazi, topla 0 acik 1 toplu
    const s = w.s, h = this.asi || 0, g = this.genlik * (1 + s * (this.don || 0) * .30), a = Math.sin(f) * g * (1 - h * .28) + .10 + (this.suz || 0) * .13, a2 = Math.sin(f - .85) * g, yel = h * .62 * Math.sin(f + 1.25) * g, bk = Math.max(0, Math.cos(f)) * (.32 + h * .26) * g + topla * .55; // yukari cikarken kanat bukulur; asiliyken one arkaya kurek ceker
    const rot = (len, geri, aci) => V(s * Math.cos(aci) * Math.cos(geri) * len, Math.sin(aci) * len, Math.sin(geri) * len);
    const om = V(s * .10, .045, -.10), dir = om.clone().add(rot(.30, .30 + bk * .8 + yel * .7, a * .85)), bil = dir.clone().add(rot(.40, -.42 - bk * .2 + topla * .2 + yel, a * .85 + a2 * .22));
    const p = (len, geri, ek) => bil.clone().add(rot(len, geri + bk * 1.25 + yel * .8, a * .55 + a2 * .75 + ek));
    const u3 = p(.80, .16, -.05), u4 = p(.70, .72, -.08), u5 = p(.58, 1.26, -.10), ayak = V(s * .06, -.02, .30), kuyruk = V(s * .10, .0, .12), bas = V(s * .22, .05, -.17).lerp(dir, .35);
    if (this.sar > 0) { const k = this.sar, n = .006 * Math.sin(U.uTime.value * 1.6); const L = (v, x, y, z) => v.lerp(A0.set(s * x, y, z), k); L(om, .10, .02, -.09); L(dir, .165 + n, -.045, .13); L(bil, .125 + n, -.135 - n, -.20); L(u3, .012, -.165 - n, .30); L(u4, .045, -.17 - n, .33); L(u5, .10, -.13 - n, .34); L(bas, .12, -.03, -.17); }
    const e3 = bil.clone().lerp(u3, .45); e3.y += .02; const pos = w.m.geometry.attributes.position; let k = 0; const A = V(), B = V(), C = V();
    const yam = (ust0, ust1, alt0, alt1, sark, oy) => { for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const x = i / (NU - 1), y = j / (NV - 1); A.copy(ust0).lerp(ust1, x); B.copy(alt0).lerp(alt1, x); C.copy(A).lerp(B, y); const ic = Math.sin(x * Math.PI); C.y += sark * ic * Math.sin(Math.min(1, y * .85 + .15) * Math.PI * .8) + .008 * Math.sin(U.uTime.value * 31 + x * 9 + y * 6) * ic * y; if (y > 0) { A.copy(ust0).lerp(ust1, .5); C.lerp(A, oy * ic * y * y); } pos.setXYZ(k++, C.x, C.y, C.z); } };
    const sk = .075 * (-Math.cos(f)) * g + .035;
    // govde yamasi: omuz, dirsek, bilek ust kenar; ayak ve 5. parmak alt kenar
    { const N3 = [om, dir, bil]; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const x = i / (NU - 1), y = j / (NV - 1); const t = x * 2; A.copy(t < 1 ? N3[0] : N3[1]).lerp(t < 1 ? N3[1] : N3[2], t < 1 ? t : t - 1); B.copy(ayak).lerp(u5, x); const ic = Math.sin(x * Math.PI); C.copy(A).lerp(B, y); C.y += sk * 1.3 * ic * Math.sin(y * Math.PI * .85); C.z -= ic * y * y * .10; pos.setXYZ(k++, C.x, C.y, C.z); } }
    yam(bil, bil, u5, u4, sk, .16); yam(bil, bil, u4, u3, sk, .13); yam(om, bil, bas, bil.clone().lerp(dir, .1), 0, 0);
    pos.needsUpdate = true; w.m.geometry.computeVertexNormals();
    const K = (i, a, b, r) => { const m = w.kem[i]; m.position.copy(a); C.copy(b).sub(a); const L = C.length(); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(V(0, 1, 0), C.normalize()); };
    K(0, om, dir, .021); K(1, dir, bil, .015); K(2, bil, e3, .008); K(3, e3, u3, .006); K(4, bil, bil.clone().lerp(u4, .5), .008); K(5, bil.clone().lerp(u4, .5), u4, .006); K(6, bil, bil.clone().lerp(u5, .5), .008); K(7, bil.clone().lerp(u5, .5), u5, .006); K(8, bil, bil.clone().add(V(s * .02, .045, -.10)), .009); K(9, V(s * .055, -.01, .21), ayak, .007); K(10, ayak, ayak.clone().add(V(-s * .03, 0, .06)), .005);
  }
  guncelle(dt, { tirman = 0, hiz = 16, surat = 0, sar = 0, asi = 0, suz = 0, don = 0 } = {}) {
    const L = (k, v, h) => this[k] = lerp(this[k] ?? v, v, 1 - Math.exp(-dt * h)); this.sar = sar; L('asi', asi, 4); L('suz', suz, 3); L('don', don, 5);
    const dal = Math.max(0, -tirman - .35) * 1.6; L('genlik', Math.max(.05, (.72 + tirman * .5 + surat * .25 - dal * .9) * (1 - this.suz * .93) + this.asi * .26), 5);
    const o = this.faz; this.faz += dt * lerp(15, 25, Math.min(1, Math.max(0, .35 + tirman * .8 + surat * .6 + this.asi * .35))) * (dal > .5 ? .55 : 1) * (1 - this.suz * .55);
    this.topla = lerp(this.topla || 0, Math.min(1, dal * .9), 1 - Math.exp(-dt * 4)); for (const w of this.kanat) this.poz(w, this.faz, this.topla, dt);
    this.ic.rotation.x = this.asi * .62 * (1 - sar) + .05 * Math.sin(this.faz - .9) * this.genlik; this.ic.rotation.z = .03 * Math.sin(U.uTime.value * 2.3) * this.asi;
    this.ic.position.y = -Math.sin(this.faz - .4) * .05 * this.genlik * (1 - sar); this.ruz.value.set(0, -.3, 1);
    return Math.floor(o / 6.2832) !== Math.floor(this.faz / 6.2832); // yeni cirpis
  }
}
// Kolonideki kalabalik: tek cizimde binlerce yarasa
export function suru(adet, yerlestir) {
  const g = new THREE.BufferGeometry(); const s = [0, 0, -.22, .1, 0, .1, -.1, 0, .1, /* kanat */.05, 0, -.1, .55, 0, -.12, .06, 0, .12, .55, 0, -.12, .42, 0, .2, .06, 0, .12, .55, 0, -.12, 1.05, 0, .06, .42, 0, .2, -.05, 0, -.1, -.06, 0, .12, -.55, 0, -.12, -.55, 0, -.12, -.06, 0, .12, -.42, 0, .2, -.55, 0, -.12, -.42, 0, .2, -1.05, 0, .06];
  g.setAttribute('position', new THREE.Float32BufferAttribute(s, 3)); const ig = new THREE.InstancedBufferGeometry(); ig.attributes.position = g.attributes.position; const a = new Float32Array(adet * 4); for (let i = 0; i < adet; i++) yerlestir(i, a); ig.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4)); ig.instanceCount = adet; return ig;
}
export class Puhu {
  constructor(mod) {
    this.g = new THREE.Group(); const m = yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide }), { ad: 'puhu', sonarGuc: '1.5' });
    this.g.add(new THREE.Mesh(mod.puhu_govde, m), new THREE.Mesh(mod.puhu_goz, new THREE.MeshBasicMaterial({ color: 0xff9a22 }))); this.kan = [];
    for (const s of [1, -1]) { // tuylu kanat: iki parca, tirtikli arka kenar
      const yap = (L, w0, w1, n, par) => { const p = [], c = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, m = (a + b) / 2, W = (t) => lerp(w0, w1, t), t0 = -.18, uz = par ? 1 + m * .1 : 1; for (const v of [[a, t0], [b, t0], [a, t0 + W(a) * .86], [b, t0], [b, t0 + W(b) * .86], [a, t0 + W(a) * .86], [a, t0 + W(a) * .86], [b, t0 + W(b) * .86], [m + (par ? .10 * m : 0), t0 + W(m) * 1.16 * uz]]) { p.push(s * v[0] * L, .02 * Math.sin(v[0] * 3), v[1]); const k = .55 + .45 * Math.sin(v[1] * 40 + i); c.push(.34 * k + .08, .23 * k + .05, .13 * k + .03); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
      const ic = new THREE.Group(), dis = new THREE.Group(); ic.position.set(s * .2, .08, -.08); ic.add(yap(.75, .55, .60, 7)); dis.position.set(s * .75, 0, 0); dis.add(yap(.85, .60, .25, 7, 1)); ic.add(dis); this.g.add(ic); this.kan.push([s, ic, dis]);
    }
    this.g.scale.setScalar(1.9); this.t = 0;
  }
  guncelle(dt, dalis) { this.t += dt * (dalis ? 3 : 6.5); const a = dalis ? .35 : Math.sin(this.t) * .55; for (const [s, i, d] of this.kan) { i.rotation.z = s * a; d.rotation.z = s * (dalis ? .3 : Math.sin(this.t - .8) * .5); d.rotation.y = -s * (dalis ? .8 : .15); } }
}

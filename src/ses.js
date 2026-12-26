// Kayitli sesler varlik/ses/ klasorunden calar. Dosyalar yoksa ayni sesler tarayicida uretilir.
import { ANLATICI, EFEKT, ANLATICI2, EFEKT2, ANLATICI3, ANLATICI4 } from './sesler.js';
let c, ana, muz, efk, yan, ruz, ruzF, suG, acik = false; const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const ayar = { ses: .8, muzik: .9, anlatici: true };
let gurultu;
function imp(sn, k) { const b = c.createBuffer(2, c.sampleRate * sn, c.sampleRate); for (let j = 0; j < 2; j++) { const d = b.getChannelData(j); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, k); } return b; }
export function basla() {
  if (acik) { c.resume(); return; } acik = true; c = new (window.AudioContext || window.webkitAudioContext)(); ana = c.createGain(); const lim = c.createDynamicsCompressor(); ana.connect(lim).connect(c.destination); ana.gain.value = ayar.ses;
  muz = c.createGain(); muz.gain.value = ayar.muzik * .5; efk = c.createGain(); yan = c.createConvolver(); yan.buffer = imp(3.6, 2.6); const y = c.createGain(); y.gain.value = .5; muz.connect(ana); muz.connect(yan); efk.connect(ana); efk.connect(yan); yan.connect(y).connect(ana);
  gurultu = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const g = (f, q, tip) => { const s = c.createBufferSource(); s.buffer = gurultu; s.loop = true; const F = c.createBiquadFilter(); F.type = tip; F.frequency.value = f; F.Q.value = q; const G = c.createGain(); G.gain.value = 0; s.connect(F).connect(G).connect(ana); s.start(); return [G, F]; };
  [ruz, ruzF] = g(400, .6, 'bandpass'); [suG] = g(260, .4, 'lowpass'); kayitAc(); setTimeout(() => { if (!K.muzik) muzikDon(); }, 2500);
}
export function duzey() { if (!acik) return; ana.gain.setTargetAtTime(ayar.ses, c.currentTime, .1); muz.gain.setTargetAtTime(ayar.muzik * .5, c.currentTime, .1); }
export function durdur(v) { if (acik) v ? c.suspend() : c.resume(); }
export function ortam(hiz, su, magara) { if (!acik) return; const t = c.currentTime; if (K.efekt) { const o = 1 - .6 * dalga(); dongu('ruzgar', (magara ? .10 : clamp01((hiz - 5) / 24) * .62) * o); dongu('gol', (magara ? 0 : .18 + su * .42) * o); dongu('magara', magara ? .9 : 0); ruz.gain.value = 0; suG.gain.value = 0; }
  muzikGun(); if (K.efekt) return; ruz.gain.setTargetAtTime((magara ? .02 : .05) + Math.max(0, hiz - 12) * .0055, t, .2); ruzF.frequency.setTargetAtTime(260 + hiz * 22, t, .2); suG.gain.setTargetAtTime(su * .16, t, .4); }
const zarf = (g, t, a, v, s) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + s); };
function ton(f, t, v, s, tip = 'sine', hed = efk, a = .008) { const o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.value = f; zarf(g, t, a, v, s); o.connect(g).connect(hed); o.start(t); o.stop(t + a + s + .05); return o; }
// Iluh'un sesi: yumusak bir civilti ve her seslenisle ilerleyen kisa bir ezgi
const CAGRI = { menu: [4, 5, 4, 2, 1, 2, 0, 0], ana: [0, 2, 4, 5, 4, 2, 1, 0], hasan: [0, 4, 4, 5, 7, 5, 4, 2], kopru: [4, 2, 1, 2, 0, 1, 2, 0], minare: [7, 8, 7, 5, 4, 5, 7, 7], turbe: [5, 4, 2, 1, 2, 1, 0, 0], son: [7, 5, 4, 5, 4, 2, 1, 0] }; let cSira = 0;
export function sonar(uzak = 40) { if (!acik) return; const t = c.currentTime, d = CAGRI[muzik.tema] || CAGRI.ana, n = DIZI[d[cSira++ % d.length]] + 12, e = Math.min(.5, uzak / 95 + .1);
  cal2(cSira % 2 ? 'ses1' : 'ses2', .34, { hiz: .60 + Math.random() * .05, alcak: 2100 });
  for (let i = 0; i < 3; i++) { const z = t + i * e, v = .085 / Math.pow(2.3, i); for (const [k, g, u] of [[1, 1, 1.1], [2.001, .22, .6], [3.01, .06, .3]]) { const o = c.createOscillator(), G = c.createGain(); o.frequency.setValueAtTime(N(n) * k * 1.035, z); o.frequency.exponentialRampToValueAtTime(N(n) * k, z + .06); zarf(G, z, .012, v * g, u); o.connect(G).connect(efk); o.start(z); o.stop(z + u + .1); } }
  if (!K.efekt2) for (let i = 0; i < 2; i++) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(2300, t + i * .05); o.frequency.exponentialRampToValueAtTime(1500, t + i * .05 + .035); zarf(g, t + i * .05, .004, .022, .035); o.connect(g).connect(efk); o.start(t + i * .05); o.stop(t + i * .05 + .06); } }
function _kanat(v = 1) { if (!acik) return; const t = c.currentTime, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = gurultu; F.type = 'bandpass'; F.frequency.setValueAtTime(420, t); F.frequency.exponentialRampToValueAtTime(140, t + .12); F.Q.value = .9; zarf(g, t, .02, .10 * v, .11); s.connect(F).connect(g).connect(ana); s.start(t, Math.random() * 2); s.stop(t + .2); }
const DIZI = [62, 63, 65, 67, 69, 70, 74, 75, 77, 79, 81, 82, 86]; // kurdi dizisi
export function toplandi(i = 0) { if (!acik) return; const t = c.currentTime, n = DIZI[Math.min(DIZI.length - 1, 2 + i % 10)]; ton(N(n + 12), t, .13, .9); ton(N(n + 19), t + .05, .06, 1.1); }
export function guve() { if (!acik) return; const t = c.currentTime; ton(1900, t, .06, .05, 'triangle'); ton(2600, t + .05, .05, .07, 'triangle'); }
function _uyan() { if (!acik) return; const t = c.currentTime;[50, 57, 62, 65, 69, 74].forEach((n, i) => ton(N(n), t + i * .16, .11, 4.5 - i * .3, 'sine', efk, .5)); }
export function carp() { if (!acik) return; ton(70, c.currentTime, .3, .2, 'triangle'); }
function _puhu() { if (!acik) return; const t = c.currentTime; for (const [e, s] of [[0, .22], [.36, .6]]) { const o = ton(330, t + e, .22, s, 'triangle', efk, .05); o.frequency.setValueAtTime(300, t + e); o.frequency.linearRampToValueAtTime(350, t + e + .1); o.frequency.linearRampToValueAtTime(285, t + e + s); } }
function _ciglik() { if (!acik) return; const t = c.currentTime, o = ton(900, t, .16, .5, 'sawtooth'); o.frequency.exponentialRampToValueAtTime(380, t + .5); }
function _nal() { if (!acik) return;[0, .09, .19].forEach(e => ton(180 + Math.random() * 60, c.currentTime + e, .10, .06, 'triangle')); }
export function koro(n = 5) { if (!acik) return; const t = c.currentTime; for (let i = 0; i < n; i++) { const e = Math.random() * .7, o = ton(3200, t + e, .035, .09); o.frequency.setValueAtTime(3000 + Math.random() * 2200, t + e); o.frequency.exponentialRampToValueAtTime(1300, t + e + .08); } }
function tel(f, t, v) { // telli calgi: Karplus Strong
  const sr = c.sampleRate, L = Math.floor(sr * 2.8), b = c.createBuffer(1, L, sr), d = b.getChannelData(0), P = Math.round(sr / f), h = new Float32Array(P); for (let i = 0; i < P; i++) h[i] = (Math.random() * 2 - 1); let j = 0, o = 0; for (let i = 0; i < L; i++) { const x = h[j]; o = .5 * (x + h[(j + 1) % P]); h[j] = o * .9965; d[i] = x * Math.min(1, i / 60) * Math.min(1, (L - i) / 2000); j = (j + 1) % P; } const s = c.createBufferSource(), g = c.createGain(), F = c.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = 2600; s.buffer = b; g.gain.value = v; s.connect(F).connect(g).connect(muz); s.start(t);
}
function ney(f, t, s, v) { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), n = c.createBufferSource(), F = c.createBiquadFilter(), ng = c.createGain(); o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .18); o2.frequency.value = f * 2; const g2 = c.createGain(); g2.gain.value = .22; l.frequency.value = 4.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .008, t + s * .6); l.connect(lg).connect(o.frequency); n.buffer = gurultu; n.loop = true; F.type = 'bandpass'; F.frequency.value = f * 2; F.Q.value = 5; ng.gain.value = .35; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .28); g.gain.setValueAtTime(v, t + s * .65); g.gain.linearRampToValueAtTime(0, t + s); o.connect(g); o2.connect(g2).connect(g); n.connect(F).connect(ng).connect(g); g.connect(muz);[o, o2, l, n].forEach(x => { x.start(t); x.stop(t + s + .1); }); }
export const muzik = { gerilim: 0, sicak: 0, tema: 'menu' };
let zaman = 0, olcu = 0;
function muzikDon() {
  const EZGI = [[7, 5, 4], [4, 5, 7, 8], [5, 4, 2, 1, 0], [7, 8, 9, 7], [4, 2, 1, 0]]; zaman = c.currentTime + 1;
  setInterval(() => { if (c.state !== 'running' || zaman > c.currentTime + 1.5) return; if (zaman < c.currentTime) zaman = c.currentTime + .1; const t = zaman, w = 7.2;
    for (const n of (olcu % 4 === 3 ? [43, 50, 55] : [38, 45, 50])) { const o = c.createOscillator(), g = c.createGain(), F = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = N(n) * (1 + (Math.random() - .5) * .003); F.type = 'lowpass'; F.frequency.setValueAtTime(140, t); F.frequency.linearRampToValueAtTime(330 + 380 * muzik.sicak, t + w / 2); F.frequency.linearRampToValueAtTime(140, t + w); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.085, t + 2.4); g.gain.linearRampToValueAtTime(0, t + w + 2.2); o.connect(F).connect(g).connect(muz); o.start(t); o.stop(t + w + 2.4); }
    if (muzik.gerilim > .3) for (let i = 0; i < 12; i++) { ton(N(i % 4 ? 38 : 33), t + i * .6, .22, .22, 'triangle', muz); ton(N(i % 4 ? 38 : 33) * 1.5, t + i * .6 + .2, .1, .15, 'triangle', muz); }
    else { const e = EZGI[Math.floor(Math.random() * EZGI.length)]; let q = t + .5 + Math.random(); if (olcu % 3 === 1 || muzik.sicak > .5 && olcu % 2) for (const i of e) { const s = .9 + Math.random() * .9; ney(N(DIZI[i]), q, s * 1.15, .10); q += s; } else for (const i of e) { tel(N(DIZI[i] - (Math.random() < .3 ? 12 : 0)), q, .30); if (Math.random() < .35) tel(N(DIZI[i]), q + .16, .14); q += .45 + Math.random() * .7; } }
    olcu++; zaman += w; }, 300);
}
// ---------- Kayitli sesler ----------
export let yol = (a) => 'varlik/ses/' + a; export const yolAyar = (f) => { yol = f; onYukle(); };
const K = { efekt: null, anlatici: null, efekt2: null, anlatici2: null, muzik: null }, ham = {}, dng = {}; const clamp01 = (x) => Math.min(1, Math.max(0, x)); let duck = 1;
function onYukle() { for (const a of ['efekt', 'anlatici', 'efekt2', 'anlatici2', 'anlatici4']) ham[a] = fetch(yol(a + '.mp3')).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); }
async function kayitAc() {
  for (const a of ['efekt', 'anlatici', 'efekt2', 'anlatici2', 'anlatici4']) (async () => { try { const b = await ham[a]; if (!b) return; const o = a.startsWith('anlatici') ? new OfflineAudioContext(1, 1, 24000) : c; K[a] = await o.decodeAudioData(b.slice(0)); } catch { } })();
  await Promise.all(['menu', 'ana'].map(muzikAl)); }
// Ezgiler gerektikce yuklenir; dosyasi olmayan yerde ana ezgi surer
const alinan = {}; function muzikAl(k) { return alinan[k] ||= new Promise((ok) => { const e = new Audio(); e.preload = 'auto'; e.loop = k !== 'son'; e.onerror = () => ok(); e.oncanplay = () => { if (K.muzik?.[k]) return; const g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(e).connect(g).connect(ana); (K.muzik ||= {})[k] = { e, g }; ok(); }; const u = yol(`muzik_${k}.mp3`); fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { e.src = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })); e.load(); }).catch(() => ok()); }); }
let u3; export async function malabadiSes() { if (u3) return; u3 = 1; try { const r = await fetch(yol('anlatici3.mp3')); if (r.ok) K.anlatici3 = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(await r.arrayBuffer()); } catch { } }
export const hazirla = (...l) => { if (acik) l.forEach(muzikAl); };
function cal2(ad, v = 1, { pan = 0, hiz = 1, alcak = 0, kuru = false } = {}) { if (!acik || !K.efekt2) return false; const [b, s] = EFEKT2[ad], n = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); n.buffer = K.efekt2; n.playbackRate.value = hiz; g.gain.value = v; p.pan.value = pan; let q = n; if (alcak) { const F = c.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = alcak; F.Q.value = .3; q = n.connect(F); } q.connect(g).connect(p).connect(kuru ? ana : efk); n.start(0, b, s); return true; }
function cal(ad, v = 1, { pan = 0, hiz = 1, kuru = false } = {}) { if (!acik || !K.efekt) return false; const [b, s] = EFEKT[ad], n = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); n.buffer = K.efekt; n.playbackRate.value = hiz; g.gain.value = v; p.pan.value = pan; n.connect(g).connect(p).connect(kuru ? ana : efk); n.start(0, b, s); return true; }
export function dongu(ad, v) { if (!acik || !K.efekt) return; let d = dng[ad]; if (!d) { if (v < .01) return; const [b, s] = EFEKT[ad], n = c.createBufferSource(), g = c.createGain(); n.buffer = K.efekt; n.loop = true; n.loopStart = b; n.loopEnd = b + s; g.gain.value = 0; n.connect(g).connect(ana); n.start(0, b + Math.random() * s * .9); d = dng[ad] = { g }; } d.g.gain.setTargetAtTime(v * 1.5, c.currentTime, .35); }
// Kayitlarin seviyesi farkli: hepsi ayni gurlukte duyulsun diye tek tek kazanc
const GUR = { ana: 2.1, batman: 1.4, gecis: 1.3, gerilim: 1.7, hallan: 1.43, hasan: 1.43, kopru: 1.48, malabadi: 2.1, menu: 2.0, minare: 1.45, sason: 1.6, son: 1.38, turbe: 1.45 };
let dalgaT = -99, dalgaS = 1; // bir ani uyaninca sarki en vurucu yerinden yukselir, ortam sesleri geri cekilir
const dalga = () => { const t = c.currentTime - dalgaT; return t < 0 || t > dalgaS + 5 ? 0 : t < dalgaS ? 1 : 1 - (t - dalgaS) / 5; };
export function vurgu(k, yer = 0, sn = 22) { if (!acik) return; muzikAl(k).then(() => { const m = K.muzik?.[k]; if (!m) return; const t = c.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, .12); dalgaT = t + .35; dalgaS = sn; setTimeout(() => { try { m.e.currentTime = yer; } catch { } m.bitti = 0; muzik.tema = k; m.e.play().catch(() => { }); }, 320); }); }
function muzikGun() { // her duragin kendi ezgisi, finalde agit
  const m = K.muzik; if (!m) return; const is = muzik.sicak > .5 ? 'son' : muzik.gerilim > .3 ? 'gerilim' : muzik.tema; muzikAl(is); const ad = m[is] ? is : m[muzik.tema] ? muzik.tema : m.ana ? 'ana' : 'menu', d = dalga(), gur = (.68 + .47 * d) * (kon ? .52 + .12 * d : 1);
  if (d > 0 && c.currentTime < dalgaT) return; for (const k in m) { const x = m[k], a = k === ad; if (a && x.e.paused && !x.bitti) { if (k === 'son') x.e.currentTime = 55; if (k === 'gerilim') x.e.currentTime = 0; x.e.play().catch(() => { }); if (k === 'son') x.bitti = 1; } if (!a && !x.e.paused && x.g.gain.value < .004) { x.e.pause(); if (k === 'son') x.bitti = 0; } x.g.gain.setTargetAtTime(a ? (GUR[k] || 1.4) * gur * ayar.muzik : 0, c.currentTime, k === 'gerilim' ? .8 : a ? .9 : 1.3); } }
export const kanat = (v = 1) => cal('kanat', .28 * v, { hiz: .8 + Math.random() * .25, kuru: true }) || _kanat(v);
export const uyan = () => cal('uyan', .9) || _uyan();
export const puhu = (p = {}) => cal('puhu', 1.5 * (p.v ?? 1), p) || _puhu();
export const ciglik = (p = {}) => cal('ciglik', 1.3 * (p.v ?? 1), p) || _ciglik();
export const nal = () => { if (!K.efekt) _nal(); };
export const kisne = (p = {}) => cal('kisne', 1.2 * (p.v ?? 1), p);
export const kolonu = () => cal('koloni', 1.3) || koro(26);
export const suCekil = () => cal('su', 1.4);
export const dalis = () => cal2('dalis', 2.4) || suCekil();
export const nefes = (p = {}) => cal2('nefes', 1.2 * (p.v ?? 1), p);
export const dusus = () => cal2('dusus', 1.9, { kuru: true });
export const degme = (v = 1) => cal2('degme', .55 * v, { hiz: .9 + Math.random() * .25 }) || false;
export const tutun = () => cal2('tutun', .8, { kuru: true }) || carp();
export const gok = (v = 1) => cal2('gok', 1.5 * v, { hiz: .85 + Math.random() * .2 });
export const kus = (p = {}) => cal2('kus', 1.1 * (p.v ?? 1), { ...p, hiz: .95 + Math.random() * .12 });
export const susAnlat = () => { if (kon) { try { kon.stop(); } catch { } kon = null; duck = 1; } };
export const yavru = () => cal('yavru', 7) || koro(3);
export function laklak() { if (!acik) return; const t = c.currentTime; for (let i = 0; i < 6; i++) { const e = t + i * .034, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = gurultu; F.type = 'bandpass'; F.frequency.value = 1500 + i * 60; F.Q.value = 7; zarf(g, e, .001, 1.5, .026); s.connect(F).connect(g).connect(efk); s.start(e, Math.random() * 2); s.stop(e + .06); ton(820, e, .10, .02, 'triangle'); } }
let kon; export function anlat(k, metin) { if (kon) { try { kon.stop(); } catch { } kon = null; } window.speechSynthesis?.cancel(); duck = 1; if (!ayar.anlatici || !acik) return;
  const [T, B] = ANLATICI4[k] ? [ANLATICI4, K.anlatici4] : ANLATICI3[k] ? [ANLATICI3, K.anlatici3] : ANLATICI2[k] ? [ANLATICI2, K.anlatici2] : [ANLATICI, K.anlatici]; if (B && T[k]) { const [b, s] = T[k], n = c.createBufferSource(), g = c.createGain(), y = c.createGain(); n.buffer = B; g.gain.value = 1.25; y.gain.value = .16; n.connect(g).connect(ana); g.connect(y).connect(yan); n.start(0, b, s); kon = n; duck = .42; n.onended = () => { if (kon === n) { kon = null; duck = 1; } }; return; }
  if (!window.speechSynthesis) return; const v = speechSynthesis.getVoices().filter(v => /^tr/i.test(v.lang)).find(v => /natural|online|premium|enhanced|siri/i.test(v.name)); if (!v) return; const u = new SpeechSynthesisUtterance(metin); u.voice = v; u.lang = 'tr-TR'; u.rate = .86; u.pitch = .82; u.volume = ayar.ses; speechSynthesis.speak(u); }
// ---------- Malabadi: yagmur, tas ve sabah kuslari tarayicida uretilir ----------
export const durumMuzik = () => K.muzik ? Object.entries(K.muzik).filter(([, m]) => !m.e.paused).map(([k, m]) => k + ' ' + m.e.currentTime.toFixed(1) + ' x' + m.g.gain.value.toFixed(2)).join(' | ') : '';
let yg; export function yagmur(v) { if (!acik) return; if (!yg) { if (v < .01) return; yg = [[2600, .4, 'highpass', .085], [420, .5, 'bandpass', .16]].map(([f, q, tip, g]) => { const s = c.createBufferSource(), F = c.createBiquadFilter(), G = c.createGain(); s.buffer = gurultu; s.loop = true; F.type = tip; F.frequency.value = f; F.Q.value = q; G.gain.value = 0; s.connect(F).connect(G).connect(ana); s.start(0, Math.random() * 2); return [G, g]; }); } for (const [G, g] of yg) G.gain.setTargetAtTime(v * g, c.currentTime, .6); }
export function tasSes(v = 1) { if (!acik) return; const t = c.currentTime, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = gurultu; F.type = 'lowpass'; F.frequency.setValueAtTime(900, t); F.frequency.exponentialRampToValueAtTime(120, t + .18); zarf(g, t, .003, .55 * v, .24); s.connect(F).connect(g).connect(efk); s.start(t, Math.random() * 2); s.stop(t + .35); const o = ton(96, t, .34 * v, .22, 'sine'); o.frequency.exponentialRampToValueAtTime(52, t + .2); }
export function civilti(pan = 0) { if (!acik) return; const p = c.createStereoPanner(), t = c.currentTime, f = 3400 + Math.random() * 1700, n = 2 + Math.floor(Math.random() * 5); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(efk); for (let i = 0; i < n; i++) { const o = ton(f, t + i * .11, .018 + Math.random() * .012, .07, 'sine', p); o.frequency.setValueAtTime(f * (1 + .12 * Math.random()), t + i * .11); o.frequency.exponentialRampToValueAtTime(f * (.72 + .5 * Math.random()), t + i * .11 + .07); } }

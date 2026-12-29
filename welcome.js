// Welcome screen: shows people who open the site in a browser how to keep it as an app on their device.
// It never appears inside the installed app, in an iframe, or again after "continue in the browser".
// The device logic is shared by all my projects; the scene, colours and words below belong to this one.
(() => {
  const W = {
    id: "iluh", name: "İluh", icon: "simge/512.png", game: true,
    tr: ["Seslen, şehir uyansın.","İluh kendi simgesiyle, tam ekran açılır. Kulaklıkla oyna, şarkıları kaçırma."],
    en: ["Call out, and the city wakes.","İluh opens full screen from its own icon. Wear headphones. Text and voices are in Turkish."],
    css: `dialog{--bg:#070b16;--ink:#e9e2d0;--soft:#b3ae9f;--accent:#ffb45c;--line:#232a3d;--chip:#121a2c;--btn:#e9e2d0;--btn-ink:#2b2419;--r:16px 16px 3px 3px;--br:26px 26px 3px 3px;--text:'Alegreya Sans',sans-serif;--head:Alegreya,serif;--w:500;--ls:-.01em;--lh:1.05;touch-action:pan-y}dialog,.lead{font-size:18px}.name{font:italic 400 21px/1.2 Alegreya,serif}h2{font-size:clamp(36px,10vw,54px);color:#fff8ea}li b{font-weight:700;font-size:18px}li small{font-size:15.5px}button{font-weight:700;font-size:18px}.scene::after{content:'';position:absolute;inset:auto 0 0;height:34%;background:linear-gradient(transparent,var(--bg))}@media (min-width:860px),(max-height:480px) and (orientation:landscape){.scene::after{inset:0 0 0 auto;width:26%;height:auto;background:linear-gradient(90deg,transparent,var(--bg))}}@keyframes ses{0%{transform:scale(.16);opacity:0}8%{opacity:.95}100%{transform:scale(1);opacity:0}}.ses{transform-origin:300px 150px;animation:ses 6s cubic-bezier(.2,.55,.45,1) infinite}.s2{animation-delay:.5s}.s3{animation-delay:1s}@keyframes uyan{0%,14%{opacity:.08}34%{opacity:.95}72%{opacity:.35}100%{opacity:.08}}.uy{animation:uyan 6s ease-in-out infinite}.u2{animation-delay:.35s}@keyframes yan{0%,24%{opacity:.25}40%,78%{opacity:1}100%{opacity:.25}}.isik{animation:yan 6s ease-in-out infinite}@keyframes suz{from{transform:translateY(-4px)}to{transform:translateY(5px)}}.ic{animation:suz 3.4s ease-in-out infinite alternate}@keyframes gec{from{transform:translate(-120px,26px)}to{transform:translate(760px,-60px)}}.kol{animation:gec 26s linear infinite}@media (prefers-reduced-motion:reduce){.ses{opacity:.35}.s2{transform:scale(.66)}.s3{transform:scale(.36)}.uy{opacity:.6}.isik{opacity:1}.kol{transform:translate(150px,10px)}}`,
    scene: (icon) => `<svg viewBox="0 0 600 480" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b16"/><stop offset=".62" stop-color="#1a2746"/><stop offset="1" stop-color="#31436b"/></linearGradient><radialGradient id="h"><stop offset="0" stop-color="#dfe6f5" stop-opacity=".40"/><stop offset=".55" stop-color="#8fa4d0" stop-opacity=".13"/><stop offset="1" stop-color="#8fa4d0" stop-opacity="0"/></radialGradient><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14203b"/><stop offset="1" stop-color="#070b16"/></linearGradient><path id="y" d="M0 0C-3-5-5-6-9-6C-15-12-24-13-33-10C-28-6-27-1-28 4C-22 0-17 1-14 6C-10 3-5 4-2 9L0 13L2 9C5 4 10 3 14 6C17 1 22 0 28 4C27-1 28-6 33-10C24-13 15-12 9-6C5-6 3-5 0 0Z"/></defs>
<rect x="-600" y="-600" width="1800" height="640" fill="#070b16"/><rect x="-600" y="0" width="1800" height="372" fill="url(#g)"/><g fill="#dfe6f5"><circle cx="70" cy="58" r="1.4"/><circle cx="128" cy="126" r="1"/><circle cx="182" cy="34" r="1.2"/><circle cx="432" cy="40" r="1.1"/><circle cx="498" cy="104" r="1.5"/><circle cx="556" cy="52" r="1"/><circle cx="26" cy="172" r="1.1"/><circle cx="-70" cy="90" r="1.3"/><circle cx="668" cy="126" r="1.3"/><circle cx="-160" cy="40" r="1"/><circle cx="740" cy="60" r="1"/></g>
<circle cx="300" cy="150" r="230" fill="url(#h)"/><circle cx="300" cy="150" r="98" fill="#e6e3d6"/><g fill="#cfccc0" opacity=".7"><circle cx="248" cy="100" r="13"/><circle cx="352" cy="214" r="10"/><circle cx="372" cy="104" r="8"/><circle cx="232" cy="190" r="9"/></g>
<g class="kol" fill="#0a1122"><use href="#y" transform="translate(0 250) scale(.36)"/><use href="#y" transform="translate(34 236) scale(.28)"/><use href="#y" transform="translate(-30 262) scale(.25)"/><use href="#y" transform="translate(66 252) scale(.22)"/><use href="#y" transform="translate(-58 240) scale(.3)"/><use href="#y" transform="translate(18 274) scale(.2)"/></g>
<path d="M-600 330L-420 262L-300 300L-140 236L-10 296L90 262L170 304L300 282L420 306L520 256L640 292L760 232L900 290L1200 250V480H-600Z" fill="#18243f"/>
<path d="M-600 372V296H-330L-318 250H-96L-84 262H-40L-28 222H48L60 240H104L114 288L128 300V372Z" fill="#0d1528"/><path d="M-600 372H1200V360H470L452 340H-600Z" fill="#0d1528"/>
<g fill="#0b1223"><path d="M137 362V210h4v-9h18v9h4v152z"/><path d="M141 201v-30h18v30zM139 171q11-24 22 0z"/><path d="M178 372V346L236 336L300 318L364 336L452 348V372H420V360A18 22 0 0 0 384 360V372H350A50 44 0 0 0 250 372H222V362A14 18 0 0 0 194 362V372Z"/><path d="M486 372V312h4l10-44h6l10 44h4v60zM458 268l74-20 3 10-74 20z"/><path d="M452 262q-15 3-15 19q0 13 9 19l9-3q-6-7-4-16q1-7 9-9z"/><path d="M536 372V318h24v-14h26v26h20v-42h30v84zM660 372v-70h34v70zM716 372v-50h40v50z"/></g>
<g class="uy" fill="none" stroke="#4fd6cf" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M178 346L236 336L300 318L364 336L452 348M250 372A50 44 0 0 1 350 372M238 372A62 56 0 0 1 362 372M194 372V362A14 18 0 0 1 222 362V372M384 372V360A18 22 0 0 1 420 360V372"/><path d="M137 362V210M163 362V210M137 210h26M141 201h18M141 201v-30M159 201v-30M139 171q11-24 22 0M137 238q13 8 26 0M137 268q13 8 26 0M137 298q13 8 26 0M137 328q13 8 26 0"/></g>
<g class="uy u2" fill="none" stroke="#4fd6cf" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M114 288L104 240H60L48 222H-28L-40 262M-20 240h52M66 256h34M-34 284h120M-10 312h110M500 268l-10 44M506 268l10 44M458 268l74-20M461 278l74-20M452 262q-15 3-15 19q0 13 9 19M536 318h24v-14h26v26h20v-42h30v84"/></g>
<g class="isik" fill="#ffb45c"><path d="M8 300v-9a4 4 0 0 1 8 0v9zM42 276v-9a4 4 0 0 1 8 0v9zM-14 332v-9a4 4 0 0 1 8 0v9zM72 326v-9a4 4 0 0 1 8 0v9z"/><path d="M566 314h5v7h-5zM576 314h5v7h-5zM612 300h5v7h-5zM622 300h5v7h-5zM612 316h5v7h-5zM622 332h5v7h-5zM542 330h5v7h-5zM668 314h5v7h-5zM680 328h5v7h-5zM724 334h5v7h-5zM740 334h5v7h-5zM146 184h8v11h-8z"/></g>
<rect x="-600" y="372" width="1800" height="900" fill="url(#n)"/><g stroke="#e6e3d6" stroke-linecap="round" opacity=".5"><path d="M262 386h76" stroke-width="3"/><path d="M272 400h58M250 414h30M306 414h44" stroke-width="2.4" opacity=".7"/><path d="M282 430h40M296 448h24" stroke-width="2" opacity=".5"/></g><g class="isik" stroke="#ffb45c" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M10 384v16M46 384v11M570 384v14M616 384v20M150 384v10"/></g>
<g fill="none" stroke="#4fd6cf"><circle class="ses" cx="300" cy="150" r="330" stroke-width="3"/><circle class="ses s2" cx="300" cy="150" r="330" stroke-width="2"/><circle class="ses s3" cx="300" cy="150" r="330" stroke-width="1.4"/></g>
<g class="ic"><clipPath id="k"><path d="M242 206V146a58 58 0 0 1 116 0v60a4 4 0 0 1-4 4H246a4 4 0 0 1-4-4z"/></clipPath><path d="M238 207V146a62 62 0 0 1 124 0v61a7 7 0 0 1-7 7H245a7 7 0 0 1-7-7z" fill="#070b16"/><image href="${icon}" x="240" y="90" width="120" height="120" clip-path="url(#k)"/><path d="M242 206V146a58 58 0 0 1 116 0v60a4 4 0 0 1-4 4H246a4 4 0 0 1-4-4z" fill="none" stroke="#ffb45c" stroke-width="1.6" opacity=".8"/></g></svg>`
  };
  const N = navigator, UA = N.userAgent, KEY = 'welcome.' + W.id, force = /[?&]welcome\b/.test(location.search);
  const get = (k) => { try { return localStorage.getItem(k); } catch { return '1'; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };
  let bip = null; const waiting = [];
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); bip = e; waiting.splice(0).forEach((f) => f()); });
  const app = ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some((m) => matchMedia(`(display-mode: ${m})`).matches) || N.standalone === true;
  // Links that point at something inside the site (a shared level, a section) open it straight away.
  if (!force && (app || window.top !== window || get(KEY) || location.hash.length > 1 || N.webdriver || /bot|crawl|spider|slurp|lighthouse|facebookexternalhit|whatsapp|preview/i.test(UA) || !/^https?:/.test(location.protocol))) return;

  const ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && N.maxTouchPoints > 1), android = /Android/.test(UA), mac = /Macintosh/.test(UA) && !ios, win = /Windows/.test(UA);
  // Desktop visitors and people arriving from my portfolio go straight to the project; ?welcome still opens this screen.
  if (!force && (!(ios || android) || /^https?:\/\/(www\.)?(numanak\.com|numan-ak\.github\.io)\//.test(document.referrer))) return;
  const firefox = /Firefox\//.test(UA), safari = /Safari\//.test(UA) && !/Chrom|CriOS|FxiOS|Edg|OPR/.test(UA);
  const inApp = (ios || android) && (/Instagram|FBAN|FBAV|FB_IAB|Line\/|Twitter|TikTok|musical_ly|Snapchat|LinkedInApp|GSA\//.test(UA) || (android && /; wv\)/.test(UA)));
  const place = ios || android ? 'home' : mac ? 'dock' : 'desk';
  let steps = !('BeforeInstallPromptEvent' in window) || inApp, done = false;
  const T = {
    tr: {
      go: { home: 'Ana ekrana ekle', dock: 'Mac’ine yükle', desk: win ? 'Bilgisayarına yükle' : 'Cihazına yükle' }, copy: 'Adresi kopyala', copied: 'Kopyalandı', skip: W.game ? 'Tarayıcıda oyna' : 'Tarayıcıda devam et', done: 'Eklendi. Artık kendi simgesinden açabilirsin.',
      ios: [['share', 'Paylaş düğmesine dokun', safari ? 'Görünmüyorsa önce üç noktaya dokun' : 'Adres çubuğunda ya da menüde'], ['add', 'Ana Ekrana Ekle’yi seç'], ['ok', 'Ekle’ye dokun, oradan aç']],
      android: [['dots', 'Tarayıcının menüsünü aç', 'Çoğunda üç nokta'], ['add', 'Ana ekrana ekle’yi seç', 'Uygulamayı yükle de yazabilir'], ['ok', 'Onayla, oradan aç']],
      safari: [['share', 'Paylaş düğmesine tıkla', 'Ya da üstten Dosya menüsünü aç'], ['add', 'Dock’a Ekle’yi seç', 'macOS Sonoma ve sonrasında var'], ['ok', 'Ekle’ye tıkla, Dock’tan aç']],
      chrome: [['down', 'Adres çubuğunun sağındaki yükleme simgesine tıkla'], ['ok', 'Yükle’ye bas'], ['add', mac ? 'Dock’taki simgeye sağ tıkla, Dock’ta Tut’u seç' : win ? 'Sorunca görev çubuğuna sabitle' : 'Uygulamalarından aç']],
      firefox: [['out', mac ? 'Sayfayı Safari ya da Chrome’da aç' : 'Sayfayı Edge ya da Chrome’da aç'], [mac ? 'add' : 'down', mac ? 'Paylaş menüsünden Dock’a Ekle’yi seç' : 'Adres çubuğundaki yükleme simgesine tıkla']],
      inapp: [['dots', 'Köşedeki üç noktaya dokun'], ['out', ios ? 'Tarayıcıda aç’ı seç' : 'Chrome’da aç’ı seç', 'Ya da adresi kopyalayıp tarayıcına yapıştır']]
    },
    en: {
      go: { home: 'Add to home screen', dock: 'Install on your Mac', desk: win ? 'Install on your PC' : 'Install on this device' }, copy: 'Copy the address', copied: 'Copied', skip: W.game ? 'Play in the browser' : 'Continue in the browser', done: 'Added. Open it from its own icon from now on.',
      ios: [['share', 'Tap the Share button', safari ? 'If it is hidden, tap the three dots first' : 'In the address bar or the menu'], ['add', 'Choose Add to Home Screen'], ['ok', 'Tap Add, then open it from there']],
      android: [['dots', 'Open the browser menu', 'Usually three dots'], ['add', 'Choose Add to home screen', 'It may say Install app'], ['ok', 'Confirm, then open it from there']],
      safari: [['share', 'Click the Share button', 'Or open the File menu at the top'], ['add', 'Choose Add to Dock', 'On macOS Sonoma and later'], ['ok', 'Click Add, then open it from the Dock']],
      chrome: [['down', 'Click the install icon at the right of the address bar'], ['ok', 'Press Install'], ['add', mac ? 'Right click its Dock icon and choose Keep in Dock' : win ? 'Pin it to the taskbar when asked' : 'Open it from your apps']],
      firefox: [['out', mac ? 'Open this page in Safari or Chrome' : 'Open this page in Edge or Chrome'], [mac ? 'add' : 'down', mac ? 'Choose Add to Dock from the Share menu' : 'Click the install icon in the address bar']],
      inapp: [['dots', 'Tap the three dots in the corner'], ['out', ios ? 'Choose Open in browser' : 'Choose Open in Chrome', 'Or copy the address and paste it into your browser']]
    }
  };
  const route = inApp ? 'inapp' : ios ? 'ios' : android ? 'android' : mac && safari ? 'safari' : firefox ? 'firefox' : 'chrome';
  const I = { share: 'M12 14.5V3M8 6.500 12 3l4 3.500M7.500 10H5v11h14V10h-2.500', add: 'M4.500 4.500h15v15h-15zM12 8.500v7M8.500 12h7', ok: 'M5 12.500l4.500 4.500L19 7.500', dots: 'M12 5v.1M12 12v.1M12 19v.1', out: 'M14 4h6v6M20 4l-9 9M11 5H4.500v14.500H19V13', down: 'M4 5h16v11H4zM9 20h6M12 7.500v5.500M9.500 10.500 12 13l2.500-2.500' };
  const icon = (k) => `<svg class="i i-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
  const lang = () => (/^en/i.test(new URLSearchParams(location.search).get('lang') || document.documentElement.lang || N.language) ? 'en' : 'tr');

  const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), base = document.currentScript?.src || location.href;
  host.id = 'install-welcome';
  // Keys and taps on this screen are not meant for the page underneath.
  for (const t of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'wheel']) host.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  root.innerHTML = `<style>
dialog{all:unset;position:fixed;inset:0;display:none;box-sizing:border-box;width:100%;height:100%;overflow:auto;overscroll-behavior:contain;background:var(--bg);color:var(--ink);font:400 16px/1.45 var(--text);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
dialog[open]{display:grid;grid-template-rows:minmax(230px,1fr) auto}dialog::backdrop{background:var(--bg)}
*{box-sizing:border-box}.scene{position:relative;overflow:hidden;min-height:0}.scene>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.panel{width:100%;max-width:500px;margin:0 auto;padding:22px max(22px,env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
.name{margin:0 0 4px;color:var(--accent);font:600 16px/1.3 var(--text)}
h2{margin:0 0 8px;font:var(--w,600) clamp(28px,8.2vw,38px)/var(--lh,1.1) var(--head);letter-spacing:var(--ls,-.015em);text-wrap:balance;outline:0}
.lead{margin:0;color:var(--soft)}
ol{list-style:none;margin:14px 0 0;padding:0}li{display:grid;grid-template-columns:42px 1fr;gap:14px;align-items:center;min-height:58px;padding:7px 0}li+li{border-top:1px solid var(--line)}
li b{display:block;font-weight:600;line-height:1.3}li small{color:var(--soft);font-size:14px}
.i{width:42px;height:42px;padding:10px;border-radius:var(--r);background:var(--chip);fill:none;stroke:var(--accent);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.i-dots{stroke-width:3.2}
button{all:unset;box-sizing:border-box;display:block;width:100%;min-height:50px;padding:12px 18px;text-align:center;cursor:pointer;font:600 17px/1.3 var(--text)}
.go{margin-top:18px;background:var(--btn);color:var(--btn-ink);border-radius:var(--br,var(--r))}.skip{margin-top:8px;color:var(--ink);border-radius:var(--br,var(--r));box-shadow:inset 0 0 0 1px var(--line)}
button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}[hidden]{display:none!important}
@media (min-width:860px){dialog[open]{grid-template:minmax(100%,auto)/1.15fr 1fr}.panel{align-self:center;padding:36px 44px}}
@media (max-width:859px) and (max-height:620px){dialog[open]{grid-template-rows:minmax(110px,1fr) auto}.panel{padding-top:12px;padding-bottom:calc(10px + env(safe-area-inset-bottom))}dialog h2{font-size:26px;margin-bottom:4px}dialog .lead{font-size:15px;line-height:1.35}ol{margin-top:6px}li{min-height:44px;padding:4px 0;grid-template-columns:36px 1fr}.i{width:36px;height:36px;padding:8px}button{min-height:46px;padding:9px 16px}.go{margin-top:12px}}
@media (max-width:859px) and (max-height:480px) and (orientation:landscape){dialog[open]{grid-template:minmax(100%,auto)/.8fr 1fr}.panel{align-self:center}.name{font-size:14px;margin:0}li small{display:none}dialog li{min-height:40px;padding:2px 0}}
@media (min-width:860px) and (max-height:480px){.panel{padding:12px max(44px,env(safe-area-inset-right)) 12px 44px}dialog h2{font-size:28px;margin-bottom:4px}ol{margin-top:6px}li{min-height:44px;padding:3px 0}li small{display:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important}}
${W.css}</style><dialog aria-labelledby="t"><div class="scene" aria-hidden="true"></div><div class="panel"><p class="name"></p><h2 id="t" tabindex="-1" autofocus></h2><p class="lead" role="status"></p><ol></ol><button class="go" type="button"></button><button class="skip" type="button"></button></div></dialog>`;
  const $ = (s) => root.querySelector(s), d = $('dialog');
  $('.scene').innerHTML = W.scene(new URL(W.icon, base).href);
  function draw() {
    const l = lang(), t = T[l], c = W[l]; host.lang = l;
    $('.name').textContent = W.name; $('h2').textContent = c[0]; $('.lead').textContent = done ? t.done : c[1];
    $('ol').hidden = done || !steps; $('ol').innerHTML = t[route].map(([k, a, b]) => `<li>${icon(k)}<span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span></li>`).join('');
    $('.go').hidden = done || (steps && !inApp); $('.go').textContent = inApp ? t.copy : t.go[place]; $('.skip').textContent = t.skip;
  }
  $('.go').onclick = async () => {
    if (inApp) { const a = location.origin + location.pathname; try { await N.clipboard.writeText(a); $('.go').textContent = T[lang()].copied; } catch { prompt('', a); } return; }
    // Chromium sends its install request a moment after the page loads; without one, show the manual steps.
    if (!bip) await new Promise((f) => { waiting.push(f); setTimeout(f, 900); });
    const e = bip; bip = null; let ok = false;
    if (e) try { await e.prompt(); ok = (await e.userChoice).outcome === 'accepted'; } catch { /* already used */ }
    if (!ok) { steps = true; draw(); }
  };
  const close = () => { set(KEY, '1'); watch.disconnect(); langs.disconnect(); if (d.open) d.close(); host.remove(); };
  $('.skip').onclick = close; d.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  addEventListener('appinstalled', () => { done = true; draw(); });
  // Some pages open their own first-run dialog; this screen stays on top and theirs waits underneath.
  const watch = new MutationObserver((m) => { if (m.some((x) => x.target !== d && x.target.matches?.('dialog[open]')) && d.open) { d.close(); d.showModal(); $('h2').focus(); } });
  const langs = new MutationObserver(draw);
  const show = () => {
    // The project's own smaller install hint would ask the same thing again.
    if (W.quiet) set(W.quiet, String(Date.now() + 3650 * 864e5));
    document.body.append(host); draw(); d.showModal(); watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] }); langs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); };
  if (document.body) show(); else new MutationObserver((_, o) => { if (document.body) { o.disconnect(); show(); } }).observe(document.documentElement, { childList: true });
})();

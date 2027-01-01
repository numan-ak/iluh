// npm run build: oyunu js/ altina paketler. Ana kod once iner, sehrin elle kurulan yapilari ayri parcadir ve sonra iner
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
const kok = fileURLToPath(new URL('..', import.meta.url)), js = kok + 'js/';
const r = await build({ entryPoints: { oyun: kok + 'src/main.js' }, bundle: true, minify: !process.argv.includes('--acik'), format: 'esm', splitting: true, outdir: js, chunkNames: 'p-[name]-[hash]', metafile: true, logLevel: 'warning', absWorkingDir: kok });
const cik = Object.entries(r.metafile.outputs), ad = (k) => k.split(/[\\/]/).pop(), yeni = new Set(cik.map(([k]) => ad(k)));
for (const f of readdirSync(js)) if (/^p-.*\.js$/.test(f) && !yeni.has(f)) try { unlinkSync(js + f); } catch { }
const ilk = cik.find(([k]) => ad(k) === 'oyun.js')[1].imports.filter(i => i.kind === 'import-statement').map(i => ad(i.path)), h = kok + 'index.html';
const s = readFileSync(h, 'utf8').replace(/<link rel="modulepreload"[^>]*>\n/g, '').replace(/(<script type="module")/, ilk.map(f => `<link rel="modulepreload" href="js/${f}">\n`).join('') + '$1');
if (s !== readFileSync(h, 'utf8')) writeFileSync(h, s);
for (const [k, v] of cik) console.log(ad(k), Math.round(v.bytes / 1024) + ' KB');

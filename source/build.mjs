// Makes the two copies of the game from this folder. Run: npm install, then node build.mjs
//   ../<file>.html   one self-contained file, to double-click or send to someone
//   ../web/          the same game as a small website, ready to copy to a server
// To put full addresses in the link preview: node build.mjs --site https://example.com/kitchen/
import esbuild from 'esbuild'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), dev = fs.existsSync(path.join(here, 'src')), src = dev ? path.join(here, 'src') : here, root = dev ? here : path.join(here, '..'), site = JSON.parse(fs.readFileSync(path.join(src, 'site.json'), 'utf8'));
const arg = process.argv.indexOf('--site'), base = arg > 0 ? process.argv[arg + 1].replace(/\/?$/, '/') : '', read = f => fs.readFileSync(path.join(src, f), 'utf8'), hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10), kb = n => (n / 1024).toFixed(0) + ' KB';
const js = (await esbuild.build({ entryPoints: [path.join(src, 'main.js')], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020', 'safari15'], legalComments: 'none' })).outputFiles[0].text;
const FONTS = [['Federo', '@fontsource/federo/files/federo-latin-400-normal.woff2', '400', 'federo.woff2'], ['Jost', '@fontsource-variable/jost/files/jost-latin-wght-normal.woff2', '100 900', 'jost.woff2'], ['Jost', '@fontsource-variable/jost/files/jost-latin-ext-wght-normal.woff2', '100 900', 'jost-ext.woff2', ';unicode-range:U+0100-02BA,U+1E00-1EFF']];
const fontFile = f => fs.readFileSync(path.join(here, 'node_modules', f)), face = ([fam, f, w, out, extra = ''], url) => `@font-face{font-family:${fam};font-weight:${w};font-display:${url ? 'swap' : 'block'};src:url(${url ? out : 'data:font/woff2;base64,' + fontFile(f).toString('base64')}) format('woff2')${extra}}`;
const styles = url => read('styles.css').replace('/*__FONTS__*/', FONTS.map(f => face(f, url)).join('')) + '\n' + read('mobile.css'), page = read('template.html');

// ---------- one file ----------
const theme = `<meta name="theme-color" content="${site.theme}">`, single = page.replace('/*__HEAD__*/', theme).replace('/*__CSS__*/', () => styles(false)).replace('/*__JS__*/', () => js.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(path.join(root, site.file), single); console.log(site.file, kb(single.length));

// ---------- the website ----------
const W = path.join(root, 'web'); for (const d of ['assets', 'icons']) fs.mkdirSync(path.join(W, d), { recursive: true }); const old = fs.readdirSync(path.join(W, 'assets')), made = [], put = (f, data) => { fs.writeFileSync(path.join(W, f), data); made.push(f); return f; };
const css = (await esbuild.transform(styles(true), { loader: 'css', minify: true, target: ['safari15', 'chrome100'] })).code, cssF = put(`assets/style.${hash(css)}.css`, css), jsF = put(`assets/game.${hash(js)}.js`, js); for (const [, f, , out] of FONTS) put('assets/' + out, fontFile(f)); for (const f of fs.readdirSync(path.join(src, 'web_files')).filter(f => /\.(png|svg|jpg)$/.test(f))) put('icons/' + f, fs.readFileSync(path.join(src, 'web_files', f)));
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), head = `<meta name="hilbert-web" content="1">
<meta name="description" content="${esc(site.description)}">
${theme}
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="icon" href="icons/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="${esc(site.short)}">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(site.name)}">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:image" content="${base}icons/share.jpg">${base ? `\n<meta property="og:url" content="${base}">\n<link rel="canonical" href="${base}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="assets/jost.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/federo.woff2" as="font" type="font/woff2" crossorigin>`;
const index = page.replace(/<meta name="claude:search"[^>]*>\n/, '').replace('/*__HEAD__*/', head).replace('<style>/*__CSS__*/</style>', `<link rel="stylesheet" href="${cssF}">`).replace('<script>/*__JS__*/</script>', `<noscript><div class="stop"><h2>${site.name} needs JavaScript</h2><p>Please switch it on for this page and reload.</p></div></noscript>\n<script src="${jsF}" defer></script>`); put('index.html', index);
put('manifest.webmanifest', JSON.stringify({ name: site.name, short_name: site.short, description: site.description, id: './', start_url: './', scope: './', display: 'standalone', display_override: ['standalone', 'minimal-ui'], orientation: 'any', background_color: site.theme, theme_color: site.theme, categories: ['games', 'education'], lang: 'en', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
const offline = ['./', ...made.filter(f => f !== 'index.html' && !f.includes('share'))]; put('sw.js', read('sw.js').replace('__NAME__', site.id).replace('__VERSION__', hash(index + js + css)).replace('__FILES__', JSON.stringify(offline)));
for (const f of old) if (!made.includes('assets/' + f)) try { fs.unlinkSync(path.join(W, 'assets', f)); } catch { console.log('old file left in place:', 'web/assets/' + f); }
console.log('web/', made.length, 'files,', kb(made.reduce((s, f) => s + fs.statSync(path.join(W, f)).size, 0)));

/* 共有カードの画像を、頁ごとに作る（2026-11-12）。
 *
 *   node verification/update_cards.js
 *
 * 生成した頁を読み、og:image が `<base>/og/<名>.png` を指すものについて、
 * 1200×630 の PNG を `<CARDS_SITE>/og/<名>.png` に書く。名は researcher-profile の build.js
 * （cardName）が正の URL から作る。**画像の中身は頁から取る。**題は og:title の「 | 」の前、
 * 二行目は og:description、ロゴはその場所の favicon.svg である。
 *
 * ブラウザ（playwright の chromium）で描く。CI では回さない。頁を直したら手元で回し、
 * 出た画像を頁と一緒にコミットする。頁が指す画像があることは check_site.js が見る。
 * 外へは何も取りに行かない。字は端末にある書体だけを使う。
 *
 * 2026-11-14。頁の意匠（researcher-profile の design.js）に合わせ、左の縦の帯を、上の墨の帯と金の線に替えた。
 * 色はロゴの二色（墨 #16161a・金 #b08d57）だけである。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const SITE = path.resolve(__dirname, '..');
const OUT = path.join(SITE, 'og');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => String(s).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const meta = (html, re) => { const m = re.exec(html); return m ? unesc(m[1]) : ''; };

function pages(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((e) => {
    const r = path.join(rel, e.name);
    if (e.isDirectory()) return /^(\.|node_modules|og$|docs$|drafts$|deploy$|verification$)/.test(e.name) ? [] : pages(dir, r);
    return /\.html$/.test(e.name) ? [r] : [];
  });
}

function cardHtml(logo, title, sub, where, lang) {
  return `<!DOCTYPE html><html lang="${esc(lang)}"><head><meta charset="utf-8"><style>
html, body { margin: 0; width: 1200px; height: 630px; }
body { box-sizing: border-box; padding: 72px 80px; background: #faf9f7; color: #17171a;
  font-family: "Hiragino Sans", "Noto Sans CJK JP", "IPAGothic", "IPAPGothic", sans-serif;
  display: flex; flex-direction: column; justify-content: space-between;
  border-top: 14px solid #16161a; box-shadow: inset 0 3px 0 #b08d57; }
.logo svg { width: 96px; height: 96px; display: block; }
h1 { margin: 0; font-size: 60px; line-height: 1.3; font-weight: 700; letter-spacing: .01em;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
p { margin: 18px 0 0; font-size: 28px; line-height: 1.6; color: #55555c;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.foot { font-size: 24px; color: #63636b; }
</style></head><body>
<div class="logo">${logo}</div>
<div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
<div class="foot">${esc(where)}</div>
</body></html>`;
}

/* 2026-12-07。ブラウザの書く PNG は、画素の列を軽く圧縮している。画素は変えずに、IDAT を zlib の最も強い段で圧縮し直す。
 * 紋章のロゴを入れると、そのままでは check_site.js の重さの上限（100,000 バイト）を超えるカードがあった。 */
function 締める(png) {
  const zlib = require('zlib');
  const sig = png.subarray(0, 8), chunks = [];
  let off = 8; const idat = [];
  while (off < png.length) {
    const len = png.readUInt32BE(off), type = png.toString('ascii', off + 4, off + 8);
    const data = png.subarray(off + 8, off + 8 + len);
    if (type === 'IDAT') idat.push(data); else chunks.push([type, data]);
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const packed = zlib.deflateSync(raw, { level: 9, memLevel: 9 });
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const h = Buffer.alloc(8); h.writeUInt32BE(data.length, 0); h.write(type, 4, 'ascii');
    const t = Buffer.alloc(4); t.writeUInt32BE(crc(Buffer.concat([h.subarray(4), data])), 0); return Buffer.concat([h, data, t]); };
  const out = [sig];
  for (const [type, data] of chunks) { if (type === 'IEND') out.push(chunk('IDAT', packed)); out.push(chunk(type, data)); }
  return Buffer.concat(out);
}

async function main() {
  let pw;
  try { pw = require('playwright'); } catch (e) {
    console.error('playwright がありません。共有カードはブラウザで描きます。');
    process.exit(1);
  }
  const logoFile = path.join(SITE, 'favicon.svg');
  if (!fs.existsSync(logoFile)) throw new Error('ロゴがありません: ' + logoFile);
  /* 2026-12-07。ロゴは竜と剣の紋章で、地と金と鋼に濃淡（linearGradient）がある。カードでは濃淡を外し、
   * 各色の濃淡の中ほどの一色で塗る。濃淡のままだと、画像が check_site.js の重さの上限（100,000 バイト）を超える。 */
  const 平ら = { f: '#6a0d1b', g: '#dcb65f', b: '#d9dfe8' };
  const logo = fs.readFileSync(logoFile, 'utf8').replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<defs>[\s\S]*?<\/defs>/, '')
    .replace(/url\(#[a-z]+-([fgb])\)/g, (m, k) => 平ら[k]);
  const jobs = [];
  pages(SITE).forEach((rel) => {
    const html = fs.readFileSync(path.join(SITE, rel), 'utf8');
    const img = meta(html, /<meta property="og:image" content="([^"]+)">/);
    const m = /\/og\/([A-Za-z0-9._-]+)\.png$/.exec(img);
    if (!m) return;
    const title = meta(html, /<meta property="og:title" content="([^"]*)">/).split(' | ')[0];
    const sub = meta(html, /<meta property="og:description" content="([^"]*)">/);
    const url = meta(html, /<meta property="og:url" content="([^"]+)">/).replace(/^https?:\/\//, '');
    const lang = (/<html lang="([^"]+)"/.exec(html) || [])[1] || 'ja';
    jobs.push({ name: m[1], html: cardHtml(logo, title, sub, url, lang) });
  });
  const seen = new Set();
  jobs.forEach((j) => {
    if (seen.has(j.name)) throw new Error('同じ名の共有カードを二つの頁が指しています: ' + j.name);
    seen.add(j.name);
  });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const j of jobs) {
    await page.setContent(j.html);
    fs.writeFileSync(path.join(OUT, j.name + '.png'), 締める(await page.screenshot({ type: 'png' })));
  }
  await browser.close();
  /* 指す頁の無くなった画像は消す。残すと、どこからも使われない画像が溜まる。 */
  fs.readdirSync(OUT).filter((f) => /\.png$/.test(f) && !seen.has(f.replace(/\.png$/, '')))
    .forEach((f) => fs.unlinkSync(path.join(OUT, f)));
  console.log('共有カードを ' + jobs.length + ' 枚描きました: ' + path.relative(process.cwd(), OUT));
}

main().catch((e) => { console.error(e.message); process.exit(1); });

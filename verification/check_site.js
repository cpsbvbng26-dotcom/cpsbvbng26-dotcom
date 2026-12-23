/* サイトの構造を検査する。
 *
 *   node verification/check_site.js
 *
 * 依存パッケージなし。ブラウザも起こさない。HTML を文字列として見て、
 * **破綻したときに黙って壊れるもの**だけを確かめる。
 *
 * 見た目は対象外。ここで拾うのは、直したつもりで直っていない類の食い違いである。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
/* 配っているページの一覧は verification/pages.json が唯一の出所である。
 * 三箇所にベタ書きしていたのをやめた。ページを足したら pages.json だけ直す。 */
const PAGES = require('./pages.json').pages.map((p) => p.file);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

let pass = 0;
const failures = [];

function ok(label, cond, detail) {
  if (cond) { console.log('  OK   ' + label); pass++; return; }
  console.log('  FAIL ' + label + (detail ? ' — ' + detail : ''));
  failures.push(label + (detail ? ' — ' + detail : ''));
}
function section(n) { console.log('\n' + n); }

/* ------------------------------------------------------ 1. 内部リンク */
section('1. 内部リンク');

const missing = [];
/* 相対リンクは、そのページが置かれている場所から解決する。ROOT から見ると
 * notes/ の中の ./../trinity.html を見失う。 */
PAGES.forEach((page) => {
  const html = read(page);
  const dir = path.dirname(path.join(ROOT, page));
  const hrefs = [...html.matchAll(/(?:href|src)="(\.\/[^"#?]+)/g)].map((m) => m[1]);
  [...new Set(hrefs)].forEach((h) => {
    if (!fs.existsSync(path.resolve(dir, h))) missing.push(page + ' → ' + h);
  });
});
ok('すべての内部リンク先のファイルが存在する', missing.length === 0, missing.join(', '));

/* -------------------------------- 2. 読み込み時の外部リクエストが無いこと */
section('2. 読み込み時の外部リクエスト');

// 自動で取りに行くもの（script src / stylesheet / img / iframe）だけを見る。
// <a href="https://…"> は押したときだけなので対象外。
const external = [];
PAGES.forEach((page) => {
  const html = read(page);
  const pat = [
    /<script[^>]+src="(https?:)?\/\/[^"]+"/g,
    /<link[^>]+rel="stylesheet"[^>]+href="(https?:)?\/\/[^"]+"/g,
    /<img[^>]+src="(https?:)?\/\/[^"]+"/g,
    /<iframe[^>]+src="(https?:)?\/\/[^"]+"/g,
    /@import\s+url\(["']?https?:/g
  ];
  pat.forEach((re) => {
    const m = html.match(re);
    if (m) external.push(page + ': ' + m[0].slice(0, 70));
  });
});
ok('自動で外部を取りに行く要素が無い', external.length === 0, external.join(' | '));

/* ------------------------------------------------------- 3. 構造化データ */
section('3. 構造化データ');

['index.html', 'index.en.html'].forEach((page) => {
  const html = read(page);
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!m) { ok(page + ' に JSON-LD がある', false); return; }
  let g = null;
  try { g = JSON.parse(m[1]); } catch (e) {
    ok(page + ' の JSON-LD が解釈できる', false, e.message);
    return;
  }
  ok(page + ' の JSON-LD が解釈できる', true);
  const nodes = g['@graph'] || [];
  ok(page + ' の @graph が空でない', nodes.length > 0, nodes.length + ' 件');

  // hasPart が指す @id が、同じ @graph の中の identifier / url と対応すること
  const ids = new Set();
  nodes.forEach((n) => {
    [n['@id'], n.identifier, n.url].forEach((v) => { if (typeof v === 'string') ids.add(v); });
  });
  const dangling = [];
  nodes.forEach((n) => {
    (n.hasPart || []).forEach((p) => {
      if (p['@id'] && !ids.has(p['@id'])) dangling.push(n.name + ' → ' + p['@id']);
    });
  });
  ok(page + ' の hasPart が @graph 内の資料を指している', dangling.length === 0, dangling.join(', '));
});

/* ------------------------------------------ 4. 論文カードと解析リンクの一致 */
section('4. 論文カードと「まとめて解析」リンク');

// ここが黙ってずれる。論文を足したのにリンクを直し忘れる、が起きる。
['index.html', 'index.en.html'].forEach((page) => {
  const html = read(page);
  const sec = html.slice(html.indexOf('id="papers"'), html.indexOf('</section>', html.indexOf('id="papers"')));

  /* 2026-11-12 から、論文は表で並べる（題・年・DOI・状態）。表の DOI の欄から拾う。
   * **行の数と DOI の数を突き合わせる。**DOI の欄が一つでも空なら落ちる。 */
  const rows = (sec.match(/<tr class="paper">/g) || []).length;
  const cardDois = [...sec.matchAll(/<td class="t-doi"[^>]*><a href="https:\/\/doi\.org\/(10\.[^"]+)"/g)].map((m) => m[1]);
  ok(page + ' の論文の表の各行に DOI が載っている', cardDois.length > 0 && cardDois.length === rows,
     '行 ' + rows + ' / DOI ' + cardDois.length);
});

/* ----------------------------------------------- 5. 日本語版と英語版の対応 */
section('5. 日本語版と英語版');

const ja = read('index.html');
const en = read('index.en.html');
const countCards = (h, id) => {
  const sec = h.slice(h.indexOf('id="' + id + '"'), h.indexOf('</section>', h.indexOf('id="' + id + '"')));
  return (sec.match(/class="cert reveal"|<tr class="paper">/g) || []).length;
};
['credentials', 'papers', 'works'].forEach((id) => {
  ok(id + ' のカード数が両言語で一致する', countCards(ja, id) === countCards(en, id),
     'ja ' + countCards(ja, id) + ' / en ' + countCards(en, id));
});

/* --------------------------------------- 5b. 日本語 README と英語 README */
section('5b. 日本語 README と英語 README');

// 論文を足したときに片方だけ直す、が起きる。DOI の集合で突き合わせる。
// 節の終わりは、行頭から行末までが '---' の水平線。表の区切り（| --- |）と
// 取り違えると、節がほぼ空になって検査が素通りする。実際に一度そうなった。
const sectionOf = (md, heading) => {
  const i = md.indexOf(heading);
  if (i < 0) return '';
  const m = /\n---\n/.exec(md.slice(i));
  return md.slice(i, m ? i + m.index : md.length);
};
const doisIn = (md, heading) =>
  [...sectionOf(md, heading).matchAll(/\[(10\.\d{4,9}\/[^\]]+)\]\(https:\/\/doi\.org\//g)]
    .map((m) => m[1]);
const rowsIn = (md, heading) => (sectionOf(md, heading).match(/^\| \[/gm) || []).length;

if (fs.existsSync(path.join(ROOT, 'README.en.md'))) {
  const jaMd = read('README.md');
  const enMd = read('README.en.md');

  const jaDois = [...new Set(doisIn(jaMd, '✴︎Papers✴︎'))];
  const enDois = [...new Set(doisIn(enMd, '✴︎Papers✴︎'))];
  ok('両 README の論文 DOI が一致する',
     JSON.stringify(jaDois.slice().sort()) === JSON.stringify(enDois.slice().sort()),
     'ja ' + jaDois.length + ' / en ' + enDois.length);

  ok('両 README の制作物の行数が一致する',
     rowsIn(jaMd, '✴︎Works✴︎') === rowsIn(enMd, '✴︎Works✴︎'),
     'ja ' + rowsIn(jaMd, '✴︎Works✴︎') + ' / en ' + rowsIn(enMd, '✴︎Works✴︎'));

  ok('両 README が互いにリンクしている',
     /README\.en\.md/.test(jaMd) && /\(README\.md\)/.test(enMd));
} else {
  ok('README.en.md がある', false);
}

/* ---------------------------------------------------------- 6. sitemap */
section('6. sitemap');

const sm = read('sitemap.xml');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const BASE = 'https://cpsbvbng26-dotcom.vercel.app/';
const badLocs = locs.filter((l) => {
  if (!l.startsWith(BASE)) return true;
  const rel = l.slice(BASE.length);
  return rel !== '' && !fs.existsSync(path.join(ROOT, rel));
});
ok('sitemap の URL がすべて実在する', badLocs.length === 0, badLocs.join(', '));

const inSitemap = new Set(locs.map((l) => l.slice(BASE.length) || 'index.html'));
const shouldList = PAGES.filter((p) => p !== '404.html');
const notListed = shouldList.filter((p) => !inSitemap.has(p));
ok('公開ページがすべて sitemap にある', notListed.length === 0, notListed.join(', '));

/* lastmod は手で書くと必ず古くなる。実際に 2 ページぶん古かった。
 * verification/update_sitemap.js が git から入れ直すので、その結果と突き合わせる。 */
(() => {
  const entries = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
    const loc = /<loc>([^<]+)<\/loc>/.exec(m[1]);
    const mod = /<lastmod>([^<]+)<\/lastmod>/.exec(m[1]);
    return { loc: loc && loc[1], mod: mod && mod[1] };
  });
  ok('sitemap のすべての URL に lastmod がある',
     entries.every((e) => e.mod), entries.filter((e) => !e.mod).map((e) => e.loc).join(', '));

  const badFormat = entries.filter((e) => !/^\d{4}-\d{2}-\d{2}$/.test(e.mod || ''));
  ok('lastmod が YYYY-MM-DD の形をしている', badFormat.length === 0,
     badFormat.map((e) => e.loc + ' → ' + e.mod).join(', '));

  /* 2026-11-15 から、どちらも日本時間で比べる。UTC の今日と、コミットした人の時刻の帯の日付を比べると、日本時間の朝に入れたコミットが「未来」に化けた。 */
  const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  const future = entries.filter((e) => e.mod > today);
  ok('lastmod が未来の日付になっていない', future.length === 0,
     future.map((e) => e.loc + ' → ' + e.mod).join(', '));

  /* git が最後にそのファイルを触った日より古い lastmod は、書き換えを忘れた印。 */
  const cp = require('child_process');
  const gitDate = (file, cwd = ROOT) => {
    try {
      return cp.execFileSync('git', ['log', '-1', '--format=%cd', '--date=format-local:%Y-%m-%d', '--', file],
                             { cwd, encoding: 'utf8', env: Object.assign({}, process.env, { TZ: 'Asia/Tokyo' }) }).trim();
    } catch (e) { return ''; }
  };
  /* 2026-11-15：日本時間の朝（UTC では前の日）に入れたコミットの日を、日本時間の日として読む。作った履歴で、上の読み方そのものを確かめる。
   * 結果は、下の「git の記録より古くない」の一件に入れる（同じ読み方の検査なので、件数を分けない）。 */
  let tzDay = '';
  {
    const os = require('os');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cps-tz-'));
    const g = (args, env) => cp.execFileSync('git', args, { cwd: dir, encoding: 'utf8', env: Object.assign({}, process.env, env || {}) }).trim();
    try {
      g(['init', '-q']);
      fs.writeFileSync(path.join(dir, 'a.html'), 'x');
      g(['add', 'a.html']);
      g(['-c', 'user.name=t', '-c', 'user.email=', 'commit', '-q', '-m', 't'], { GIT_COMMITTER_DATE: '2026-11-14T23:30:00+00:00', GIT_AUTHOR_DATE: '2026-11-14T23:30:00+00:00' });
      tzDay = gitDate('a.html', dir);
    } catch (e) { tzDay = 'error'; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
  const stale = [];
  let unknown = 0;
  entries.forEach((e) => {
    const rel = e.loc.slice(BASE.length) || 'index.html';
    const d = gitDate(rel);
    if (!d) { unknown++; return; }
    if (e.mod < d) stale.push(rel + '  sitemap ' + e.mod + ' / git ' + d);
  });
  ok('lastmod が git の記録より古くない（コミットの日を日本時間で読む。UTC の 2026-11-14 23:30 のコミットを 2026-11-15 と読む）', stale.length === 0 && tzDay === '2026-11-15',
     stale.join(' | ') + (tzDay === '2026-11-15' ? '' : ' / 作った履歴の日 ' + tzDay));
  /* **浅い複製では、この二件は当てにならない。**深さ 1 の複製では、HEAD が
   * 触ったファイルだけが HEAD の日付を返し、残りは空を返す。前者は「sitemap が
   * 古い」に化け、後者だけが unknown に数えられる。**化けたほうは理由を名乗らない。**
   * 2026年9月12日、横断の仕事がこれで落ちた —— 深さ 1 で、押した日が
   * sitemap の日付の翌日だったためである。浅いかどうかを先に見る。 */
  let shallow = false;
  try {
    shallow = cp.execFileSync('git', ['rev-parse', '--is-shallow-repository'],
                              { cwd: ROOT, encoding: 'utf8' }).trim() === 'true';
  } catch (e) { shallow = false; }
  ok('すべてのページの履歴が読めている（浅いクローンではない）',
     unknown === 0 && !shallow,
     shallow ? '浅い複製である。fetch-depth: 0 が要る'
             : (unknown + ' ページの日付が取れませんでした。fetch-depth: 0 が要ります'));
})();

/* --------------------------------------------- 6c. 言語版の相互参照 */
section('6c. hreflang');

/* 日本語版と英語版がある組は、両方から両方を指す。片方だけだと、検索側は
 * 対応を認めない。相互になっているかまで見る。 */
[['index.html', 'index.en.html', ''],
 ['notes/index.html', 'notes/index.en.html', 'notes/']].forEach(([jaPage, enPage, dir]) => {
  const jaUrl = BASE + (dir ? dir + 'index.html' : '');
  const enUrl = BASE + dir + 'index.en.html';
  [jaPage, enPage].forEach((page) => {
    const h = read(page);
    const alts = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
      .reduce((acc, m) => (acc[m[1]] = m[2], acc), {});
    ok(page + ' が ja と en の両方を指している',
       alts.ja === jaUrl && alts.en === enUrl,
       'ja ' + alts.ja + ' / en ' + alts.en);
    ok(page + ' に x-default がある', alts['x-default'] === jaUrl, alts['x-default']);
  });
});

/* ------------------------------------------------- 6b. 正の URL がひとつ */
section('6b. 正の URL');

// このサイトの正は Vercel（cpsbvbng26-dotcom.vercel.app）。2026-10-27 に GitHub Pages から移した。
// github.io も同じ中身を出し続けるが、そちらを指す URL が混ざると、検索エンジンにも
// 読者にも二つの版があるように見える。canonical と og:url が食い違えば、
// どちらが正か機械にも分からなくなる。
const CANON = 'https://cpsbvbng26-dotcom.vercel.app/';

const strayHosts = [];
['README.md', 'README.en.md', 'sitemap.xml'].concat(PAGES).forEach((f) => {
  if (!fs.existsSync(path.join(ROOT, f))) return;
  [...read(f).matchAll(/https:\/\/([a-z0-9.-]*cpsbvbng26-dotcom[a-z0-9.-]*)\//g)].forEach((m) => {
    if (m[1] !== 'cpsbvbng26-dotcom.vercel.app') strayHosts.push(f + ': ' + m[1]);
  });
});
ok('別の配信先を指す URL が無い', strayHosts.length === 0,
   [...new Set(strayHosts)].join(', '));

const canonMismatch = [];
PAGES.forEach((page) => {
  const html = read(page);
  const c = /<link rel="canonical" href="([^"]+)"/.exec(html);
  const o = /<meta property="og:url" content="([^"]+)"/.exec(html);
  if (c && c[1].indexOf(CANON) !== 0) canonMismatch.push(page + ' canonical: ' + c[1]);
  if (o && o[1].indexOf(CANON) !== 0) canonMismatch.push(page + ' og:url: ' + o[1]);
  if (c && o && c[1] !== o[1]) canonMismatch.push(page + ' canonical ≠ og:url');
});
ok('canonical と og:url が正の URL で揃っている', canonMismatch.length === 0,
   canonMismatch.join(', '));

/* ------------------------------------------------------ 6c. CSP */
section('6c. Content-Security-Policy');

// 「外部リクエストを出さない」を、書いてあるだけでなくブラウザに強制させる。
// インラインの <style> <script> はハッシュで許しているので、中身を書き換えたら
// ハッシュも入れ直さないと、ブラウザがそのスクリプトの実行を拒む。ここで落とす。
const cspLib = require('./csp.js');
const cspErrors = [];
const cspWeak = [];
PAGES.forEach((page) => {
  const html = read(page);
  const now = cspLib.current(html);
  if (!now) { cspErrors.push(page + ': CSP が無い'); return; }
  const want = cspLib.build(html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, ''));
  if (now !== want) cspErrors.push(page + ': 中身と食い違う（update_csp.js を実行してください）');
  if (now.indexOf("default-src 'none'") !== 0) cspWeak.push(page + ": default-src が 'none' でない");
  if (/unsafe-inline|unsafe-eval|unsafe-hashes/.test(now)) cspWeak.push(page + ': unsafe-* が入っている');
  if (/\*/.test(now)) cspWeak.push(page + ': ワイルドカードが入っている');
});
ok('すべてのページに CSP がある', !cspErrors.some((e) => /CSP が無い/.test(e)),
   cspErrors.filter((e) => /CSP が無い/.test(e)).join(', '));
ok('CSP がページの中身と一致する', cspErrors.filter((e) => /食い違う/.test(e)).length === 0,
   cspErrors.filter((e) => /食い違う/.test(e)).join(', '));
ok('CSP が緩められていない', cspWeak.length === 0, cspWeak.join(', '));

// 外部へ通信するページはもう無い。connect-src はどのページでも 'none' であること。
ok("すべてのページの connect-src が 'none'",
   PAGES.every((p) => /connect-src 'none'/.test(read(p))),
   PAGES.filter((p) => !/connect-src 'none'/.test(read(p))).join(', '));
ok('CSP の許可ホストの一覧が空である', cspLib.CONNECT.length === 0,
   cspLib.CONNECT.join(', '));

/* ------------------------------------------------------------- 7. ナビ */
section('7. ナビ');

PAGES.filter((p) => p !== '404.html').forEach((page) => {
  const html = read(page);
  ok(page + ' のナビから作用素のページへ行ける',
     /href="\.\/(?:\.\.\/)?trinity\.html"/.test(html));
  ok(page + ' に消したページへのリンクが残っていない',
     !/doi\.html/.test(html));
});

/* ------------------------------------------------------ 8. trinity.js */
section('8. trinity.js');

const tjs = read('trinity.js');
ok('trinity.js が読み込まれている',
   /<script src="\.\/trinity\.js"><\/script>/.test(read('trinity.html')));
/* このページは端末の中だけで完結する。通信の手立てがコードに無いことを確かめる。 */
ok('trinity.js は通信しない',
   !/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket|EventSource|import\s*\(/.test(tjs),
   (tjs.match(/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket|EventSource/g) || []).join(', '));
ok('trinity.html の CSP は connect-src を閉じている',
   /connect-src 'none'/.test(read('trinity.html')));
/* CSP の style-src はハッシュだけなので、style 属性を置くと描画が壊れる。 */
ok('trinity.js が style 属性や el.style を触っていない',
   !/\.style\.|setAttribute\(\s*'style'/.test(tjs));
ok('trinity.html にインラインの style 属性が無い',
   !/\sstyle="/.test(read('trinity.html')));

/* 本文が名乗っている検査の規模と精度が、実際の記録と合っているか。
 * 文章のほうだけ古くなるのを防ぐ。 */
(() => {
  const prose = read('trinity.html');
  const fx = JSON.parse(read('verification/trinity_fixtures.json'));
  const m = prose.match(/大きさ 1 から 8 までの行列 ([0-9,]+) 個/);
  ok('本文の照合件数が fixtures の件数と一致する',
     !!m && Number(m[1].replace(/,/g, '')) === fx.cases.length,
     '本文 ' + (m ? m[1] : 'なし') + ' / 実際 ' + fx.cases.length);

  const T = require(path.resolve(ROOT, 'trinity.js'));
  let wr = 0, wn = 0;
  fx.cases.forEach((c) => {
    const A = [];
    for (let i = 0; i < c.n; i++) A.push(c.A.slice(i * c.n, (i + 1) * c.n));
    wr = Math.max(wr, Math.abs(T.spectralRadius(A) - c.rho) / Math.max(1, c.rho));
    wn = Math.max(wn, Math.abs(T.spectralNorm(A) - c.norm) / Math.max(1, c.norm));
  });
  const claimed = prose.match(/相対誤差は ([0-9.]+)×10⁻¹⁵ と ([0-9.]+)×10⁻¹⁵ を超えませんでした/);
  ok('本文が名乗っている精度を、実際に超えていない',
     !!claimed && wr <= Number(claimed[1]) * 1e-15 && wn <= Number(claimed[2]) * 1e-15,
     claimed
       ? '本文 ' + claimed[1] + 'e-15 / ' + claimed[2] + 'e-15　実際 '
         + wr.toExponential(2) + ' / ' + wn.toExponential(2)
       : '本文に精度の記載が見つからない');
  /* 証書のほうの主張も、同じやり方で当たる。 */
  const cfx = JSON.parse(read('verification/certificate_fixtures.json'));
  const cm = prose.match(/証書 ([0-9,]+) 件/);
  ok('本文の証書の件数が fixtures の件数と一致する',
     !!cm && Number(cm[1].replace(/,/g, '')) === cfx.cases.length,
     '本文 ' + (cm ? cm[1] : 'なし') + ' / 実際 ' + cfx.cases.length);

  let wk = 0, wp = 0;
  cfx.cases.forEach((c) => {
    const A = [];
    for (let i = 0; i < c.n; i++) A.push(c.A.slice(i * c.n, (i + 1) * c.n));
    const ct = T.certificate(A, c.gamma);
    if (!ct) { wk = Infinity; return; }
    wk = Math.max(wk, Math.abs(ct.kappa - c.kappa) / Math.max(1, Math.abs(c.kappa)));
    wp = Math.max(wp, Math.abs(ct.amplification - c.amplification) / Math.max(1, c.amplification));
    for (let i = 0; i < c.n; i++) for (let j = 0; j < c.n; j++) {
      wp = Math.max(wp, Math.abs(ct.P[i][j] - c.P[i * c.n + j]) /
        Math.max(1, Math.abs(c.P[i * c.n + j])));
    }
  });
  const cc = prose.match(/κ の相対差は ([0-9.]+)×10⁻¹⁶、係数と P そのものは ([0-9.]+)×10⁻¹⁰ を超えませんでした/);
  ok('本文が名乗っている証書の精度を、実際に超えていない',
     !!cc && wk <= Number(cc[1]) * 1e-16 && wp <= Number(cc[2]) * 1e-10,
     '本文 ' + (cc ? cc[1] + '×10⁻¹⁶ / ' + cc[2] + '×10⁻¹⁰' : 'なし') +
     ' / 実際 ' + wk.toExponential(2) + ' / ' + wp.toExponential(2));

  /* トップが名乗る「この場で NN」は、check_trinity.js が実際に通す件数である。
   * 検査を足したのに文章だけ古い、という壊れ方をここで止める。 */
  const out = require('child_process')
    .execSync('node ' + JSON.stringify(path.join(__dirname, 'check_trinity.js')),
              { encoding: 'utf8' });
    const lines = out.trim().split('\n');
  const n = Number((lines[lines.length - 1].match(/^(\d+) 件/) || [])[1]);
  /* 日本語版と英語版で言い方が違うので、ページごとに拾う。 */
  [['index.html', /この場で (\d+)/],
   ['index.en.html', /(\d+) checks in this page/]].forEach(([page, pat]) => {
    const m2 = read(page).match(pat);
    ok(page + ' が名乗る件数が check_trinity.js の件数と一致する',
       !!m2 && Number(m2[1]) === n,
       '本文 ' + (m2 ? m2[1] : 'なし') + ' / 実際 ' + n);
  });

})();

PAGES.filter((p) => p !== '404.html').forEach((page) => {
  ok(page + ' のナビから作用素ページへ行ける', /href="\.\/(?:\.\.\/)?trinity\.html"/.test(read(page)));
});

/* -------------------------------------------------- 10. 入口としての約束
 *
 * この公開リポジトリが守ると決めたことを、覚えていることではなく検査にする。
 * 文面はいずれ書き換わる。約束のほうを固定する。
 */
section('10. 入口としての約束');

const ENTRIES = ['index.html', 'index.en.html'];

/* 未査読であることを隠さない。<section class="wrap hero"> の中に置いてあること。
 * ここを '<hr class="rule">' で切ると head と JSON-LD まで入ってしまい、
 * 本文から消しても検査が素通りする。実際に一度そうなった。 */
const heroOf = (html) => {
  const i = html.indexOf('<section class="wrap hero">');
  if (i < 0) return '';
  const j = html.indexOf('</section>', i);
  return html.slice(i, j < 0 ? html.length : j);
};
ENTRIES.forEach((page) => {
  const hero = heroOf(read(page));
  ok(page + ' のヒーローに <section class="wrap hero"> がある', hero.length > 0);
  ok(page + ' のヒーローで査読前であることを明示している',
     /(査読を受けていない|査読前)/.test(hero) || /not been peer reviewed/i.test(hero),
     hero.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90));
});

/* 30 秒で何の場所か分かること。
 * 修了証・学習領域・外部プロフィールは、入口に節として存在しないこと
 * （notes/ に移してある。アンカーだけは <span id> で生かしてある）。 */
ENTRIES.forEach((page) => {
  const html = read(page);
  const at = (id) => html.indexOf('<section id="' + id + '"');
  ['credentials', 'areas', 'links'].forEach((id) => {
    ok(page + ' の入口に「' + id + '」の節が無い', at(id) < 0, String(at(id)));
  });
  ok(page + ' の入口が論文と制作物と主張を持っている',
     at('papers') > 0 && at('works') > 0 && at('claim') > 0);
  ok(page + ' で主張が論文より前にある', at('claim') < at('papers'));
  /* 移した先へ辿れること。消したのではないことが、入口から分かること。 */
  ok(page + ' の入口からノートへ辿れる', /href="\.\/notes\/index(\.en)?\.html/.test(html));
  ['credentials', 'areas', 'links'].forEach((id) => {
    ok(page + ' が旧アンカー #' + id + ' を残している',
       new RegExp('id="' + id + '"').test(html));
  });
});

/* 核だけがトップから見えること。核でない論文・リポジトリが入口に無いこと。 */
const NOT_CORE = ['zenodo.22058254', 'zenodo.22057583', 'zenodo.22064241', 'zenodo.22055709',
                  'researcher-profile', 'justice-and-algorithms',
                  'autonomy-and-self-cultivation', 'naval-gazette-notes'];
ENTRIES.forEach((page) => {
  const html = read(page);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const cards = main.slice(main.indexOf('<section id="papers"'), main.indexOf('<section id="notes"'));
  const leaked = NOT_CORE.filter((k) => cards.indexOf(k) >= 0);
  ok(page + ' の核の節に、核でないものが混ざっていない', leaked.length === 0, leaked.join(', '));
});

/* 資格・バッジは /cv にある。入口にも notes にも無いこと。 */
ok('cv.html に修了証 8 件がある',
   (read('cv.html').match(/openbadge-global|courses\.edx\.org\/certificates/g) || []).length >= 8);

/* Claude Academy の修了バッジ（2026-12-01 に 3 件）。学部二年次に得たので、上の学部一年時の八件には入れない。
 * 説明が名乗る合計と、注記が名乗る Claude Academy の件数を、並ぶカードから数え直す（決めごと 5）。
 * 最後のクイズで言語モデルの補助を使ったことの断り（決めごと 8）が、cv.html と README の日英にあること。 */
{
  const cv = read('cv.html');
  const カード = (cv.match(/class="cert reveal"/g) || []).length;
  const academy = [...new Set(cv.match(/https:\/\/academy\.claude\.com\/verify\/[0-9a-f]{32}/g) || [])];
  const 合計 = /修了証・オープンバッジ (\d+) 件と/.exec(cv);
  const 名乗る = /Claude Academy の (\d+) 件は、学部二年次/.exec(cv);
  ok('cv.html の説明が名乗る修了証の合計が、並ぶカードの数と合う',
     !!合計 && Number(合計[1]) === カード, (合計 ? 合計[1] : '無し') + ' / ' + カード);
  ok('cv.html の注記が名乗る Claude Academy の件数が、確認ページへのリンクの数と合う',
     !!名乗る && Number(名乗る[1]) === academy.length, (名乗る ? 名乗る[1] : '無し') + ' / ' + academy.length);
  const 断り = { 'cv.html': '最後のクイズに答えるときに、言語モデルの補助を使っています',
    'README.md': '最後のクイズに答えるときに、言語モデルの補助を使っています',
    'README.en.md': 'a language model helped with the answers to the final quizzes' };
  const 無い = Object.keys(断り).filter((f) => read(f).indexOf(断り[f]) < 0);
  ok('Claude Academy の修了バッジに、クイズで言語モデルの補助を使った断りがある', 無い.length === 0, 無い.join(', '));
  ['README.md', 'README.en.md'].forEach((f) => {
    const md = read(f);
    const miss = academy.filter((u) => md.indexOf(u) < 0);
    ok(f + ' に cv.html の Claude Academy のバッジが全部ある', academy.length > 0 && miss.length === 0, miss.join(', '));
  });
}
ok('cv.html から核へ戻れる', /href="\.\/index\.html"/.test(read('cv.html')));
ENTRIES.concat(['notes/index.html', 'notes/index.en.html']).forEach((f) => {
  ok(f + ' に修了証のバッジが無い',
     !/openbadge-global|courses\.edx\.org\/certificates|academy\.claude\.com\/verify/.test(read(f)));
});

/* 移したものが notes に全部あること。消していないことを、数で確かめる。 */
[['notes/index.html', 'ja'], ['notes/index.en.html', 'en']].forEach(([f]) => {
  const html = read(f);
  const absent = NOT_CORE.filter((k) => html.indexOf(k) < 0);
  ok(f + ' に、核から外したものが全部ある', absent.length === 0, absent.join(', '));
  ok(f + ' から核へ戻れる', /href="\.\/\.\.\/index(\.en)?\.html/.test(html));
});

/* 一つの主張に反論できること —— 主張・証拠・反証の手順・撤回、の四つが揃っていること。 */
ENTRIES.forEach((page) => {
  const html = read(page);
  ok(page + ' に主張の欄がある', /class="claim[ "]/.test(html));
  ok(page + ' に反証の手順が書いてある',
     /(どうすれば覆るか|What would refute it)/.test(html));
  ok(page + ' に撤回の所在が書いてある', /ERRATA\.md/.test(html));
  ok(page + ' の主張が作用素のページに繋がっている',
     /class="claim[ "][\s\S]*?trinity\.html/.test(html));
});

/* 撤回した内容を消さない。ERRATA への導線が README 両方にあること。 */
['README.md', 'README.en.md'].forEach((f) => {
  ok(f + ' が ERRATA を指している', /ERRATA\.md/.test(read(f)));
  ok(f + ' が撤回した初版の DOI に触れている', /10\.5281\/zenodo\.17173703/.test(read(f)));
});

/* 本文の核に置かないと決めたもの。出てきたら落とす。
 * 「配信」は配信先（デプロイ先）の意味で使っているので、その用法だけ除く。 */
const OFF_TOPIC = [
  ['シーランド|[Ss]ealand|公国|[Pp]rincipality', 'シーランド称号'],
  ['ライブ配信|生放送|ツイキャス|[Tt]witcast|[Tt]witch\\.tv|ニコ生', 'ライブ配信活動'],
  /* 「家系」そのものは 2026-09-11 に決めごとから外した（登録簿 SC-017）。
   * **外していないのは、家柄・末裔・血統という語のほうである。**記録が残っているか
   * どうかを書くことと、血筋を誇ることは別で、後者の語は核にも先祖の頁にも置かない。 */
  ['家柄|末裔|血統|[Bb]loodline', '血筋を誇る語'],
  ['コンサルタント|[Cc]onsultant', 'コンサルタント肩書き']
];
/* **流派を名乗った瞬間に、決めごと 6 に触れる。**独我流の頁は「流派ではなく問いの名である」
 * と書いているが、**書くだけでは守られない。**位と権威を示す語を機械で締め出す。
 * **数も頁が名乗っているので、こちらの一覧の長さと突き合わせる**（決めごと 5）。 */
{
  const F = path.join('notes', 'solitary-school.html');
  const S = read(F);
  const 権威 = ['宗家', '流祖', '師範', '創始者', '免許皆伝', '段位'];
  const 漢 = '〇一二三四五六七八九十'.split('');
  const 出た = 権威.filter((w) => S.indexOf(w) >= 0);
  ok('独我流の頁が、位と権威の語を使っていない', 出た.length === 0,
     出た.length ? 出た.join(' / ') : (権威.length + ' 語とも無い'));
  ok('頁が名乗る語数が、締め出している語数と合う',
     S.indexOf('検査が<b>' + 漢[権威.length] + 'つ</b>見ており') >= 0,
     '実際 ' + 権威.length + ' 語');
  /* **流派ではないと言い切る一行が、消えたら落ちる。**ここが消えると、
   * 残るのは名前だけになり、頁の性格が変わる。 */
  ok('独我流が、流派ではないと頭で言っている',
     S.indexOf('これは流派ではない。') >= 0
     && S.indexOf('<b>名付けたのは、体系ではなく一つの構造である。</b>') >= 0);
  /* **三つ組が、この頁の芯である。**稽古は相手の意思・情報・時間を与えた状態であり、
   * 与えなければ稽古にならず、与えれば実際の条件ではなくなる。
   * **一つでも欠けると、残りは「一人だから試せない」という平凡な話に戻る。**
   * 数も頁が名乗っているので、こちらの一覧の長さと突き合わせる（決めごと 5）。 */
  const 三つ = ['裏切り', '騙し討ち', '不意打ち'];
  const 漢数 = '〇一二三四五六七八九十'.split('');
  const 欠け = 三つ.filter((w) => S.indexOf('<th>' + w + '</th>') < 0);
  ok('稽古が排除する' + 漢数[三つ.length] + 'つが、表として立っている',
     欠け.length === 0
     && S.indexOf('<h2>稽古が排除している' + 漢数[三つ.length] + 'つ</h2>') >= 0
     && S.indexOf('<b>' + 漢数[三つ.length] + 'つは別々の欠点ではない。同じ一つのことの、'
                  + 漢数[三つ.length] + 'つの面である。</b>') >= 0,
     欠け.length ? ('立っていない: ' + 欠け.join(' / ')) : 三つ.join('・'));
  /* **結論がこちらに不利な向きを保っていること。**「一人でも仕上がる」を
   * 支える形に書き換わったら落ちる。**そこが反転すると、頁が宣伝になる。** */
  ok('三つ組の結論が、こちらに不利な向きのままである',
     S.indexOf('正当性を示せない理由は「一人だから」ではない。</b>道場でも示せない。') >= 0
     && S.indexOf('<b>支えているのは、「一人でも道場でも、同じ穴が開いている」のほうである。</b>') >= 0);
  /* **他人の来歴を、自分の名乗りの支えに使わない。**先行例を挙げれば、
   * その人の段や設立年がこちらの側の裏付けに見える。**具体例は挙げない、
   * と決めた。**決めただけでは守られないので、人名と団体名を締め出す。 */
  const 借り = ['藤平', '心身統一合氣道会', '氣の研究会', '植芝']
    .filter((w) => S.indexOf(w) >= 0);
  ok('他人の来歴を、名乗りの支えに使っていない', 借り.length === 0
     && S.indexOf('<b>具体例はここに挙げない。</b>') >= 0
     && S.indexOf('<b>こちらは段を一つも持たない。</b>') >= 0,
     借り.length ? 借り.join(' / ') : '支えを外したまま置いてある');
  /* **経験は等級ではない。**年数が段に読み替えられないよう、断りを機械で押さえる。 */
  ok('年数が審査を経ていないと書いてある',
     S.indexOf('<b>段は一つも無い。</b>') >= 0
     && S.indexOf('<b>7 年は、審査を経た数ではない。</b>') >= 0);
  /* **改訂される頁は、いつの版かを自分で名乗る。**印字した日付は放っておくと古くなる。 */
  {
    const m = /最終更新 (\d{4}-\d{2}-\d{2})/.exec(S);
    let gitDate = '';
    try {
      gitDate = require('child_process')
        .execFileSync('git', ['log', '-1', '--format=%as', '--', F],
                      { cwd: ROOT, encoding: 'utf8' }).trim();
    } catch (e) { gitDate = ''; }
    ok('独我流の頁が名乗る最終更新が、git の記録と合う',
       m !== null && gitDate !== '' && m[1] === gitDate,
       m ? ('印字 ' + m[1] + ' / git ' + (gitDate || '取れない')) : '名乗っていません');
  }
}

/* **配っている頁も公の面である。**リンクの説明文は cv.html にしか無いので、
 * ここを外すと、肩書きの語が cv.html にだけ残せてしまう。 */
const PUBLIC_FACES = ENTRIES.concat(['trinity.html', 'cv.html',
                                     'README.md', 'README.en.md']);
const offenders = [];
PUBLIC_FACES.forEach((f) => {
  const text = read(f);
  OFF_TOPIC.forEach(([re, label]) => {
    const m = text.match(new RegExp(re, 'g'));
    if (m) offenders.push(f + ': ' + label + '（' + [...new Set(m)].join(' ') + '）');
  });
});
ok('本文の核に置かないと決めたものが出ていない', offenders.length === 0, offenders.join(' / '));

/* **受注の場への道は、どこにも置かない。**配る頁からは 2026-11-12 の続きで、README からは
 * 同じ日に利用者が決めて外した。LinkedIn も仕事の依頼の窓口として、同じ日に利用者が決めて外した。**肩書きでは書かない**（決めごと 10）。上の禁止語がそちらを押さえている。 */
{
  /* **配っている頁には置かない**（2026-11-12 の続き）。Vercel の利用規約 第 4 節は、無料の枠（Hobby）を
   * 個人の利用か非商用の利用に限る。役務の販売の広告を商用に数える Fair use Guidelines の節は、2026-11-12 の頁に
   * あり、2026-11-13 の頁には無い（記録の十一度目の節）。例が消えても外したままにする。頁のどれかに戻ったら落とす。 */
  const 配る = PAGES.filter((f) => /lancers\.jp|coconala\.com|crowdworks\.jp|wantedly\.com|linkedin\.com\/in\/|案件募集|independent work/i.test(read(f)));
  ok('配っている頁（' + PAGES.length + ' 頁）に、受注の場への道と案件募集の語が無い',
     配る.length === 0, 配る.join(', '));
  const データ = ['catalog.json', 'catalog.bib', 'sitemap.xml', 'robots.txt']
    .filter((f) => /lancers\.jp|coconala\.com|crowdworks\.jp|wantedly\.com|linkedin\.com\/in\/|案件募集|independent work/i.test(read(f)));
  ok('配っているデータ（catalog.json・catalog.bib・sitemap.xml・robots.txt）にも、受注の場への道が無い',
     データ.length === 0, データ.join(', '));

  /* **README からも外す**（2026-11-12、利用者が決めました）。GitHub の上の面にも、受注の場への道と
   * 「案件募集」を置かない。仕事の窓口の折りたたみも置かない。どちらかが戻ったら落とす。 */
  const 説明 = ['README.md', 'README.en.md']
    .filter((f) => /lancers\.jp|coconala\.com|crowdworks\.jp|wantedly\.com|linkedin\.com\/in\/|案件募集|independent work/i.test(read(f)));
  ok('README（日英）にも、受注の場への道と案件募集の語が無い', 説明.length === 0, 説明.join(', '));
  const 窓口 = [['README.md', '仕事の窓口'], ['README.en.md', 'Work channels']]
    .filter(([f, s]) => read(f).includes(s)).map(([f]) => f);
  ok('README（日英）に、仕事の窓口の折りたたみが無い', 窓口.length === 0, 窓口.join(', '));
}

/* ------------------------------------------------- 10.5 修得した科目の合計
 *
 * 同じ科目が三箇所にある —— cv.html の節、トップの学歴、README の表。
 * **README は手で書かない。**トップの頁から組み直したものと一致すること。
 * 単位は 124 単位まで増える予定で、手で写せばいつか必ず写し忘れる。
 */
section('10.5 修得した科目の合計');

{
  const cv = read('cv.html');
  const i2 = cv.indexOf('id="courses"');
  const sec = i2 < 0 ? '' : cv.slice(i2, cv.indexOf('</section>', i2));
  ok('cv.html に修得した科目の節がある', sec.length > 0);

  const groups = sec.split('<div class="group">').slice(1);
  /* **2026年10月13日に一つにした。**学歴の欄を栃木高校・駿台・ZEN大学の三つにし、
   * 短大の一科目は群ごと外した。外した学校の科目が残れば、学歴と食い違う。 */
  ok('修得した科目の群が一つある', groups.length === 1, String(groups.length));

  const sums = groups.map((g) => {
    const rows = [...g.matchAll(/<li data-category="([^"]*)" data-credits="(\d+)"/g)];
    const byCat = {};
    let credits = 0;
    rows.forEach((m) => {
      credits += Number(m[2]);
      byCat[m[1]] = (byCat[m[1]] || 0) + Number(m[2]);
    });
    const printed = /<p class="courses-total">([^<]*)<\/p>/.exec(g);
    return { n: rows.length, credits, byCat, printed: printed ? printed[1] : '' };
  });

  sums.forEach((s2, k) => {
    ok('cv.html の群 ' + (k + 1) + ' が印字した合計と行が合う',
       s2.printed.indexOf(s2.n + ' 科目 ' + s2.credits + ' 単位') === 0,
       s2.printed);
    if (Object.keys(s2.byCat).length < 2) return;
    Object.keys(s2.byCat).forEach((c) => {
      ok('cv.html の群 ' + (k + 1) + ' の内訳「' + c + '」が行と合う',
         s2.printed.indexOf(c + ' ' + s2.byCat[c]) >= 0, c + ' ' + s2.byCat[c]);
    });
  });

  /* トップの学歴にも同じ科目が並ぶ。cv.html と数が合うこと。 */
  const z = sums[0] || { n: 0, credits: 0 };
  ['index.html', 'index.en.html'].forEach((page) => {
    const lists = [...read(page).matchAll(/<ul class="path-courses">([\s\S]*?)<\/ul>/g)];
    ok(page + ' の学歴に科目の一覧がある', lists.length === 1, String(lists.length));
    const last = lists.length ? lists[lists.length - 1][1] : '';
    const cells = [...last.matchAll(/data-credits="(\d+)"/g)];
    const sum = cells.reduce((n, m) => n + Number(m[1]), 0);
    ok(page + ' の学歴の科目数と単位数が cv.html と合う',
       cells.length === z.n && sum === z.credits,
       cells.length + ' 科目 ' + sum + ' 単位');
  });

  /* **縄張りの語が、二つの文書で衝突していないこと。**
   *
   * 城の縄張り図は docs/castle.md が持っている（2026-11-12 に README から移した）。canonical-sources.md は README が
   * 言うところの `城絵図` で、**同じ語を別のものに当ててはいけない。**
   *
   * **2026年9月17日に当てた。**外のプロフィール頁を `本丸` と呼び、
   * `天守`・`石垣`・`大手門` も README と別のものに割り当てた。
   * README では `本丸` は trinity-infinity、`石垣` は self-correction である。
   * **散文どうしの食い違いは、数の検査では出ない。**ここで見る。 */
  {
    const cs = read('docs/canonical-sources.md');
    /* 469（百本ノック五）。縄張りの図は 2026-11-12 に README から docs/castle.md へ移した。 */
    const rd = read('docs/castle.md');

    /* README の縄張りの表から、部位と中身の対応を取る。 */
    const k = rd.indexOf('| 城の部位 | 相当するもの | なぜ |');
    /* **縄張りの表だけを取る。**行頭が | でなくなったところで切る。
     * 節の末尾まで読むと、あとから足した別の表まで数える。実際に数えた。 */
    const 表を = (head) => {
      const i0 = rd.indexOf(head);
      if (i0 < 0) return [];
      const rows = [];
      for (const l of rd.slice(i0).split('\n').slice(2)) {
        if (l.indexOf('|') !== 0) break;
        if (/^ *\| *-/.test(l)) continue;
        rows.push(l);
      }
      return rows;
    };
    const 縄 = 表を('| 城の部位 | 相当するもの | なぜ |')
      .map((l) => l.split('|')[1].trim()).filter(Boolean);
    ok('縄張りの頁に城の縄張りの表がある（' + 縄.length + ' 部位）', 縄.length >= 6,
       String(縄.length));

    /* **城絵図が縄張りを指していること。** */
    ok('canonical-sources.md が、縄張りは castle.md にあると書いてある',
       cs.indexOf('## 縄張りは castle.md にある') >= 0 && (read('README.md') || '').indexOf('[docs/castle.md](docs/castle.md)') >= 0);
    ok('食い違えば絵図のほうが誤りだと書いてある',
       cs.indexOf('絵図が縄張りと食い違えば、絵図のほうが誤りです。') >= 0);

    /* **同じ語が、両方の文書で同じものを指していること。**
     *
     * 衝突を禁じるのではない。`本丸` は両方に出てよい。**同じ六つを指していれば
     * 矛盾しない。**指すものがずれたときだけ落とす。 */
    const 六 = ['researchmap', 'CV HAL', 'PhilPeople', 'SSRN',
                'Google Scholar', 'Kudos'];
    const 本丸表 = 表を('| 特性 | 本丸 | 運営母体 | 性格 |');
    ok('縄張りの頁に本丸の表がある（' + 本丸表.length + ' 行）',
       本丸表.length === 六.length, String(本丸表.length));
    六.forEach((n) => {
      ok('縄張りの頁の本丸に ' + n + ' がある', 本丸表.some((l) => l.indexOf(n) >= 0));
    });
    ok('本丸が城の外にあると書いてある',
       rd.indexOf('### 本丸は六つ、城の外にある') >= 0);
    ok('本丸が正本でないと、縄張りの頁にも書いてある',
       rd.indexOf('**六つとも写しです**。') >= 0
       && rd.indexOf('Zenodo と ORCID に合わせて六つの側を直します') >= 0);
    ['JST', 'CCSD', 'PhilPapers Foundation', 'Elsevier', 'Google',
     'Kudos Innovations Ltd'].forEach((o) => {
      ok('縄張りの頁の本丸に運営母体 ' + o + ' がある',
         本丸表.some((l) => l.indexOf(o) >= 0));
    });

    /* **縄張りが十を網羅していること。**
     *
     * 望楼が見ているのは十である。**縄張りの表が九しか当てていなければ、
     * 一つが図に無いまま残る。**実際に残った —— solitary-school である。
     * 数だけ合っていても、当てていないものは見つからない。 */
    {
      const eco = JSON.parse(read('verification/ecosystem.json'));
      const repos = eco['共通の決めごと'].repos;
      const k2 = rd.indexOf('### 城内（GitHub）');
      const k3 = rd.indexOf('### 城の設備');
      const 城内 = (k2 >= 0 && k3 > k2) ? rd.slice(k2, k3) : '';
      const 抜け = repos.filter((r) => 城内.indexOf('`' + r + '`') < 0);
      ok('城内の縄張りが、ecosystem.json の ' + repos.length + ' を網羅している',
         抜け.length === 0, 抜け.join(' '));
    }

    /* **墨付の有無。**城内の各行が、自分の DOI を持つかどうかを述べている。
     * **数は散文にも書いた。**表から数えて突き合わせる。 */
    {
      const k2 = rd.indexOf('### 城内（GitHub）');
      const k3 = rd.indexOf('### 城の設備');
      const 行 = 表を('| 城の部位 | 相当するもの | なぜ |');
      ok('城内のすべての行が、墨付の有無を述べている',
         行.length > 0 && 行.every((l) => l.indexOf('墨付') >= 0),
         行.filter((l) => l.indexOf('墨付') < 0).length + ' 行が述べていない');

      /* **墨付ありの数。**DOI が書かれている行を数える。 */
      /* **太字に依らせない。**書き方 5 で文をまたぐ太字を外したとき、
       * `**墨付あり**` の形が崩れて数が一つ減った。**数えるのは語と DOI だけでよい。** */
      const 有 = (rd.slice(k2, k3).match(/墨付あり\*{0,2}\s*`10\.5281\//g) || []).length;
      const 漢 = ['零','一','二','三','四','五','六','七','八','九','十'];
      ok('墨付を持つ曲輪の数が、表と散文で合う（' + 有 + ' つ）',
         rd.indexOf('リポジトリ自身の DOI を持つのは' + 漢[有] + 'つ') >= 0,
         '表は ' + 有 + ' 件');
      /* **凍結された版。**墨付と同じく、各行が持つか持たないかを述べている。 */
      ok('城内のすべての行が、凍結の有無を述べている',
         行.length > 0 && 行.every((l) => l.indexOf('凍結') >= 0),
         行.filter((l) => l.indexOf('凍結') < 0).length + ' 行が述べていない');
      const 凍無 = 行.filter((l) => l.indexOf('凍結なし') >= 0).length;
      ok('凍結を持たない曲輪の数が、表と散文で合う（' + 凍無 + ' つ）',
         rd.indexOf('| 凍結された版（タグ）を持たない | **' + 漢[凍無] + 'つ** |') >= 0,
         '表は ' + 凍無 + ' 行');
      /* **両方を欠くもの。**墨付も凍結も無い曲輪が、いちばん薄い。 */
      /* **行ではなく、リポジトリを数える。**三の丸は二つ持っているので、
       * 行で数えると一つ足りない。実際に足りなかった。 */
      const 両 = (行.join('\n').match(/墨付なし・凍結なし/g) || []).length;
      ok('墨付も凍結も欠く曲輪の数が、表と散文で合う（' + 両 + ' つ）',
         rd.indexOf('| **両方を欠く** | **' + 漢[両] + 'つ** |') >= 0,
         '表は ' + 両 + ' 行');
      ok('中枢の四つが両方を欠くと書いてある',
         rd.indexOf('**天守閣・詰丸・石垣・出丸が、四つとも両方を欠いています**。') >= 0);

      ok('墨付を持たない曲輪の数も書いてある',
         rd.indexOf('**墨付を持たない曲輪が' + 漢[10 - 有] + 'つあります**。') >= 0,
         String(10 - 有));
    }

    /* **城内の部位名を、城外で使い回さない。**同じ図の中で二度使えば、
     * どちらを指しているか決まらない。 */
    {
      const k4 = rd.indexOf('### 城外（自分の領地ではない）');
      const 城外 = k4 >= 0 ? rd.slice(k4, k4 + 4000) : '';
      const k2 = rd.indexOf('### 城内（GitHub）');
      const k3 = rd.indexOf('### 城の設備');
      const 内の部位 = 縄.filter((x) => x && x !== '城の部位');
      const 重複 = 内の部位.filter((r) => 城外.indexOf('| ' + r + ' |') >= 0);
      ok('城内の部位名を、城外で使い回していない', 重複.length === 0,
         重複.join('・'));
    }

    /* **本丸に数えない置き場。**人の面が立っていないものは外す。 */
    ok('README の城外に、置き場の行がある',
       rd.indexOf('| 置き場（本丸ではない） |') >= 0);
    ok('本丸が着地点であると、README にも書いてある',
       rd.indexOf('人を探しに来た者が着いて、そこで止まる') >= 0);
  }

  /* **本丸の数。**「三つある」と散文が名乗る。**表の行と突き合わせる。**
   *
   * 本丸と正本は別のものである。混ぜれば、どちらの規則も効かなくなる。
   * ここが見るのは五つ —— 名乗った数と行の数が合うこと、三つの名が並ぶこと、
   * Zenodo が本丸に入っていないこと（プロフィールの頁が無い）、国の機関でない
   * ものの数が散文と合うこと、そして本丸が正本に勝たないと書いてあること。 */
  {
    const cs = read('docs/canonical-sources.md');
    const i = cs.indexOf('## 本丸は');
    const j = cs.indexOf('とも写しである');
    const 節 = (i >= 0 && j > i) ? cs.slice(i, j) : '';
    ok('canonical-sources.md に本丸の節がある', 節.length > 0);

    /* 特性ごとの表だけを取る。行の頭が ** で始まるものだけが本丸である。 */
    const k = 節.indexOf('| 特性 | 本丸 | 運営 | 性格 |');
    const 表 = k >= 0 ? 節.slice(k).split('\n').filter((l) => /^\| \*\*/.test(l)) : [];
    const 漢 = (n) => ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][n] || '?';
    ok('本丸の数が、散文と表で合う（' + 表.length + ' つ）',
       節.indexOf('## 本丸は' + 漢(表.length) + 'つある') >= 0, '表は ' + 表.length + ' 行');

    ['researchmap', 'HAL', 'PhilPeople', 'SSRN', 'Google Scholar', 'Kudos']
      .forEach((n) => {
      ok('本丸の表に ' + n + ' がある', 表.some((l) => l.indexOf(n) >= 0));
    });

    /* **面と置き場を分ける。**本丸は面のほうである。
     * HAL と CV HAL を取り違えると、置き場が本丸の顔になる。 */
    ok('欧州の本丸が CV HAL であると書いてある',
       節.indexOf('**欧州の本丸は CV HAL であって、HAL そのものではない**') >= 0);
    ok('CV HAL の行き先が、紙面に出ているものと同じである',
       節.indexOf('cv.hal.science/nemoto-takuya') >= 0
       && read('index.html').indexOf('cv.hal.science/nemoto-takuya') >= 0);
    ok('面と置き場を分ける表がある',
       節.indexOf('| 本丸（面） | その下の置き場 |') >= 0);
    /* **面と置き場が一つの本丸。**名前を検査に書き込まない。
     * 散文が並べた名前が、本丸の表にあることだけを見る。 */
    {
      /* **太字に依らせない**（書き方 5）。名前は散文から取る。 */
      const m = /\*{0,2}([^*\n]+?)は、面と置き場が同じ一つです。/.exec(節);
      ok('面と置き場が一つである本丸を、名指ししてある', m !== null);
      const 一 = m ? m[1].split(/ と /).map((x) => x.trim()) : [];
      ok('面と置き場が一つの本丸が、本丸の表にある',
         一.length > 0 && 一.every((n) => 表.some((l) => l.indexOf(n) >= 0)),
         一.join('・'));
    }

    /* **計測の出所を混ぜない。**同じ画面に並んでいても、数え手が違う。 */
    ok('Kudos の欄に、他所から引いた数が混ざることを書いてある',
       節.indexOf('**Kudos の欄には、他所の数も混ざります**。') >= 0
       && 節.indexOf('引いてきたものです') >= 0);

    /* **観察を規則に格上げしない。** */
    ok('営利と計測の重なりを、規則だと書いていない',
       節.indexOf('**これは規則ではありません**。') >= 0);

    /* **Zenodo を本丸に入れない。**プロフィールの頁が無い。 */
    ok('本丸の表に Zenodo が入っていない', !表.some((l) => l.indexOf('Zenodo') >= 0));
    ok('Zenodo が本丸でない理由が書いてある',
       節.indexOf('**Zenodo は本丸ではありません**。') >= 0
       && 節.indexOf('プロフィールの頁を持たない') >= 0);

    /* 国の機関でないものの数。**もう一つの文書が「一つ」と名乗る。** */
    const 非国 = 表.filter((l) => l.indexOf('国の機関ではない') >= 0).length;
    ok('国の機関でない本丸の数が、散文と表で合う（' + 非国 + ' つ）',
       read('docs/external-evaluations.md')
         .indexOf(漢(表.length) + 'つのうち' + 漢(非国)
                  + 'つは国の機関ではありません') >= 0, String(非国));

    /* **本丸は正本に勝たない。**この二行が落ちたら、規則そのものが消える。 */
    ok('本丸が正本に勝たないと書いてある',
       cs.indexOf('本丸だからといって、正本に勝つことはありません') >= 0);
    ok('食い違いを正本に合わせる向きが書いてある',
       cs.indexOf('Zenodo と ORCID に合わせて' + 漢(表.length)
                  + 'つの側を直します。逆はしません') >= 0);

    /* **営利が本丸に入った。**数を散文と突き合わせる。
     * そして同じ会社が計測も持っている。**そこを書き落とせない。** */
    const 営利 = 表.filter((l) => l.indexOf('営利企業') >= 0).length;
    ok('営利企業が持つ本丸の数が、散文と表で合う（' + 営利 + ' つ）',
       節.indexOf('**' + 漢(表.length) + 'つのうち' + 漢(営利)
                  + 'つは営利企業が持っています**。') >= 0, String(営利));
    /* **本丸と計測が同じ手にある例の数。**表から数えて散文と突き合わせる。 */
    {
      /* **表の続きだけを取る。**行頭が | でなくなったところで切る。
       * 節の末尾まで読むと、あとから足した別の表まで数えてしまう。
       * 実際に一度そうなった —— CV HAL の表を足した日である。 */
      const i2 = 節.indexOf('| 本丸 | 同じ手が持つ計測 |');
      let 同 = 0;
      if (i2 >= 0) {
        const 続き = 節.slice(i2).split('\n').slice(1);
        for (const l of 続き) {
          if (l.indexOf('|') !== 0) break;
          if (/^\| *-/.test(l)) continue;
          同++;
        }
      }
      ok('本丸と計測が同じ手にある例の数が、散文と表で合う（' + 同 + ' 例）',
         節.indexOf('**本丸と計測が同じ手にあります**。' + 漢(同) + '例あります。') >= 0,
         '表は ' + 同 + ' 行');
      ok('営利の本丸の数と、同じ手が計測を持つ数が揃っている', 同 === 営利,
         営利 + ' / ' + 同);
    }
  }

  /* **運営母体の表。**散文が「JST が三つ」「Elsevier が二つ」と名乗る。
   *
   * 数えているのは格ではなく、**同じ手に幾つあるか**である。置き場と計測が
   * 同じ会社なら、独立した二つの目に見えて一つである。**そこがずれると、
   * 独立していない二つを独立と読むことになる。** */
  {
    const cs = read('docs/canonical-sources.md');
    const i = cs.indexOf('### 使っている場の運営母体');
    const j = cs.indexOf('### 本丸ではないもの');
    const 節 = (i >= 0 && j > i) ? cs.slice(i, j) : '';
    ok('canonical-sources.md に運営母体の節がある', 節.length > 0);

    const k = 節.indexOf('| 場 | 運営 |');
    const 行 = k >= 0
      ? 節.slice(k, 節.indexOf('### 同じ手に二つ以上あるもの'))
          .split('\n').filter((l) => /^\| \*\*/.test(l))
      : [];
    ok('運営母体の表に行がある（' + 行.length + ' 行）', 行.length >= 10, String(行.length));

    /* **同じ手に幾つあるか。**表から数えて、散文と突き合わせる。 */
    const 漢 = (n) => ['零','一','二','三','四','五','六','七','八','九','十'][n] || '?';
    ['JST', 'Elsevier', 'PhilPapers Foundation'].forEach((手) => {
      const n = 行.filter((l) => l.indexOf(手) >= 0).length;
      ok(手 + ' が持つ場の数が、散文と表で合う（' + n + ' つ）',
         節.indexOf('**' + 手 + ' が' + 漢(n) + 'つ持っています**。') >= 0,
         '表は ' + n + ' 行');
    });

    /* **Jxiv は表に無い。**候補であって、まだ使っていない。
     * 表の数と散文の数を等号で縛ったので、候補の分は別の一文で持たせる。 */
    ok('Jxiv が候補として、表の外に置かれていると書いてある',
       節.indexOf('候補に挙げた Jxiv を入れると三つになります。') >= 0
       && !行.some((l) => l.indexOf('Jxiv') >= 0));

    /* **等級を一つに揃えてある。**どれか一行だけ格上げすれば落ちる。 */
    ok('運営母体の表の等級が、検索で確認（原典未読）だと書いてある',
       節.indexOf('**この表は全部 `検索で確認（原典未読）` です**。') >= 0);

    /* **調べていないものを、調べたことの欄に入れない。**
     *
     * 見る名前を検査に書き込まない。**散文が並べた名前を読んで、それが表に
     * 無いことを見る。**書き込めば、表に足した日に検査のほうが古くなる。
     * 実際に一度そうなった —— Google Scholar を本丸に加えた日である。 */
    {
      const m = /\*\*([^*]+?)は、まだこの表に入れていません\*\*。/.exec(節);
      ok('まだ入れていない場を並べてある', m !== null);
      const 未 = m ? m[1].replace(/\n/g, '').split('・').map((x) => x.trim()) : [];
      ok('まだ入れていない場が一つ以上ある', 未.length > 0, String(未.length));
      未.forEach((n) => {
        ok(n + ' を運営母体の表に入れていない', !行.some((l) => l.indexOf(n) >= 0));
      });
      /* **表にあるものを、入れていない側に並べない。**両方に書けば矛盾する。 */
      ok('表にある場が、入れていない側に並んでいない',
         !未.some((n) => 行.some((l) => l.indexOf(n) >= 0)), 未.join('・'));
    }

    /* **所属と、締め出しの理由を結ばない。** */
    ok('Figshare の所属を、締め出しの理由と結んでいない',
       節.indexOf('それが締め出しの理由だとは書きません') >= 0);

    /* **この表に善し悪しを書かない。**運営母体は誰が動かしているかだけである。
     * 会員資格や第三者の一覧は、出典ごとに分ける欄が別にある。 */
    ok('運営母体の表が、善し悪しを書かないと断ってある',
       節.indexOf('**この表は誰が動かしているかだけを書きます**。') >= 0
       && 節.indexOf('善し悪しを書きません') >= 0);

    /* **運営は入れ替わる。**買収で移った先があることを書いてある。
     * 書いた日のものだと断っていなければ、古い表が現在の顔で残る。 */
    ok('運営が買収で変わった先を書いてある',
       節.indexOf('DEV Community は 2026年2月18日に Major League Hacking へ移りました')
       >= 0);
    ok('運営母体の表が、書いた日のものだと断ってある',
       節.indexOf('運営母体の表は、書いた日のものです。') >= 0);

    /* **正本と配信先の正が、どの手にあるか。**そこを書き落とせない。
     * 2026-10-27 に配信先の正を Vercel に移し、同じ手ではなくなった。 */
    ok('正本と配信先の正が別の手にあることを書いてある',
       節.indexOf('**Microsoft が関わるのは GitHub です**。') >= 0
       && 節.indexOf('正本と配信先の正は、別の手にあります') >= 0);
  }

  /* **評語。**利用者から受け取った一文字をそのまま出す。
   *
   * 換算しない。GPA も優良可も書かない。ZEN大学が印字したのは A・B・C・D・P で
   * あって、その序列を別の尺度に移せば、移した先はもう発行元の言ったことではない。
   * ここが見るのは三つである —— 全部の科目に付いていること、知らない評語が
   * 混ざっていないこと、頁と README で同じ並びであること。 */
  {
    const GRADES = ['A', 'B', 'C', 'D', 'P'];
    const 並び = (html) =>
      [...html.matchAll(/<ul class="path-courses">([\s\S]*?)<\/ul>/g)]
        .map((m) => [...m[1].matchAll(/data-grade="([^"]*)"/g)].map((g) => g[1]));

    const 基準 = 並び(read('index.html'));
    ok('index.html の学歴に評語の欄がある', 基準.length === 1, String(基準.length));
    const zen = 基準[基準.length - 1] || [];

    ok('ZEN大学の科目が全部、評語を持つ（' + zen.length + ' 科目）',
       zen.length === z.n && zen.every(Boolean),
       zen.length + ' / ' + z.n);
    ok('知らない評語が混ざっていない',
       zen.every((g) => GRADES.indexOf(g) >= 0), zen.join(' '));

    /* 科目の一覧は、在籍している学校の欄にだけ付く。中途退学した学校の欄に
     * 付けば、修得していない単位を修得したと書いたことになる。 */
    {
      const 欄 = [...read('index.html').matchAll(/<li( class="path-now")?><span class="path-name">[\s\S]*?<\/li>(?=\s*(?:<li|<\/ol>))/g)];
      const 付く = 欄.filter((m) => m[0].indexOf('<ul class="path-courses">') >= 0);
      ok('科目の一覧が在籍中の学校の欄にだけある',
         付く.length === 1 && 付く.every((m) => m[1]),
         付く.map((m) => /<span class="path-name">([^<]*)/.exec(m[0])[1]).join('|'));
    }

    ok('index.en.html の評語が index.html と同じ並びである',
       JSON.stringify(並び(read('index.en.html'))) === JSON.stringify(基準));

    /* cv.html は別の刷り方をする。地の文の札で数える。 */
    const 札 = (cv.match(/評価 ([ABCDP])/g) || []).map((x) => x.slice(3));
    ok('cv.html の評語が学歴と同じ並びである',
       JSON.stringify(札) === JSON.stringify(zen), 札.join(' '));

    /* **換算した数を書いていない。**書けば、発行元が言っていないことになる。 */
    ['index.html', 'index.en.html', 'cv.html', 'README.md', 'README.en.md']
      .forEach((f) => {
        ok(f + ' に GPA を書いていない', !/GPA|ＧＰＡ|成績平均/.test(read(f)));
      });
  }

  /* 「何年何月何日現在」。逐次更新の目安なので、**四つの頁で同じ日でなければ
   * 意味が無い。**先の日付も認めない。 */
  /* 2026-11-12 から、数字の前後に半角の空白を置く（researcher-profile の verification/spacing.js）。 */
  const asOf = /<p class="as-of">(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日現在<\/p>/.exec(cv);
  ok('cv.html に「何年何月何日現在」がある', asOf !== null);
  if (asOf) {
    const [, y, mo, d] = asOf;
    const ja = `${y} 年 ${mo} 月 ${d} 日現在`;
    const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                 'August', 'September', 'October', 'November', 'December'];
    const en2 = `as of ${Number(d)} ${MON[Number(mo) - 1]} ${y}`;
    ok('index.html が同じ日を名乗る', read('index.html').indexOf(ja) >= 0, ja);
    ok('index.en.html が同じ日を名乗る', read('index.en.html').indexOf(en2) >= 0, en2);
    const stamp = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d)));
    ok('その日が先の日付でない', stamp.getTime() <= Date.now() + 86400000, ja);
  }

  /* README は生成物である。組み直したものと一字一句合うこと。 */
  const rc = require('./readme_courses');
  rc.PAIRS.forEach(([readme, page, lang]) => {
    const r = rc.apply(readme, page, lang);
    ok(readme + ' の学歴と科目が、トップから組み直したものと一致する',
       r.before === r.after,
       'node verification/update_readme_courses.js');
  });
}

/* ------------------------------------------------- 10.53 JS が無くても読めるか
 *
 * **本文の既定は「見える」でなければならない。**以前は .reveal に opacity:0 を
 * 直接当てており、JS が動かない環境では 31 要素すべてが出なかった。CSP の
 * ハッシュが一つずれるだけで白紙になる作りだった。
 * 暗い側も同じで、data-theme が立つのは JS のときだけだった。
 */
section('10.53 JS が無くても読めるか');

{
  /* **数え上げは pages.json からにする。**ここには 8 ページをベタ書きしていた。
   * 論文の 14 ページと先祖の頁がその外にあり、同じ opacity:0 が半年残った。
   * 直したのはトップだけで、検査もトップだけを見ていたからである。 */
  const bareOpacity = (h) => h.split('}').some((chunk) => {
    const i = chunk.lastIndexOf('{');
    if (i < 0) return false;
    const sel = chunk.slice(0, i).split(/[\n;]/).pop().trim();
    return /(^|,)\s*\.reveal\s*$/.test(sel) && /opacity:\s*0/.test(chunk.slice(i));
  });
  const revealPages = PAGES.filter((p) => /\.reveal\b/.test(read(p)));
  ok('登場演出を使う頁が pages.json の大半である', revealPages.length >= 20,
     revealPages.length + ' / ' + PAGES.length);
  revealPages.forEach((p) => {
    const h = read(p);
    ok(p + ' が JS 無しで本文を隠していない', !bareOpacity(h));
    ok(p + ' が js の目印を head で立てている',
       h.indexOf('document.documentElement.className+=" js";') >= 0);
  });
  const h = read('index.html');
  ok('暗い側が OS の設定だけでも出る',
     h.indexOf('@media (prefers-color-scheme: dark)') >= 0
     && h.indexOf(':root:not([data-theme="light"])') >= 0);
  /* 暗い側の指定は二か所にある。**食い違ったら、片方だけ直した証拠である。** */
  const grab = (re) => { const m = re.exec(h); return m ? m[1].replace(/\s+/g, ' ').trim() : null; };
  const a1 = grab(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/);
  const a2 = grab(/:root:not\(\[data-theme="light"\]\)\s*\{([^}]*)\}/);
  ok('暗い側の二つの指定が一字一句同じ', a1 !== null && a1 === a2,
     a1 === a2 ? (a1 || '').slice(0, 40) + '…' : '食い違っている');
}

/* ------------------------------------------------- 10.57 arXiv の著者識別子
 *
 * ORCID を結び付けると出る頁であって、arXiv に載ったことを意味しない。
 * **頁の存在を掲載と読み違えられると、いちばん重い誤解になる。**
 * だから、この URL を載せた頁には必ず「論文は無い」と添える。
 */
section('10.57 arXiv の著者識別子');

{
  const NO = ['arXiv に出した論文は無い', '並ぶ論文は無い',
               'There are no papers to list'];
  const carriers = PAGES.filter((p) => (read(p) || '').indexOf('arxiv.org/a/') >= 0);
  ok('著者識別子を載せている頁がある', carriers.length > 0, carriers.join(', '));
  carriers.forEach((p) => {
    const t = read(p);
    ok(p + ' が「論文は無い」と添えている', NO.some((w) => t.indexOf(w) >= 0));
  });
}

/* ------------------------------------------------- 10.59 自己紹介が名乗っていること
 *
 * **割愛の頁と先祖の頁を消したとき、節ごと落として、無関係な検査まで一緒に消した。**
 * ここにあるのは、その頁を読まない検査だけである —— トップ、英語のトップ、
 * GitHub のプロフィール、そして外部の点検の引用。
 */
section('10.59 自己紹介が名乗っていること');

{
  const ja = read('index.html'), en = read('index.en.html');
  const rj = read('README.md'), re_ = read('README.en.md');

  /* **訳を公式名のように出さない。**英語の科目名はこちらで訳したものである。 */
  const CAVEAT = 'unofficial translations, not the university';
  const OFFICIAL = 'official English titles have not been checked';
  ok('英語のトップが、科目名は公式名ではないと断っている',
     en.indexOf(CAVEAT) >= 0 && en.indexOf(OFFICIAL) >= 0);
  ok('英語の README が、科目名は公式名ではないと断っている',
     re_.indexOf(CAVEAT) >= 0 && re_.indexOf(OFFICIAL) >= 0);

  /* 学部名は英語にしたが、頁そのものは開けていない。**出所の断りごと留める。** */
  ok('英語の学部名を英語で出している',
     en.indexOf('ZEN University, Faculty of Social Informatics') >= 0
     && re_.indexOf('ZEN University, Faculty of Social Informatics') >= 0);
  ok('学部名の出所を断っている',
     /the form the university's English pages\s+are reported to use/.test(en));
  ok('英語の頁に学科の段を作っていない', en.indexOf('Department of') < 0);
  ok('日本語の頁は日本語のまま出ている',
     ja.indexOf('知能情報社会学部 知能情報社会学科') >= 0
     && rj.indexOf('知能情報社会学部 知能情報社会学科') >= 0);

  /* **根幹の一段は、自己紹介の中に置く。**通過基準・到達点・導けないものが揃っていること。 */
  ok('根幹の一段が自己紹介にある',
     ja.indexOf('ここにあるものの根幹は、独学と、言語モデルを使って進めたことです') >= 0
     && /What is here rests on self-study and on working with language models/.test(en));
  ok('大学の単位が独学ではないと書いてある',
     ja.indexOf('ただし、大学の単位は独学ではありません') >= 0
     && ja.indexOf('授業を受け、課題を出し、評価を受けて得たものです') >= 0
     && ja.indexOf('独学と言語モデルの話は、その外にあります') >= 0);
  ok('英語版も大学の単位が独学ではないと書いてある',
     /The university credits, though, are not\s+self-study/.test(en));
  ok('GitHub のプロフィールにも単位の断りがある',
     rj.indexOf('ただし、大学の単位は独学ではありません') >= 0
     && /The university credits, though, are not\s+self-study/.test(re_));
  /* 2026-11-12（二度目の見落とし）。場の明文は、取り寄せた頁（Internet Archive の写し）にある句だけを置く。
   * 取り寄せた頁に無かった句（分野網の学術的言説・編集スタッフ・却下権・六百人の編集者）を戻さない。 */
  ok('自己紹介に通過基準が具体に書いてある',
     ja.indexOf('場の明文は、取り寄せた頁にある分を、場の言葉のまま置きます') >= 0
     && ja.indexOf('SSRN must determine if a paper meets the criteria of scholarly content') >= 0
     && ja.indexOf('Non-scholarly content does not meet our submission requirements') >= 0
     && ja.indexOf('professional quality') >= 0
     && ja.indexOf("part of the world-wide scholarly discourse covered by one or more of SSRN's subject area networks") < 0
     && ja.indexOf('編集スタッフ') < 0);
  /* **到達点は、門ごとに書く。**SSRN だけ書いて PhilArchive を「上のとおり」で
   * 済ませていた。**片方が空欄なら、到達点を書いたことにならない。** */
  /* 到達点は、場の文が支える分だけを書く。SSRN は学術的な内容の基準を決めると書いており、載ったことは
   * その基準で落とされなかったことまでである。誰が読んだかは書かれていない。PhilArchive の水準は
   * 投稿する側への求めであって、載ったことを判定とは読まない。 */
  ok('自己紹介に SSRN の到達点が書いてある',
     ja.indexOf('そこから言えることは、ここまでです') >= 0
     && ja.indexOf('載ったことは、その基準で落とされなかったということです') >= 0
     && ja.indexOf('誰がどこまで読んだかは、場の文からは分かりません') >= 0
     && ja.indexOf('その分野の学術的言説の一部として扱われました') < 0);
  ok('自己紹介に PhilArchive の到達点が書いてある',
     ja.indexOf('門が何を確かめたかは、取り寄せた PhilArchive の頁のどれにも書かれていません') >= 0
     && ja.indexOf('載ったことを、その水準の判定とは読みません') >= 0
     && ja.indexOf('却下権') < 0 && ja.indexOf('専門職の水準（<code translate="no" class="notranslate">professional quality</code>）を満たすものとして') < 0);
  ok('英語版も門ごとに到達点が書いてある',
     en.indexOf('being posted means they were not turned away on that criterion') >= 0
     && en.indexOf('None of the PhilArchive pages fetched says what that gate checks') >= 0
     && en.indexOf('being posted is not read here as a finding of that quality') >= 0
     && en.indexOf('editorial staff') < 0 && en.indexOf('it was not exercised') < 0);
  ok('自己紹介に導けないものが書いてある',
     ja.indexOf('そこから導けないものも、はっきりしています') >= 0
     && ja.indexOf('論証が正しいことは、どちらの門も見ていません') >= 0
     && ja.indexOf('通ったのは受け付けの門であって査読ではなく') >= 0);
  ok('英語版も三つが揃っている',
     en.indexOf("The venues' own wording, as far as the pages fetched hold it") >= 0
     && en.indexOf('What follows from that goes this far') >= 0
     && en.indexOf('What does not follow is equally definite') >= 0
     && en.indexOf('not peer review') >= 0);
  /* **SSRN で確かめられたのは二篇である。** */
  ok('到達点を三篇に広げていない',
     ja.indexOf('独学と言語モデルで書いた哲学の二篇が、SSRN に載りました') >= 0
     && en.indexOf('Two philosophy papers written by self-study and with language models were posted on SSRN') >= 0);
  /* **落ちた一篇を書かないと、門が何も落とさないように見える。**
   * 通った二篇だけを並べるのは、誤りではないが、厚く見せる方向にだけ欠ける。
   * 落とす門であることは、落とされた側にしか示せない（SC-035）。 */
  ok('落とされた一篇が書いてある',
     ja.indexOf('そして、三篇目は落とされました') >= 0
     && ja.indexOf('SSRN に出して弾かれています') >= 0
     && ja.indexOf('10.5281/zenodo.22064241') >= 0);
  ok('落とされたことから導けないものも書いてある',
     ja.indexOf('論証が誤っていると判定されたわけではありません') >= 0
     && ja.indexOf('断章論については理由が示されていません') >= 0
     && ja.indexOf('要件と範囲のどちらなのかは示されていません') >= 0);
  ok('英語版も落とされた一篇を書いている',
     en.indexOf('The third was turned away') >= 0
     && en.indexOf('was submitted to SSRN and rejected') >= 0
     && en.indexOf('not that the argument was found wanting') >= 0);
  [['index.de.html', 'Der dritte wurde abgewiesen'],
   ['index.fr.html', 'Le troisième a été écarté'],
   ['index.it.html', 'Il terzo è stato respinto']].forEach(([f, turned]) => {
    const h = read(f);
    ok(f + ' が落とされた一篇を書いている',
       h.indexOf(turned) >= 0 && h.indexOf('10.5281/zenodo.22064241') >= 0);
  });

  /* **「その分野」で済ませない。**どの網のどの区分に置いたかで、
   * 「その分野の学術的言説」が指すものが決まる。名前を書かないと、
   * 通った門の範囲が読み手に決められない。 */
  ok('置いた分野の名前が書いてある',
     ja.indexOf('Continental Philosophy') >= 0
     && ja.indexOf('Numerical Analysis') >= 0
     && ja.indexOf('Philosophy Research Network') >= 0
     && ja.indexOf('Mathematics Research Network') >= 0
     && ja.indexOf('East Asian History') >= 0
     && ja.indexOf('History Research Network') >= 0);
  /* **日本語の頁には訳を添える。**場の言葉は残す —— <code> の中は原文のままで、
   * 翻訳除けが掛かっている。訳だけにすると場の言葉が消え、原文だけにすると
   * 日本語で読む者に区分が渡らない。**両方置く。** */
  ok('日本語の頁に区分の訳が添えてある',
     ja.indexOf('哲学研究網') >= 0 && ja.indexOf('大陸哲学') >= 0
     && ja.indexOf('数学研究網') >= 0 && ja.indexOf('数値解析') >= 0
     && ja.indexOf('歴史研究網') >= 0 && ja.indexOf('東アジア史') >= 0);
  /* **eJournal に載っているのは二篇である。**三篇目は同じ区分に出して弾かれた。
   * 「哲学三篇は大陸哲学」と書くと、載っていない一篇まで載っているように読める。
   * 一度そう書いて公開した（SC-036）。**「三篇」でこの区分を語らせない。** */
  ok('eJournal に載っているのが二篇だと書いてある',
     ja.indexOf('通った哲学二篇') >= 0
     && ja.indexOf('弾かれた一篇も同じ大陸哲学に出しています') >= 0
     && ja.indexOf('どの eJournal にも載っていません') >= 0);
  ok('哲学三篇がその区分に載っていると書いていない',
     /哲学三篇[^。]{0,40}大陸哲学/.test(ja) === false
     && /three philosophy papers[^.]{0,60}Continental Philosophy/.test(en) === false);
  ok('英語版も二篇だと書いている',
     en.indexOf('the two philosophy papers that were accepted') >= 0
     && en.indexOf('it sits in no eJournal at all') >= 0);
  [['index.de.html', 'die zwei angenommenen philosophischen Aufsätze', 'steht in keinem eJournal'],
   ['index.fr.html', 'les deux articles de philosophie acceptés', 'ne figure dans aucun eJournal'],
   ['index.it.html', 'i due saggi di filosofia accettati', 'non compare in alcun eJournal']]
    .forEach(([f, two, none]) => {
      const h = read(f);
      ok(f + ' も二篇だと書いている', h.indexOf(two) >= 0 && h.indexOf(none) >= 0);
    });
  ok('英語版も分野の名前を書いている',
     en.indexOf('Continental Philosophy') >= 0
     && en.indexOf('Numerical Analysis') >= 0
     && en.indexOf('Philosophy Research Network') >= 0
     && en.indexOf('Mathematics Research Network') >= 0
     && en.indexOf('East Asian History') >= 0
     && en.indexOf('History Research Network') >= 0);
  ['index.de.html', 'index.fr.html', 'index.it.html'].forEach((f) => {
    const h = read(f);
    ok(f + ' も分野の名前を書いている',
       h.indexOf('Continental Philosophy') >= 0 && h.indexOf('Numerical Analysis') >= 0
       && h.indexOf('Philosophy Research Network') >= 0
       && h.indexOf('Mathematics Research Network') >= 0
       && h.indexOf('East Asian History') >= 0
       && h.indexOf('History Research Network') >= 0);
  });

  /* **数学の側でも同じ門を通した。**通したのは Series II だけである。
   * **系列ぜんぶが通ったと読める書き方をしない。**出していない二篇も明記する。 */
  /* **場の言葉のまま置いた引用が、翻訳に食われないこと。**
   * ブラウザの翻訳は、<code> の中身も周りの日本語も書き換える。基準の原文が
   * 別の語に化け、引用の位置まで動く。translate="no" と notranslate を付けて
   * 除ける。**付け忘れれば、引用であることが読み手の画面から消える。** */
  ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html'].forEach((f) => {
    const h = read(f);
    const bare = (h.match(/<code(?![^>]*translate="no")/g) || []).length;
    ok(f + ' の引用が翻訳除けを持っている', bare === 0,
       bare ? (bare + ' 箇所が素の <code>') : ((h.match(/<code /g) || []).length + ' 箇所'));
  });

  /* **「同じ門」で済ませない。**何を通したのかを、哲学の側と同じ言葉で書く。
   * 指しで済ませると、読む側は上に戻らないかぎり中身に辿り着けない。 */
  ok('自己紹介に Trinity-Infinity の SSRN 通過が書いてある',
     ja.indexOf('数学の側でも同じことが起きています') >= 0
     && ja.indexOf('Trinity-Infinity Series II が、SSRN に載りました') >= 0
     && ja.indexOf('学術的な内容の基準で落とされなかった一篇です') >= 0
     && ja.indexOf('10.2139/ssrn.7446961') >= 0);
  /* **2026-09-18 に結果が出た。**「まだ出していない」は偽になった。
   * 当てる先を、結果そのものへ移す。**通ったように書いていないことだけでは足りない。**
   * 落ちたことと、範囲外では説明が付かないことを、両方見る。 */
  ok('落とされた二篇を、落とされたと書いてある',
     ja.indexOf('Series I の改訂版と Series III は、出して落とされました') >= 0
     && ja.indexOf('まだ出していません') < 0
     && en.indexOf('Series I (revised) and Series III were submitted and turned away') >= 0
     && en.indexOf('have not been submitted') < 0);
  ok('範囲外では説明が付かないと書いてある',
     ja.indexOf('数学が範囲外だということにはなりません') >= 0
     && ja.indexOf('この門は同じ系列の中でも選り分けます') >= 0
     && en.indexOf('mathematics being out of scope cannot be the explanation') >= 0
     && en.indexOf('this gate sorts within a single series') >= 0);
  /* **落ちた投稿の受付番号を、どの頁にも出さない**（決めごと 1）。DOI ではない。 */
  ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html']
    .forEach((f) => {
      const h = read(f);
      const 受付 = ['7446959', '7446979'].filter((n) => h.indexOf(n) >= 0);
      ok(f + ' に落ちた投稿の受付番号が出ていない', 受付.length === 0,
         受付.length ? ('出ている: ' + 受付.join(', ')) : '無し');
    });
  ok('英語版も数学の側の通過を書いている',
     en.indexOf('Trinity-Infinity Series II was posted on SSRN') >= 0
     && en.indexOf('It is one paper that was not turned away on the criterion of scholarly content') >= 0
     && en.indexOf('10.2139/ssrn.7446961') >= 0);
  /* **道具を特定できないのは哲学三篇だけである。**Trinity-Infinity の側は特定できる。
   * 特定できる側まで「分からない」に混ぜると、開示が薄まる。 */
  ok('Trinity-Infinity の道具は特定できると書いてある',
     ja.indexOf('Trinity-Infinity の側は特定できます') >= 0
     && ja.indexOf('ChatGPT / OpenAI') >= 0
     && ja.indexOf('Claude Code（Anthropic）') >= 0
     && ja.indexOf('道具の名前を一つに絞れないのは、哲学三篇の英訳だけです') >= 0);
  /* 三言語も同じことを書く。**訳だけ古い到達点のまま残さない。** */
  [['index.de.html', 'Trinity-Infinity Serie II wurde auf SSRN veröffentlicht',
    'Serie I (überarbeitet) und Serie III wurden eingereicht und abgewiesen',
    'Serie I und Serie III sind nicht eingereicht'],
   ['index.fr.html', 'Trinity-Infinity série II a été publiée sur SSRN',
    'La série I (révisée) et la série III ont été soumises et écartées',
    'Les séries I et III n’ont pas été soumises'],
   ['index.it.html', 'Trinity-Infinity serie II è stata pubblicata su SSRN',
    'La serie I (rivista) e la serie III sono state inviate e respinte',
    'Le serie I e III non sono state inviate']].forEach(([f, passed, turned, stale]) => {
    const h = read(f);
    ok(f + ' に数学の側の通過が書いてある', h.indexOf(passed) >= 0 && h.indexOf('10.2139/ssrn.7446961') >= 0);
    ok(f + ' が落とされた二篇を明記している',
       h.indexOf(turned) >= 0 && h.indexOf(stale) < 0);
  });
  /* **片方の門だけを細かく書かない。** */
  /* **死後に残るものの三つ。**石・紙・デジタルである。
   * **数えられる形で置く**（決めごと 5）。一つ落ちれば落ちる。
   *
   * 2026-09-30 に、自己紹介から別の頁（notes/afterlife）へ分けた。研究の成果ではない
   * 個人の事柄だからである。**分けたことも固める。**自己紹介の七つの面に戻ってきたら
   * 落ち、案内のリンクが消えても落ちる。訳は日本語と英語の二つだけにした。 */
  {
    const 残る先 = [
      ['notes/afterlife.html', ['石は、墓石と諡名', '紙は、学位である', 'デジタルは、ORCID と DOI']],
      ['notes/afterlife.en.html', ['Stone is the gravestone', 'Paper is the degree', 'The network is ORCID and DOI']]
    ];
    const 欠け = [];
    残る先.forEach(([f, xs]) => {
      const h = read(f);
      const 出た = xs.filter((x) => h.indexOf(x) >= 0);
      if (出た.length !== 3) 欠け.push(f + ' は ' + 出た.length);
    });
    ok('死後に残る先が、分けた頁に二言語とも三つある', 欠け.length === 0,
       欠け.length ? 欠け.join(' / ') : (残る先.length + ' 言語 × 3'));

    const 戻り = ['石は、墓石と諡名', 'Stone is the gravestone', 'Stein heißt Grabstein',
                  'La pierre, c\'est la stèle', 'La pietra è la stele'];
    const 七面 = ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html',
                  'README.md', 'README.en.md'];
    const 混ざり = 七面.filter((f) => 戻り.some((x) => read(f).indexOf(x) >= 0));
    ok('自己紹介の七つの面に、死後に残るものの節が戻っていない', 混ざり.length === 0,
       混ざり.length ? 混ざり.join(', ') : '7 面とも無し');

    const 案内 = [['index.html', './notes/afterlife.html'], ['index.en.html', './notes/afterlife.en.html'],
                  ['index.de.html', './notes/afterlife.en.html'], ['index.fr.html', './notes/afterlife.en.html'],
                  ['index.it.html', './notes/afterlife.en.html'],
                  ['README.md', 'notes/afterlife.html'], ['README.en.md', 'notes/afterlife.en.html']];
    const 欠案内 = 案内.filter(([f, u]) => read(f).indexOf(u) < 0).map(([f]) => f);
    ok('自己紹介の七つの面から、分けた頁へ案内している', 欠案内.length === 0,
       欠案内.length ? 欠案内.join(', ') : '7 面とも');
  }

  /* **黄金比の窓の予想は、独立した頁に置く。**2026-10-04 に、自己紹介から分けた。
   * 検索にかかるように sitemap に載せ、自己紹介の七つの面から案内する。
   * **予想を「証明した」に書き換えない。**未証明と、文献と照合していないことと、
   * 人名ではないことを、二言語とも固める。どれか一つ消えれば落ちる。
   * 2026-11-18 に、(a) と (b) を trinity-operator のノートの命題 8 と 9 で証明した。証明を足してから
   * 頁の状態を動かした。同じ日に文献と照合した。固める文を「未証明」から「(a)・(b) を命題 8・9 で証明した」と
   * 「状態は解決済み（(a) と (b) の式は既知の定理の特別な場合。δ についての連続・狭義の増加・両端の極限は、
   * 読んだ文献には見つからない）」と「命題 1〜7 は照合していない」に移した。同じ厳しさで、どれか一つ消えれば落ちる。
   * **三篇のゼロと、窓の外の証明の「まだ数えていない」を混ぜない。**ゼロは照合して
   * 何も無かった状態、数えていないは照合がまだの状態である。 */
  {
    const 頁 = [
      ['notes/golden-window.html', ['(a) は証明した（命題 8）。(b) も証明した（命題 9）。', '状態は、解決済み（(a) と (b) の式は既知の定理の特別な場合。δ についての連続・狭義の増加・両端の極限は、読んだ文献には見つからない）である。',
                                    '文献とは照合していない', '人名ではない',
                                    '窓の外の証明は、ゼロではなく、まだ数えていない',
                                    '枠組みが新しい理論になるわけではない',
                                    '数学的な意義は、文献照合の条件つきである。', '科学哲学的な意義は、そのまま残る。',
                                    '理論ではない。証明は文献と照合しておらず、第三者の公認もない。',
                                    '名乗ることと、分野が数えることは別である。']],
      ['notes/golden-window.en.html', ['Both are proved: part (a) is Proposition 8 and part (b) is Proposition 9 of the note.',
                                       'Status: resolved (part (a) and the formula of part (b) are special cases of known theorems; continuity and strict increase in ',
                                       'and the limits at both ends were not found in the texts read).',
                                       'Propositions 1–7 have not been checked against the literature.',
                                       'It is not a person’s name.',
                                       'The proofs outside the window are not zero: they are not yet counted.',
                                       'the framework does not become a new theory.',
                                       'The mathematical significance is conditional on the literature check.',
                                       'The significance for the philosophy of science stays as it was.',
                                       'This is not a theory. The proofs have not been checked against the literature, and no third party has recognised them.',
                                       'Claiming a contribution and having the field count it are different things.']]
    ];
    const 欠け = [];
    頁.forEach(([f, xs]) => {
      const h = read(f);
      const 出た = xs.filter((x) => h.indexOf(x) >= 0);
      if (出た.length !== xs.length) 欠け.push(f + ' は ' + 出た.length);
    });
    ok('黄金比の窓の予想の頁が、(a)・(b) を命題 8・9 で証明したこと・未照合・人名でないこと・ゼロとまだ数えていないの区別・解けても新理論でないこと・意義の条件と科学哲学の側・名乗る貢献の条件を二言語とも書いている',
       欠け.length === 0, 欠け.length ? 欠け.join(' / ') : (頁.length + ' 言語 × ' + 頁[0][1].length));

    const 証明済み = 頁.filter(([f]) => /conjecture has been proved|予想を証明した|予想は証明された/.test(read(f)))
      .map(([f]) => f);
    ok('黄金比の窓の予想の頁が、予想を証明済みと書いていない', 証明済み.length === 0,
       証明済み.length ? 証明済み.join(', ') : '2 言語とも');

    const 案内 = [['index.html', './notes/golden-window.html'], ['index.en.html', './notes/golden-window.en.html'],
                  ['index.de.html', './notes/golden-window.en.html'], ['index.fr.html', './notes/golden-window.en.html'],
                  ['index.it.html', './notes/golden-window.en.html'],
                  ['README.md', 'notes/golden-window.html'], ['README.en.md', 'notes/golden-window.en.html']];
    const 欠案内 = 案内.filter(([f, u]) => read(f).indexOf(u) < 0).map(([f]) => f);
    ok('自己紹介の七つの面から、黄金比の窓の予想の頁へ案内している', 欠案内.length === 0,
       欠案内.length ? 欠案内.join(', ') : '7 面とも');

    const 地図 = read('sitemap.xml');
    const 載らず = ['notes/golden-window.html', 'notes/golden-window.en.html']
      .filter((f) => 地図.indexOf(BASE + f + '<') < 0);
    ok('黄金比の窓の予想の頁が、二言語とも sitemap に載っている', 載らず.length === 0,
       載らず.length ? 載らず.join(', ') : '2 言語とも');

    const ノート = 'https://github.com/cpsbvbng26-dotcom/trinity-operator/tree/main/games';
    const 元無し = 頁.filter(([f]) => read(f).indexOf(ノート) < 0).map(([f]) => f);
    ok('黄金比の窓の予想の頁が、もとのノートを指している', 元無し.length === 0,
       元無し.length ? 元無し.join(', ') : '2 言語とも');
  }

  /* **哲学の三篇の要点の頁。**2026-10-30 に、黄金比の窓の頁と同じ形で足した。
   * 紙面は凍結してあるので、頁は紙面の外から要点と穴を並べる。
   * **射程の限定と、記録の側で認めた穴を、二言語とも固める。**
   * 皇帝主義は「国家でも他者の支配でもない」と未解決の問題、断章論は比喩の限定と限界、
   * 独身論は射程の狭さと、選べなかった者を称揚する読みを退けること。どれか一つ消えれば落ちる。
   * 2026-11-12 に頁をですます調にしたので、語尾を動かした（同じ宣言を、同じ厳しさで求める）。 */
  {
    const 頁 = [
      ['notes/imperial-selfhood.html', '10.5281/zenodo.22057583',
        ['帝国は、国家でも、他者の支配でもありません。', '未解決のまま残してあります', '理論ではありません。',
         '免責にはなりません', '引いた原典に、著者は当たっていません', 'Claude は著者ではありません']],
      ['notes/imperial-selfhood.en.html', '10.5281/zenodo.22057583',
        ['“Empire” here is neither a state nor dominion over others.', 'is left unresolved.', 'This is not a theory.',
         'it is not a discharge.', 'The author has not read the cited sources', 'Claude is not an author.']],
      ['notes/fragmentarian-spiritual-individualism.html', '10.5281/zenodo.22064241',
        ['断片化を、直すべき傷として扱いません。', '比喩として限定しています。', '戦闘は暴力ではありません。',
         '限界は、未解決のまま残してあります。', '理論ではありません。', 'Claude は著者ではありません']],
      ['notes/fragmentarian-spiritual-individualism.en.html', '10.5281/zenodo.22064241',
        ['Fragmentation is not treated as a wound.', 'are limited to metaphor.', 'Combat is not violence',
         'The limits are left unresolved.', 'This is not a theory.', 'Claude is not an author.']],
      ['notes/celibate-individual.html', '10.5281/zenodo.22058254',
        ['主張の射程は狭い。', '他者の生き方を否定しません。', '選べなかったことを称揚する読み',
         'この頁は、選ばれた独身についてだけ述べます。', '理論ではありません。', 'Claude は著者ではありません']],
      ['notes/celibate-individual.en.html', '10.5281/zenodo.22058254',
        ['The scope of the claim is narrow.', 'Other ways of living are not rejected.', 'a reading that praises what was not chosen',
         'This page speaks only of chosen celibacy.', 'This is not a theory.', 'Claude is not an author.']]
    ];
    const 欠け = [];
    頁.forEach(([f, , xs]) => {
      const h = read(f);
      const 出た = xs.filter((x) => h.indexOf(x) >= 0);
      if (出た.length !== xs.length) 欠け.push(f + ' は ' + 出た.length + ' / ' + xs.length);
    });
    ok('哲学の三篇の要点の頁が、射程の限定・未解決の問題・理論でないこと・記録の側で認めた穴・開示を二言語とも書いている',
       欠け.length === 0, 欠け.length ? 欠け.join(' / ') : (頁.length + ' 頁 × ' + 頁[0][2].length));

    const 紙面無し = 頁.filter(([f, doi]) => read(f).indexOf('https://doi.org/' + doi) < 0).map(([f]) => f);
    ok('哲学の三篇の要点の頁が、凍結した紙面の DOI を指している', 紙面無し.length === 0,
       紙面無し.length ? 紙面無し.join(', ') : 頁.length + ' 頁とも');

    const 正誤 = 'https://github.com/cpsbvbng26-dotcom/autonomy-and-self-cultivation/blob/main/ERRATA.md';
    const 正誤無し = 頁.filter(([f]) => read(f).indexOf(正誤) < 0).map(([f]) => f);
    ok('哲学の三篇の要点の頁が、正誤表を指している', 正誤無し.length === 0,
       正誤無し.length ? 正誤無し.join(', ') : 頁.length + ' 頁とも');

    const 案内無し = 頁.filter(([f]) => {
      const 索引 = f.endsWith('.en.html') ? 'notes/index.en.html' : 'notes/index.html';
      return read(索引).indexOf('href="./' + f.slice('notes/'.length) + '"') < 0;
    }).map(([f]) => f);
    ok('ノートの索引から、哲学の三篇の要点の頁へ案内している', 案内無し.length === 0,
       案内無し.length ? 案内無し.join(', ') : 頁.length + ' 頁とも');
  }

  /* **不犯の誓い。**2026-10-04 に、本人の意思で「死後に残すもの」の頁に載せた。
   * 研究の自己紹介には置かない。**誓いであって、達成の報告ではない。**
   * 三つの伝統の教えそのものではないこと、他の誰かの生き方を否定しないこと、
   * 両親について書く一文は、2026-11-12 に消した（両親の考えを書くことになり、決めごと 10 の一語を越える）。
   * 消えたままであることは、下の決めごと 10 の見張り（帰属の式）が見る。 */
  {
    const 誓い = [
      ['notes/afterlife.html', ['合理的な神の前に「不犯の誓い」を立てた', '生涯、不犯を貫く。',
                                 '三つの伝統そのものの教えではない', '他の誰かの生き方を否定するものではない',
                                 '宣言であり、その始まりにすぎない',
                                 '心身統一合氣道での昇級は、これが最後になった']],
      ['notes/afterlife.en.html', ['a vow of lifelong celibacy was made before a rational God', 'It is to be kept for life.',
                                    'This is not the teaching of the three traditions themselves.',
                                    'does not reject anyone else’s way of life', 'What is written here is a declaration, and only its beginning.',
                                    'It turned out to be the last promotion in Shinshin Toitsu Aikido.']]
    ];
    const 欠け = [];
    誓い.forEach(([f, xs]) => {
      const h = read(f);
      const 出た = xs.filter((x) => h.indexOf(x) >= 0);
      if (出た.length !== xs.length) 欠け.push(f + ' は ' + 出た.length + ' / ' + xs.length);
    });
    ok('不犯の誓いが、教えそのものでないこと・他者を否定しないこと・宣言にすぎないことと一緒に二言語とも書いてある',
       欠け.length === 0, 欠け.length ? 欠け.join(' / ') : (誓い.length + ' 言語 × ' + 誓い[0][1].length));

    const 七面 = ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html',
                  'README.md', 'README.en.md'];
    const 混ざり = 七面.filter((f) => /不犯の誓い|vow of lifelong celibacy/.test(read(f)));
    ok('不犯の誓いが、研究の自己紹介の七つの面に入っていない', 混ざり.length === 0,
       混ざり.length ? 混ざり.join(', ') : '7 面とも無し');
  }

  /* **学位はまだ無い。**決めごと 6 に触る一行である。
   * 「持っていない」から「持っている」へ黙って動くと、自称の肩書きになる。
   * 2026-12-14 に、博士号の計画を外した（利用者が決めた）。紙の段は学位と呼び、持っていないと書く。 */
  {
    const 未取得 = [['notes/afterlife.html', 'いまは学位を持っていない。'],
                    ['notes/afterlife.en.html', 'No degree is held now.']];
    const 欠け = 未取得.filter(([f, x]) => read(f).indexOf(x) < 0).map(([f]) => f);
    ok('学位をまだ持っていないと、二言語とも書いてある', 欠け.length === 0,
       欠け.length ? 欠け.join(' / ') : (未取得.length + ' 言語とも'));
  }

  /* **確かめていないものに、確かめていないと書く**（決めごと 1）。
   * 神道の形式も ORCID の FAQ も、作業環境から原典に当たれない。
   * **断りが消えると、受け取った説明が確かめた事実に見える。** */
  {
    const 断り = [
      ['notes/afterlife.html', '神道の形式については、原典に当たっていない', 'この説明は原典に当たっていない', 'いまは誰にも委ねていない'],
      ['notes/afterlife.en.html', 'The Shinto forms have not been checked against sources',
       'That statement has not been checked against the source', 'Nothing is delegated to anyone at present']
    ];
    const 欠神 = [], 欠O = [], 欠委 = [];
    断り.forEach(([f, s, o, d]) => {
      const h = read(f);
      if (h.indexOf(s) < 0) 欠神.push(f);
      if (h.indexOf(o) < 0) 欠O.push(f);
      if (h.indexOf(d) < 0) 欠委.push(f);
    });
    ok('神道の形式を確かめていないと、二言語とも断ってある', 欠神.length === 0,
       欠神.length ? 欠神.join(' / ') : (断り.length + ' 言語とも'));
    ok('ORCID の説明を確かめていないと、二言語とも断ってある', 欠O.length === 0,
       欠O.length ? 欠O.join(' / ') : (断り.length + ' 言語とも'));
    ok('ORCID をいま誰にも委ねていないと、二言語とも書いてある', 欠委.length === 0,
       欠委.length ? 欠委.join(' / ') : (断り.length + ' 言語とも'));
  }

  /* **存命の人物は「両親」という語までにする**（決めごと 10）。
   * 親がいることは当たり前なので、続柄の一語までは通す。
   * **一人を指す語と、その人の名・職・計画は書かない。**
   * 式は verification/kinship.js にあり、check_ecosystem.js も同じ式で self-correction の登録簿を見る。
   *
   * 一度ここを越えていた —— 英語版だけが、存命の第三者の事業計画を書いていた。
   * 日本語は「事業を承継すること」だけである。**訳のほうが広かった。**
   * もう一度越えていた（2026-11-12 の続き）。死後の頁が、誓いについて両親の考えを書いていた。
   * 語は「両親」でも、考え・同意・計画・気持ちを帰せば一語を越える。帰属の式がそれを止める。 */
  {
    const { 越え, 帰属 } = require('./kinship');
    const 面 = ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html',
               'README.md', 'README.en.md', 'cv.html',
               'notes/afterlife.html', 'notes/afterlife.en.html'];
    const 出た = [], 帰した = [];
    面.forEach((f) => {
      const m = 越え.exec(read(f));
      if (m) 出た.push(f + ' に「' + m[0] + '」');
      const b = 帰属.exec(read(f));
      if (b) 帰した.push(f + ' に「' + b[0].slice(0, 40) + '」');
    });
    ok('存命の人物が、続柄の一語を超えて出ていない', 出た.length === 0,
       出た.length ? 出た.join(' / ') : '10 面とも無し');
    ok('両親に、考え・同意・計画・気持ちを帰す文が無い', 帰した.length === 0,
       帰した.length ? 帰した.join(' / ') : 面.length + ' 面とも無し');
  }


  ok('PhilArchive の基準を省略していない',
     ['works of all types (articles, books, dissertations)',
      'cross-disciplinary and of clear interest to philosophers',
      'All books and papers submitted should be of professional quality',
      '脅迫・嫌がらせ、無断の個人情報、なりすましは禁じられています',
      '載る前に誰が何を確かめるかは、PhilArchive の取り寄せた頁のどれにも書かれていません'].every((x) => ja.indexOf(x) >= 0));
  ok('GitHub のプロフィールに根幹の一段がある',
     rj.indexOf('ここにあるものの根幹は、独学と、言語モデルを使って進めたことです') >= 0
     && re_.indexOf('What is here rests on self-study and on working with language models') >= 0);
  ok('GitHub のプロフィールに通過基準と到達点がある',
     rj.indexOf('SSRN must determine if a paper meets the criteria of scholarly content') >= 0
     && rj.indexOf('そこから言えることは、ここまでです') >= 0
     && rj.indexOf('そこから導けないものも、はっきりしています') >= 0);

  /* **道具の名前を一つに絞れるのは、こちら側だけである。**
   * サイト・検査・記録は Claude（Anthropic）で作っており、git の履歴が証拠になる。
   * 哲学三篇の英訳に何を使ったかは特定できない（三篇の正誤表 E5）。改訂と起草が Claude であることは、三篇の開示文にある。
   * **名前だけが残って、その断りが消える形を止める。** */
  ok('この場所が Claude を使っていると書いてある',
     ja.indexOf('この場所そのものは、Anthropic の Claude を使って作っています') >= 0
     && ja.indexOf('Co-Authored-By: Claude Opus 5') >= 0);
  /* **ここまでのものを趣味と呼ぶ宣言。**自称を上げる語ではなく、下げる語である。
   * **下げる語こそ消えやすい。**都合が良くなる方向だからである。七つの面で固定する。
   *
   * 理由まで含めて見る。**「査読を受けていない」と「寄与はゼロ」が落ちれば、
   * 残るのは謙遜の一語だけになる。**そこが宣言の中身である。 */
  {
    const 趣味 = {
      'index.html': ['ここまでのプレプリントは、趣味として書いたものです',
                     'どれも査読を受けていません', '分野への寄与はゼロです'],
      'index.en.html': ['written as a hobby', 'None of them has been peer-reviewed',
                        'the contribution to the field is zero'],
      'index.de.html': ['als Liebhaberei', 'Keines davon ist begutachtet worden',
                        'der Beitrag zum Fach ist null'],
      'index.fr.html': ['en amateur', 'Aucun n’a été évalué par les pairs',
                        'l’apport au domaine est nul'],
      'index.it.html': ['per diletto', 'Nessuno di essi è stato sottoposto a revisione paritaria',
                        'il contributo al campo è nullo'],
      'README.md': ['ここまでのプレプリントは、趣味として書いたものです',
                    'どれも査読を受けていません', '分野への寄与はゼロです'],
      'README.en.md': ['written as a hobby', 'None of them has been peer-reviewed',
                       'the contribution to the field is zero'],
    };
    const 落ち = [];
    Object.keys(趣味).forEach((f) => {
      const h = read(f);
      趣味[f].forEach((w) => { if (h.indexOf(w) < 0) 落ち.push(f + ' に「' + w + '」'); });
    });
    ok('ここまでのものを趣味と呼ぶ宣言が、理由ごと七つの面にある', 落ち.length === 0,
       落ち.length ? 落ち.join(' / ') : '五言語と README 二つ');
  }

  /* **趣味を終えた日付は、宣言よりも消えやすい。**「趣味である」だけが残れば、
   * いまも趣味のままだと読める。**終わりを書いた側を七つの面で固める。**
   * 段の同一も見る。**別の段に移れば、何を卒業したのか分からなくなる。** */
  {
    const 卒業 = {
      'index.html': '趣味の研究は、学部一年で卒業しました',
      'index.en.html': 'Hobby research ended in the first undergraduate year',
      'index.de.html': 'Die Forschung als Liebhaberei endete im ersten Studienjahr',
      'index.fr.html': 'La recherche en amateur s’est achevée en première année de licence',
      'index.it.html': 'La ricerca per diletto si è conclusa al primo anno del corso di laurea',
      'README.md': '趣味の研究は、学部一年で卒業しました',
      'README.en.md': 'Hobby research ended in the first undergraduate year',
    };
    const 落ち = Object.keys(卒業).filter((f) => read(f).indexOf(卒業[f]) < 0);
    ok('趣味の研究を学部一年で卒業したと、七つの面にある', 落ち.length === 0,
       落ち.length ? 落ち.join(', ') : '五言語と README 二つ');

    /* **同じ段にあることを見る。**趣味と呼ぶ宣言の段から離れれば、
     * 卒業したのが何なのかが宙に浮く。 */
    const 同段 = { 'index.html': 'ここまでのプレプリントは、趣味として書いたものです',
                   'index.en.html': 'written as a hobby' };
    const 離れ = Object.keys(同段).filter((f) => {
      const 段 = read(f).split('<p class="profile-core">');
      return !段.some((p) => p.indexOf(同段[f]) >= 0 && p.indexOf(卒業[f]) >= 0);
    });
    ok('卒業したと書いた文が、趣味と呼ぶ宣言と同じ段にある', 離れ.length === 0,
       離れ.length ? 離れ.join(', ') : 'index.html と index.en.html');
  }

  /* **向きを変えたと書くだけでは、変えたことにならない。**何に注力するのかと、
   * それがまだ一件も無いことを、同じところに書く。**「これから出す」は、
   * JOSS の側が根拠として認めない形である**（<code>Aspirational statements…</code>）。
   * こちらの散文も同じ扱いにする。七つの面で固める。 */
  {
    const 向き = {
      'index.html': ['これからは、制度のなかで成果を出すことに注力します',
                     '学会で発表すること、そこで賞を受けること', 'どちらもまだ一件もありません'],
      'index.en.html': ['the effort goes into producing results inside the institution',
                        'Presenting at conferences, and being awarded there',
                        'Neither has happened even once'],
      'index.de.html': ['dem Erbringen von Leistungen innerhalb der Institution',
                        'Vorträge auf Fachtagungen, und Auszeichnungen dort',
                        'Beides ist noch nicht ein einziges Mal geschehen'],
      'index.fr.html': ['l’effort porte sur des résultats obtenus dans le cadre institutionnel',
                        'Des communications en congrès, et des distinctions obtenues là',
                        'Ni l’une ni l’autre ne s’est encore produite une seule fois'],
      'index.it.html': ['l’impegno va verso risultati ottenuti all’interno dell’istituzione',
                        'Comunicazioni a convegni, e riconoscimenti ottenuti in quella sede',
                        'Né l’una né l’altra cosa è ancora avvenuta nemmeno una volta'],
      'README.md': ['これからは、制度のなかで成果を出すことに注力します',
                    '学会で発表すること、そこで賞を受けること', 'どちらもまだ一件もありません'],
      'README.en.md': ['the effort goes into producing results inside the institution',
                       'Presenting at conferences, and being awarded there',
                       'Neither has happened even once'],
    };
    const 落ち = [];
    Object.keys(向き).forEach((f) => {
      const h = read(f);
      向き[f].forEach((w) => { if (h.indexOf(w) < 0) 落ち.push(f + ' に「' + w + '」'); });
    });
    ok('制度のなかで成果を出す向きが、まだ一件も無いことごと七つの面にある',
       落ち.length === 0, 落ち.length ? 落ち.join(' / ') : '五言語と README 二つ');
  }

  /* **眼中は一つ。**2026-12-14 に、利用者が博士号の目標を外した。
   * 同じ日に、経営学修士（MBA）もいったん外し、利用者が残すと決め直した。MBA は個人事業主への途上に置く。
   * それまでは、眼中を二つ（博士号の道と個人事業主）と書き、学会と賞と修士号を、その途上に置いていた
   *（2026-11-19 に OMSCS の修士号、2026-12-11 に経営学修士に替えた）。
   * 新しい形は「眼中にあるのは一つ」「MBA は途上」「一つが二つに増えていない」「外した日」の四つで、七つの面に一字一句で置く。
   * 前の形（二つ目への途上・二つが三つに増えていない・まず学士号・MBA ごと外したと読む文）が一つの面にでも残れば落ちる。
   * **途上だと書いておかないと、眼中にないと言った一つが二つに増える。**
   * 2026-12-14 に、MBA への道の暫定の計画（卒業後も個人事業主として働き、そののち UWTSD の MBA プログラム）を、在籍の段と README の冒頭に置いた（利用者が求めた）。同じ七つの面で照らす。 */
  {
    const 一つ = {
      'index.html': ['大学を卒業したあとも個人事業主として働き、そののちウェールズ大学トリニティ・セント・デイヴィッド（UWTSD）の MBA プログラムに進むのが、暫定の計画です。', '眼中にあるのは一つだけです。個人事業主として質を重視した案件のみを受注して生計を立てることです。', '経営学修士（MBA）は、そこに向かう途上にあります。', '修士号は目標の表に載せましたが、眼中の一つが二つに増えたのではありません。', '2026-12-14 に、博士号の目標を外しました。'],
      'index.en.html': ['The provisional plan is to keep working as a sole proprietor after graduating, and then to enter the MBA programme of the University of Wales Trinity Saint David (UWTSD), run in Japan by Human Academy.', 'Only one thing is in view</b>: earning a living as a sole proprietor who takes on only work chosen for its quality.', 'A Master of Business Administration (MBA) lies on the way to it.', 'The master’s degree is in the table of aims, but only one thing is still in view.', 'On 2026-12-14 the aim of a doctorate was dropped.'],
      'index.de.html': ['Der vorläufige Plan ist, nach dem Studienabschluss weiter als Einzelunternehmer zu arbeiten und danach in das MBA-Programm der University of Wales Trinity Saint David (UWTSD) einzutreten', 'Nur ein Ziel zählt</b> — als Einzelunternehmer nur nach ihrer Qualität ausgewählte Aufträge anzunehmen und davon zu leben.', 'Ein Master of Business Administration (MBA) liegt auf dem Weg dorthin.', 'Der Masterabschluss steht in der Tabelle der Ziele, aber es bleibt bei dem einen Ziel.', 'Am 2026-12-14 wurde das Ziel einer Promotion aufgegeben.'],
      'index.fr.html': ['Le plan provisoire est de continuer à travailler comme entrepreneur individuel après la licence, puis d’entrer dans le programme MBA de la University of Wales Trinity Saint David (UWTSD)', 'Un seul but est en vue</b> : vivre comme entrepreneur individuel en n’acceptant que des missions choisies pour leur qualité.', 'Un MBA (master en administration des affaires) se situe sur le chemin de ce but.', 'Le master figure dans le tableau des buts, mais il n’y a toujours qu’un seul but en vue.', 'Le 2026-12-14, le but d’un doctorat a été abandonné.'],
      'index.it.html': ['Il piano provvisorio è continuare a lavorare come imprenditore individuale dopo la laurea, e poi entrare nel programma MBA della University of Wales Trinity Saint David (UWTSD)', 'Un solo obiettivo è in vista</b>: vivere come imprenditore individuale accettando solo incarichi scelti per la loro qualità.', 'Un MBA (master in amministrazione aziendale) sta sulla via di quell’obiettivo.', 'Il master è nella tabella degli obiettivi, ma l’obiettivo in vista resta uno solo.', 'Il 2026-12-14 è stato abbandonato l’obiettivo di un dottorato.'],
      'README.md': ['大学を卒業したあとも個人事業主として働き、そののちウェールズ大学トリニティ・セント・デイヴィッド（UWTSD）の MBA プログラムに進むのが、暫定の計画です。', '眼中にあるのは一つだけです。個人事業主として質を重視した案件のみを受注して生計を立てることです。', '経営学修士（MBA）は、そこに向かう途上にあります。', '修士号は目標の表に載せましたが、眼中の一つが二つに増えたのではありません。', '2026-12-14 に、博士号の目標を外しました。'],
      'README.en.md': ['The provisional plan is to keep working as a sole proprietor after graduating, and then to enter the MBA programme of the University of Wales Trinity Saint David (UWTSD), run in Japan by Human Academy.', 'Only one thing is in view: earning a living as a sole proprietor who takes on only work chosen for its quality.', 'A Master of Business Administration (MBA) lies on the way to it.', 'The master’s degree is in the table of aims, but only one thing is still in view.', 'On 2026-12-14 the aim of a doctorate was dropped.'],
    };
    const 前 = /二つ目に向かう途上|眼中の二つが三つに増えた|まず学士号です|on the way to the second|the two in view have not become three|beginning with a bachelor’s degree|auf dem Weg zum zweiten|nicht drei geworden|zuerst einen Bachelorabschluss|sur le chemin du second|ne sont pas passés à trois|à commencer par une licence|sulla via del secondo|non sono diventati tre|a cominciare da una laurea triennale|博士号と経営学修士（MBA）の目標を外しました|aims of a doctorate and of a Master|Ziele einer Promotion und eines|les buts d’un doctorat et d’un MBA|gli obiettivi di un dottorato e di un MBA/;
    const 落ち = [];
    Object.keys(一つ).forEach((f) => {
      const h = read(f);
      一つ[f].forEach((w) => { if (h.indexOf(w) < 0) 落ち.push(f + ' に「' + w + '」'); });
      if (前.test(h)) 落ち.push(f + ' に前の形');
    });
    ok('眼中は一つ（個人事業主）で、MBA はその途上、博士号を外した日が七つの面にあり、前の形が無い', 落ち.length === 0,
       落ち.length ? 落ち.join(' / ') : '五言語と README 二つ');
  }

  /* **目標の表は、経営学修士と個人事業主の二行。**2026-12-14 に、博士号（University at Buffalo のオンライン博士課程）の行を外した。
   * 経営学修士の行は、同じ日にいったん外して戻した。表の行を数え、二行を一字一句で照らす。博士号の目標が一つの面にでも戻れば落ちる。
   * 死後の頁も、目標の博士号を指さず、外したと書く。学位を「博士（学術）」と呼ばない。
   * 2026-12-16 に、利用者が、経営学修士のあとに時間をかけて取る経営学博士（DBA）を目標に足した。表は三行になる。
   * DBA の行も一字一句で照らす。同じ日に、DBA を Heriot-Watt University の Edinburgh Business School のオンラインの DBA に定めた（大学の頁で入学の条件を確かめた）。外した博士課程（University at Buffalo の応用オントロジー）が戻れば、行の数か名で落ちる。 */
  {
    const 行 = {
      ja: [['経営学修士（MBA）を取得すること', '修士号が授与された時'], ['Heriot-Watt University（Edinburgh Business School）のオンラインの経営学博士（DBA）を、MBA のあと、時間をかけて取得すること', '博士号が授与された時'], ['個人事業主として、質を重視した案件のみを受注して生計を立てること', 'その仕事だけで生計が立った時']],
      en: [['To earn a Master of Business Administration (MBA)', 'When the master’s degree is awarded'], ['To earn the online Doctor of Business Administration (DBA) of Heriot-Watt University’s Edinburgh Business School after the MBA, taking time over it', 'When the doctorate is conferred'], ['To earn a living as a sole proprietor, taking on only work chosen for its quality', 'When that work alone pays a living']],
      de: [['Einen Master of Business Administration (MBA) erwerben', 'Wenn der Masterabschluss verliehen ist'], ['Nach dem MBA, ohne Eile, den Online-Doctor of Business Administration (DBA) der Edinburgh Business School der Heriot-Watt University erwerben', 'Wenn der Doktorgrad verliehen ist'], ['Als Einzelunternehmer nur nach ihrer Qualität ausgewählte Aufträge annehmen und davon leben', 'Wenn allein diese Arbeit den Lebensunterhalt trägt']],
      fr: [['Obtenir un MBA (master en administration des affaires)', 'Quand le master est délivré'], ['Obtenir, après le MBA et en prenant le temps, le doctorat en administration des affaires (DBA) en ligne de l’Edinburgh Business School de la Heriot-Watt University', 'Quand le doctorat est délivré'], ['Vivre comme entrepreneur individuel en n’acceptant que des missions choisies pour leur qualité', 'Quand ce travail seul fait vivre']],
      it: [['Conseguire un MBA (master in amministrazione aziendale)', 'Quando il master è conferito'], ['Conseguire, dopo l’MBA e senza fretta, il dottorato in amministrazione aziendale (DBA) online della Edinburgh Business School della Heriot-Watt University', 'Quando il dottorato è conferito'], ['Vivere come imprenditore individuale accettando solo incarichi scelti per la loro qualità', 'Quando quel lavoro da solo basta a vivere']],
    };
    const 面 = [['index.html', 'ja', 'td'], ['index.en.html', 'en', 'td'], ['index.de.html', 'de', 'td'],
                ['index.fr.html', 'fr', 'td'], ['index.it.html', 'it', 'td'], ['README.md', 'ja', 'md'], ['README.en.md', 'en', 'md']];
    const 戻り = /University at Buffalo|Applied Ontology|応用オントロジー|When a doctorate is awarded/;
    const 落ち = [];
    面.forEach(([f, l, k]) => {
      const h = read(f);
      let 数 = -1;
      if (k === 'td') {
        const i = h.indexOf('<table class="aims-table">'), j = i < 0 ? -1 : h.indexOf('</table>', i);
        数 = i < 0 || j < 0 ? -1 : (h.slice(i, j).match(/<tr><td>/g) || []).length;
        行[l].forEach(([文, 時]) => { if (h.indexOf('<td>' + 文 + '</td><td>' + 時 + '</td>') < 0) 落ち.push(f + ' に目標の行「' + 文.slice(0, 12) + '」'); });
      } else {
        const 見 = l === 'ja' ? '| 目標 | 達成とする時 | 状態 |' : '| Aim | Achieved when | Status |';
        const i = h.indexOf(見);
        if (i >= 0) { const ls = h.slice(i).split('\n'); 数 = 0; for (let k2 = 2; k2 < ls.length && ls[k2].startsWith('|'); k2++) 数++; }
        行[l].forEach(([文, 時]) => { if (h.indexOf('| ' + 文 + ' | ' + 時 + ' |') < 0) 落ち.push(f + ' に目標の行「' + 文.slice(0, 12) + '」'); });
      }
      if (数 !== 3) 落ち.push(f + ' の目標の行が ' + 数);
      if (戻り.test(h)) 落ち.push(f + ' に博士号の目標');
    });
    const 死後 = [['notes/afterlife.html', '2026-12-14 に、博士号の目標を外した。'],
                  ['notes/afterlife.en.html', 'On 2026-12-14 the aim of a doctorate was dropped.']];
    死後.forEach(([f, w]) => {
      const h = read(f);
      if (h.indexOf(w) < 0) 落ち.push(f + ' に外した日');
      if (/University at Buffalo|応用オントロジー|Applied Ontology/.test(h)) 落ち.push(f + ' に目標の博士号');
      if (h.indexOf('博士（学術）') >= 0) 落ち.push(f + ' に「博士（学術）」');
    });
    ok('目標の表が経営学修士・経営学博士（DBA）・個人事業主の三行で七つの面にあり、外した博士課程の目標が無く、死後の頁も外したと書く',
       落ち.length === 0, 落ち.length ? 落ち.join(' / ') : (面.length + ' 面 × 三行、死後の頁 ' + 死後.length + ' 言語'));
  }

  /* **「まだ一件もない」は、頁の中だけで完結してしまう。**現状評価の表に同じ
   * 二つの軸を置いて、そちらの数と突き合わせる。**片側だけが増えれば落ちる。**
   * 一件でも出たときに、頁の側を直し忘れる形を止める。 */
  {
    const A = read('docs/self-assessment.md');
    const 軸 = (名) => {
      const re = new RegExp('^\\| ' + 名 + ' \\|[^|]*\\| \\*\\*(\\d+) 件\\*\\*', 'm');
      const m = re.exec(A);
      return m ? Number(m[1]) : null;
    };
    const 発表 = 軸('学会での発表');
    const 賞 = 軸('受賞');
    ok('現状評価の表の学会と受賞が、頁の「まだ一件もない」と合う',
       発表 === 0 && 賞 === 0 && ja.indexOf('どちらもまだ一件もありません') >= 0,
       '表 ' + (発表 === null ? '軸が無い' : 発表) + ' / '
       + (賞 === null ? '軸が無い' : 賞) + '　頁の断り '
       + (ja.indexOf('どちらもまだ一件もありません') >= 0 ? 'あり' : '無い'));
  }

  /* **「学部一年時の実績」は、時が経つほど大きく読める。**学年が上がっても
   * 同じ量のままなら、書いた側が黙って得をする。**だから量のほうを機械で数える。**
   * 修了証も同じ段に入れている。**八件という数は、cv.html から数え直す。**（2026-12-01 に EPFLx の線形代数を足して七件から八件にした） */
  {
    const 一年 = {
      'index.html': ['edX と東北大学 MOOC の修了証も、学部一年の前半で得ています',
                     'そして、次の四つは学部一年時の実績です',
                     'Sophaxis と deposit-check は、学部二年次に始めたものです',
                     '日付そのものは突き合わせていません', '在籍の開始日も、ここには書きません'],
      'index.en.html': ['finished in the first half of the first undergraduate year',
                        'these four are the work of that first undergraduate year',
                        'Sophaxis and deposit-check were begun in the second undergraduate year',
                        'The dates themselves have been checked against nothing',
                        'The enrolment date is not printed here either'],
      'index.de.html': ['in der ersten Hälfte des ersten Studienjahres abgeschlossen',
                        'Und diese vier sind die Arbeit dieses ersten Studienjahres',
                        'Sophaxis und deposit-check wurden im zweiten Studienjahr begonnen',
                        'Die Daten selbst sind mit nichts abgeglichen',
                        'Das Datum der Einschreibung steht hier ebenfalls nicht'],
      'index.fr.html': ['achevées dans la première moitié de la première année de licence',
                        'ces quatre-là sont le travail de cette première année',
                        'Sophaxis et deposit-check ont été commencés en deuxième année de licence',
                        'Les dates elles-mêmes n’ont été confrontées à rien',
                        'La date d’inscription n’est pas imprimée ici non plus'],
      'index.it.html': ['conclusi nella prima metà del primo anno del corso di laurea',
                        'questi quattro sono il lavoro di quel primo anno',
                        'Sophaxis e deposit-check sono stati avviati nel secondo anno',
                        'Le date stesse non sono state confrontate con nulla',
                        'Anche la data di immatricolazione non è stampata qui'],
      'README.md': ['edX と東北大学 MOOC の修了証も、学部一年の前半で得ています',
                    'そして、次の四つは学部一年時の実績です',
                    'Sophaxis と deposit-check は、学部二年次に始めたものです',
                    '日付そのものは突き合わせていません', '在籍の開始日も、ここには書きません'],
      'README.en.md': ['finished in the first half of the first undergraduate year',
                       'these four are the work of that first undergraduate year',
                       'Sophaxis and deposit-check were begun in the second undergraduate year',
                       'The dates themselves have been checked against nothing',
                       'The enrolment date is not printed here either'],
    };
    const 落ち = [];
    Object.keys(一年).forEach((f) => {
      const h = read(f);
      一年[f].forEach((w) => { if (h.indexOf(w) < 0) 落ち.push(f + ' に「' + w + '」'); });
    });
    ok('学部一年時の実績だという宣言が、確かめていない分ごと七つの面にある',
       落ち.length === 0, 落ち.length ? 落ち.join(' / ') : '五言語と README 二つ');

    /* **「全部が学部一年時」とは書かない。**Sophaxis（最初のコミット 2026-10-30）と deposit-check
     * （2026-11-02）は学部二年次に始めた。同じ面がその二つも紹介しているので、「全部」は偽になる。
     * 2026-11-11 に、一年時の実績を並べた四つに限り、二つを学部二年次と名指す形に直した。 */
    const 全部 = /ここに並べたものは全部、学部一年時|everything set out here is the work|alles, was hier aufgeführt ist, ist die Arbeit|tout ce qui est présenté ici est le travail|tutto ciò che è esposto qui è il lavoro/;
    const 残る = Object.keys(一年).filter((f) => 全部.test(read(f)));
    ok('学部二年次に始めたものを紹介する面で、「全部が学部一年時」と書いていない', 残る.length === 0,
       残る.length ? 残る.join(', ') : '七つの面とも');

    /* **学部二年次の公開は、一年時の数に入れない。**「30歳魔法使い」（2026-10-03 公開）は
     * 独身論の続きとして学部二年次に置いた（利用者の決め、2026-11-11）。目録の始めた時期が
     * 学部二年次の作品は、篇からも Zenodo の件数からも引く。目録が唯一の出どころである。 */
    const 目録 = JSON.parse(read('catalog.json'));
    const 二年DOI = 目録.works.filter((w) => w.begun && w.begun.period === 'second')
      .map((w) => w.doi).filter(Boolean);
    /* 学部一年次の成果の続き（決めごと 15 が許すもの）も、書いたのは学部二年次である。目録の始めた時期は
     * 続きの先のリポジトリの日付を出すので、一年次の側に入る。**八篇の数え直しからは引く。**
     * 2026-11-24 に、独身論の続き（SSRN）を Zenodo に無い本文の表に足した。引かなければ九篇に数える。 */
    const 続きDOI = 目録.works.filter((w) => w.begun && w.begun.period === 'first'
      && /^学部一年次の成果（.*）の続き$/.test(w.begun.ja || '')).map((w) => w.doi).filter(Boolean);
    /* **並べた四つの数を、それぞれの出どころから数え直す。**篇は論文の頁、
     * DOI は doi-index.md の表、リポジトリは joss.md の表、修了証は cv.html である。
     * **一つ増えて散文が据え置きになる形を止める。** */
    const di = read('docs/doi-index.md');
    /* 論文の頁を持つ篇に、Zenodo に無い本文の表の行を足す。頁はまだ無いが、プレプリントではある。 */
    const 無い節 = di.slice(di.indexOf('### Zenodo に無い本文'), di.indexOf('## 削除した所在'));
    /* 論文の頁をまだ作っていない Zenodo の本文も、プレプリントとして数える。 */
    const 頁なし節 = di.slice(di.indexOf('### 論文の頁をまだ作っていない本文'), di.indexOf('## 削除した所在'));
    const 篇 = fs.readdirSync(path.join(ROOT, 'papers'))
      .filter((x) => x.endsWith('.html') && !x.endsWith('.en.html')).length
      + (無い節.match(/^\| (?!論文 \|)[^-|][^|]* \| SSRN `[^\n]*/gm) || [])
        .filter((l) => !二年DOI.concat(続きDOI).some((d) => l.indexOf(d) >= 0)).length
      + (頁なし節.match(/^\| (?!論文 \|)[^-|][^|]* \| `10\.5281\/zenodo\.\d+` \|/gm) || [])
        .filter((l) => !二年DOI.some((d) => l.indexOf(d) >= 0)).length;
    const 自身 = di.slice(di.indexOf('## 著者自身の Zenodo DOI'), di.indexOf('## 一括置換してはいけない二つ'));
    const DOI = (自身.match(/^\| \d+ \| `10\.5281\/zenodo\.\d+` \|/gm) || [])
      .filter((l) => !二年DOI.some((d) => l.indexOf(d) >= 0)).length;
    const jo = read('docs/joss.md');
    const 十 = jo.slice(jo.indexOf('## 十の状態'), jo.indexOf('## 門 1'));
    const リポジトリ = (十.match(/^\| [a-z][a-z0-9-]* \| /gm) || []).length;
    const 修了証 = new Set((read('cv.html')
      .match(/https:\/\/(?:courses\.edx\.org\/certificates|www\.openbadge-global\.com)\/[^"]+/g) || [])).size;
    const ずれ = [];
    if (篇 !== 8) ずれ.push('篇 ' + 篇);
    if (DOI !== 15) ずれ.push('Zenodo の DOI ' + DOI);
    if (!二年DOI.includes('10.5281/zenodo.23114131')) ずれ.push('「30歳魔法使い」を目録が学部二年次としていない');
    if (リポジトリ !== 10) ずれ.push('リポジトリ ' + リポジトリ);
    if (修了証 !== 8) ずれ.push('修了証 ' + 修了証);
    const 散文 = ja.indexOf('八篇のプレプリント、Zenodo の 15 件、十のリポジトリ、修了証とオープンバッジの八件') >= 0;
    /* 五言語とも、同じ数と、二年次に置いた一篇の断りを書く。 */
    const 五言語 = {
      'index.html': ['八篇のプレプリント、Zenodo の 15 件', '「30歳魔法使い」都市伝説の構造分析（2026-10-03 公開）は、学部二年次のものです'],
      'index.en.html': ['Eight preprints, 15 Zenodo DOIs', 'belongs to the second undergraduate year'],
      'index.de.html': ['Acht Preprints, 15 Zenodo-DOIs', 'gehört zum zweiten Studienjahr'],
      'index.fr.html': ['Huit préprints, 15 DOI Zenodo', 'relève de la deuxième année de licence'],
      'index.it.html': ['Otto preprint, 15 DOI Zenodo', 'appartiene al secondo anno del corso di laurea'],
      'README.md': ['八篇のプレプリント、Zenodo の 15 件', '学部二年次のものです。独身論の続き'],
      'README.en.md': ['Eight preprints, 15 Zenodo DOIs', 'It continues the celibacy essay'],
      /* 現状評価は全部を含む 16 件を置く。一年時の 15 件がどちらの数かを、同じ欄で言い分ける。 */
      'docs/self-assessment.md': ['「Zenodo の 15 件」は、この一篇を除いた数'],
      /* 2026-11-18（決めごと 5）。開示の頁の内訳の表も、同じ数え直しの数を書く。 */
      'docs/submission-disclosure.md': ['| Zenodo の DOI | 15 件 | `doi-index.md` の表 |', '| 修了証とオープンバッジ | 8 件 | `cv.html` の検証リンク |'],
    };
    Object.entries(五言語).forEach(([f, xs]) => xs.forEach((x) => { if (read(f).indexOf(x) < 0) ずれ.push(f + ' に「' + x.slice(0, 20) + '」が無い'); }));
    /* 「次の四つ」は、すぐ後ろに並べた項目の数である。**語で書いた数も数える。**（決めごと 5） */
    const 並び = {
      'index.html': ['次の四つ', '八篇のプレプリント、Zenodo の 15 件、十のリポジトリ、修了証とオープンバッジの八件。', '、'],
      'index.en.html': ['these four', 'Eight preprints, 15 Zenodo DOIs, ten repositories, eight certificates and open badges.', ', '],
    };
    const 四ずれ = Object.keys(並び).filter((f) => {
      const [語, 列, 区切り] = 並び[f];
      const h = read(f);
      const n = 列.replace(/\.$|。$/, '').split(区切り).length;
      return h.indexOf(語) < 0 || h.indexOf(列) < 0 || n !== 4;
    });
    ok('「次の四つ」が、すぐ後ろに並べた項目の数と合う', 四ずれ.length === 0, 四ずれ.join(', ') || '日英とも 4');
    ok('学部一年時の実績として並べた四つの数が、数え直したものと合う',
       ずれ.length === 0 && 散文,
       ずれ.length ? ずれ.join(', ') : (散文 ? '8 / 15 / 10 / 8（二年次の一篇を除く）' : '散文の並びが無い'));
  }

  /* **暫定の IQ は、数と一緒に条件と断りを置く。**数だけが残ると、監督付きの検査の結果に読める。
   * 置き場は来歴と暮らしの頁（日英）である。2026-11-11 に README の冒頭から移した（利用者の決め）。
   * README の冒頭には研究と運営だけを置く。サイトの自己紹介にも置かない。
   * 数そのものは外から確かめられない。確かめられないことも、断りの側に書いてある。 */
  {
    const 面 = {
      'docs/personal.md': ['暫定の IQ は 110 です。', '2025-12-30', '123test', 'Culture Fair', '臨床の知能検査ではありません', 'どの尺度の数かは証明書に書いてありません', '名前の欄は伏せています', '2026-11-11 にこの頁へ移しました'],
      'docs/personal.en.md': ['My provisional IQ is 110.', '2025-12-30', '123test', 'Culture Fair', 'not a clinical intelligence assessment', 'does not say which scale it uses', 'name field masked', 'On 2026-11-11 the paragraph on the provisional IQ'],
    };
    const 欠け = [];
    for (const [f, xs] of Object.entries(面)) {
      const t = read(f);
      xs.filter((x) => t.indexOf(x) < 0).forEach((x) => 欠け.push(f + ': ' + x));
      const n = (t.match(/IQ (?:は |is )\d+/g) || []).map((m) => m.replace(/\D/g, ''));
      if (n.length !== 1 || n[0] !== '110') 欠け.push(f + ': 数 ' + (n.join(',') || '無し'));
    }
    const 残り = ['README.md', 'README.en.md', 'index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html']
      .filter((f) => /\b(?:IQ|QI)\b(?! は、\[来歴| are now on the page)/.test(read(f).replace(/暫定の IQ は、\[来歴と暮らし\]/, '').replace(/my provisional IQ are now on the page/, '')));
    if (残り.length) 欠け.push('README かサイトの頁に残っている: ' + 残り.join(', '));
    if (read('README.md').indexOf('暫定の IQ は、[来歴と暮らし](docs/personal.md)の頁に移しました') < 0) 欠け.push('README.md に移した先が無い');
    if (read('README.en.md').indexOf('my provisional IQ are now on the page [Background and daily life](docs/personal.en.md)') < 0) 欠け.push('README.en.md に移した先が無い');
    ok('暫定の IQ が、同じ数・日付・断りで来歴と暮らしの頁（日英）にあり、README とサイトの自己紹介には無い', 欠け.length === 0, 欠け.length ? 欠け.join(' / ') : '来歴の頁二つ');
  }

  /* **README の冒頭に三行の要約を置く。**長い README の入口を短くする（2026-11-11）。
   * 札のすぐ下に、見出しと三行だけ。四行にも二行にもしない。 */
  {
    const 要約 = (f, h) => {
      const t = read(f);
      const i = t.indexOf(h);
      if (i < 0) return -1;
      const rest = t.slice(i + h.length).replace(/^\n+/, '');
      return (rest.split('\n\n')[0].match(/^\d\. .+$/gm) || []).length;
    };
    const n1 = 要約('README.md', '#### 三行の要約'), n2 = 要約('README.en.md', '#### In three lines');
    ok('README（日英）の冒頭に、三行の要約がある', n1 === 3 && n2 === 3, '日 ' + n1 + ' / 英 ' + n2);
  }

  /* **頁の宣言と、現状評価の表を離さない。**実績の時期を片方にだけ書くと、
   * どちらが古いのか分からなくなる。**同じ語で両方に置く。** */
  {
    const A = read('docs/self-assessment.md');
    const 行 = /^\| 実績の時期 \|[^|]*\| ([^|]*) \|/m.exec(A);
    ok('現状評価の表に、実績の時期の軸がある',
       行 !== null && 行[1].indexOf('学部一年') >= 0
       && ja.indexOf('学部一年時の実績です') >= 0,
       行 === null ? '軸が無い' : 行[1].trim());
  }

  /* **数え方の決めは、置いた面の数だけ固める。**論文の枠に入れるものを限ると決めても、
   * 一つの面から消えれば、そこでは何でも論文として並べてよいように読める。
   * 入口の五言語、README 二つ、それに記録の三つで同じ決めを見る。 */
  {
    const 枠 = {
      'index.html': ['載ったものをどの枠で数えるかも決めてあります',
                     'ほかは全部、ワーキングペーパー・プレプリント・MISC として扱います',
                     'いま論文の枠に入るものは一つもありません',
                     'その枠に入れる下限は、SSRN・PhilPapers・arXiv・Hexagon のどれかに載っていることです',
                     'Zenodo にしか無いものは、どちらの枠にも入れません'],
      'index.en.html': ['How published work is counted is fixed as well',
                        'Everything else is treated as a working paper, a preprint, or MISC',
                        'Nothing qualifies at present',
                        'The floor for that is appearing on SSRN, PhilPapers, arXiv, or Hexagon',
                        'Work that exists only on Zenodo goes into neither section'],
      'index.de.html': ['Auch die Einordnung ist festgelegt',
                        'Alles andere gilt als Working Paper, Preprint oder MISC',
                        'Derzeit erfüllt nichts diese Bedingung',
                        'Die Untergrenze dafür ist ein Eintrag bei SSRN, PhilPapers, arXiv oder Hexagon',
                        'Was nur auf Zenodo liegt, kommt in keine der beiden Rubriken'],
      'index.fr.html': ['Le classement est fixé lui aussi',
                        'Tout le reste est traité comme document de travail, préprint ou MISC',
                        'Rien n’y entre pour l’instant',
                        'Le seuil pour cela est d’être présent sur SSRN, PhilPapers, arXiv ou Hexagon',
                        'Ce qui n’existe que sur Zenodo n’entre dans aucune des deux rubriques'],
      'index.it.html': ['È stabilita anche la classificazione',
                        'Tutto il resto è trattato come working paper, preprint o MISC',
                        'Al momento nulla vi rientra',
                        'La soglia per questo è la presenza su SSRN, PhilPapers, arXiv o Hexagon',
                        'Ciò che esiste solo su Zenodo non entra in nessuna delle due sezioni'],
      'README.md': ['載ったものをどの枠で数えるかも決めてあります',
                    'ほかは全部、ワーキングペーパー・プレプリント・MISC として扱います',
                    'いま論文の枠に入るものは一つもありません',
                    'Zenodo にしか無いものは、どちらの枠にも入れません'],
      'README.en.md': ['How published work is counted is fixed as well',
                       'Everything else is treated as a working paper, a preprint, or MISC',
                       'Nothing qualifies at present',
                       'Work that exists only on Zenodo goes into neither section'],
      'docs/submission-disclosure.md': ['### 論文の枠に入れるもの',
                                        '**ほかは全部、ワーキングペーパー・プレプリント・MISC として扱います**',
                                        '**出す先の決め（決めごと 14）は変えません**',
                                        '**Q1 をどの指標で判定するかは、まだ決めていません**',
                                        '### 論文以外の枠の下限',
                                        '**Zenodo にしか無いものは、どちらの枠にも入れません**',
                                        '**引用に使う正の DOI が Zenodo であることは変わりません**'],
      'docs/self-assessment.md': ['| 論文の枠 | 著者の決め（2026-09-26） |',
                                  '| 論文以外の枠 | 著者の決め（2026-09-26） |'],
      'docs/canonical-sources.md': ['**researchmap と HAL の論文の枠に入れるものは限っています**',
                                    '**Zenodo にしか無いものは、業績の枠に入れません**'],
    };
    const 落ち = [];
    Object.keys(枠).forEach((f) => {
      const h = read(f);
      枠[f].forEach((w) => { if (h.indexOf(w) < 0) 落ち.push(f + ' に「' + w + '」'); });
    });
    ok('論文の枠に入れるものを限る決めが、十の面にある', 落ち.length === 0,
       落ち.length ? 落ち.join(' / ') : '五言語・README 二つ・記録三つ');

    /* **「一つも無い」は、現状評価の表と合わせる。**査読を通った論文が 0 篇で学位も無いなら、
     * 論文の枠は 0 件でしかありえない。頁の断りと表の行が食い違えば落ちる。 */
    const A = read('docs/self-assessment.md');
    const 査読 = /^\| 査読を通った論文 \|[^|]*\| \*\*(\d+) 篇\*\*/m.exec(A);
    const 学位なし = /^\| 学位 \| 大学 \| \*\*なし\*\*/m.test(A);
    const 枠行 = /^\| 論文の枠 \|[^|]*\| \*\*(\d+) 件\*\*/m.exec(A);
    const 頁は空 = ja.indexOf('いま論文の枠に入るものは一つもありません') >= 0;
    const 表は空 = 枠行 !== null && Number(枠行[1]) === 0;
    const 空のはず = 査読 !== null && Number(査読[1]) === 0 && 学位なし;
    ok('論文の枠が空だという断りが、現状評価の表と合う',
       枠行 !== null && 頁は空 === 表は空 && (!空のはず || 表は空),
       '表 ' + (枠行 ? 枠行[1] + ' 件' : '行が無い') + '　頁の断り ' + (頁は空 ? 'あり' : '無い')
       + '　査読 ' + (査読 ? 査読[1] + ' 篇' : '取れない') + '・学位 ' + (学位なし ? 'なし' : 'あり'));
  }

  /* **論文以外の枠の件数は、置き場の表から数え直す。**下限は SSRN・PhilPapers・arXiv・Hexagon の
   * どれかに載っていることで、Zenodo だけのものは数えない（Hexagon は 2026-12-23 に利用者が足した）。
   * doi-index.md の「別の所在」の表で、SSRN か PhilArchive（PhilPapers の側の置き場）か arXiv か Hexagon を持つ行を数え、現状評価の行と合わせる。
   * **置き場が一つ消えれば、表から消えて数が動く。**散文の数だけが据え置きになる形を止める。 */
  {
    const di = read('docs/doi-index.md');
    const i = di.indexOf('## 別の所在にある同一本文');
    const j = di.indexOf('## 削除した所在');
    const 表 = (i >= 0 && j > i) ? di.slice(i, j) : '';
    const 行 = 表.split('\n').filter((l) => /^\| [^-|]/.test(l) && l.indexOf('`10.5281/zenodo.') >= 0);
    /* **Zenodo に無い本文も数える。**正の列が無いので、所在は二列目にある。
     * Zenodo を持たないことは、下限（SSRN・PhilPapers・arXiv・Hexagon）の外に出る理由にならない。 */
    const k = 表.indexOf('### Zenodo に無い本文');
    const 無い = (k >= 0 ? 表.slice(k) : '').split('\n')
      .filter((l) => /^\| [^-|]/.test(l) && l.indexOf('| 論文 |') !== 0);
    const 数 = 行.filter((l) => /SSRN `|PhilArchive `|arXiv `|Hexagon `/.test(l.split('|')[3] || '')).length
      + 無い.filter((l) => /SSRN `|PhilArchive `|arXiv `|Hexagon `/.test(l.split('|')[2] || '')).length;
    const m = /^\| 論文以外の枠 \|[^|]*\| \*\*(\d+) 件\*\*/m.exec(read('docs/self-assessment.md'));
    ok('論文以外の枠の件数が、置き場の表から数え直したものと合う',
       m !== null && 行.length > 0 && Number(m[1]) === 数,
       '表から ' + 数 + ' 件 / 現状評価 ' + (m ? m[1] + ' 件' : '行が無い'));
  }

  /* **作品の枠の件数は、canonical-sources.md の表から数え直す。**2026-12-23 に利用者が決めた。
   * 作品に入るのは、リポジトリの登録簿に載った自作運営サイト・Palomar の登録・Lean Pool への取り込み・
   * aiXiv.science の稿だけ。表の行ごとに、種類が四つのどれかで、所在がその種類の識別子の形をしているかを見る。
   * 種類の外のものが表に入るか、表と現状評価の件数がずれれば落ちる。 */
  {
    const 形 = {
      '登録簿に載った自作運営サイト': /ROAR `\d+`|FAIRsharing `\d+`/,
      'Palomar': /`PALOMAR-\d{4}-\d{2}-\d{2}-\d{6}`/,
      'Lean Pool': /`LeanPool\/[A-Za-z0-9]+`/,
      'aiXiv.science': /`aixiv\.\d{6}\.\d{6}`/,
    };
    const 作品を数える = (cs, sa) => {
      const i = cs.indexOf('**作品の枠に入れるものも限っています**');
      const j = i >= 0 ? cs.indexOf('\n\n', cs.indexOf('| --- |', i)) : -1;
      const 行 = (i >= 0 && j > i) ? cs.slice(i, j).split('\n').filter((l) => /^\| [^-|]/.test(l) && l.indexOf('| 作品 |') !== 0) : [];
      const 外れ = 行.filter((l) => { const c = l.split('|').map((x) => x.trim()); return !(形[c[2]] && 形[c[2]].test(c[3])); });
      const m = /^\| 作品の枠 \|[^|]*\| \*\*(\d+) 件\*\*/m.exec(sa);
      return { 行: 行.length, 外れ: 外れ.length, 名乗り: m ? Number(m[1]) : null };
    };
    const cs = read('docs/canonical-sources.md'), sa = read('docs/self-assessment.md');
    const r = 作品を数える(cs, sa);
    /* **壊して確かめる。**種類の外の行（Zenodo）を足す、件数を一つずらす、の二つが落ちること。 */
    const 足す = 作品を数える(cs.replace('| Sophaxis |', '| ある稿 | Zenodo | `10.5281/zenodo.1` |\n| Sophaxis |'), sa);
    const ずらす = 作品を数える(cs, sa.replace('| **' + r.名乗り + ' 件**。リポジトリの登録簿', '| **' + (r.名乗り + 1) + ' 件**。リポジトリの登録簿'));
    const 通る = (x) => x.行 > 0 && x.外れ === 0 && x.名乗り === x.行;
    ok('作品の枠の件数が、表から数え直したものと合い、表の行がどれも決めた四つの種類で、壊した二通りが落ちる',
       通る(r) && !通る(足す) && !通る(ずらす),
       '表 ' + r.行 + ' 件（外れ ' + r.外れ + '）/ 現状評価 ' + r.名乗り + ' 件 / 壊した二通り ' + (!通る(足す) && !通る(ずらす) ? '落ちた' : '落ちない'));
  }

  /* **肩書きを名乗らない。一学部生とだけ書く。**2026-09-26 に仮の肩書きを使うと決めたが、
   * 2026-11-11 に外した（決めごと 6）。仮の肩書きの文が一つの面にでも残れば落とす。
   * 博士号の目標（取得したのちの活動）は、2026-12-14 に利用者が外した。目標の中にも、肩書きの語は残っていない。 */
  {
    const 一学部生 = {
      'index.html': '<b>肩書きは名乗っていません。</b>一学部生です。',
      'index.en.html': '<b>No title is claimed.</b> The author is an undergraduate.',
      'index.de.html': '<b>Ein Titel wird nicht beansprucht.</b> Der Autor ist Bachelorstudent.',
      'index.fr.html': '<b>Aucun titre n’est revendiqué.</b> L’auteur est étudiant de premier cycle.',
      'index.it.html': '<b>Non si rivendica alcun titolo.</b> L’autore è uno studente universitario.',
      'README.md': '肩書きは名乗っていません。一学部生です。',
      'README.en.md': 'No title is claimed. The author is an undergraduate.',
      'cv.html': '本人は一学部生です。肩書きは名乗っていません。',
      'docs/self-assessment.md': '肩書きは名乗っていません。一学部生です（2026-11-11 に仮の肩書きを外した',
    };
    const 仮 = /仮の肩書き[^。]*実際には一学部生|provisional title used for clarity|vorläufiger Titel|titre provisoire|titolo provvisorio/;
    const 落ち = Object.keys(一学部生).filter((f) => read(f).indexOf(一学部生[f]) < 0 || 仮.test(read(f)));
    ok('肩書きを名乗らず、一学部生とだけ九つの面に書き、仮の肩書きの文がどこにも無い', 落ち.length === 0,
       落ち.length ? 落ち.join(', ') : '五言語・README 二つ・CV・現状評価');
  }

  ok('三篇の道具は特定できないと、同じ段に書いてある',
     ja.indexOf('哲学三篇の英訳に何を使ったかは特定できません') >= 0
     && ja.indexOf('道具の名前を一つに絞れないのは、哲学三篇の英訳だけです') >= 0);
  ok('英語版も同じ二つを書いてある',
     en.indexOf('This site itself is built with Claude, by Anthropic') >= 0
     && en.indexOf('cannot be identified') >= 0
     && en.indexOf('The English translation of the three philosophy papers is the only place where the tool cannot be pinned to a single name') >= 0
     && en.indexOf('On the Trinity-Infinity side it can be identified') >= 0);
  ok('GitHub のプロフィールにも同じ二つがある',
     rj.indexOf('この場所そのものは、Anthropic の Claude を使って作っています') >= 0
     && rj.indexOf('哲学三篇の英訳に何を使ったかは特定できません') >= 0);

  /* 外部の点検の引用に、第三者の氏名が残っていないこと。 */
  const ev = read('docs/external-evaluations.md');
  ok('外部の点検の引用で、第三者の氏名を伏せてある',
     ev.indexOf('〔氏名を伏せた一名〕') >= 0 && ev.indexOf('小島') < 0);

  /* **タグが文字のまま出ていないこと。**build.js が esc() を掛ける欄に
   * 記法を書くと、<b> や <a href=…> がそのまま紙面に出る。実際に出ていた。
   * 見出しの下の一文が壊れ、登録簿へのリンクも死んでいた。 */
  ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html']
    .forEach((f) => {
      const h = read(f);
      ok(f + ' に記法が文字のまま出ていない',
         h.indexOf('&lt;b&gt;') < 0 && h.indexOf('&lt;a href') < 0
         && h.indexOf('&lt;/b&gt;') < 0);
    });

  /* **下書き。**まだ公開していないものが、公開したものの顔をしないこと。
   *
   * ここに書いた外の数は、どれも原典を読んでいない。**当たったことにして
   * 進まないように、等級の一行を消せなくする。** */
  {
    const d = read('drafts/undisclosable-disclosure.md');
    ok('下書きが、下書きだと名乗っている',
       d.indexOf('**下書き**。まだ公開していません。') >= 0);
    ok('下書きの外の数が、原典未読だと書いてある',
       d.indexOf('いずれも原典を読んでいない') >= 0
       && d.indexOf('検索で確認（原典未読）') >= 0);
    ok('出す前に原典に当たると書いてある',
       d.indexOf('出すときは原典に当たります。') >= 0);

    /* **事例が一件しかないことを、隠さない。** */
    ok('事例が一件であることを書いてある',
       d.indexOf('**事例が一件しかありません**。') >= 0);

    /* **名指しで非難しない。**法的な線であり、記録の線でもある。 */
    ok('名指しで開示を怠ったと書かないと断ってある',
       d.indexOf('「開示を怠った」と書くことはしません') >= 0);

    /* **この文書自身への跳ね返りを書いてある。** */
    ok('下書き自身の言語モデル利用を開示してある',
       d.indexOf('この下書きは Claude Code（Anthropic）を使って書いています') >= 0);
  }

  /* **OLH の哲学の誌。**散文が「三つある」と名乗る。**表の行と突き合わせる。**
   *
   * ここは誤りを取り消した節である。「哲学の出し先が無い」と書いていた。
   * **取り消しの一行が消えたら落とす** —— 誤りを消したことになる。 */
  {
    const sd = read('docs/submission-disclosure.md');
    const i = sd.indexOf('### Open Library of Humanities');
    const j = sd.indexOf('### 旗艦誌には出せない');
    const 節 = (i >= 0 && j > i) ? sd.slice(i, j) : '';
    ok('submission-disclosure.md に OLH の節がある', 節.length > 0);

    const k = 節.indexOf('| 誌 | 由来 | 等級 |');
    const 行 = k >= 0
      ? 節.slice(k).split('\n').slice(2)
          .filter((l) => l.indexOf('| ') === 0 && !/^\| *-/.test(l))
      : [];
    const 漢OLH = ['零', '一', '二', '三', '四', '五'][行.length] || '?';
    ok('OLH の哲学の誌の数が、散文と表で合う（' + 行.length + ' 誌）',
       節.indexOf('哲学の誌が' + 漢OLH + 'つある') >= 0,
       '表は ' + 行.length + ' 行');
    ['Political Philosophy', 'Free & Equal', 'Philosophical Logic']
      .forEach((n) => {
        ok('OLH の表に ' + n + ' がある', 行.some((l) => l.indexOf(n) >= 0));
      });

    /* **誤りを取り消した一行を消さない。** */
    ok('哲学の出し先が無いと書いたことを、取り消してある',
       節.indexOf('**「Janeway と OLH に哲学の出し先が無い」は誤りでした**') >= 0);

    /* **旗艦誌に出せないことを書いてある。** */
    ok('旗艦誌が一般投稿を受け付けないと書いてある',
       sd.indexOf('no longer accepts general submissions') >= 0
       && sd.indexOf('### 旗艦誌には出せない') >= 0);

    /* **格の数字が三誌に無いこと。**旧誌の数字を新誌に移さない。 */
    ok('三誌の格の数字が無いと書いてある',
       sd.indexOf('### 格の数字は、三誌のいずれにも無い') >= 0);
    ok('旧誌の数字を新誌の格に使わないと書いてある',
       sd.indexOf('**旧誌の数字を新誌の格として使いません**') >= 0);

    /* **条件 4 と決めごと 14 が噛み合わないことを、書いたまま残す。** */
    ok('条件 4 と決めごと 14 の噛み合わなさを書いてある',
       sd.indexOf('### 条件 4 が、決めごと 14 と噛み合わない') >= 0
       && sd.indexOf('「数字を見る」から「数字があるかを見る」に読み替えます') >= 0);

    /* **②が未確認のまま止めてあること。**満たしたことにしない。 */
    ok('Free & Equal の条件②が未確認だと書いてある',
       sd.indexOf('**②で止まっています**') >= 0
       && sd.indexOf('**「たぶん通る」で押しません**') >= 0);
  }

  /* **出す先の条件の数を、実際に並んでいる数と突き合わせる。**
   * 条件は落ちるたびに増える。散文の数を直し忘れると、少なく名乗ることになる。 */
  {
    const sd = read('docs/submission-disclosure.md');
    const i = sd.indexOf('## 出す先の条件');
    const j = sd.indexOf('### いま分かっている候補');
    const 節 = (i >= 0 && j > i) ? sd.slice(i, j) : '';
    /* **太字に依らせない**（書き方 5）。箇条の頭だけを数える。 */
    const n = (節.match(/^\d+\. /gm) || []).length;
    const 漢 = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][n] || '?';
    ok('出す先の条件の数が、散文と実際で合う（' + n + ' つ）',
       節.indexOf(漢 + 'つ全部を満たす場にだけ出します。') >= 0);
  }

  /* **出した先の表から、通った置き場を落とさない。**PhilArchive の三篇が、入口の頁と
   * 現状評価には載っているのに、この表からだけ抜けていた（2026-09-30、利用者の指摘）。
   * 所在の表（doi-index.md）にある SSRN の DOI と PhilArchive の記号を、表の行と突き合わせる。 */
  {
    const i = ev.indexOf('## 出した先');
    /* 節の最初の表だけを取る。| で始まる行が切れたところで終わる。 */
    const 節 = i >= 0 ? ev.slice(i).split('\n') : [];
    const 始 = 節.findIndex((l) => /^\|/.test(l));
    const 行 = [];
    for (let k = 始; 始 >= 0 && k < 節.length && /^\|/.test(節[k]); k++) 行.push(節[k]);
    const 本体 = 行.join('\n');
    const di = read('docs/doi-index.md');
    const 番号 = [...new Set([...di.matchAll(/SSRN `(10\.2139\/ssrn\.\d+)`|PhilArchive `([A-Z]+(?:-\d+)?)`/g)]
      .map((m) => m[1] || m[2]))];
    const 欠け = 番号.filter((x) => 本体.indexOf('`' + x + '`') < 0);
    ok('所在の表の SSRN と PhilArchive の番号が、出した先の表にすべてある（' + 番号.length + ' 件）',
       番号.length > 0 && 欠け.length === 0, 欠け.join(', '));
  }

  /* **PhilArchive の収録の数も、所在の一覧から数え直す。**門を通ったかは証言だが、
   * 載っている数は記号の数で決まる。四篇目を足したときに、欄が 3 のまま残りかけた。
   * 2026-12-07 から、記号に `-3` のような番号の付くもの（NEMTVO-3）がある。記号の形をそれに合わせて拾う。 */
  {
    const di = read('docs/doi-index.md');
    const 節 = di.slice(di.indexOf('## 別の所在にある同一本文'), di.indexOf('## 削除した所在'));
    const 記号 = new Set([...節.matchAll(/PhilArchive `([A-Z]+(?:-\d+)?)`/g)].map((m) => m[1]));
    const m = /^\| PhilArchive の収録 \|[^|]*\| \*\*(\d+) 収録 /m.exec(read('docs/self-assessment.md'));
    ok('PhilArchive の収録の数が、所在の一覧の記号の数と合う（' + 記号.size + ' 件）',
       m !== null && Number(m[1]) === 記号.size, m ? ('名乗り ' + m[1]) : '欄が無い');
  }

  /* MERLOT の番号は、表の欄と URL の二か所に出る。**片方だけ直すとずれる。** */
  const 番 = /viewMaterial\.htm\?id=(\d+)/.exec(ev);
  ok('MERLOT の番号が、表と URL で同じである',
     番 !== null && ev.indexOf('番号は `' + 番[1] + '`') >= 0);
  ok('MERLOT の頁を確かめていないと書いてある',
     ev.indexOf('**この頁は確かめていません**。') >= 0
     && ev.indexOf('MERLOT に DOI は付きません') >= 0);
}

/* ------------------------------------------------- 10.62 訳した頁が、訳だと名乗っているか
 *
 * **ドイツ語・フランス語・イタリア語の頁は、言語モデルで訳したものである。**
 * 日本語と英語より短く、そこで新たに確かめたものは一つも無い。
 * **訳であることが消えれば、原文と同じ重さで読まれる。**
 */
section('10.62 訳した頁が、訳だと名乗っているか');

{
  const TR = [
    ['index.de.html', 'de', 'Diese Seite ist eine Übersetzung, angefertigt mit einem Sprachmodell',
     'Maßgeblich sind die japanische und die englische Seite'],
    ['index.fr.html', 'fr', 'Cette page est une traduction, réalisée avec un modèle de langue',
     'Ce sont les pages japonaise et anglaise'],
    ['index.it.html', 'it', 'Questa pagina è una traduzione, realizzata con un modello linguistico',
     'Fanno fede le pagine giapponese e inglese'],
  ];
  TR.forEach(([f, lang, made, source]) => {
    const h = read(f);
    ok(f + ' の lang が ' + lang, new RegExp('<html lang="' + lang + '"').test(h));
    ok(f + ' が言語モデルで訳したと書いている', h.indexOf(made) >= 0);
    ok(f + ' が日本語と英語を正としている', h.indexOf(source) >= 0);
    /* **数は、日本語の README が名乗っているものと同じでなければならない。** */
    const rm = read('README.md');
    const checks = /push のたびに (\d+) 項目の検査を通します/.exec(rm);
    const reg = /「登録簿 (\d+) 件」/.exec(rm);
    ok(f + ' の検査の数が README と合う',
       checks !== null && h.indexOf('>' + checks[1] + ' ') >= 0,
       checks ? checks[1] : '名乗りが無い');
    ok(f + ' の登録簿の数が README と合う',
       reg !== null && h.indexOf('>' + reg[1] + ' ') >= 0,
       reg ? reg[1] : '名乗りが無い');
  });
  /* 三言語の側も、名前と断りを対で持つこと。**片方だけを訳さない。** */
  [['index.de.html', 'mit Claude von Anthropic gebaut', 'lässt sich dagegen nicht bestimmen',
    'die Veröffentlichung wird hier nicht als Befund dieser Qualität gelesen'],
   ['index.fr.html', 'construite avec Claude, d’Anthropic', 'ne peuvent être identifiés',
    'la publication n’est pas lue ici comme un constat de cette qualité'],
   ['index.it.html', 'costruita con Claude, di Anthropic', 'non è invece determinabile',
    'la pubblicazione non è letta qui come un accertamento di quella qualità']].forEach(([f, named, caveat, reached]) => {
    const h = read(f);
    ok(f + ' が Claude を名指ししている', h.indexOf(named) >= 0);
    ok(f + ' が三篇の道具は特定できないと添えている', h.indexOf(caveat) >= 0);
    /* **PhilArchive の到達点を、上への指しで済ませない。** */
    ok(f + ' に PhilArchive の到達点が書いてある',
       h.indexOf(reached) >= 0 && h.indexOf('professional quality') >= 0);
  });

  /* **訳した頁は、短くてよい。だが載せる所在を削ってよいことにはならない。**
   * 日本語の頁が並べている DOI と PhilArchive の記号を、三言語も同じだけ並べる。
   * 片方にだけ番号が増えると、訳がいつの間にか古い一覧になる。 */
  {
    const ja = read('index.html');
    const ID = /10\.5281\/zenodo\.\d+|10\.2139\/ssrn\.\d+|philarchive\.org\/rec\/[A-Z]+/g;
    const want = [...new Set(ja.match(ID) || [])].sort();
    ok('日本語の頁から所在が取れる', want.length > 0, want.length + ' 種');
    ['index.de.html', 'index.fr.html', 'index.it.html'].forEach((f) => {
      const got = new Set(read(f).match(ID) || []);
      const missing = want.filter((d) => !got.has(d));
      ok(f + ' が日本語と同じ所在を並べている', missing.length === 0,
         missing.length ? ('足りない: ' + missing.join(', ')) : (want.length + ' 種すべて'));
    });
  }

  /* 日本語と英語から、三つへ辿れること。**辿れない頁は無いのと同じである。** */
  ['index.html', 'index.en.html'].forEach((f) => {
    const h = read(f);
    ok(f + ' から三つの言語へ辿れる',
       ['./index.de.html', './index.fr.html', './index.it.html'].every((u) => h.indexOf(u) >= 0));
  });
}

/* ------------------------------------------------- 10.58 キーボードで辿れるか
 *
 * **見えないものに焦点を当てない。**Chromium で 14 ページを Tab で辿ったところ、
 * トップだけで 40 個の a が opacity 0 のまま焦点を受けていた。登場演出が
 * スクロールに合わせて出る作りで、Tab はスクロールより先に進むからである。
 * 枠は出ているのに、枠の中に何も見えない状態だった。
 *
 * 作用素の頁では逆に、入力欄の枠を outline:none で消して境界線の色だけに
 * していた。変わるのは 1px 分で、焦点の在りかが読めない。
 *
 * ここは HTML を文字列として見る。ブラウザを起こす測定は別に置いてある
 * （verification/check_keyboard.js）。こちらは毎回走る側で、**直した形が
 * 消えていないこと**だけを確かめる。
 */
section('10.58 キーボードで辿れるか');

{
  const revealPages = PAGES.filter((p) => /\.js \.reveal/.test(read(p)));
  revealPages.forEach((p) => {
    const h = read(p);
    ok(p + ' が焦点の入った塊をすぐ出す',
       /\.js \.reveal:focus-within\s*\{[^}]*opacity:\s*1/.test(h));
  });

  /* 焦点の枠。入力欄を選択子から落とすと、既定の枠も消える組み合わせがある。 */
  PAGES.forEach((p) => {
    const h = read(p);
    if (h.indexOf(':focus-visible') < 0) return;
    ok(p + ' の焦点の枠が入力欄にも掛かる',
       /:where\(a, button, input, select, textarea, \[tabindex\]\):focus-visible/.test(h));
  });

  /* **焦点の枠を消した指定が、どこにもないこと。** */
  const killed = PAGES.filter((p) => /:focus[^{]*\{[^}]*outline:\s*none/.test(read(p)));
  ok('焦点の枠を消している頁が無い', killed.length === 0, killed.join(', '));

  /* 見出しの階層。h1 は一つ、飛ばさない。 */
  PAGES.forEach((p) => {
    const h = read(p);
    const levels = [...h.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    ok(p + ' の h1 がちょうど一つ',
       levels.filter((l) => l === 1).length === 1,
       String(levels.filter((l) => l === 1).length));
    let prev = 0;
    const skips = [];
    levels.forEach((l) => { if (prev && l > prev + 1) skips.push('h' + prev + '→h' + l); prev = l; });
    ok(p + ' の見出しが階層を飛ばさない', skips.length === 0, skips.join(', '));
  });

  /* 地標。本文の塊が一つあること。 */
  PAGES.forEach((p) => {
    const n = (read(p).match(/<main[\s>]/g) || []).length;
    ok(p + ' に main が一つ', n === 1, String(n));
  });

  /* 飛ばす導線の行き先。**外れていても見た目には出ない。** */
  PAGES.forEach((p) => {
    const h = read(p);
    const m = /class="skip-link"[^>]*href="#([^"]+)"/.exec(h)
           || /href="#([^"]+)"[^>]*class="skip-link"/.exec(h);
    if (!m) return;
    ok(p + ' の飛ばす導線に行き先がある', h.indexOf('id="' + m[1] + '"') >= 0, '#' + m[1]);
  });

  /* id の重複。同じ id が二つあると、# の行き先が先着に固定される。 */
  const dup = [];
  PAGES.forEach((p) => {
    const ids = [...read(p).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const d = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
    if (d.length) dup.push(p + ': ' + d.join(' '));
  });
  ok('id の重複が無い', dup.length === 0, dup.join(' / '));
}

/* ------------------------------------------------- 10.6 三篇の結論
 *
 * **枠組みは残らなかった、が Trinity-Infinity の根幹である。**
 * 下のほうに置けば読み手が辿り着かない。トップの主張の欄に出ていること。
 * **水準の分類も、そこで言い切っていること。**
 * 言い方は 2026-09-15 に変えた。分類はそのまま残し、
 * 自分を断罪する側の一文を、次につながる一文に替えた。
 * **述べている事実は同じである。**
 */
section('10.6 三篇の結論');

[['index.html', ['枠組みは残りませんでした', '学部 2〜3 年の演習問題',
                 '大学院の線形システム論と行列解析',
                 '道具の水準と、直された中身の水準は別']],
 ['index.en.html', ['The framework did not survive',
                    'second- or third-year undergraduate exercise',
                    'graduate linear systems and matrix analysis',
                    'two different things']]].forEach(([page, words]) => {
  const html = read(page);
  words.forEach((w) => ok(page + ' が「' + w + '」を出している', html.indexOf(w) >= 0));
});

/* ------------------------------------------------- 11. 30 秒で読める入口
 *
 * README の先頭は、外から来た人が 30 秒で読み切れる入口である。
 * 必須の 5 つが揃っていること、置かないと決めたものが入口に無いことを見る。
 */
section('11. 30 秒で読める入口');

const ENTRY_END = /\n---\n/;
const entryOf = (md) => {
  const i = md.search(/\n## (30 秒で|In 30 seconds)\n/);
  if (i < 0) return '';
  const rest = md.slice(i + 1);
  /* 入口は「一覧が続く」の一文で終わる。そこまでを入口とみなす。 */
  const j = rest.search(/\n---\n\n+✴︎/);
  return j < 0 ? rest : rest.slice(0, j);
};

[['README.md', 'ja'], ['README.en.md', 'en']].forEach(([f, lang]) => {
  const md = read(f);
  const entry = entryOf(md);
  ok(f + ' に 30 秒の入口がある', entry.length > 0);

  /* 入口が README の先頭側にあること。下にあっては入口ではない。 */
  ok(f + ' の入口が一覧より前にある',
     entry.length > 0 && md.indexOf(entry) < md.indexOf('✴︎Papers✴︎'));

  ok(f + ' の入口に「この人は誰か」がある',
     lang === 'ja' ? /学びながら|学んで/.test(entry) : /studying/i.test(entry));

  ok(f + ' の入口にいまの主張がある',
     /ρ\(DQ\)/.test(entry) && /‖DQ‖₂/.test(entry));

  ok(f + ' の入口に反証の手順がある',
     lang === 'ja' ? /覆すには/.test(entry) : /To refute it/i.test(entry));

  /* 証明できたこと / 類推 / 撤回 の三つが揃っていること。一つでも欠けたら落とす。 */
  /* 見出しに語があるだけでは通さない。表の行として立っていることを見る。
   * 見出しだけを見ていると、中身を消しても素通りする。実際に一度そうなった。 */
  const triple = lang === 'ja'
    ? ['証明できたこと', '類推に過ぎないこと', '撤回したこと']
    : ['Proven', 'Only an analogy', 'Withdrawn'];
  triple.forEach((w) => {
    ok(f + ' の入口に「' + w + '」の行がある',
       new RegExp('^\\| \\*\\*' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\*\\* \\|', 'm').test(entry));
  });

  /* 次に読むファイルは 3 つだけ。増やしたら落とす。 */
  const numbered = (entry.match(/^\d\. \*\*\[/gm) || []).length;
  ok(f + ' の入口が次に読むファイルを 3 つだけ挙げている', numbered === 3, String(numbered));

  ok(f + ' の入口で未査読を明示している',
     lang === 'ja' ? /査読を受けていません|査読を受けていない/.test(entry)
                   : /not been peer reviewed|has been peer reviewed/i.test(entry));

  /* 入口に置かないと決めたもの。資格の羅列と、複数ブランドの並列。 */
  ok(f + ' の入口に資格の羅列が無い',
     !/openbadge-global|courses\.edx\.org\/certificates|academy\.claude\.com\/verify/.test(entry));
  const brands = ['researchmap', 'philpeople', 'hal.science', 'acadmc', 'jglobal',
                  'linkedin', 'medium.com', 'scholar.google', 'ssrn'];
  const found = brands.filter((b) => entry.toLowerCase().indexOf(b) >= 0);
  ok(f + ' の入口に複数ブランドの並列が無い', found.length === 0, found.join(', '));
});

/* 資格と外部プロフィールは消していない。折りたたんで下に置いてある。 */
['README.md', 'README.en.md'].forEach((f) => {
  const md = read(f);
  ok(f + ' が修了証 8 件を残している',
     (md.match(/openbadge-global|courses\.edx\.org\/certificates/g) || []).length >= 8);
  ok(f + ' が修了証と外部プロフィールを折りたたんでいる',
     (md.match(/<details>/g) || []).length >= 2);
});

/* 外部プロフィールの一覧は 4 か所にある。README 二つ、cv.html、そして
 * index の JSON-LD である。源は researcher-profile の cv.json と site*.json で、
 * README だけが手で並べてある。片方にだけ足すと、そこで割れる。
 * 数を数えるのではなく、並びそのものを突き合わせる。 */
const 外部プロフィール = (f) => {
  const md = read(f);
  const block = (md.match(/✴︎Links✴︎[\s\S]*?<\/details>/) || [''])[0];
  return (block.match(/\]\((https?:\/\/[^)]+)\)/g) || [])
    .map((m) => m.slice(2, -1))
    .filter((u) => u.indexOf('cpsbvbng26-dotcom.vercel.app') < 0);
};

const 和 = 外部プロフィール('README.md');
const 英 = 外部プロフィール('README.en.md');
ok('README.md と README.en.md が外部プロフィールを同じ順で並べている',
   和.length > 0 && 和.join('\n') === 英.join('\n'),
   和.length + ' / ' + 英.length);

/* cv.html は生成物である。README に書いた行き先が、そこに出ていないなら、
 * 手で足した側が源に戻っていない。 */
const cvHtml = read('cv.html');
[['README.md', 和], ['README.en.md', 英]].forEach(([f, us]) => {
  const 欠け = us.filter((u) => cvHtml.indexOf(u.replace(/&/g, '&amp;')) < 0);
  ok(f + ' の外部プロフィールが cv.html にも出ている', 欠け.length === 0, 欠け.join(', '));
});

/* JSON-LD の sameAs は、日本語と英語で別の設定から出る。片方だけ直せば割れる。 */
const 人物のsameAs = (f) => {
  const m = read(f).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const 出 = [];
  (function walk(o) {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o && typeof o === 'object') {
      if (Array.isArray(o.sameAs)) 出.push(o.sameAs.join('\n'));
      Object.keys(o).forEach((k) => walk(o[k]));
    }
  }(JSON.parse(m[1])));
  return 出;
};
const sa和 = 人物のsameAs('index.html');
const sa英 = 人物のsameAs('index.en.html');
ok('index.html と index.en.html の sameAs が一致する',
   sa和.length > 0 && sa和.join('\u0000') === sa英.join('\u0000'),
   sa和.length + ' / ' + sa英.length);

/* ---------------------------------- 12. 構造化データとページの一致
 *
 * JSON-LD は機械にしか見えない。ページに出していないものを、そこだけで
 * 主張できてしまう。修了証のバッジを本文から外したとき、hasCredential 7 件が
 * トップに残っていた。見えないところに残すのは、外したことにならない。
 */
section('12. 構造化データとページの一致');

const LD_PAGES = ['index.html', 'index.en.html', 'notes/index.html', 'notes/index.en.html',
  'cv.html', 'trinity.html'];

function graphOf(html) {
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!m) return null;
  try { return JSON.parse(m[1])['@graph'] || []; } catch (e) { return null; }
}

LD_PAGES.forEach((page) => {
  const html = read(page);
  const graph = graphOf(html);
  if (!graph) { ok(page + ' の JSON-LD が読める', false); return; }
  const body = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

  /* @graph が語っている資料は、そのページの本文にも出ていること。
   *
   * 見るのはノード単位である。sameAs は同じ資料の別の識別子（Zenodo と SSRN の
   * ような）で、本文がそのうち一つを載せていれば、その資料は出ている。
   * DOI 単位で見ると、載せない側の識別子まで落とすことになる。 */
  const nodeDois = (n) => [n.identifier, n.url]
    .concat(n.sameAs ? [].concat(n.sameAs) : [])
    .filter((x) => typeof x === 'string' && x.indexOf('doi.org/') >= 0)
    .map((u) => u.replace(/^https?:\/\/doi\.org\//, ''));
  const orphan = graph
    .filter((n) => nodeDois(n).length)
    .filter((n) => !nodeDois(n).some((d) => body.indexOf(d) >= 0))
    .map((n) => n.name || n['@type']);
  ok(page + ' の JSON-LD が、本文に無い資料を主張していない',
     orphan.length === 0, orphan.join(', '));

  /* 修了証は cv.html にだけある。他のページの JSON-LD が持っていないこと。 */
  const hasCred = graph.some((n) => n.hasCredential);
  if (page === 'cv.html') {
    ok('cv.html の JSON-LD が修了証を持っている', hasCred);
  } else {
    ok(page + ' の JSON-LD が修了証を持っていない', !hasCred);
  }
});

/* 核から外した資料は、notes の JSON-LD が引き継いでいること。
 * 移したつもりで、どちらからも消えているのが一番まずい。 */
(() => {
  const moved = ['10.5281/zenodo.22058254', '10.5281/zenodo.22057583',
                 '10.5281/zenodo.22064241', '10.5281/zenodo.22055709'];
  const g = graphOf(read('notes/index.html')) || [];
  const text = JSON.stringify(g);
  const lost = moved.filter((d) => text.indexOf(d) < 0);
  ok('核から外した論文を notes の JSON-LD が引き継いでいる', lost.length === 0, lost.join(', '));
  const core = graphOf(read('index.html')) || [];
  const leaked = moved.filter((d) => JSON.stringify(core).indexOf(d) >= 0);
  ok('核の JSON-LD に、外した論文が残っていない', leaked.length === 0, leaked.join(', '));
})();

/* 著者の @id は、どのページでも同じものを指していること。 */
(() => {
  const ids = LD_PAGES.map((p) => {
    const g = graphOf(read(p)) || [];
    const person = g.find((n) => n['@type'] === 'Person');
    return person ? person['@id'] : null;
  });
  ok('どのページの Person も同じ @id を指している',
     ids.every((i) => i && i === ids[0]), ids.join(' / '));
})();

/* -------------------------------------- 13. 第三者の標章と、引用情報
 *
 * ロゴをバッジから外したとき、SVG のファイルだけが木に残っていた。
 * どこからも参照されていないので、目でも検査でも見つからなかった。
 * 参照が無いことは、置いてよい理由にならない。
 */
section('13. 第三者の標章と引用情報');

(() => {
  const marks = fs.readdirSync(ROOT)
    .filter((f) => /\.(svg|png|ico|webp)$/i.test(f))
    .filter((f) => f !== 'favicon.svg' && f !== 'og.png');
  const orphans = marks.filter((f) => {
    const used = ['README.md', 'README.en.md', 'sitemap.xml']
      .concat(PAGES)
      .some((p) => fs.existsSync(path.join(ROOT, p)) && read(p).indexOf(f) >= 0);
    return !used;
  });
  ok('どこからも参照されていない画像が残っていない', orphans.length === 0, orphans.join(', '));
})();

/* 検索結果のアイコンは、トップの頁の rel="icon" から取られる。SVG を読まない場合に備えて、
 * 同じロゴを 48 px の倍数の画素にした版を並べる。言語ごとのトップの頁も同じにする。 */
(() => {
  const pngSize = (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ? b.readUInt32BE(16) + 'x' + b.readUInt32BE(20) : '';
  const raw = (f) => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f)) : Buffer.alloc(0);
  const ico = raw('favicon.ico');
  const sizes = ico.length >= 6 && ico.readUInt16LE(2) === 1
    ? Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
      const e = 6 + 16 * i;
      return pngSize(ico.subarray(ico.readUInt32LE(e + 12), ico.readUInt32LE(e + 12) + ico.readUInt32LE(e + 8)));
    }) : [];
  ok('ロゴの ICO が 16・32・48 px、PNG が 192 px と 180 px',
     sizes.join(' ') === '16x16 32x32 48x48'
       && pngSize(raw('favicon-192.png')) === '192x192'
       && pngSize(raw('apple-touch-icon.png')) === '180x180',
     sizes.join(' '));
  const homes = ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html'];
  const lacking = homes.filter((p) => {
    const h = read(p);
    return !h.includes('<link rel="icon" href="./favicon.ico" sizes="48x48">')
      || !h.includes('<link rel="icon" href="./favicon-192.png" sizes="192x192" type="image/png">')
      || !h.includes('<link rel="apple-touch-icon" href="./apple-touch-icon.png">');
  });
  ok('トップの頁がロゴの ICO と PNG を参照している', lacking.length === 0, lacking.join(', '));
})();

/* 第三者の名を冠したファイルは、そもそも置かない。 */
(() => {
  /* 画像だけを見る。.github（設定）や Search Console の確認用 HTML は別物である。 */
  const named = fs.readdirSync(ROOT)
    .filter((f) => /\.(svg|png|ico|webp|jpg|jpeg|gif)$/i.test(f))
    .filter((f) => /(grok|openai|anthropic|claude|github|google|twitter|x-mark|logo)/i.test(f));
  ok('第三者の名を冠した画像ファイルが無い', named.length === 0, named.join(', '));
})();

/* 引用情報。書いてある DOI が、README の論文表と食い違わないこと。 */
(() => {
  const cff = read('CITATION.cff');
  ok('CITATION.cff がある', cff.length > 0);
  ok('CITATION.cff が査読前であることを述べている', /査読を受けていません/.test(cff));
  ok('CITATION.cff に ORCID がある', /0009-0000-1406-0547/.test(cff));
  const cffDois = [...new Set([...cff.matchAll(/10\.\d{4,9}\/[A-Za-z0-9._-]+/g)].map((m) => m[0]))];
  const readmeDois = new Set([...read('README.md').matchAll(/10\.\d{4,9}\/[A-Za-z0-9._-]+/g)].map((m) => m[0]));
  const unknown = cffDois.filter((d) => !readmeDois.has(d));
  ok('CITATION.cff の DOI が README にもある', unknown.length === 0, unknown.join(', '));
})();

/* ------------------------------------------------- 10.61 置き場が、紙面と記録で揃っている
 *
 * **番号が記録にあることと、紙面に出ていることは別である。**
 *
 * 実際にずれた —— 史料ノートの SSRN DOI は doi-index.md にも
 * external-evaluations.md にも notes/ にも入っていたのに、**論文の頁と README の
 * 論文表からは落ちていた**。`check_ecosystem.js` は番号の出入りを見るので、
 * どこか一箇所にあれば通る。**「どの篇の、どの面に出ているか」を見ていなかった。**
 *
 * ここで見るのは、篇ごとの置き場が三つの面で揃っていることである ——
 * 論文の頁（生成物。出所は researcher-profile の papers.json）、
 * doi-index.md の「別の所在」の表、README 二つの論文表。
 * **一面だけ足すと落ちる。一面だけ消しても落ちる。**
 */
section('10.61 置き場が、紙面と記録で揃っている');

{
  /* 論文の頁から、正の DOI と別の所在を拾う。**日本語の面だけを読む**
   * —— 英語の面は同じ papers.json から出るので、数えれば二重になる。 */
  const 頁 = fs.readdirSync(path.join(ROOT, 'papers'))
    .filter((f) => /\.html$/.test(f) && !/\.en\.html$/.test(f)).sort();
  ok('論文の頁がある（' + 頁.length + ' 枚）', 頁.length >= 7, String(頁.length));

  const 別名 = (u) => {
    let m = /doi\.org\/(10\.2139\/ssrn\.\d+)/.exec(u);
    if (m) return 'SSRN ' + m[1];
    m = /philarchive\.org\/rec\/([A-Z]+)/.exec(u);
    if (m) return 'PhilArchive ' + m[1];
    m = /works\.hcommons\.org\/records\/([a-z0-9-]+)/.exec(u);
    if (m) return 'Knowledge Commons ' + m[1];
    m = /hal\.science\/(hal-\d+)/.exec(u);
    if (m) return 'HAL ' + m[1];
    return null;
  };

  const 篇 = [];
  頁.forEach((f) => {
    const h = read(path.join('papers', f));
    const 正 = (/<span class="label">DOI<\/span><a href="https:\/\/doi\.org\/(10\.5281\/zenodo\.\d+)"/.exec(h) || [])[1];
    const 別 = [...new Set([...h.matchAll(/<a href="(https:\/\/[^"]+)"[^>]*>(?:SSRN|PhilArchive|Knowledge Commons|HAL)[^<]*<\/a>/g)]
      .map((m) => 別名(m[1])).filter(Boolean))];
    篇.push({ f, 正, 別 });
  });

  ok('論文の頁が、どれも正の DOI を出している',
     篇.every((x) => x.正), 篇.filter((x) => !x.正).map((x) => x.f).join(', ') || '全部');

  /* **doi-index.md の表。**別の所在がある篇は、全部そこに行がある。 */
  {
    const di = read('docs/doi-index.md');
    const i = di.indexOf('## 別の所在にある同一本文');
    const j = di.indexOf('## 第三者の SSRN DOI');
    const 表 = (i >= 0 && j > i) ? di.slice(i, j) : '';
    const 落ち = [];
    篇.filter((x) => x.別.length).forEach((x) => {
      const 行 = 表.split('\n').filter((l) => l.indexOf('`' + x.正 + '`') >= 0);
      if (行.length !== 1) { 落ち.push(x.f + ' の行が ' + 行.length + ' 本'); return; }
      x.別.forEach((n) => {
        const [場, id] = [n.slice(0, n.lastIndexOf(' ')), n.slice(n.lastIndexOf(' ') + 1)];
        if (行[0].indexOf('`' + id + '`') < 0) 落ち.push(x.f + ' の ' + 場 + ' ' + id);
      });
    });
    ok('論文の頁が出す置き場が、doi-index.md の表にも全部ある', 落ち.length === 0,
       落ち.length ? 落ち.join(' / ') : 篇.filter((x) => x.別.length).length + ' 篇とも');
  }

  /* **README 二つの論文表。**GitHub で最初に見られるのはこちらである。
   * **史料ノートで落ちていたのが、まさにここである。** */
  {
    const 落ち = [];
    ['README.md', 'README.en.md'].forEach((f) => {
      const h = read(f);
      篇.filter((x) => x.別.length).forEach((x) => {
        const 行 = h.split('\n').filter((l) => /^\| \[/.test(l) && l.indexOf(x.正) >= 0);
        if (行.length !== 1) { 落ち.push(f + ' の ' + x.正 + ' の行が ' + 行.length + ' 本'); return; }
        x.別.forEach((n) => {
          const id = n.slice(n.lastIndexOf(' ') + 1);
          if (行[0].indexOf(id) < 0) 落ち.push(f + ' の ' + x.f + ' に ' + n + ' が無い');
        });
      });
    });
    ok('論文の頁が出す置き場が、README 二つの論文表にも全部ある', 落ち.length === 0,
       落ち.length ? 落ち.join(' / ') : '二つとも');
  }

  /* **消した所在は、所在として残らない。**上の突き合わせは「頁にあるものが記録にもある」
   * を見るだけで、消したものが残っていても気づかない。**削除の表から ID を拾い、
   * その ID へのリンクがどこにも無いことを見る。**表にだけ残すのは、消した事実のほうである。 */
  {
    const di = read('docs/doi-index.md');
    const i = di.indexOf('## 削除した所在');
    const j = di.indexOf('## 第三者の SSRN DOI');
    const 節 = (i >= 0 && j > i) ? di.slice(i, j) : '';
    const 消した = [...節.matchAll(/^\| `(hal-\d+)` \|/gm)].map((m) => m[1]);
    const 面 = [...new Set(['README.md', 'README.en.md', 'docs/doi-index.md']
      .concat(fs.readdirSync(path.join(ROOT, 'papers')).filter((x) => x.endsWith('.html'))
        .map((x) => 'papers/' + x))
      .concat(PAGES))];
    const 残り = [];
    消した.forEach((id) => {
      面.forEach((f) => { if (read(f).indexOf('hal.science/' + id) >= 0) 残り.push(f + ' に ' + id); });
    });
    /* 別の所在の表に、消した ID が書き残っていないことも見る。リンクでなくても所在として読める。 */
    const k = di.indexOf('## 別の所在にある同一本文');
    const 別 = (k >= 0 && i > k) ? di.slice(k, i) : '';
    消した.forEach((id) => { if (別.indexOf(id) >= 0) 残り.push('別の所在の表に ' + id); });
    ok('削除した HAL の所在が、どこにも所在として残っていない',
       消した.length > 0 && 残り.length === 0,
       消した.length === 0 ? '削除の表が読めない' : (残り.length ? 残り.join(' / ') : 消した.length + ' 件'));
  }

  /* 2026-11-13（九度目の見落とし）。**消した ID は、削除の表の行にだけ置く。**上の二つはリンクと
   * 別の所在の表しか見ておらず、地の文に書いた ID（submission-disclosure.md の一文）を通していた。
   * ここは、このリポジトリのどのファイルも、リンクでなくても、消した ID を表の外に持たないことを見る。
   * ID は数字の並びで探す（hal- を付けても、URL でも、数字だけでも拾う）。13 のリポジトリは
   * check_ecosystem.js が同じやり方で見る。 */
  {
    const di = read('docs/doi-index.md');
    const i = di.indexOf('## 削除した所在');
    const j = di.indexOf('## 第三者の SSRN DOI');
    const 節 = (i >= 0 && j > i) ? di.slice(i, j) : '';
    const 消した = [...節.matchAll(/^\| `hal-(\d+)` \|/gm)].map((m) => m[1]);
    /* 表の行だけを外す。表の外に同じ ID を書けば、doi-index.md の中でも落ちる。 */
    const 表を外す = (x) => x.split('\n').filter((l) => !/^\| `hal-\d+` \| /.test(l)).join('\n');
    const 探す = (texts) => {
      const hits = [];
      for (const [f, x] of Object.entries(texts)) {
        const y = f === 'docs/doi-index.md' ? 表を外す(x) : x;
        消した.forEach((n) => { if (new RegExp('(?<!\\d)' + n + '(?!\\d)').test(y)) hits.push(f + ' に hal-' + n); });
      }
      return hits;
    };
    const files = require('child_process').execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0')
      .filter((f) => f && fs.existsSync(path.join(ROOT, f)) && !/\.(pdf|png|jpe?g|gif|ico|webp|woff2?|zip)$/i.test(f));
    const texts = Object.fromEntries(files.map((f) => [f, read(f)]));
    const 残り = 探す(texts);
    ok('削除した HAL の ID が、削除の表の行のほかに、このリポジトリのどのファイルにも無い（リンクでなくても）',
       消した.length >= 9 && 残り.length === 0,
       消した.length < 9 ? '削除の表が読めない（' + 消した.length + ' 件）' : (残り.length ? 残り.join(' / ') : files.length + ' ファイル、' + 消した.length + ' 件'));
    const 一つ = 消した[0] || '0';
    const 壊す = [
      ['地の文に hal- を付けて書く', Object.assign({}, texts, { 'docs/submission-disclosure.md': texts['docs/submission-disclosure.md'] + '\nHAL の書誌の登録 `hal-' + 一つ + '` も削除しました。\n' })],
      ['数字だけを書く', Object.assign({}, texts, { 'README.md': texts['README.md'] + '\nHAL ' + 一つ + '\n' })],
      ['URL で書く', Object.assign({}, texts, { 'docs/catalog-notes.md': 'https://hal.science/hal-' + 一つ + 'v1\n' })],
      ['doi-index.md の表の外に書く', Object.assign({}, texts, { 'docs/doi-index.md': texts['docs/doi-index.md'].replace('## 削除した所在', '## 削除した所在\n\nいちばん古いのは hal-' + 一つ + ' です。') })],
    ];
    const 落ちた = 壊す.filter(([, x]) => 探す(x).length > 0).map(([n]) => n);
    ok('壊して確かめる：地の文に hal- を付けて・数字だけ・URL で・doi-index.md の表の外に書くと、どれも落ちる（' + 落ちた.length + ' / ' + 壊す.length + '）',
       落ちた.length === 壊す.length && 探す(texts).length === 0, 壊す.filter(([n]) => !落ちた.includes(n)).map(([n]) => n).join(' / '));
  }
}

/* ------------------------------------------------- 10.59 読み取りが通った日の記録
 *
 * **一度しか通らなかった読み取りは、記録のほうが証拠になる。**2026-09-21 に
 * Vercel の API が短い間だけ読めて、そのあいだに上の節の断りが三つ崩れた。
 * 読み取りはもう 403 に戻っているので、**同じことを確かめ直す道が無い**。
 *
 * だから固定するのは、読んだ値そのものではなく **表と散文が食い違わないこと** である。
 * 崩れた断りを一行消して数だけ残すと、記録が証拠でなくなる。決めごと 5 である。
 */
section('10.59 読み取りが通った日の記録');

{
  const cs = read('docs/canonical-sources.md');
  const i = cs.indexOf('### 読み取りが通った日');
  const j = cs.indexOf('## この文書が扱わないこと');
  const 節 = (i >= 0 && j > i) ? cs.slice(i, j) : '';
  ok('canonical-sources.md に読み取りが通った日の節がある', 節.length > 0);

  /* 通ったこと自体と、もう通らないことの両方が書いてあること。
   * 片方だけだと「いまも読める」と読める。 */
  ok('読み取りが通ったのが短い間だったと書いてある',
     節.indexOf('通っていたのは短い間で、いまは再び 403 に戻っています。') >= 0);
  ok('設定を触っていないと書いてある',
     節.indexOf('**設定はこちらから触っていません**。読んだだけです。') >= 0);
  ok('上の節を消さないと書いてある',
     節.indexOf('**上の節は消しません**。') >= 0);

  /* **崩れた断りの数を、表から数え直す。**散文の「三つ」と表の行数を突き合わせる。 */
  {
    const k = 節.indexOf('| 上の断り | 読み取りが示したこと |');
    const 行 = k >= 0
      ? 節.slice(k).split('\n').filter((l) => /^\| 「/.test(l))
      : [];
    const 漢 = ['零','一','二','三','四','五','六','七','八','九','十'][行.length] || '?';
    ok('当たらなくなった断りの数が、散文と表で合う（' + 行.length + ' つ）',
       行.length > 0 && 節.indexOf('**' + 漢 + 'つ**が当たらなくなりました。') >= 0,
       '表は ' + 行.length + ' 行');
  }

  /* **読み取りが示した中身。**どれも一行ずつで、消せば落ちる。 */
  ok('GitHub 連携が生きていたと書いてある',
     節.indexOf('| GitHub 連携 | **生きています**。') >= 0);
  ok('閲覧の壁が ssoProtection だと書いてある',
     節.indexOf('| 閲覧の壁 | `ssoProtection` が `enabled`。対象は `all_except_custom_domains` |') >= 0);
  ok('転送が上書きされていると書いてある',
     節.indexOf('転送の配備は、あとの配備に上書きされています。') >= 0);

  /* **知らなかったプロジェクトは、名前で持つ。**数だけにすると、どれが増えたか消える。 */
  {
    const m = /\| 知らなかったプロジェクト \| (.*) \|/.exec(節);
    const 名 = m ? (m[1].match(/`[a-z0-9-]+`/g) || []) : [];
    ok('記録に無かった Vercel のプロジェクトが名前で挙がっている（' + 名.length + ' つ）',
       名.length === 2 && 名.indexOf('`jakusha-dansei-note`') >= 0
       && 名.indexOf('`solitary-school`') >= 0,
       名.join(' '));
  }

  /* **利用者の観察は、等級つきで持つ。**「変わった」を確認と書けば、
   * 確かめていないものを確かめたことにする。決めごと 1 である。 */
  ok('vercel.app が変わったことの根拠が、証言だと書いてある',
     節.indexOf('**根拠は利用者の観察です**（`証言`）。') >= 0
     && 節.indexOf('`vercel.app` の HTML は取れません。') >= 0);
  ok('古い写しが出ていた機構を、確かめていないと書いてある',
     節.indexOf('**その機構は確かめていません**（`未確認`）。') >= 0);

  /* **リポジトリの根の vercel.json。**2026-09-21 には無かった。2026-11-07 に安全のヘッダーだけを置いた。
   * 散文は両方を書いている。置いたものに転送や書き換えが混じれば、散文のほうが嘘になるので落とす。 */
  {
    let keys = null;
    try { keys = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))); } catch (e) { keys = null; }
    /* 2026-11-08 に、main 以外の枝を配信しない決まりを足した。転送と書き換えが混じれば落とすのは同じ。 */
    let git = null;
    try { git = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).git; } catch (e) { git = null; }
    ok('散文の通り、リポジトリの根の vercel.json は安全のヘッダーと main だけを配信する決まりを持つ（2026-09-21 には無かった）',
       keys !== null && keys.join() === 'headers,git'
       && JSON.stringify(git) === JSON.stringify({ deploymentEnabled: { '**': false, main: true } })
       && 節.indexOf('リポジトリの根に `vercel.json` がありません') >= 0
       && 節.indexOf('置いたときの中身は安全のヘッダーだけで、転送も書き換えも含みませんでした。') >= 0
       && 節.indexOf('2026-11-08 に、`main` 以外の枝を配信しない決まりを足しました。') >= 0
       && 節.indexOf('今も転送と書き換えは含みません。') >= 0);
  }
}

/* ------------------------------------------------- 10.63 全作品の目録と、道具の一覧
 *
 * 目録の頁（日英）・道具の一覧の頁（日英）・catalog.json・catalog.bib は、どれも
 * researcher-profile の catalog.json から生成したもの。**四つが同じ作品を挙げているか**を見る。
 * 頁だけ作り直して JSON を写し忘れる、BibTeX だけ古い、が起きうる。
 * トップの頁の種類別の入口が、目録の種類の節を一つ残らず指しているかも見る。 */
section('10.63 全作品の目録と、道具の一覧');
{
  let cat = null;
  try { cat = JSON.parse(read('catalog.json')); } catch (e) { cat = null; }
  ok('catalog.json が読める', cat !== null && Array.isArray(cat.works) && cat.works.length > 0);
  const works = cat ? cat.works : [];
  const types = cat ? cat.types.map((t) => t.id) : [];
  const ids = (h) => new Set([...h.matchAll(/<tr id="([^"]+)"/g)].map((m) => m[1]));
  const sec = (h) => new Set([...h.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]));
  const 欠け = [];
  ['catalog.html', 'catalog.en.html'].forEach((f) => {
    const h = read(f);
    const rows = ids(h);
    works.forEach((w) => { if (!rows.has(w.id)) 欠け.push(f + ' に ' + w.id + ' の行が無い'); });
    [...rows].forEach((r) => { if (!works.some((w) => w.id === r)) 欠け.push(f + ' に catalog.json に無い行 ' + r); });
    types.forEach((t) => { if (!sec(h).has(t)) 欠け.push(f + ' に種類 ' + t + ' の節が無い'); });
    works.forEach((w) => {
      if (w.doi && h.indexOf('<code translate="no" class="notranslate">' + w.doi + '</code>') < 0) 欠け.push(f + ' に ' + w.doi + ' が無い');
    });
  });
  ok('目録の頁（日英）が、catalog.json の作品と種類をちょうど挙げ、DOI を載せている', 欠け.length === 0,
     欠け.length ? 欠け.slice(0, 6).join(' / ') : works.length + ' 作品 × 2 言語');

  const bib = read('catalog.bib');
  const bibDois = [...bib.matchAll(/^\s*doi\s*=\s*\{([^}]+)\}/gm)].map((m) => m[1]);
  const withDoi = works.filter((w) => w.doi).map((w) => w.doi);
  ok('catalog.bib が、DOI を持つ作品をちょうど挙げる', bibDois.length === withDoi.length
     && withDoi.every((d) => bibDois.includes(d)), 'BibTeX ' + bibDois.length + ' / DOI を持つ作品 ' + withDoi.length);
  const keys = [...bib.matchAll(/^@\w+\{([^,]+),/gm)].map((m) => m[1]);
  ok('catalog.bib の引用キーが重ならない', keys.length === new Set(keys).size && keys.length === bibDois.length);

  /* 載せない、と決めたもの。研究の系列とはつながない。 */
  const 載せない = /nusquama|ヌスクァマ/i;
  const 載った = ['catalog.html', 'catalog.en.html', 'tools.html', 'tools.en.html', 'catalog.json', 'catalog.bib']
    .filter((f) => 載せない.test(read(f)));
  ok('目録と道具の一覧に、娯楽の創作を載せていない', 載った.length === 0, 載った.join(', '));

  /* 種類ごとの入口。トップの頁から、目録の種類の節をすべて指す。 */
  const 入口欠け = [];
  [['index.html', 'catalog.html'], ['index.en.html', 'catalog.en.html']].forEach(([f, c]) => {
    const h = read(f);
    types.forEach((t) => { if (h.indexOf('href="./' + c + '#' + t + '"') < 0) 入口欠け.push(f + ' → ' + t); });
    const 先 = [...h.matchAll(new RegExp('href="\\./' + c.replace('.', '\\.') + '#([^"]+)"', 'g'))].map((m) => m[1]);
    先.filter((t) => !sec(read(c)).has(t)).forEach((t) => 入口欠け.push(f + ' → 無い節 ' + t));
    if (!/<nav class="nav">[\s\S]*?href="\.\/catalog(\.en)?\.html"[\s\S]*?<\/nav>/.test(h)) 入口欠け.push(f + ' のナビに目録が無い');
  });
  ok('トップの頁（日英）の種類別の入口が、目録の種類の節をすべて指し、ナビから目録へ行ける', 入口欠け.length === 0,
     入口欠け.join(', ') || (types.length + ' 種類 × 2 言語'));

  /* ライセンスの列は、免責事項の「再利用」と同じ区別で書く。 */
  const 区別 = works.filter((w) => w.repository).every((w) => {
    const s = w.licence.spdx.join('+');
    /* 全体が MIT で、中のディレクトリだけ CC BY 4.0 のもの（trinity-operator。2026-11-12 の法令の点検で足した）は、
     * その例外を文に出しているときだけ通す。例外の表は check_ecosystem.js が免責事項と突き合わせる。 */
    return s === 'MIT' || s === 'CC-BY-4.0+MIT' || s === 'CC-BY-4.0'
      || (s === 'MIT+CC-BY-4.0' && /^MIT（ただし .+ は CC BY 4\.0）$/.test(w.licence.ja) && /^MIT \(except .+, under CC BY 4\.0\)$/.test(w.licence.en));
  });
  ok('目録のライセンスの列が、全体が MIT か、CC BY 4.0 と MIT の二つか、全体が MIT で例外を名指す形で書かれている', 区別);

  /* 道具の一覧。四つを一行ずつ、リポジトリ・DOI・ライセンスを添えて。 */
  const tools = works.filter((w) => w.type === 'software');
  const 道具欠け = [];
  ['tools.html', 'tools.en.html'].forEach((f) => {
    const h = read(f);
    const rows = [...h.matchAll(/<p id="([^"]+)">([\s\S]*?)<\/p>/g)];
    if (rows.length !== tools.length) 道具欠け.push(f + ' の行 ' + rows.length + ' / ソフトウェア ' + tools.length);
    tools.forEach((w) => {
      const r = rows.find((m) => m[1] === w.id);
      if (!r) { 道具欠け.push(f + ' に ' + w.id + ' が無い'); return; }
      if (r[2].indexOf('href="' + w.repository + '"') < 0) 道具欠け.push(f + ' の ' + w.id + ' にリポジトリが無い');
      if (r[2].indexOf(w.doi) < 0) 道具欠け.push(f + ' の ' + w.id + ' に DOI が無い');
      if (r[2].indexOf(f.indexOf('.en.') > 0 ? w.licence.en : w.licence.ja) < 0) 道具欠け.push(f + ' の ' + w.id + ' にライセンスが無い');
    });
  });
  ok('道具の一覧（日英）が、ソフトウェアを一行ずつ、リポジトリ・DOI・ライセンスを添えて挙げる', 道具欠け.length === 0,
     道具欠け.join(' / ') || (tools.length + ' 本 × 2 言語'));

  /* データセットの印（schema.org の Dataset）。Google Dataset Search が読む形。
   * name と description（50 字以上）、DOI、ライセンス、作り手が要る。 */
  const 印欠け = [];
  ['catalog.html', 'catalog.en.html'].forEach((f) => {
    const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(read(f));
    let g = null;
    try { g = JSON.parse(m[1]); } catch (e) { 印欠け.push(f + ' の JSON-LD が読めない'); return; }
    const ds = (g['@graph'] || []).filter((n) => n['@type'] === 'Dataset');
    const want = works.filter((w) => w.type === 'dataset');
    if (ds.length !== want.length) 印欠け.push(f + ' の Dataset ' + ds.length + ' / データセット ' + want.length);
    want.forEach((w) => {
      const n = ds.find((x) => x['@id'] === 'https://doi.org/' + w.doi);
      if (!n) { 印欠け.push(f + ' に ' + w.doi + ' の Dataset が無い'); return; }
      if (!n.name || !n.description || n.description.length < 50) 印欠け.push(f + ' の ' + w.id + ' の name か description');
      if (!(n.identifier || []).some((i) => i.propertyID === 'DOI' && i.value === w.doi)) 印欠け.push(f + ' の ' + w.id + ' の DOI');
      if (!Array.isArray(n.license) || n.license.length !== w.licence.spdx.length) 印欠け.push(f + ' の ' + w.id + ' のライセンス');
      if (!n.creator) 印欠け.push(f + ' の ' + w.id + ' の作り手');
    });
  });
  ok('目録の頁（日英）に、データセットごとの schema.org の Dataset の印がある', 印欠け.length === 0,
     印欠け.join(' / ') || (works.filter((w) => w.type === 'dataset').length + ' 件 × 2 言語'));

  /* 始めた時期。**学部二年次に始めたものを、学部一年次と書かない。**
   * Sophaxis（最初のコミット 2026-10-30）と deposit-check（2026-11-02）は学部二年次。
   * 日付は catalog.json が持ち、check_ecosystem.js が git の履歴と突き合わせる。ここは頁の表示を見る。 */
  const 時期欠け = [];
  const 二年 = ['sophaxis', 'deposit-check'];
  /* 黄金比の窓の予想のプレプリント（Figshare）と、その確かめの走査の事前登録（OSF、2026-11-17 に足した）と、
   * その解決の稿（Figshare `10.6084/m9.figshare.35050300`、2026-11-18 に足した）は、Trinity-Infinity の続き。
   * 独身論の続き（SSRN `10.2139/ssrn.7726682`、2026-11-24 に足した）は、独身論の続き。
   * この四つだけが一年次の成果の続きで、ほかの行がその書き方になっても、四つのどれかが外れても、
   * 続きの先の名が入れ替わっても落とす。 */
  const 続きの作品 = {
    'repeated-games-cyclic-operator': 'Trinity-Infinity',
    'golden-window-preregistration': 'Trinity-Infinity',
    'golden-window-resolution': 'Trinity-Infinity',
    'celibate-individual-follow-up': 'The Nobility and Exemplarity of the Celibate Individual',
  };
  [['catalog.html', '学部一年次', '学部二年次'], ['catalog.en.html', 'First undergraduate year', 'Second undergraduate year']].forEach(([f, y1, y2]) => {
    const h = read(f);
    works.forEach((w) => {
      const m = new RegExp('<tr id="' + w.id + '">(.*?)</tr>').exec(h);
      const last = m ? (m[1].match(/<td>([^<]*)<\/td>$/) || [])[1] : null;
      /* 一年次の成果の続きは、その旨を、続きの先を名指した文で書く。 */
      const 先 = 続きの作品[w.id];
      const 続き = 先 === undefined ? null
        : f === 'catalog.html' ? '学部一年次の成果（' + 先 + '）の続き' : 'Continuation of first-year work (' + 先 + ')';
      const want = 続き !== null ? 続き
        : w.begun.period === 'first' ? y1 : w.begun.period === 'second' ? y2 : null;
      if (want && last !== want) 時期欠け.push(f + ' の ' + w.id + ' が ' + last);
      if ((続き !== null) !== /^学部一年次の成果（.*）の続き$|^Continuation of first-year work \(/.test(last || '')) 時期欠け.push(f + ' の ' + w.id + ' の続きの書き方');
      if (二年.includes(w.id) && (w.begun.period !== 'second' || (last || '').indexOf(y1) >= 0)) 時期欠け.push(f + ' の ' + w.id + ' を二年次としていない');
    });
  });
  Object.keys(続きの作品).filter((id) => !works.some((w) => w.id === id)).forEach((id) => 時期欠け.push('目録に ' + id + ' が無い'));
  ok('目録が、始めた時期を行ごとに出し、Sophaxis と deposit-check を学部二年次、黄金比の窓の予想と独身論の続きを一年次の成果の続きとする', 時期欠け.length === 0,
     時期欠け.join(' / ') || works.length + ' 作品 × 2 言語');

  /* 「30歳魔法使い」はエッセイとして挙げる。論文と読み違えられないように。 */
  const 魔法 = works.find((w) => w.doi === '10.5281/zenodo.23114131');
  const rmJa = read('README.md'), rmEn = read('README.en.md');
  const 行Ja = rmJa.split('\n').find((l) => l.indexOf('[「30歳魔法使い」') === 2) || '';
  const 行En = rmEn.split('\n').find((l) => l.indexOf('[The “Wizard at Thirty”') === 2) || '';
  ok('「30歳魔法使い」を、目録と README（日英）でエッセイとして挙げている',
     魔法 && 魔法.type === 'essay' && /\| エッセイです。/.test(行Ja) && /\| An essay\. /.test(行En));
}

/* ------------------------------------------------- 10.64 外部からの評価の構造化
 *
 * docs/external-evaluations.md の三つの表（受けた評価・出した先・受けた勧誘）を、
 * docs/external-evaluations.json に一行ずつ写してある。**文書の言葉は変えない。**
 * 文書に行を足して JSON を忘れる、が起きる。行と、日付を持つ見出しを、すべて突き合わせる。 */
section('10.64 外部からの評価の構造化');
{
  const md = read('docs/external-evaluations.md').split('\n');
  let js = null;
  try { js = JSON.parse(read('docs/external-evaluations.json')); } catch (e) { js = null; }
  ok('docs/external-evaluations.json が読める', js !== null && Array.isArray(js.entries));
  const entries = js ? js.entries : [];
  const clean = (s) => s.replace(/\*\*/g, '').replace(/`/g, '').trim();
  const head = (s) => clean(s).split('（')[0].trim();
  const iso = (s) => {
    const a = /(20\d\d)-(\d\d)-(\d\d)/.exec(s);
    if (a) return a[0];
    const b = /(20\d\d)年(\d{1,2})月(?:(\d{1,2})日)?/.exec(s);
    if (b) return b[1] + '-' + b[2].padStart(2, '0') + (b[3] ? '-' + b[3].padStart(2, '0') : '');
    return null;
  };
  function rows(h) {
    let i = md.findIndex((l) => l.startsWith(h));
    if (i < 0) return [];
    while (i < md.length && !md[i].startsWith('| ')) i++;
    const out = [];
    for (i += 2; i < md.length && md[i].startsWith('|'); i++) out.push(md[i].split('|').slice(1, -1));
    return out;
  }
  const want = [];
  const take = (section, list, venueCol, workCol, dateOf) => {
    let prev = null;
    list.forEach((c) => {
      let v = head(c[venueCol]);
      if (v.startsWith('同上')) v = prev;
      prev = v;
      want.push([section, v, dateOf(c), workCol === null ? '' : head(c[workCol])].join(' | '));
    });
  };
  take('evaluations', rows('## 受けた評価'), 0, 2, (c) => iso(c.join('|')));
  take('submissions', rows('## 出した先'), 0, 1, (c) => iso(c.join('|')));
  take('invitations', rows('## 受けた勧誘'), 1, null, (c) => iso(c[0]));
  const have = entries.map((e) => [e.section, e.venue, e.date, e.section === 'invitations' ? '' : e.work].join(' | '));
  const 残り = have.slice();
  const 無い = [];
  want.forEach((k) => { const i = 残り.indexOf(k); if (i < 0) 無い.push(k); else 残り.splice(i, 1); });
  const 日付あり = want.filter((k) => !/\| null \|/.test(k)).length;
  ok('外部からの評価の文書の、表のすべての行が JSON にある（日付を持つ行は日付ごと）', 無い.length === 0 && 残り.length === 0,
     無い.length || 残り.length ? ('JSON に無い: ' + 無い.slice(0, 3).join(' / ') + '　文書に無い: ' + 残り.slice(0, 3).join(' / '))
       : (want.length + ' 行、うち日付を持つもの ' + 日付あり));
  const 見出し = md.filter((l) => /^#{2,4} /.test(l) && iso(l));
  const 見出し無い = 見出し.filter((l) => !entries.some((e) => e.date === iso(l) && l.indexOf(e.venue) >= 0));
  ok('日付を持つ見出しが、同じ日付と場で JSON にある', 見出し無い.length === 0, 見出し無い.join(' / ') || 見出し.length + ' 件');
  const 欄 = ['section', 'date', 'venue', 'venueType', 'work', 'outcome', 'reasonCategory'];
  const 欄欠け = entries.filter((e) => 欄.some((k) => !(k in e)) || !e.venue || !e.outcome || !e.reasonCategory);
  ok('JSON のどの行も、日付・場・場の種類・作品・結果・理由の種類の欄を持つ', 欄欠け.length === 0, 欄欠け.length + ' 行');
}

/* ------------------------------------------------- 10.65 黄金比の窓の図
 *
 * δ を動かして窓を見る図。**外へは何も取りに行かない。**スクリプトは頁に入れ、CSP はハッシュで許す。
 * 「窓の外は全部証明してある」は言い過ぎだった。窓の外で証明したのは、この一本の線分についての
 * 命題 4 と 5 であり、窓の中では次元が正であること（命題 6）も証明してある。その言い回しを戻さない。 */
section('10.65 黄金比の窓の図');
{
  const 頁 = ['notes/golden-window.html', 'notes/golden-window.en.html'];
  const 欠け = [];
  頁.forEach((f) => {
    const h = read(f);
    ['id="gw-delta"', 'id="gw-svg"', 'id="gw-state"', 'id="gw-live" hidden', 'type="range"'].forEach((x) => {
      if (h.indexOf(x) < 0) 欠け.push(f + ' に ' + x + ' が無い');
    });
    const scripts = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const 図 = scripts.find((s) => s.indexOf("getElementById('gw-delta')") >= 0);
    if (!図) 欠け.push(f + ' に図のスクリプトが無い');
    else if (/fetch\(|XMLHttpRequest|import\(|https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(図)) 欠け.push(f + ' の図のスクリプトが外を見ている');
  });
  ok('黄金比の窓の頁（日英）に、δ を動かす図があり、そのスクリプトは外へ何も取りに行かない', 欠け.length === 0,
     欠け.join(' / ') || '2 言語とも');
  const 言い過ぎ = 頁.filter((f) => /Outside the window(,)? everything is proved|窓の外は証明してある/.test(read(f)));
  ok('黄金比の窓の頁が、窓の外は全部証明してあるとは書かない', 言い過ぎ.length === 0, 言い過ぎ.join(', '));
  const 範囲 = [['notes/golden-window.en.html', ['>δ &lt; 1/2</code>', '>1/2 ≤ δ &lt; 1/φ</code>', '>δ = 1/φ</code>', '>δ ≥ 2/3</code>', 'proved (Proposition 6)']],
                ['notes/golden-window.html', ['>δ &lt; 1/2</code>', '>1/2 ≤ δ &lt; 1/φ</code>', '>δ = 1/φ</code>', '>δ ≥ 2/3</code>', '証明してある（命題 6）']]];
  const 範囲欠け = 範囲.filter(([f, xs]) => xs.some((x) => read(f).indexOf(x) < 0)).map(([f]) => f);
  ok('黄金比の窓の頁（日英）が、証明した範囲を δ の区間ごとに書き分けている', 範囲欠け.length === 0, 範囲欠け.join(', '));
}

/* ------------------------------------------------- 10.66 百本ノック四
 *
 * 2026-11-11。サイトの決まり（docs/site-rules.md）を数えて止める。頁の重さ・代替テキスト・暗い側・
 * 言語の切り替え・頁の下の欄。運営の決まり（docs/governance.md）の時間の上限と、表の数。
 * 運営の記録の頁があること。黄金比の窓の予想を一年次の成果の続きと書くこと。所属を ZEN大学 と書くこと。 */
section('10.66 サイトの決まりと運営の記録');
{
  const BASE = 'https://cpsbvbng26-dotcom.vercel.app/';
  /* 326. 頁の重さ。HTML 一枚 200,000 バイト、画像一枚 100,000 バイトまで。 */
  const 重い = PAGES.filter((f) => fs.statSync(path.join(ROOT, f)).size > 200000);
  const 画像 = fs.readdirSync(ROOT).filter((f) => /\.(png|jpe?g|svg|ico|webp)$/i.test(f))
    .filter((f) => fs.statSync(path.join(ROOT, f)).size > 100000);
  ok('頁（' + PAGES.length + ' 枚）が 200,000 バイト以下、根の画像が 100,000 バイト以下', 重い.length === 0 && 画像.length === 0, 重い.concat(画像).join(', '));

  /* 325. 代替テキスト。img には alt を必ず置く。「画像」「写真」の語だけの alt を置かない。 */
  const alt = [];
  PAGES.forEach((f) => {
    for (const m of read(f).matchAll(/<img\b[^>]*>/g)) {
      const a = /\balt="([^"]*)"/.exec(m[0]);
      if (!a) alt.push(f + ' alt が無い');
      else if (/^(画像|写真|image|photo|picture)$/i.test(a[1].trim())) alt.push(f + ' alt「' + a[1] + '」');
    }
  });
  ok('頁の画像が代替テキストを持ち、「画像」「写真」だけの代替テキストが無い', alt.length === 0, alt.join(', '));

  /* 323. 暗い側。全頁が端末の設定（prefers-color-scheme: dark）に従う。 */
  const 暗 = PAGES.filter((f) => f !== '404.html' && !/prefers-color-scheme:\s*dark/.test(read(f)) && !/data-theme="dark"|\[data-theme="dark"\]/.test(read(f)));
  ok('頁が暗い側の色を持つ', 暗.length === 0, 暗.join(', '));

  /* 327. 言語の切り替え。別の言語の版を hreflang で名指す頁は、頁の上の欄（ナビ）の末尾に、
   * その版へのリンクを、切り替え先の言語の名で置く。 */
  const 名 = { ja: '日本語', en: 'English', de: 'Deutsch', fr: 'Français', it: 'Italiano' };
  const 切替 = [];
  PAGES.forEach((f) => {
    const h = read(f);
    const nav = (/<nav[^>]*>([\s\S]*?)<\/nav>/.exec(h) || [])[1] || '';
    const links = [...nav.matchAll(/<a href="([^"]+)">([^<]*)<\/a>/g)].map((m) => [path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1].replace(/^https:\/\/cpsbvbng26-dotcom\.vercel\.app\//, '/'))).replace(/^\//, ''), m[2]]);
    const alts = [...h.matchAll(/<link rel="alternate" hreflang="([a-z]{2})" href="([^"]+)">/g)]
      .map((m) => [m[1], m[2].slice(BASE.length) || 'index.html']).filter(([, u]) => u !== f);
    alts.forEach(([l, u]) => {
      const i = links.findIndex(([href, label]) => href === u && label === 名[l]);
      if (i < 0) 切替.push(f + ' → ' + u);
      /* 末尾の塊は、言語の名だけが並ぶ連なりである。切り替えはその中に無ければならない。 */
      let k = links.length;
      while (k > 0 && Object.values(名).includes(links[k - 1][1])) k--;
      if (i < k) 切替.push(f + ' の ' + 名[l] + ' がナビの末尾に無い');
    });
  });
  ok('言語の切り替えが、ナビの末尾に、切り替え先の言語の名で置いてある', 切替.length === 0, 切替.slice(0, 5).join(', '));

  /* 328. 頁の下の欄。運営者の名・連絡（GitHub の issue）・免責事項。 */
  const 下 = PAGES.filter((f) => f !== '404.html').filter((f) => {
    const ft = (/<footer[\s\S]*?<\/footer>/.exec(read(f)) || [''])[0];
    return ft.indexOf('根本卓哉') < 0 && ft.indexOf('Takuya Nemoto') < 0
      || ft.indexOf('/issues/new/choose') < 0 || !/DISCLAIMER(\.en)?\.md/.test(ft);
  });
  ok('頁の下の欄に、運営者の名・連絡（GitHub の issue）・免責事項がある', 下.length === 0, 下.join(', '));
  /* 379. 中身が変わった日。生成した頁は、下の欄に日付を持つ。 */
  const 日 = PAGES.filter((f) => !/^(404|trinity)\.html$/.test(f) && f !== 'notes/solitary-school.html')
    .filter((f) => !/<span class="updated">[^<]*<time datetime="\d{4}-\d{2}-\d{2}">/.test(read(f)));
  ok('生成した頁が、中身が変わった日を下の欄に出す', 日.length === 0, 日.join(', '));

  /* 393・391. 運営の決まり。時間の上限は、利用者の決めた文のまま。表の数は実物から数える。 */
  const G = read('docs/governance.md');
  const 上限 = ['運営に使う時間は、週に 20 時間までです。', '上限を超えた週は、その週のうちに新しい作業を始めません。', '保守と修正は、上限を超えた週も続けます。'];
  ok('運営の決まりが、週 20 時間の上限を、新しい作業を始めないことと保守を続けることの三文で書く', 上限.every((x) => G.indexOf(x) >= 0));
  const 言語 = fs.readdirSync(ROOT).filter((f) => /^index(\.[a-z]{2})?\.html$/.test(f)).length;
  const 篇 = fs.readdirSync(path.join(ROOT, 'papers')).filter((f) => /\.html$/.test(f));
  const 表ずれ = [];
  if (G.indexOf('| トップの頁の言語 | ' + 言語 + ' |') < 0) 表ずれ.push('言語 ' + 言語);
  if (G.indexOf('| 論文の頁 | ' + 篇.filter((f) => !/\.en\.html$/.test(f)).length + ' 篇 ' + 篇.length + ' 頁 |') < 0) 表ずれ.push('論文の頁 ' + 篇.length);
  if (G.indexOf('| 研究の系列のリポジトリ | ' + JSON.parse(read('verification/ecosystem.json'))['共通の決めごと'].repos.length + ' |') < 0) 表ずれ.push('リポジトリ');
  ok('運営の決まりの「増やさないもの」の数が、実物と合う', 表ずれ.length === 0, 表ずれ.join(', '));
  /* 2026-11-12 に Claude が三つの案を決めた。決めた節は、決めた日と決めた者（Claude）の一行で始め、案の印を残さない。
   * 利用者の決めと見分けられるよう、決めた者の無い一行は落とす。 */
  ok('案だった三つの節が、Claude が決めた日の一行で始まり、決めた者の無い一行も案の印も残っていない',
    (G.match(/^2026-11-12 に Claude が決めました。$/gm) || []).length === 3 && !/^2026-11-12 に決めました。$/m.test(G) && !/^案（/m.test(G));

  /* 318. 障害の記録。番号は I1 から欠けずに続き、直したコミットは履歴にある。 */
  const I = read('docs/incidents.md');
  const ids = [...I.matchAll(/^\| I(\d+) \|[^\n]*\| `([0-9a-f]{7})` \|$/gm)];
  const 無い = ids.filter((m) => { try { require('child_process').execFileSync('git', ['cat-file', '-e', m[2] + '^{commit}'], { cwd: ROOT, stdio: 'ignore' }); return false; } catch (e) { return true; } });
  ok('障害の記録の番号が I1 から続き、直したコミットが履歴にある', ids.length > 0 && ids.every((m, i) => Number(m[1]) === i + 1) && 無い.length === 0,
     ids.length + ' 件' + (無い.length ? ' / 無いコミット ' + 無い.map((m) => m[2]).join(',') : ''));

  /* 353. ダイヤモンド・オープンアクセスの場は、取り寄せた所在と日付を持つ行だけ。 */
  const D = read('docs/diamond-oa.md');
  const 行 = D.split('\n').filter((l) => /^\| (?!分野|---)/.test(l));
  ok('ダイヤモンド・オープンアクセスの一覧の行が、場の文・取り寄せた所在とコミット・日付を持つ', 行.length > 0
     && 行.every((l) => /`[^`]+`/.test(l.split('|')[3] || '') && /コミット `[0-9a-f]{7}`/.test(l) && /\| \d{4}-\d{2}-\d{2} \|$/.test(l)), 行.length + ' 行');

  /* 運営の記録の頁が揃っている。 */
  const 頁 = ['governance', 'continuity', 'incidents', 'reading-guide', 'site-rules', 'screen-reader', 'errata-format', 'routes', 'diamond-oa', 'collaboration']
    .filter((x) => !fs.existsSync(path.join(ROOT, 'docs', x + '.md')) || read('README.md').indexOf('(docs/' + x + '.md)') < 0);
  ok('運営の記録の頁があり、README から辿れる', 頁.length === 0, 頁.join(', '));

  /* 黄金比の窓の予想は Trinity-Infinity の続き（学部一年次の成果の続き）。五言語と README で同じ言い方。 */
  const 続き = { 'index.html': 'これは学部一年次の成果（Trinity-Infinity）の続きです。', 'index.en.html': 'It is a continuation of first-year work (Trinity-Infinity).',
    'index.de.html': 'Es ist die Fortsetzung der Arbeit des ersten Studienjahres (Trinity-Infinity).', 'index.fr.html': 'C’est la suite du travail de première année (Trinity-Infinity).',
    'index.it.html': 'È la continuazione del lavoro del primo anno (Trinity-Infinity).', 'README.md': 'これは学部一年次の成果（Trinity-Infinity）の続きです。',
    'README.en.md': 'It is a continuation of first-year work (Trinity-Infinity).' };
  const 続き欠け = Object.keys(続き).filter((f) => read(f).indexOf(続き[f]) < 0);
  ok('黄金比の窓の予想を、学部一年次の成果（Trinity-Infinity）の続きと五言語と README で書く', 続き欠け.length === 0, 続き欠け.join(', '));

  /* 所属は ZEN大学。構造化データに書き、Independent の所属や肩書きを書かない。 */
  const 所属 = ['index.html', 'index.en.html', 'cv.html'].filter((f) => !/"affiliation": \{\s*"@type": "CollegeOrUniversity",\s*"name": "ZEN(大学| University)"/.test(read(f)));
  const 独立 = PAGES.filter((f) => /"(affiliation|jobTitle)"[^}]*[Ii]ndependent/.test(read(f)));
  ok('構造化データの所属が ZEN大学 で、Independent の所属も肩書きも無い', 所属.length === 0 && 独立.length === 0, 所属.concat(独立).join(', '));
  /* 2026-11-12（二度目の見落とし）。作品の頁（論文・目録・道具）は、著者に所属を付けない。
   * 論文は研究上の所属が無いと書いている。在籍は人の頁（トップと CV）にだけ書く。 */
  const 作品頁 = fs.readdirSync(path.join(ROOT, 'papers')).filter((f) => f.endsWith('.html')).map((f) => 'papers/' + f)
    .concat(['catalog.html', 'catalog.en.html', 'tools.html', 'tools.en.html']);
  const 作品所属 = 作品頁.filter((f) => /"affiliation"/.test(read(f)));
  ok('作品の頁（論文・目録・道具）の構造化データが、著者に所属を付けていない（' + 作品頁.length + ' 頁）',
     作品頁.length > 4 && 作品所属.length === 0, 作品所属.join(', '));

  /* 346. 法令の条。免責事項が挙げる条は、取り寄せた条文（verification/statutes.json）にあるものだけ。
   * 条文を確かめずに条の番号を書く形（作り出した条）を止める。いまは一つも挙げていない。 */
  const 条文 = JSON.parse(read('verification/statutes.json'))['条文'];
  const 挙げた = ['DISCLAIMER.md', 'DISCLAIMER.en.md'].flatMap((f) => [...read(f).matchAll(/([^\s、。（）()の]{2,12}法)\s*第\s*(\d+)\s*条(?:の\s*(\d+))?|Article\s+(\d+)\s+of\s+the\s+([A-Z][A-Za-z ]+Act)/g)]
    .map((m) => m[1] ? m[1] + ' 第' + m[2] + '条' + (m[3] ? 'の' + m[3] : '') : m[5] + ' Article ' + m[4]));
  const 無い条 = 挙げた.filter((x) => !Object.prototype.hasOwnProperty.call(条文, x));
  ok('免責事項が挙げる法令の条が、取り寄せた条文の表にある（' + 挙げた.length + ' 条）', 無い条.length === 0, 無い条.join(', '));

  /* 2026-11-12 の法令の点検。免責事項の「情報の扱い」が述べる事実を、頁の側で確かめる。
   * cookie を置かない、アクセス解析を置かない、端末に置くのは明暗の選択だけ、読むものは配っているホストからだけ。
   * 述べたことと頁がずれたら落とす（述べる文が消えても落とす）。 */
  {
    const 免 = read('DISCLAIMER.md'), 免英 = read('DISCLAIMER.en.md');
    const 述べ = ['頁は cookie を置かず、アクセス解析の仕組みも置いていません。', '明暗の表示を選んだときは、その選択を、その端末のブラウザの保存域（localStorage）にだけ置きます。', '頁の表示に要るものは、頁を配っているホストからだけ読みます。']
      .every((x) => 免.indexOf(x) >= 0) && ['The pages set no cookie and carry no analytics.', "kept only in that browser's local storage (localStorage)", 'Everything a page needs is loaded from the host that serves it.'].every((x) => 免英.indexOf(x) >= 0);
    const 本体 = PAGES.concat(['theme.js', 'trinity.js']);
    const 外れ = [];
    本体.forEach((f) => {
      const h = read(f);
      if (/document\.cookie|sessionStorage|indexedDB|navigator\.sendBeacon|googletagmanager|gtag\(|_vercel\/insights|plausible|matomo/i.test(h)) 外れ.push(f + ' に記録や解析の仕組み');
      const 鍵 = [...h.matchAll(/KEY = '([^']+)'/g)].map((m) => m[1]);
      if (/localStorage/.test(h) && !鍵.every((k) => /^(site|researcher-profile)-theme$/.test(k))) 外れ.push(f + ' が明暗のほかを端末に置く');
      if (/\.(html)$/.test(f)) {
        const csp = (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h) || [])[1] || '';
        if (!/default-src 'none'/.test(csp) || /https?:|\*/.test(csp.replace(/'sha256-[^']+'/g, ''))) 外れ.push(f + ' の CSP が外のホストを許す');
        if (/<(script|img|iframe|link[^>]*stylesheet)[^>]*\s(src|href)="(https?:)?\/\//i.test(h)) 外れ.push(f + ' が外のホストから読む');
      }
    });
    const vj = JSON.parse(read('vercel.json'));
    if (JSON.stringify(vj).toLowerCase().indexOf('set-cookie') >= 0) 外れ.push('vercel.json が cookie を置く');
    ok('免責事項の「情報の扱い」が述べる事実（cookie・解析なし、端末には明暗の選択だけ、外のホストから読まない）が、' + 本体.length + ' のファイルで成り立つ',
      述べ && 外れ.length === 0, (述べ ? '' : '免責事項の文が無い ') + 外れ.slice(0, 5).join(', '));
  }

  /* 351. errata-check は Sophaxis のコードと一緒に、2027 年 5 月以降に JOSS へ。 */
  const J = { 'index.html': 'errata-check は、Sophaxis のコードと一緒に出します。出すのは 2027 年 5 月以降です。', 'index.en.html': 'errata-check goes in together with the code of Sophaxis, in May 2027 or later.',
    'index.de.html': 'errata-check wird zusammen mit dem Code von Sophaxis eingereicht, im Mai 2027 oder später.', 'index.fr.html': 'errata-check sera soumis avec le code de Sophaxis, en mai 2027 ou plus tard.',
    'index.it.html': 'errata-check verrà inviato insieme al codice di Sophaxis, a maggio 2027 o più tardi.', 'docs/joss.md': 'errata-check は、Sophaxis のコードと一緒に出します。' };
  const J欠け = Object.keys(J).filter((f) => read(f).indexOf(J[f]) < 0);
  ok('errata-check を Sophaxis のコードと一緒に 2027 年 5 月以降に出すと、五言語と JOSS の記録に書く', J欠け.length === 0, J欠け.join(', '));
}

/* ------------------------------------------------- 10.67 百本ノック五：見た目
 *
 * 2026-11-12。トップの最初の画面・論文の表・図・顔写真・目録の絞り込み・共有カード・頁の下の欄。
 * 字・幅・色・印刷の決まりは、生成もとの researcher-profile の check_build.js がテンプレートで見る。 */
section('10.67 見た目（最初の画面・図・写真・絞り込み・共有カード・頁の下の欄）');
{
  const 生成 = PAGES.filter((f) => /<span class="updated">/.test(read(f)));
  /* 431. 最初の画面は、名前と、何の頁かを言う一文と、三つの入口だけ。自己紹介と ORCID はその下の節へ。 */
  const トップ = ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html'];
  const 画面 = トップ.filter((f) => {
    const h = heroOf(read(f));
    const 入口 = ((/<ul class="entries[^"]*">([\s\S]*?)<\/ul>/.exec(h) || [])[1] || '').match(/<li>/g) || [];
    return (h.match(/<h1\b/g) || []).length !== 1 || (h.match(/<p class="hero-what/g) || []).length !== 1
      || 入口.length !== 3 || /class="profile|class="ident|class="eyebrow/.test(h);
  });
  ok('トップの最初の画面が、名前・一文・三つの入口だけで、自己紹介を下の節に置く（' + トップ.length + ' 言語）',
     画面.length === 0 && トップ.every((f) => read(f).indexOf('<section id="profile" class="wrap block profile-section">') >= 0),
     画面.join(', '));

  /* 434. トップに図を一枚。既にある図（黄金比の窓）を、頁の中の SVG で置く。画像のファイルも外の要求も無い。 */
  const 図 = ['index.html', 'index.en.html'].filter((f) => {
    const h = read(f);
    const figs = h.match(/<figure class="figure[^"]*">[\s\S]*?<\/figure>/g) || [];
    return figs.length !== 1 || !/<svg viewBox="0 0 600 140" role="img" aria-label="[^"]{20,}">/.test(figs[0])
      || /<img\b/.test(figs[0]) || !/href="\.\/notes\/golden-window(\.en)?\.html"/.test(figs[0]);
  });
  ok('トップに図が一枚だけあり、頁の中の SVG で、黄金比の窓の頁へ繋がる', 図.length === 0, 図.join(', '));

  /* 435. 顔写真は置かない。ロゴだけにする（2026-11-12）。 */
  const 写真 = PAGES.filter((f) => /class="profile-photo|portrait\.jpg/.test(read(f)))
    .concat(['README.md', 'README.en.md'].filter((f) => /portrait\.jpg|<img src="[^"]*\.jpe?g"/.test(read(f))))
    .concat(fs.existsSync(path.join(ROOT, 'portrait.jpg')) ? ['portrait.jpg'] : []);
  ok('顔写真を置かず、頁にも README にも出さない', 写真.length === 0, 写真.join(', '));

  /* 439. 目録の絞り込み。頁の中のリンクで種類の節を指し、スクリプトを足さない。 */
  const 絞り = ['catalog.html', 'catalog.en.html'].filter((f) => {
    const h = read(f);
    const nav = (/<nav class="filter[^"]*" id="filter"[^>]*>([\s\S]*?)<\/nav>/.exec(h) || [])[1] || '';
    const 指す = [...nav.matchAll(/<a href="#([a-z-]+)">/g)].map((m) => m[1]).filter((x) => x !== 'filter');
    const 節 = [...h.matchAll(/<section id="([a-z-]+)" class="wrap block filterable">/g)].map((m) => m[1]);
    const 本数 = (h.match(/<script\b/g) || []).length;
    return !指す.length || 指す.join() !== 節.join() || !/main:has\(\.filterable:target\)/.test(h)
      || 本数 !== (read('tools.html').match(/<script\b/g) || []).length;
  });
  ok('目録の頁が、種類の節を頁の中のリンクで絞り込み、スクリプトを足していない', 絞り.length === 0, 絞り.join(', '));

  /* 440. 共有カードは頁ごと。og/ の画像は 1200×630 の PNG で、100,000 バイトまで。使われない画像を残さない。 */
  const カード = [];
  const 使う = new Set();
  生成.forEach((f) => {
    const m = /<meta property="og:image" content="https:\/\/cpsbvbng26-dotcom\.vercel\.app\/og\/([A-Za-z0-9._-]+\.png)">/.exec(read(f));
    if (!m) { カード.push(f + ' が og/ の画像を指していない'); return; }
    if (使う.has(m[1])) カード.push(m[1] + ' を二つの頁が指す');
    使う.add(m[1]);
    const file = path.join(ROOT, 'og', m[1]);
    if (!fs.existsSync(file)) { カード.push(m[1] + ' が無い'); return; }
    const b = fs.readFileSync(file);
    if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630 || b.length > 100000) カード.push(m[1] + ' の寸法か重さ');
  });
  const 余り = fs.existsSync(path.join(ROOT, 'og')) ? fs.readdirSync(path.join(ROOT, 'og')).filter((x) => !使う.has(x)) : [];
  ok('生成した頁（' + 生成.length + ' 頁）が、それぞれの共有カード（og/ の 1200×630 の PNG）を指し、使われない画像が無い',
     カード.length === 0 && 余り.length === 0, カード.concat(余り).slice(0, 5).join(', '));

  /* 442. 頁の下の欄は一行。名前・連絡・免責・最終更新だけで、ほかのリンクを置かない。
   * 2026-11-22。利用者が求めたデザインに関する法的な扱いの頁を、下の欄からつなぐ。足すのはその一つだけで、ほかのリンクは置かないまま。
   * 2026-11-30。利用者が求めた「SNS だけは緩く運用しています」を、免責事項のすぐ後に、免責事項の「SNS での発信」の節への道として足す。
   * 日本語の頁は日本語の節へ、ほかの言語の頁は英語の節へ向く。足すのはこの一つだけで、ほかのリンクは置かないまま。 */
  const 下欄の問題 = (f, h) => {
    const ft = (/<footer>([\s\S]*?)<\/footer>/.exec(h) || [])[1] || '';
    const a = [...ft.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
    const sns = /<html lang="ja"/.test(h) ? /\/DISCLAIMER\.md#sns-での発信$/ : /\/DISCLAIMER\.en\.md#social-media$/;
    /* 2026-12-01。同姓同名の別の方と見分ける一文の、ORCID の記録への道を五つ目に足す（下の 443）。 */
    return a.length !== 5 || !/\/issues\/new\/choose$/.test(a[0]) || !/\/DISCLAIMER(\.en)?\.md$/.test(a[1]) || !sns.test(a[2])
      || !/^\.\/(\.\.\/)?(notes\/)?design-legal(\.en)?\.html$/.test(a[3]) || a[4] !== 'https://orcid.org/0009-0000-1406-0547' || /Built with/.test(ft);
  };
  const 下欄 = 生成.filter((f) => 下欄の問題(f, read(f)));
  ok('生成した頁の下の欄が、連絡と免責と SNS の扱いとデザインに関する法的な扱いの頁の四つのリンクと、同姓同名を見分ける一文の ORCID の道と、名前と日付だけである', 下欄.length === 0, 下欄.join(', '));
  {
    const top = read('index.html'), en = read('index.en.html');
    const 壊 = [
      top.replace(/ · <a href="[^"]*#sns-での発信"[^>]*>[^<]*<\/a>/, ''),
      top.replace('#sns-での発信', '#social-media'),
      en.replace('#social-media', '#sns-での発信'),
      top.replace(' · <span class="updated">', ' · <a href="https://example.com/">x</a> · <span class="updated">'),
    ];
    ok('壊して確かめる：SNS の道を外す・日本語の頁を英語の節へ向ける・英語の頁を日本語の節へ向ける・リンクを一つ足すのどれでも落ちる',
       壊.every((h, i) => 下欄の問題(i === 2 ? 'index.en.html' : 'index.html', h)));
  }
}

/* ------------------------------------------------- 10.73 同姓同名の別の方と見分ける一文（2026-12-01）
 *
 * 利用者が求めた。根本卓哉という同姓同名の方は多い。どの頁の下の欄にも、この頁の根本卓哉が
 * ORCID 0009-0000-1406-0547 の人だと言う一文を、その頁の言葉で一つだけ置く。日本語と英語の文は、
 * 運営者のどのサイトでも一字一句同じ（check_ecosystem.js の 13n が五つのサイトで見る）。
 * 生成した頁は researcher-profile の footer.json から、手で置いた三つの頁（404・独我流・作用素）は手で置く。
 */
{
  const SAME_NAME = {
    ja: 'このサイトの根本卓哉は、ORCID 0009-0000-1406-0547 の根本卓哉です。同姓同名の別の方とは関係がありません。',
    en: 'The Takuya Nemoto of this site is the holder of ORCID 0009-0000-1406-0547, and is unrelated to anyone else of the same name.',
    de: 'Der Takuya Nemoto dieser Website ist der Inhaber von ORCID 0009-0000-1406-0547 und steht in keiner Verbindung zu anderen Personen gleichen Namens.',
    fr: "Le Takuya Nemoto de ce site est le titulaire de ORCID 0009-0000-1406-0547 et n'a aucun lien avec d'autres personnes du même nom.",
    it: 'Il Takuya Nemoto di questo sito è il titolare di ORCID 0009-0000-1406-0547 e non ha alcun legame con altre persone con lo stesso nome.',
  };
  const ORCID_A = '<a href="https://orcid.org/0009-0000-1406-0547" target="_blank" rel="noopener">ORCID 0009-0000-1406-0547</a>';
  const 一文の問題 = (h) => {
    const lang = (/<html lang="([a-z]+)"/.exec(h) || [])[1] || '';
    const want = SAME_NAME[lang];
    const spans = [...h.matchAll(/<(span|p) class="(?:wrap )?same-name">([\s\S]*?)<\/\1>/g)];
    if (!want || spans.length !== 1) return true;
    const inner = spans[0][2];
    return inner.indexOf(ORCID_A) < 0 || inner.replace(/<[^>]+>/g, '') !== want;
  };
  const 対象 = PAGES.filter((f) => !/^deploy\//.test(f));
  const 無い = 対象.filter((f) => 一文の問題(read(f)));
  ok('どの頁（' + 対象.length + ' 頁）も、同姓同名の別の方と見分ける一文を、その頁の言葉で一つだけ、ORCID の記録への道つきで持つ', 無い.length === 0, 無い.join(', '));
  const top = read('index.html');
  const 壊 = [
    top.replace(/\n    <span class="same-name">[\s\S]*?<\/span>/, ''),
    top.replace('同姓同名の別の方とは関係がありません。', '同姓同名の方とは関係がありません。'),
    top.replace(ORCID_A, 'ORCID 0009-0000-1406-0547'),
    top.replace('<html lang="ja"', '<html lang="en"'),
    top.replace('</footer>', '<span class="same-name">' + SAME_NAME.ja + '</span></footer>'),
  ];
  ok('壊して確かめる：一文を外す・一字変える・ORCID の道を外す・言葉を取り違える・二つ置くのどれでも落ちる（' + 壊.length + ' 通り）', 壊.every(一文の問題));
}

/* ------------------------------------------------- 10.72 SNS だけは緩く運用していること（2026-11-30）
 *
 * 利用者が求めた。免責事項の「SNS での発信」の節が、決まった五つの文を日英で持つ。
 * 下の欄の道（上の 442）が指す見出しが、節の見出しとして実際にある。
 * 緩いのは確かめの厳密さだけで、法令は守ると書く文を落とさない。
 */
{
  const SNS_JA = ['SNS だけは、緩く運用しています。',
    '運営者の SNS の投稿は、このサイトの規程と検査の対象の外にあり、このサイトほど厳密には確かめていません。',
    'SNS の投稿とこのサイトの記載が食い違うときは、このサイトの記載が正です。',
    'SNS の投稿は、このサイトの規程や約束の一部ではありません。',
    '緩いのは確かめの厳密さのことで、法令は SNS でも守ります。'];
  const SNS_EN = ['Only social media is run loosely.',
    "The operator's social media posts are outside this site's policies and checks, and are not verified as strictly as this site.",
    'Where a social media post and this site differ, this site prevails.',
    "Social media posts form no part of this site's terms or commitments.",
    'The looseness concerns only how strictly posts are checked; the law is observed on social media too.'];
  const 節 = (t, h) => { const i = t.indexOf('\n' + h + '\n'); if (i < 0) return ''; const j = t.indexOf('\n## ', i + 1); return t.slice(i, j < 0 ? t.length : j); };
  const 問題 = (ja, en) => {
    const bad = [];
    const sj = 節(ja, '## SNS での発信'), se = 節(en, '## Social media');
    if (!sj) bad.push('日本語の節が無い');
    if (!se) bad.push('英語の節が無い');
    SNS_JA.forEach((x) => { if (sj.indexOf('\n' + x + '\n') < 0) bad.push('日本語の文：' + x.slice(0, 12)); });
    SNS_EN.forEach((x) => { if (se.indexOf('\n' + x + '\n') < 0) bad.push('英語の文：' + x.slice(0, 16)); });
    if (/## X での発信|## Posts on X/.test(ja + en)) bad.push('古い節の見出しが残る');
    if (/https?:\/\/(x|twitter)\.com\//.test(sj + se)) bad.push('SNS のアカウントへの道を置いている');
    return bad;
  };
  const ja = read('DISCLAIMER.md'), en = read('DISCLAIMER.en.md');
  const b = 問題(ja, en);
  ok('免責事項の「SNS での発信」（日）と「Social media」（英）の節が、SNS だけは緩く運用していることを決まった五つの文ずつで書き、アカウントへの道を置かない', b.length === 0, b.join(', '));
  const 壊 = [
    [ja.replace('SNS だけは、緩く運用しています。', 'SNS も、厳密に運用しています。'), en],
    [ja.replace('法令は SNS でも守ります。', '法令は SNS では守りません。'), en],
    [ja, en.replace('this site prevails.', 'the post prevails.')],
    [ja.replace('## SNS での発信', '## X での発信'), en],
    [ja.replace('この節の「このサイト」', 'https://x.com/example この節の「このサイト」'), en],
  ];
  ok('壊して確かめる：緩さを打ち消す・法令を守る文を崩す・正を投稿に替える・見出しを戻す・アカウントへの道を足すのどれでも落ちる（' + 壊.length + ' 通り）',
     壊.every(([j, e]) => 問題(j, e).length > 0));
}

/* ------------------------------------------------- 10.73 学位の表示・広告・肖像（2026-11-30 の法令の点検）
 *
 * 軽犯罪法第1条第15号は、学位その他法令により定められた称号を詐称することを罰する。
 * 頁は学位を目標として書き、取ったとは書かない。構造化データの資格は、発行元の証明の頁を持つ修了証だけにする。
 * 景品表示法第5条：頁に広告も成果報酬の道も置かない（決めごと 14 の勧誘に応じないことと同じ側）。
 * 肖像：頁は人の写真を載せない。配る画像は、手で置いたロゴと共有カードの PNG と SVG だけで、写真の形式のファイルを置かない。
 */
{
  const 学位の問題 = (pages, cv) => {
    const bad = [];
    pages.forEach(([f, h]) => {
      const t = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
      if (/(学士|修士|博士)(号|の学位)?(を|が)(取得しました|取得している|持っています|授与されました)|(holds?|earned|was awarded) an? (bachelor|master|doctor|PhD)/i.test(t)) bad.push(f + ' が学位を持つと書く');
    });
    const g = (((cv || {}).jsonld || {})['@graph'] || []).find((x) => x['@type'] === 'Person') || {};
    (g.hasCredential || []).forEach((c) => {
      if (c.credentialCategory !== 'certificate' || !/^https:\/\//.test(c.url || '') || /degree|学位/i.test(JSON.stringify(c))) bad.push('構造化データの資格：' + (c.name || '?'));
    });
    if (g.honorificSuffix || g.honorificPrefix || g.alumniOf) bad.push('構造化データに敬称か出身校');
    return bad;
  };
  /* 構造化データは、生成した cv.html が持つものを読む（CI はこのリポジトリだけを持つ）。 */
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(read('cv.html'));
  let cv = null;
  try { cv = ld ? { jsonld: JSON.parse(ld[1]) } : null; } catch (e) { cv = null; }
  const pages = PAGES.filter((f) => /\.html$/.test(f)).map((f) => [f, read(f)]);
  const b = 学位の問題(pages, cv);
  ok('頁は学位を目標としてだけ書き、取ったとは書かず、構造化データの資格は証明の頁を持つ修了証だけである（軽犯罪法第1条第15号、' + pages.length + ' 頁）',
     cv !== null && b.length === 0, cv === null ? 'cv.html の構造化データが読めない' : b.join(', '));
  if (cv) {
    const c2 = JSON.parse(JSON.stringify(cv));
    const p2 = c2.jsonld['@graph'].find((x) => x['@type'] === 'Person');
    const c3 = JSON.parse(JSON.stringify(cv));
    c3.jsonld['@graph'].find((x) => x['@type'] === 'Person').honorificSuffix = 'PhD';
    p2.hasCredential = (p2.hasCredential || []).concat([{ '@type': 'EducationalOccupationalCredential', name: 'Master of Science', credentialCategory: 'degree' }]);
    const 壊 = [学位の問題([['x.html', '<p>修士号を取得しました。</p>']], cv), 学位の問題([['x.html', '<p>He holds a PhD.</p>']], cv), 学位の問題([], c2), 学位の問題([], c3)];
    ok('壊して確かめる：日本語で学位を取ったと書く・英語で書く・資格に学位を足す・名に敬称を足すのどれでも落ちる', 壊.every((x) => x.length > 0));
  }
  const 広告の問題 = (pages) => pages.filter(([, h]) => /rel="[^"]*sponsored|amzn\.to\/|[?&]tag=[a-z0-9-]+-22|a8\.net\/|moshimo\.com\/|valuecommerce\.com\/|afl\.rakuten\.co\.jp\/|googlesyndication|doubleclick/i.test(h)).map(([f]) => f);
  const 広 = 広告の問題(pages);
  ok('頁に広告と成果報酬の道が無い（景品表示法第5条、' + pages.length + ' 頁）', 広.length === 0, 広.join(', '));
  ok('壊して確かめる：sponsored の札・成果報酬の短い道・広告の配信元のどれを足しても落ちる',
     ['<a rel="sponsored" href="https://example.com/">', '<a href="https://amzn.to/abc">', '<script src="https://pagead2.googlesyndication.com/x.js">'].every((x) => 広告の問題([['x.html', x]]).length === 1));
  const 写真の問題 = (files) => files.filter((f) => /\.(jpe?g|webp|gif|heic|heif|avif|bmp|tiff?)$/i.test(f));
  const files = require('child_process').execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const 写 = 写真の問題(files);
  ok('リポジトリに写真の形式の画像が無い（肖像を載せない。' + files.length + ' ファイル）', 写.length === 0, 写.join(', '));
  ok('壊して確かめる：JPEG・WebP・HEIC のどれを足しても落ちる', ['a.jpg', 'b.webp', 'c.HEIC'].every((x) => 写真の問題([x]).length === 1));
}

/* ------------------------------------------------- 10.60 CI の仕事の名前が名乗っている数
 *
 * **仕事の名前は、いちばん見られていない散文である。**GitHub の画面に毎回出るのに、
 * 中身を直すときに開く場所ではない。実際、「サイトの構造 210 項目」と名乗ったまま
 * 検査は 527 項目になっていた。**倍以上ずれていて、誰も気づかない。**
 * 決めごと 5 —— 散文に数を書いたら、その数を機械で確かめられるようにする。
 */
/* ------------------------------------------------- 10.68 意匠と免責（2026-11-14）
 *
 * 作者のサイトの意匠は、researcher-profile の design.js が描く。ここでは頁の側を見る。
 * 生成した頁はどれも、頁の上の欄の頭に帯を一本持ち、節の見出しごとに飾りを一つ持つ。
 * 飾りの SVG は長方形・多角形・型だけで、字も外への参照も持たず、読み上げない。
 * 字のファイルを置かず、外の書体を読まない。年表は五つの言語で同じ行を持ち、合計を行から数える。
 * 数が design.js の描くものと一字一句同じかは、兄弟を読める check_ecosystem.js が見る。
 *
 * 免責事項（日英）。責任の節は法令の定めるとおりと書き、消費者契約法第 8 条第 1 項が無効とする条項を置かないと書く。
 * 責任を一切負わないと読める形（無効になる形）を、どちらの言語にも置かない。どれも壊して落ちることを確かめる。 */
section('10.68 意匠と免責（2026-11-14）');
{
  const 生成 = PAGES.filter((f) => /<span class="updated">/.test(read(f)));
  const 飾り = (h) => [...h.matchAll(/<svg class="(?:band|seal|golden|orn orn-(?:long|short)|tl-bar)"[\s\S]*?<\/svg>/g)].map((m) => m[0]);
  const 形 = (svg) => {
    const bad = [];
    [...svg.matchAll(/<\/?([a-zA-Z]+)/g)].map((m) => m[1]).filter((t) => ['svg', 'rect', 'polygon', 'defs', 'pattern'].indexOf(t) < 0).forEach((t) => bad.push(t));
    if (!/^<svg [^>]*aria-hidden="true"/.test(svg)) bad.push('読み上げる');
    if (/href|https?:|<text|<image|font/i.test(svg)) bad.push('字か外');
    return bad;
  };
  const 頁の問題 = (h) => {
    const bad = [];
    const 見出し = (h.match(/<div class="sec-head reveal">/g) || []).length + (h.match(/<h2 class="profile-label">/g) || []).length;
    if ((h.match(/<svg class="band"/g) || []).length !== 1 || !/<header>\n  <svg class="band"/.test(h)) bad.push('帯');
    if ((h.match(/<svg class="orn orn-short"/g) || []).length !== 見出し) bad.push('節の飾り');
    if ((h.match(/<svg class="orn orn-long"/g) || []).length !== 1 || (h.match(/<svg class="seal"/g) || []).length !== 1) bad.push('名前の下の飾りか銘');
    /* 2026-12-01。最初の画面の窓（黄金比の長方形の図）。一頁に一つで、銘のすぐ前に置く。 */
    if ((h.match(/<svg class="golden"/g) || []).length !== 1 || !/<\/svg>\n    <svg class="seal"/.test(h.slice(h.indexOf('<svg class="golden"')))) bad.push('窓');
    if (h.indexOf('/* ---------- 意匠（design.js、2026-11-14） ---------- */') < 0) bad.push('意匠の CSS');
    飾り(h).forEach((x) => 形(x).forEach((y) => bad.push('SVG の' + y)));
    const css = [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    if (/@font-face|@import|url\(\s*['"]?(?:https?:)?\/\//i.test(css)) bad.push('外の書体');
    return bad;
  };
  const 外れ = 生成.map((f) => [f, 頁の問題(read(f))]).filter(([, b]) => b.length);
  ok('生成した頁（' + 生成.length + ' 頁）が、帯を一本・名前の下の飾りと銘と窓を一つずつ・節の見出しごとに飾りを一つ持ち、飾りは長方形と多角形だけで読み上げず、外の書体を読まない',
     生成.length > 20 && 外れ.length === 0, 外れ.slice(0, 4).map(([f, b]) => f + '：' + b.join('・')).join(' / '));
  const top = read('index.html');
  const 壊れ = [top.replace('<svg class="band"', '<svg class="bandx"'), top.replace(/<svg class="orn orn-short"[\s\S]*?<\/svg>/, ''),
    top.replace('<svg class="seal"', '<svg class="seal"><text>TN</text></svg><svg class="seal"'), top.replace('</style>', '@font-face { font-family: X; src: url(https://example.org/x.woff2); }\n</style>'),
    top.replace(/(<svg class="orn orn-long"[^>]*?) aria-hidden="true"/, '$1'),
    top.replace(/<svg class="golden"[\s\S]*?<\/svg>/, ''), top.replace('class="golden-pole"/>', 'class="golden-pole"/><text>φ</text>')].map(頁の問題);
  ok('壊して確かめる：帯・節の飾り・銘の字・外の書体・読み上げ・窓を抜く・窓に字を入れる、のどれを崩しても落ちる（' + 壊れ.filter((b) => b.length).length + ' / ' + 壊れ.length + '）', 壊れ.every((b) => b.length > 0));

  const 字の物 = [];
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).forEach((e) => {
    if (/^(\.git|node_modules)$/.test(e.name)) return;
    const r = path.join(d, e.name);
    if (e.isDirectory()) walk(r); else if (/\.(woff2?|ttf|otf|eot)$/i.test(e.name)) 字の物.push(r);
  });
  walk('.');
  ok('字のファイル（woff・woff2・ttf・otf・eot）を一つも置いていない', 字の物.length === 0, 字の物.join(', '));

  /* 年表。五つの言語のトップの頁で、行（日と件数）が同じで、合計が行の和。 */
  const 行 = (h) => [...h.matchAll(/<li><time datetime="(\d{4}-\d{2}-\d{2})">\1<\/time><svg class="tl-bar"[\s\S]*?<\/svg><span class="tl-count">(\d+)(?: 件)?<\/span><\/li>/g)].map((m) => m[1] + ':' + m[2]);
  const 和 = (r) => r.reduce((n, x) => n + Number(x.split(':')[1]), 0);
  const 五 = ['index.html', 'index.en.html', 'index.de.html', 'index.fr.html', 'index.it.html'];
  const 年表 = (pages) => {
    const rows = pages.map((h) => 行(h));
    const totals = pages.map((h) => ((/<p class="timeline-total">([^<]*)<\/p>/.exec(h) || [])[1] || '').match(/\d+/g) || []);
    return rows[0].length > 0 && rows.every((r) => r.join() === rows[0].join()) && rows[0].every((x, i) => i === 0 || rows[0][i - 1] < x)
      && totals.every((t) => t.length === 1 && Number(t[0]) === 和(rows[0]));
  };
  const 頁五 = 五.map(read);
  ok('五つの言語のトップの頁の年表が、同じ ' + 行(頁五[0]).length + ' 行を日の順に持ち、合計（' + 和(行(頁五[0])) + ' 件）が行の和である', 年表(頁五));
  ok('壊して確かめる：年表の一行の件数か、合計か、日の順を崩すと落ちる',
     !年表([頁五[0].replace('<span class="tl-count">25 件</span>', '<span class="tl-count">24 件</span>')].concat(頁五.slice(1)))
     && !年表(頁五.map((h, i) => i === 1 ? h.replace(/(<p class="timeline-total">)(\d+)/, (m, a, n) => a + (Number(n) + 1)) : h))
     && !年表(頁五.map((h) => h.replace('datetime="2026-09-07">2026-09-07', 'datetime="2026-09-17">2026-09-17'))));

  /* 免責事項の責任の節と再利用の節。2026-11-14 に、取り寄せた消費者契約法と民法の文に照らして書き直した。 */
  const 免 = { ja: read('DISCLAIMER.md'), en: read('DISCLAIMER.en.md') };
  const 置く = {
    ja: ['民法と消費者契約法その他の法令の定めるとおり責任を負います。', 'この頁は、その責任を免除するものでも、制限するものでもありません。',
      'この頁は契約ではないので、この頁から運営者の債務は生じません。', '運営者は、同法第 8 条第 1 項が無効とする条項を置きません。',
      '責任の全部を免除する条項と、故意又は重大な過失による責任の一部を免除する条項です。', '運営者は、軽過失に限って責任の一部を免除する条項も置きません。',
      'ライセンスが運営者と消費者の間の契約に当たるときは、消費者契約法第 8 条第 1 項が無効とする部分に、運営者は拠りません。',
      '運営者は、公開物とサイトの提供を続けることも、いつでも読める状態に置くことも約束しません。'],
    en: ['as the Civil Code, the Consumer Contract Act and other laws provide.', 'This page neither excludes nor limits that liability.',
      'This page is not a contract, so no obligation of the operator arises from it.', 'The operator sets no clause that Paragraph 1 of Article 8 of that Act makes void.',
      'These are a clause that excludes all liability, and a clause that excludes part of the liability where the operator acted intentionally or with grave fault.',
      'The operator also sets no clause that excludes part of the liability for slight negligence only.',
      "Where a licence is a contract between the operator and a consumer, the operator does not rely on the part that Paragraph 1 of Article 8 of Japan's Consumer Contract Act makes void.",
      'The operator does not promise to keep offering these works and sites, or to keep them available at all times.'],
  };
  /* 無効になる形。責任を一切負わない、どんな損害にも責任を負わない、と読める文。 */
  const 無効 = { ja: /一切(の)?責任|いかなる(損害|責任)|責任を負いかねます|責任を負いません|免責されます|責任は(負わ|無い|ありません)/,
    en: /in no event|under no circumstances|not (be )?(held )?liable for any|shall not be liable|disclaims? (all|any) liability|no liability (whatsoever|of any kind)/i };
  const 条文 = JSON.parse(read('verification/statutes.json'))['条文'];
  const 免の問題 = (d) => {
    const bad = [];
    ['ja', 'en'].forEach((l) => {
      置く[l].forEach((x) => { if (d[l].indexOf(x) < 0) bad.push(l + '：' + x.slice(0, 20)); });
      const t = d[l].split('\n').filter((x) => !/^>/.test(x)).join('\n');
      if (無効[l].test(t)) bad.push(l + '：無効になる形 ' + (無効[l].exec(t) || [''])[0]);
    });
    const q = '故意又は過失によって他人の権利又は法律上保護される利益を侵害した者は、これによって生じた損害を賠償する責任を負う。';
    if ((条文['民法 第709条'] || {})['文'].indexOf(q) < 0 || d.ja.indexOf('「' + q + '」') < 0 || d.en.indexOf('「' + q + '」') < 0) bad.push('民法第709条の句が条文に無いか、引いていない');
    return bad;
  };
  const 免今 = 免の問題(免);
  ok('免責事項（日英）が、責任を法令の定めるとおりとし、消費者契約法第 8 条第 1 項が無効とする条項を置かず、ライセンスの免責のその部分に拠らないと書き、無効になる形を持たない（' + 置く.ja.length + ' 文ずつ）',
     免今.length === 0, 免今.join(' / '));
  const 免壊 = [Object.assign({}, 免, { ja: 免.ja.replace('運営者は、軽過失に限って責任の一部を免除する条項も置きません。\n', '') }),
    Object.assign({}, 免, { ja: 免.ja + '\n運営者は、公開物の利用から生じたいかなる損害についても責任を負いません。\n' }),
    Object.assign({}, 免, { en: 免.en + '\nIn no event shall the operator be liable for any damages.\n' }),
    Object.assign({}, 免, { en: 免.en.replace('This page is not a contract, so no obligation of the operator arises from it.', '') }),
    Object.assign({}, 免, { ja: 免.ja.replace('法律上保護される利益', '法律上の利益') })].map(免の問題);
  ok('壊して確かめる：文を外す・無効になる形を足す（日英）・第709条の句を変えるのどれでも落ちる（' + 免壊.filter((b) => b.length).length + ' / ' + 免壊.length + '）', 免壊.every((b) => b.length > 0));

  /* 点検の記録の節「2026-11-14：意匠と免責」。六つの欄の表、判定の数、決めた者と理由、弁護士の一文。 */
  const 記録の問題 = (t) => {
    const H = '\n## 2026-11-14：意匠と免責\n', i = t.indexOf(H), j = i < 0 ? -1 : t.indexOf('\n## ', i + H.length);
    if (i < 0 || j < 0 || t.indexOf('\n## 調べた法令\n') < j) return ['節が無いか、調べた法令の後にある'];
    const sec = t.slice(i, j), bad = [];
    const K = ['誤り', '根拠不足', '漏れ', '表現', '問題なし'];
    const t0 = sec.indexOf('| 箇所 | 法令と条 | 要件 | 事実 | 判定 | 対応 |\n| --- | --- | --- | --- | --- | --- |\n');
    const rows = t0 < 0 ? [] : sec.slice(t0).split('\n\n')[0].split('\n').slice(2).map((l) => l.replace(/^\| | \|$/g, '').split(' | '));
    if (rows.length < 8 || !rows.every((r) => r.length === 6 && K.includes(r[4]))) bad.push('表の形');
    rows.forEach((r) => { if (!/2026-11-14 に利用者が求め、Claude が決めました。[^|]*ためです$/.test(r[5] || '')) bad.push('決めた者か理由の無い行：' + (r[0] || '').slice(0, 16)); });
    const m = /この表の判定は、([^。]+)です。/.exec(sec);
    const said = m ? Object.fromEntries(m[1].split('、').map((z) => { const [k, n] = z.trim().split(' '); return [k, Number(n)]; })) : {};
    if (!m || !K.every((k) => (said[k] || 0) === rows.filter((r) => r[4] === k).length)) bad.push('判定の数');
    if (sec.indexOf('この節も、弁護士は見ていません。') < 0) bad.push('弁護士の一文');
    return bad;
  };
  const 記録 = read('docs/legal-audit-2026-11-12.md');
  const 記録今 = 記録の問題(記録);
  ok('点検の記録に「2026-11-14：意匠と免責」の節があり、六つの欄の表・判定の数・決めた者と理由・弁護士の一文がそろう', 記録今.length === 0, 記録今.join(' / '));
  const 記録壊 = [記録.replace('この表の判定は、漏れ 2、', 'この表の判定は、漏れ 3、'), 記録.replace('| 書体 | 著作権法第21条 | 同上 |', '| 書体 | 著作権法第21条 |'),
    記録.replace(/(\| 機関の標章と色 [^\n]*?)2026-11-14 に利用者が求め、Claude が決めました。/, '$1'), 記録.replace('## 2026-11-14：意匠と免責', '## 意匠')].map(記録の問題);
  ok('壊して確かめる：判定の数・表の欄・決めた者・節の見出しのどれを崩しても落ちる（' + 記録壊.filter((b) => b.length).length + ' / ' + 記録壊.length + '）', 記録壊.every((b) => b.length > 0));
}

section('10.595 <meta> では出せない安全のヘッダー');
/* frame-ancestors は <meta> の CSP では効かない。よその頁の枠に埋め込まれないように、Vercel にヘッダーで出させる。
 * ヘッダーの CSP は frame-ancestors だけを名乗る。二つ目の CSP は一つ目を狭めることしかできないので、
 * 読み込みを絞るのは、これまでどおり各頁の <meta> である。 */
{
  let cfg = null;
  try { cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')); } catch (e) { cfg = null; }
  const all = cfg && (cfg.headers || []).find((h) => h.source === '/(.*)');
  const get = (k) => ((all && all.headers) || []).filter((h) => h.key === k).map((h) => h.value);
  ok('vercel.json が読めて、すべての経路にヘッダーを付ける', all !== undefined && all !== null);
  ok('枠への埋め込みを二通りで断る（frame-ancestors none と X-Frame-Options DENY）',
     get('Content-Security-Policy').join() === "frame-ancestors 'none'" && get('X-Frame-Options').join() === 'DENY');
  ok('ヘッダーの CSP は frame-ancestors だけを名乗る',
     get('Content-Security-Policy').length === 1 && get('Content-Security-Policy')[0].split(';').map((x) => x.trim()).filter(Boolean).every((d) => d.startsWith('frame-ancestors')));
  ok('型の推測をさせず、参照元を送らず、ブラウザの機能を求めず、窓を切り離し、HTTPS を覚えさせる',
     get('X-Content-Type-Options').join() === 'nosniff' && get('Referrer-Policy').join() === 'no-referrer'
     && /camera=\(\)/.test(get('Permissions-Policy').join()) && /microphone=\(\)/.test(get('Permissions-Policy').join()) && /geolocation=\(\)/.test(get('Permissions-Policy').join())
     && get('Cross-Origin-Opener-Policy').join() === 'same-origin' && /^max-age=\d{8,}/.test(get('Strict-Transport-Security').join()));
}

/* ------------------------------------------------- 10.69 デザインに関する法的な扱いの頁（2026-11-22）
 *
 * 利用者が、サイトのデザインに関する法的な扱いの単独の頁を求めた。頁は researcher-profile の design-legal.json（日英）から出る。
 * 頁に書いた事実を、配っているものと検査の側から確かめる。ずれれば落ちる。
 * 一。生成した頁の下の欄が、その言語の版（日本語の頁は日本語、ほかは英語）を指し、道が実在の頁に着く。
 * 二。部品の表（日英で同じ行数）が挙げる画像のファイルが、配っている画像と字のファイルと過不足なく一致する。共有カードの枚数と大きさ、
 *     カードを指す頁の数、og.png の大きさ、ロゴの図形の数と色が、頁の文と合う。
 * 三。頁が挙げる書体の名が、全頁の CSS の font-family の名と同じ集まりで、共有カードの並びが update_cards.js と同じ。
 * 四。引いた条文は statutes.json の文の一字一句の部分で、引いた許諾の文は statutes.json の規約の句と LICENSE の文と同じ。
 *     README のライセンスの区分が頁の書いたとおり。英語の頁は、引いた条ごとに「訳ではなく要旨」と断る。
 * 五。見やすさの節が挙げる数（4.5:1・3:1・幅・文字 200% の幅）が検査の側の数と同じで、生成した頁がどれも動きを減らす指定を持ち、
 *     図の SVG が中身を述べた aria-label を持ち、節が名指す検査がある。
 * 六。法的な助言ではないこと、弁護士の確認を受けていないこと。どれも壊して落ちることを見る。 */
section('10.69 デザインに関する法的な扱いの頁（2026-11-22）');
{
  const DL = { ja: 'notes/design-legal.html', en: 'notes/design-legal.en.html' };
  const unent = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const pngSize = (b) => b && b.length > 24 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? b.readUInt32BE(16) + 'x' + b.readUInt32BE(20) : '';
  const 配る = [];
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).forEach((e) => {
    if (/^(\.git|node_modules)$/.test(e.name)) return;
    const r = path.posix.join(d, e.name);
    if (e.isDirectory()) walk(r); else if (/\.(png|jpe?g|gif|webp|avif|bmp|svg|ico|woff2?|ttf|otf|eot)$/i.test(e.name)) 配る.push(r.replace(/^\.\//, ''));
  });
  walk('.');
  const 生成 = PAGES.filter((f) => /<span class="updated">/.test(read(f)));
  const ctx = {
    ja: fs.existsSync(path.join(ROOT, DL.ja)) ? read(DL.ja) : '', en: fs.existsSync(path.join(ROOT, DL.en)) ? read(DL.en) : '',
    pages: Object.fromEntries(PAGES.map((f) => [f, read(f)])), 配る: 配る.sort(),
    sizes: Object.fromEntries(配る.filter((f) => /\.png$/.test(f)).map((f) => [f, pngSize(fs.readFileSync(path.join(ROOT, f)))])),
    favicon: read('favicon.svg'), st: JSON.parse(read('verification/statutes.json')),
    lic: read('LICENSE'), licCode: read('LICENSE-CODE'), readme: read('README.md'), readmeEn: read('README.en.md'),
    contrast: read('verification/check_contrast.js'), keyboard: read('verification/check_keyboard.js'), cards: read('verification/update_cards.js'),
    self: read('verification/check_site.js'),
  };
  const 文の頁 = { ja: ['法的な助言ではありません。', 'この頁は、弁護士の確認を受けていません。', '一字一句そのまま引きます。'],
    en: ['It is not legal advice.', 'This page has not been reviewed by a lawyer.', 'The English beside them is a summary, not a translation'] };
  const 問題 = (c) => {
    const bad = [];
    if (!c.ja || !c.en) return ['頁が無い'];
    /* 一。下の欄。 */
    Object.entries(c.pages).filter(([, h]) => /<span class="updated">/.test(h)).forEach(([f, h]) => {
      const foot = (/<footer>[\s\S]*?<\/footer>/.exec(h) || [''])[0];
      const want = /<html lang="ja"/.test(h) ? DL.ja : DL.en;
      const m = /<a href="([^"]+)">[^<]+<\/a> · <span class="updated">/.exec(foot);
      if (!m || path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])) !== want || !(want in c.pages)) bad.push(f + ' の下の欄の道');
    });
    /* 二。部品の表。 */
    const rows = (h) => [...((/<table class="works-table design-parts">([\s\S]*?)<\/table>/.exec(h) || [])[1] || '').matchAll(/<tr><td[\s\S]*?<\/tr>/g)].map((m) => [...m[0].matchAll(/<td data-label="[^"]*">([\s\S]*?)<\/td>/g)].map((x) => x[1]));
    const rj = rows(c.ja), re = rows(c.en);
    if (rj.length < 8 || rj.length !== re.length || !rj.every((r) => r.length === 5) || !re.every((r) => r.length === 5)) bad.push('部品の表の形');
    ['ja', 'en'].forEach((l) => {
      const cells = (l === 'ja' ? rj : re).map((r) => r[1]).join(' ');
      const named = [...cells.matchAll(/<code[^>]*>([^<]+)<\/code>/g)].map((m) => m[1]).filter((x) => /\.(svg|png|ico)$/.test(x));
      const 実 = c.配る.filter((f) => !/^og\//.test(f));
      const og = c.配る.filter((f) => /^og\/[^/]+\.png$/.test(f));
      const 外 = c.配る.filter((f) => /^og\//.test(f) && !/^og\/[^/]+\.png$/.test(f));
      const 欠け = 実.filter((f) => named.indexOf(f) < 0).concat(named.filter((f) => f !== 'og/*.png' && 実.indexOf(f) < 0)).concat(外);
      if (欠け.length || named.indexOf('og/*.png') < 0) bad.push(l + ' の部品の表と配るファイルのずれ：' + 欠け.join(', '));
      const n = Number(((l === 'ja' ? /og\/\*\.png<\/code>（(\d+) 枚、どれも 1200×630 px）/ : /og\/\*\.png<\/code> \((\d+) of them, each 1200×630 px\)/).exec(cells) || [])[1]);
      const 指す = Object.values(c.pages).filter((h) => /<meta property="og:image" content="https:\/\/cpsbvbng26-dotcom\.vercel\.app\/og\/[^"]+\.png">/.test(h)).length;
      if (n !== og.length || n !== 指す || !og.every((f) => c.sizes[f] === '1200x630')) bad.push(l + ' の共有カードの枚数か大きさ（頁 ' + n + ' / 実際 ' + og.length + ' / 指す頁 ' + 指す + '）');
      if (c.sizes['og.png'] !== '600x600' || cells.indexOf(l === 'ja' ? 'og.png</code>（600×600 px）' : 'og.png</code> (600×600 px)') < 0) bad.push(l + ' の og.png の大きさ');
      const logo = (l === 'ja' ? rj : re)[0].join(' ');
      /* 2026-12-07 にロゴを竜と剣の紋章に替えた。頁の行が、紋章であることと、紅と金の値を書く。 */
      if (logo.indexOf(l === 'ja' ? '竜と剣の紋章です。' : 'A crest of a dragon and a sword') < 0 || logo.indexOf('#8f1022') < 0 || logo.indexOf('#dcb65f') < 0) bad.push(l + ' のロゴの行');
    });
    /* ロゴは、題と型・道・長方形だけで組む。字も外への参照も持たない。色は紋章の八つだけ。 */
    const tags = [...c.favicon.matchAll(/<([a-zA-Z]+)\b/g)].map((m) => m[1]);
    const colors = [...new Set([...c.favicon.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{6})"/g)].map((m) => m[1].toLowerCase()))].sort();
    if (tags.some((t) => ['svg', 'title', 'defs', 'linearGradient', 'stop', 'path', 'g', 'rect'].indexOf(t) < 0)
        || /href|<text|<image|font/i.test(c.favicon)
        || colors.join() !== '#3d0610,#8b95a7,#8f1022,#b8862b,#d9dfe8,#dcb65f,#ffe7a3,#ffffff') bad.push('ロゴの図形か色');
    /* 三。書体。 */
    const 名 = new Set();
    Object.values(c.pages).forEach((h) => {
      const css = [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
      if (/@font-face/i.test(css)) bad.push('@font-face');
      for (const m of css.matchAll(/(?:font-family|--font-(?:sans|serif|mono))\s*:\s*([^;}]+)/g)) m[1].split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter((s) => s && !/^var\(/.test(s)).forEach((s) => 名.add(s));
    });
    ['ja', 'en'].forEach((l) => {
      const h = c[l], i = h.indexOf('<section id="d3"'), sec = i < 0 ? '' : h.slice(i, h.indexOf('</section>', i));
      const p1 = (/<p class="profile-core">([\s\S]*?)<\/p>/.exec(sec) || [])[1] || '';
      const 頁名 = new Set([...p1.matchAll(/<code[^>]*>([^<]+)<\/code>/g)].map((m) => m[1]));
      if ([...名].sort().join('|') !== [...頁名].sort().join('|')) bad.push(l + ' の書体の名が CSS と違う');
      const stack = (/font-family: ([^;]+);\n  display: flex/.exec(c.cards) || [])[1];
      if (!stack || sec.indexOf(stack.replace(/"/g, '&quot;')) < 0 && sec.indexOf(stack) < 0) bad.push(l + ' の共有カードの書体の並び');
    });
    /* 四。引いた文。 */
    const 条文 = c.st['条文'], 規約 = c.st['規約'];
    const quotes = (h) => [...h.matchAll(/<blockquote class="profile-core"(?: lang="ja")? data-statute="([^"]+)">([\s\S]*?)<\/blockquote>/g)].map((m) => [m[1], unent(m[2])]);
    const qj = quotes(c.ja), qe = quotes(c.en);
    if (qj.length < 10 || JSON.stringify(qj) !== JSON.stringify(qe)) bad.push('引いた条文が日英で違う');
    qj.forEach(([k, t]) => {
      const e = 条文[k];
      if (!e || e['文'].indexOf(t) < 0 || t.length < 10) bad.push('写しに無い引用：' + k);
      else if (require('crypto').createHash('sha256').update(e['文'], 'utf8').digest('hex') !== e.sha256) bad.push('写しの sha256：' + k);
    });
    ['著作権法 第2条', '著作権法 第10条', '著作権法 第19条', '著作権法 第20条', '商標法 第25条', '意匠法 第2条', '意匠法 第23条', '不正競争防止法 第2条', '障害者差別解消法 第2条', '障害者差別解消法 第8条']
      .forEach((k) => { if (!qj.some(([x]) => x === k)) bad.push('引いていない条：' + k); });
    const 要旨 = [...c.en.matchAll(/data-statute="[^"]+">[\s\S]*?<\/blockquote>\s*<p class="profile-core">([^<]{0,40})/g)].map((m) => m[1]);
    if (要旨.length !== qe.length || !要旨.every((x) => x.indexOf('Summary, not a translation:') === 0)) bad.push('英語の要旨の断り');
    const lic = (h, k) => [...h.matchAll(new RegExp('<blockquote class="profile-core"(?: lang="ja")? data-licence="' + k + '">([\\s\\S]*?)</blockquote>', 'g'))].map((m) => unent(m[1]));
    ['ja', 'en'].forEach((l) => {
      const ipa = lic(c[l], 'IPA'), ofl = lic(c[l], 'OFL'), cc = lic(c[l], 'CC BY 4.0');
      const I = 規約['IPAフォントライセンスv1.0 第2条'] || {}, O = 規約['SIL Open Font License 1.1 第5項'] || {};
      if (ipa.join('|') !== [I['引いた句'], I['引いた句 2']].join('|') || ofl.join('|') !== String(O['引いた句'])
          || !/^[0-9a-f]{64}$/.test(I['全文の sha256'] || '') || !/^[0-9a-f]{64}$/.test(O['全文の sha256'] || '')) bad.push(l + ' の書体の許諾の文');
      if (cc.length !== 2 || !cc.every((t) => c.lic.indexOf(t) >= 0)) bad.push(l + ' の CC BY 4.0 の文');
    });
    if (/moral/i.test(c.licCode)) bad.push('LICENSE-CODE に人格権の定めがある');
    if (c.readme.indexOf('ロゴと共有カードの画像 | [CC BY 4.0](LICENSE)') < 0 || !/\| \*\*サイトの実装\*\* [^\n]*マークアップ・スタイル・スクリプト[^\n]*\| \[MIT\]\(LICENSE-CODE\)/.test(c.readme)) bad.push('README のライセンスの区分');
    /* 五。見やすさ。 */
    const AA = Number((/const AA = ([\d.]+);/.exec(c.contrast) || [])[1]);
    const W = ((/const WIDTHS = \[([^\]]*)\]/.exec(c.keyboard) || [])[1] || '').split(',').map((x) => x.trim());
    const Z = ((/for \(const w of \[([^\]]*)\]\) \{\s*const c4/.exec(c.keyboard) || [])[1] || '').split(',').map((x) => x.trim());
    if (c.ja.indexOf('の比は、明るい側でも暗い側でも ' + AA + ':1 以上です。') < 0 || c.en.indexOf('is at least ' + AA + ':1, in the light and the dark scheme') < 0 || (c.contrast.match(/>= 3\b/g) || []).length < 2 || c.ja.indexOf('3:1 以上') < 0) bad.push('比の数');
    if (c.ja.indexOf('幅 ' + W.join('・') + ' px のどれでも') < 0 || c.en.indexOf('At widths of ' + W.slice(0, -1).join(', ') + ' and ' + W[W.length - 1] + ' px') < 0) bad.push('幅の数');
    if (Z.length !== 2 || c.ja.indexOf('幅 ' + Z[0] + ' px と ' + Z[1] + ' px で文字を 200% にしても') < 0 || c.en.indexOf('at widths of ' + Z[0] + ' and ' + Z[1] + ' px') < 0 || !/zoom|200/.test(c.keyboard)) bad.push('文字 200% の幅');
    Object.entries(c.pages).filter(([, h]) => /<span class="updated">/.test(h)).forEach(([f, h]) => {
      if (!/@media \(prefers-reduced-motion: reduce\) \{\s*\*, \*::before, \*::after \{ animation-duration: \.01ms !important; transition-duration: \.01ms !important; \}/.test(h)) bad.push(f + ' に動きを減らす指定が無い');
    });
    Object.entries(c.pages).forEach(([f, h]) => {
      for (const m of h.matchAll(/<figure class="figure[^"]*">\s*<svg ([^>]*)>/g)) if (!/role="img"/.test(m[1]) || !/aria-label="[^"]{20,}"/.test(m[1])) bad.push(f + ' の図に aria-label が無い');
    });
    const 名指し = [[c.keyboard, '辿る順が読む順と同じ'], [c.keyboard, '焦点の枠が出ない要素が無い'], [c.self, '焦点の枠を消している頁が無い'], [c.self, "の飛ばす導線に行き先がある"],
      [c.self, '頁が暗い側の色を持つ'], [c.self, '代替テキストを持ち'], [c.contrast, 'が本文中のリンクを下線で示している'],
      [c.self, "section('10.65 "], [c.self, "section('10.66 "], [c.self, "section('10.68 "], [c.self, "section('10.70 "], [c.self, "section('10.58 "], [c.self, "section('13. "], [c.self, "section('2. "], [c.self, "section('6c. "]];
    名指し.forEach(([t, s]) => { if (t.indexOf(s) < 0) bad.push('名指した検査が無い：' + s); });
    /* 六。決まった文。 */
    ['ja', 'en'].forEach((l) => 文の頁[l].forEach((s) => { if (c[l].indexOf(s) < 0) bad.push(l + '：' + s.slice(0, 16)); }));
    return bad;
  };
  const 今 = 問題(ctx);
  ok('デザインに関する法的な扱いの頁（日英）：下の欄の道（' + 生成.length + ' 頁）、部品の表と配る画像（' + 配る.length + ' ファイル）、共有カードの枚数と大きさ、ロゴの図形、書体の名、引いた条文と許諾の文、README の区分、見やすさの数と動きを減らす指定と図の aria-label、決まった文が合う',
     今.length === 0, 今.slice(0, 5).join(' / '));
  const w = (k, a, b) => Object.assign({}, ctx, { [k]: String(ctx[k]).replace(a, b) });
  const wp = (f, a, b) => Object.assign({}, ctx, { pages: Object.assign({}, ctx.pages, { [f]: String(ctx.pages[f]).replace(a, b) }) });
  const 壊し = [
    ['下の欄から道を外す', wp('index.de.html', /<a href="\.\/notes\/design-legal\.en\.html">[^<]*<\/a> · /, '')],
    ['下の欄の道を違う言語の版へ向ける', wp('notes/mission.html', '<a href="./design-legal.html">', '<a href="./design-legal.en.html">')],
    ['表から一行を外す', w('ja', /<tr><td data-label="部品">ロゴを画素にしたもの[\s\S]*?<\/tr>/, '')],
    ['配る画像を一つ足す', Object.assign({}, ctx, { 配る: ctx.配る.concat(['docs/x.png']) })],
    ['字のファイルを一つ足す', Object.assign({}, ctx, { 配る: ctx.配る.concat(['fonts/x.woff2']) })],
    ['共有カードの枚数を変える', w('en', /\((\d+) of them, each/, (m, n) => '(' + (Number(n) + 1) + ' of them, each')],
    ['ロゴに字を足す', w('favicon', '</svg>', '<text>TN</text></svg>')],
    ['頁の CSS に書体の名を足す', wp('index.html', '--font-sans: "Hiragino Sans",', '--font-sans: "Fancy Sans", "Hiragino Sans",')],
    ['共有カードの書体の並びを変える', w('cards', '"IPAPGothic", sans-serif', '"IPAPGothic", "DejaVu Sans", sans-serif')],
    ['引いた条文を一字変える', w('ja', '思想又は感情を創作的に表現したもの', '思想又は感情を創造的に表現したもの')],
    ['写しの文を一字変える', Object.assign({}, ctx, { st: JSON.parse(JSON.stringify(ctx.st).replace('業として登録意匠及びこれに類似する', '業として登録意匠又はこれに類似する')) })],
    ['英語の要旨の断りを外す', w('en', 'Summary, not a translation: a work is', 'A work is')],
    ['IPA の許諾の句を変える', w('en', '文字テキスト表現等として使用することができます', '文字テキスト表現として使用することができます')],
    ['README の区分を変える', w('readme', 'ロゴと共有カードの画像 | [CC BY 4.0](LICENSE)', 'ロゴと共有カードの画像 | [MIT](LICENSE-CODE)')],
    ['検査の幅を変える', w('keyboard', 'const WIDTHS = [1440,', 'const WIDTHS = [1600, 1440,')],
    ['比の基準を変える', w('contrast', 'const AA = 4.5;', 'const AA = 3;')],
    ['頁から動きを減らす指定を外す', wp('notes/mission.en.html', '@media (prefers-reduced-motion: reduce)', '@media (prefers-reduced-motion: no-preference)')],
    ['図から aria-label を外す', wp('index.html', /(<figure class="figure reveal">\s*<svg [^>]*?) aria-label="[^"]*"/, '$1')],
    ['弁護士の一文を外す', w('en', 'This page has not been reviewed by a lawyer.', '')],
  ];
  const 通った = 壊し.filter(([, x]) => 問題(x).length === 0).map(([n]) => n);
  ok('壊して確かめる：下の欄・表・配る画像と字のファイル・カードの枚数・ロゴ・書体の名と並び・条文と写し・要旨の断り・許諾の句・README の区分・幅・比・動き・aria-label・弁護士の一文のどれを崩しても落ちる（'
     + (壊し.length - 通った.length) + ' / ' + 壊し.length + '）', 通った.length === 0, 通った.join(', '));
}

/* ------------------------------------------------- 10.70 奥行き（2026-11-23）
 *
 * 利用者が「全てのサイトを可能な限り洗練させつつ立体的にして」と求め、Claude が段の決まりを決めた。決まりは researcher-profile の
 * README の「奥行き」と、その check_build.js の 3i にある。ここでは配っている頁の側を見る。
 * 生成した頁はどれも、面の下の色・光・縁の明かり・四つの影の段を、明るい側・暗い側・端末の設定の暗い側に持ち、値はトップの頁と同じ。
 * 動きを減らす設定では浮きを外し、紙では影と濃淡を外す。 */
section('10.70 奥行き（2026-11-23）');
{
  const 生成 = PAGES.filter((f) => /<span class="updated">/.test(read(f)));
  const KEYS = ['card-lo', 'glow', 'edge-hi', 'shadow-face', 'shadow-float', 'shadow-front', 'shadow-well'];
  const 段 = (h) => {
    const g = (re) => ((re.exec(h) || [])[1] || '').replace(/\s+/g, ' ').trim();
    const pick = (b) => KEYS.map((k) => (new RegExp('--' + k + ': ([^;]+);').exec(b) || [])[1] || null);
    const light = g(/:root \{([^}]*)\}/), dark = g(/:root\[data-theme="dark"\] \{([^}]*)\}/), auto = g(/:root:not\(\[data-theme="light"\]\) \{([^}]*)\}/);
    return { light: pick(light), dark: pick(dark), auto: pick(auto), same: dark === auto };
  };
  const 基 = 段(read('index.html'));
  const 問題 = (pages) => {
    const bad = [];
    Object.entries(pages).forEach(([f, h]) => {
      const t = 段(h);
      ['light', 'dark', 'auto'].forEach((k) => { if (t[k].some((v) => v === null)) bad.push(f + ' の ' + k + ' に段が欠ける'); });
      if (!t.same) bad.push(f + ' の暗い側の二か所が違う');
      if (JSON.stringify([t.light, t.dark]) !== JSON.stringify([基.light, 基.dark])) bad.push(f + ' の段の値がトップの頁と違う');
      const rm = (/@media \(prefers-reduced-motion: reduce\) \{\s*\*, \*::before, \*::after \{[^}]*\}([\s\S]*?)\n\}/.exec(h) || [])[1] || '';
      if (!/:hover[^{]*\{ translate: none; \}/.test(rm)) bad.push(f + ' の動きを減らす設定が浮きを外していない');
      const pr = (/@media print \{([\s\S]*?)\n\}/.exec(h) || [])[1] || '';
      if (pr.indexOf('box-shadow: none !important;') < 0 || pr.indexOf('background-image: none !important;') < 0) bad.push(f + ' の紙が影か濃淡を外していない');
    });
    return bad;
  };
  const pages = Object.fromEntries(生成.map((f) => [f, read(f)]));
  const 今 = 問題(pages);
  ok('生成した頁（' + 生成.length + ' 頁）が、面の下の色・光・縁の明かり・四つの影の段（' + KEYS.length + ' つ）を明暗の三か所に持ち、値がトップの頁と同じで、動きを減らす設定で浮きを外し、紙で影と濃淡を外す',
     生成.length > 20 && 基.light.every((v) => v) && 今.length === 0, 今.slice(0, 4).join(' / '));
  const 替 = (f, a, b) => Object.assign({}, pages, { [f]: pages[f].replace(a, b) });
  const 壊し = [
    ['端末の設定の暗い側から段を一つ外す', 替('cv.html', /(:root:not\(\[data-theme="light"\]\) \{[\s\S]*?)    --shadow-well: [^\n]*\n/, '$1')],
    ['一つの頁の影の値を変える', 替('notes/mission.html', '--shadow-float: inset 0 1px 0 rgba(255, 255, 255, .9), 1px 2px 3px', '--shadow-float: inset 0 1px 0 rgba(255, 255, 255, .9), 2px 4px 6px')],
    ['動きを減らす設定から浮きの外しを消す', 替('catalog.html', /(@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?)  [^\n]*\{ translate: none; \}\n/, '$1')],
    ['紙から影の外しを消す', 替('papers/imperial-selfhood.en.html', 'box-shadow: none !important; ', '')],
  ];
  const 通った = 壊し.filter(([, x]) => 問題(x).length === 0).map(([n]) => n);
  ok('壊して確かめる：暗い側の段・影の値・動きを減らす設定の浮き・紙の影のどれを崩しても落ちる（' + (壊し.length - 通った.length) + ' / ' + 壊し.length + '）',
     通った.length === 0, 通った.join(', '));
}

section('10.60 CI の仕事の名前が名乗っている数');

{
  const yml = read('.github/workflows/verify.yml');
  const run = (script) => {
    const r = require('child_process').spawnSync(
      'node', [path.join(ROOT, 'verification', script)], { cwd: ROOT, encoding: 'utf8' });
    const m = /(\d+) 件すべて通りました。/.exec(r.stdout || '');
    return m ? Number(m[1]) : null;
  };
  /* check_site.js 自身は呼ばない —— 呼べば自分を無限に呼ぶ。
   * いまの pass に、この節で足す分を加えたものが総数になる。 */
  const SELF_REMAINING = 1;   /* 最後の ok() の中で数えるので、残りは自分だけ */
  const counts = {
    '配色': run('check_contrast.js'),
    'サイトの構造': null,      /* 下で自分の数から出す */
    '作用素': run('check_trinity.js'),
    'キーボードで辿れるか': null,  /* ブラウザが要るので走らせない。頁数 × 7 + 2 で出す */
  };
  /* 1 頁あたり 7 件と、幅ごとに 1 件。幅の数は check_keyboard.js から読む。
   * **ここに数を書くと、幅を足したときにここだけ古くなる。** */
  {
    const kb = read('verification/check_keyboard.js');
    const m = /const WIDTHS = \[([^\]]*)\]/.exec(kb);
    const ws = m ? m[1].split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0) : [];
    const widths = ws.length;
    /* 390px 以下の幅では、本文の左右の余白も測る。一頁・一幅に一項目が増える。 */
    const narrow = /if \(w <= 390\)/.test(kb) ? ws.filter((x) => x <= 390).length : 0;
    ok('check_keyboard.js から測る幅の数を読める', widths > 0, widths + '（うち余白も測る幅 ' + narrow + '）');
    /* 文字 200% の幅（一頁・一幅に一項目）。 */
    const zm = /for \(const w of \[([^\]]*)\]\) \{\s*const c4/.exec(kb);
    const zoom = zm ? zm[1].split(',').filter((x) => parseInt(x, 10) > 0).length : 0;
    ok('check_keyboard.js から文字 200% で測る幅の数を読める', zoom > 0, String(zoom));
    counts['キーボードで辿れるか'] = PAGES.length * (8 + widths + narrow + zoom) + 4;
  }

  ok('配色の名乗りが実際と合う',
     new RegExp('配色 ' + counts['配色'] + ' 項目').test(yml),
     '実際 ' + counts['配色']);
  ok('作用素の名乗りが実際と合う',
     new RegExp('作用素 ' + counts['作用素'] + ' 項目').test(yml),
     '実際 ' + counts['作用素']);
  ok('キーボードの名乗りが実際と合う',
     new RegExp('キーボードで辿れるか ' + counts['キーボードで辿れるか'] + ' 項目').test(yml),
     '実際 ' + counts['キーボードで辿れるか']);
  {
    const m = /サイトの構造 (\d+) 項目/.exec(yml);
    const total = pass + SELF_REMAINING;
    ok('サイトの構造の名乗りが実際と合う',
       m !== null && Number(m[1]) === total,
       (m ? '名乗り ' + m[1] : '名乗りが無い') + ' / 実際 ' + total);
  }
}

/* ------------------------------------------------------------- 結果 */
console.log('\n' + '-'.repeat(56));
if (failures.length) {
  console.log(pass + ' 件が通り、' + failures.length + ' 件が通りませんでした。');
  process.exit(1);
}
console.log(pass + ' 件すべて通りました。');

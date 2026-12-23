/* 学歴と修得した科目の欄を、生成されたトップの頁から組み立てる。
 *
 *   node verification/update_readme_courses.js
 *
 * **README は手で書かない。**単位は 124 単位まで増える予定で、そのたびに
 * 日英二つの表と学歴の欄を手で直せば、いつか必ず写し忘れる。
 * 源は researcher-profile の courses.json 一つで、トップの頁がそれを刷る。
 * ここはその頁から読み直して Markdown に組み直すだけである。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MARK = ['<!-- 自己紹介:ここから -->', '<!-- 自己紹介:ここまで -->'];

const WORDS = {
  ja: { history: '経歴', earned: '修得', courses: '修得した科目',
        course: '科目', category: '区分', credits: '単位', grade: '評価',
        more: ' —— これから増えます。' },
  en: { history: 'Education', earned: 'Credits earned', courses: 'Courses I have credit for',
        course: 'Course', category: 'Category', credits: 'Credits', grade: 'Grade',
        more: ' — more to come.' },
};

/* 板の地の文を Markdown に戻す。**強調と一つだけのリンクは残す。**
 * 学校名も学んでいるものも、ここが唯一の源である site.json から来る。 */
function proseOf(html) {
  return html
    .replace(/<strong>([\s\S]*?)<\/strong>/g, '**$1**')
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
    .replace(/<a [^>]*href="\.\/([^"]+)"[^>]*>([\s\S]*?)<\/a>/g,
             '[$2](https://cpsbvbng26-dotcom.vercel.app/$1)')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/* 自己紹介の板から、地の文と目標を取り出す。 */
function readProfile(html) {
  const i = html.indexOf('<div class="profile reveal">');
  if (i < 0) return null;
  const block = html.slice(i, html.indexOf('<p class="lead', i));
  const grab = (re) => { const m = re.exec(block); return m ? proseOf(m[1]) : ''; };
  return {
    label: grab(/<h2 class="profile-label">([\s\S]*?)<\/h2>/),
    /* 修了証の段。**頁の先頭に出ているなら、README でも先頭に出す。** */
    cred: grab(/<p class="profile-now profile-cred">([\s\S]*?)<\/p>/),
    now: grab(/<p class="profile-now">([\s\S]*?)<\/p>/),
    study: grab(/<p class="profile-now profile-study">([\s\S]*?)<\/p>/),
    aimsLabel: grab(/<p class="aims-label">([\s\S]*?)<\/p>/),
    /* 科目名についての断り。**頁に出ているなら README にも出す。**
     * 片方だけに出すと、README を読んだ人は訳を公式名だと思う。 */
    caveat: grab(/<p class="path-caveat">([\s\S]*?)<\/p>/),
    /* 根幹の一段。**頁に出ているなら README にも出す。**
     * 複数の段に分かれるので、まとめて拾う。GitHub のプロフィールはここが本体である。 */
    /* 写真。**頁に出ているなら README にも出す。**
     * GitHub のプロフィールは README のほうなので、片方だけに貼ると
     * 見に来た人が見るのは、貼っていないほうになる。
     * **path は repo からの相対にする。**GitHub が raw に直してくれる。
     * **幅ではなく高さを書く。**縦横比が違う二枚が並ぶので、幅を揃えると
     * 高さがずれる。高さを揃えれば、幅は成り行きで揃って見える。
     *
     * **高さは 150 にする。**GitHub は img に
     * `height: auto; max-height: <属性>px; max-width: 100%` を注入する。
     * だから並んだ二枚の合計幅は属性の高さで決まり、欄に入らなければ折り返す。
     * GitHub が返した HTML の style をそのまま当てて測った ——
     * 200 なら合計 350px で、343px 以下の欄で折り返す。電話の幅がそれである。
     * 150 なら 263px で、280px の欄でも横に並ぶ。 */
    photos: [...block.matchAll(
      /<img class="profile-photo" src="\.\/([^"]+)" alt="([^"]*)"/g)]
      .map((m) => ({ src: m[1], alt: m[2] })),
    /* 撮影の断り。**写真を出すなら、断りも一緒に出す。**
     * 片方だけ出すと、どちらで撮ったものか分からない一枚が残る。 */
    photoNotes: [...block.matchAll(/<p class="profile-photo-note">([\s\S]*?)<\/p>/g)].map((m) => m[1].trim()),
    core: [...block.matchAll(/<p class="profile-core">([\s\S]*?)<\/p>/g)]
      .map((m) => proseOf(m[1])).filter(Boolean),
    aims: [...block.matchAll(/<li>([\s\S]*?)<\/li>/g)]
      .filter((m) => m[1].indexOf('path-') < 0)
      .map((m) => proseOf(m[1]))
      .filter(Boolean),
    /* 目標の表（達成とする時と状態の欄つき）。**頁が表で出すなら、README も表で出す。** */
    aimsHead: [...((/<table class="aims-table">[\s\S]*?<thead>([\s\S]*?)<\/thead>/.exec(block) || [])[1] || '')
      .matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => proseOf(m[1])),
    aimsRows: [...((/<table class="aims-table">[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/.exec(block) || [])[1] || '')
      .matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
      .map((r) => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => proseOf(m[1]))),
  };
}

const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

/* トップの頁の学歴から、行と科目を取り出す。
 *
 * **入れ子の <li> があるので、<li> では切らない。**科目の一覧そのものが <li> の
 * 並びで、正規表現で外側だけを取ろうとすると内側で切れる。実際に一度切れた。
 * 行の頭は path-name である。そこで切る。 */
function readPath(html) {
  const i = html.indexOf('<ol class="path">');
  if (i < 0) return [];
  const block = html.slice(i, html.indexOf('</ol>', i));
  const parts = block.split('<span class="path-name">').slice(1);
  return parts.map((row) => {
    const name = /^([\s\S]*?)<\/span>/.exec(row);
    const state = /<span class="path-state">([\s\S]*?)<\/span>/.exec(row);
    const note = /<span class="path-note">([\s\S]*?)<\/span>/.exec(row);
    const list = /<ul class="path-courses">([\s\S]*?)<\/ul>/.exec(row);
    const items = list
      ? [...list[1].matchAll(
          /<li data-category="([^"]*)" data-credits="(\d+)" data-grade="([^"]*)">([\s\S]*?)<\/li>/g)]
          .map((c) => ({ category: c[1], credits: Number(c[2]), grade: c[3],
                         /* 区分と評語の札は名前ではない。外してから読む。 */
                         name: strip(c[4].replace(/<i>[\s\S]*?<\/i>/g, '')
                                         .replace(/<b>[\s\S]*?<\/b>/g, '')) }))
      : [];
    /* **一覧があるのに一行も取れなかったら、そこで止める。**
     * 属性が一つ増えただけで上の正規表現は静かに空を返す。実際に一度返した。
     * 空のまま進むと、README から表がまるごと消える。 */
    if (list && !items.length) {
      throw new Error('path-courses を読めませんでした。属性の並びが変わった疑いがあります。');
    }
    /* 科目区分ごとの残り。**頁に表があるなら README にも出す。**数は頁が数えたものを写すだけ。 */
    const remLabel = /<p class="path-remaining-label">([\s\S]*?)<\/p>/.exec(row);
    const remTable = /<table class="aims-table path-remaining">([\s\S]*?)<\/table>/.exec(row);
    const remNote = /<p class="path-remaining-note">([\s\S]*?)<\/p>/.exec(row);
    const cells = (re, t) => [...t.matchAll(re)].map((m) => strip(m[1]));
    const remaining = remTable ? {
      label: strip(remLabel ? remLabel[1] : ''),
      head: cells(/<th[^>]*>([\s\S]*?)<\/th>/g, remTable[1]),
      rows: [...remTable[1].matchAll(/<tr data-need[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => cells(/<td>([\s\S]*?)<\/td>/g, r[1])),
      note: strip(remNote ? remNote[1] : ''),
    } : null;
    if (remTable && (!remaining.rows.length || remaining.rows.some((r) => r.length !== remaining.head.length))) {
      throw new Error('path-remaining を読めませんでした。表の形が変わった疑いがあります。');
    }
    return {
      name: strip(name ? name[1] : ''),
      state: strip(state ? state[1] : ''),
      total: strip(note ? note[1] : ''),
      items,
      remaining,
    };
  });
}

function blockFor(page, lang) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  const rows = readPath(html);
  const w = WORDS[lang];
  const p = readProfile(html);
  const out = [MARK[0], ''];
  if (p) {
    out.push('## ' + p.label, '');
    if (p.photos.length) {
      out.push(p.photos.map(
        (x) => `<img src="${x.src}" alt="${x.alt}" height="150">`).join(' '), '');
      p.photoNotes.forEach((x) => out.push('<sub>' + x + '</sub>', ''));
    }
    if (p.cred) out.push(p.cred, '');
    if (p.now) out.push(p.now, '');
    if (p.study) out.push(p.study, '');
    p.core.forEach((c) => out.push(c, ''));
    if (p.aimsRows.length) {
      out.push('**' + p.aimsLabel + '**', '',
        '| ' + p.aimsHead.join(' | ') + ' |', '|' + p.aimsHead.map(() => ' --- |').join(''));
      p.aimsRows.forEach((r) => out.push('| ' + r.join(' | ') + ' |'));
      out.push('');
    } else if (p.aims.length) {
      out.push('**' + p.aimsLabel + '**', '');
      p.aims.forEach((a) => out.push('- ' + a));
      out.push('');
    }
  }
  out.push('### ' + w.history, '',
    '| | | ' + w.earned + ' |', '| --- | --- | --- |');
  rows.forEach((r) => out.push(`| ${r.name} | ${r.state} | ${r.total} |`));
  out.push('', '### ' + w.courses, '');
  if (p && p.caveat) out.push('> ' + p.caveat, '');
  rows.filter((r) => r.items.length).forEach((r, i, all) => {
    out.push(`**${r.name}**` + (i === all.length - 1 ? w.more : ''), '',
      `| ${w.course} | ${w.category} | ${w.credits} | ${w.grade} |`,
      '| --- | --- | --- | --- |');
    r.items.forEach((c) => out.push(
      `| ${c.name} | ${c.category} | ${c.credits} | ${c.grade || ''} |`));
    out.push('', `**${r.total}**`, '');
    if (r.remaining) {
      const m = r.remaining;
      out.push(`**${m.label}**`, '', '| ' + m.head.join(' | ') + ' |', '|' + m.head.map(() => ' --- |').join(''));
      m.rows.forEach((x) => out.push('| ' + x.join(' | ') + ' |'));
      out.push('');
      if (m.note) out.push(m.note, '');
    }
  });
  out.push(MARK[1]);
  return out.join('\n');
}

function apply(readme, page, lang) {
  const file = path.join(ROOT, readme);
  const s = fs.readFileSync(file, 'utf8');
  const i = s.indexOf(MARK[0]);
  const j = s.indexOf(MARK[1]);
  if (i < 0 || j < 0) throw new Error(readme + ' に印がありません: ' + MARK.join(' / '));
  return { file, before: s, after: s.slice(0, i) + blockFor(page, lang) + s.slice(j + MARK[1].length) };
}

const PAIRS = [['README.md', 'index.html', 'ja'], ['README.en.md', 'index.en.html', 'en']];

module.exports = { blockFor, apply, PAIRS, MARK };

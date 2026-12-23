# Figshare に出すものの水準

Figshare に何を出し、何を出さないかの決まりです。
もとは CLAUDE.md の決めごと 15 です。2026-10-13 に決めました。
Figshare に出すのは、researchmap の MISC に載せられる水準のものに限ります。

## 出すもの

次のすべてを満たすものだけを出します。

- 一つの稿として完結していること。題、著者、要旨、本文、参考文献があります。
- researchmap の MISC の欄に、題・著者・公開した日・DOI を書いて載せられること。
- 学部一年次の成果か、その続きか、その修正であること。黄金比の窓の予想の続きは、これに入ります。新しい主題は出しません。
- 著者に ORCID iD が付いていること。
- 言語モデルの使い方を、紙面か記録の欄に開示していること。Claude を著者にしません。
- ライセンスが CC BY 4.0 であること。コードを添えるなら MIT です。

## 出さないもの

- 作業の途中の覚書、検査の結果の表、データだけの束。これらは GitHub に置き、版を Zenodo に保存します。
- 同じ本文がすでに Zenodo にあるもの。正本が二つになり、片方だけ直すと食い違います。
- 費用が掛かる出し方。掲載料・投稿料・有料の機能を使いません（決めごと 14）。

## いま Figshare にあるもの

| 稿 | DOI | 出した日 |
| --- | --- | --- |
| Repeated Games through a Cyclic Operator: A Golden-Ratio Threshold, Fractal Payoff Sets, and the Golden-Window Conjecture | `10.6084/m9.figshare.34419198` | 2026-10-13 |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game | `10.6084/m9.figshare.35050300` | 確かめていない（番号は 2026-11-18 に受け取った） |

一行目は、trinity-operator の games のノートを、英語の論文の形にしたものです。
この稿は凍結しており、黄金比の窓の予想の (a) と (b) を予想のまま載せています。
(a) と (b) は、2026-11-18 にノートの命題 8 と命題 9 で証明しました。予想は解決済みです。(a) と (b) の式は既知の定理の特別な場合です。δ についての連続・狭義の増加・両端の極限は、読んだ文献には見つかりませんでした。
Figshare に新しい版を出すことは利用者のアカウントでしかできず、Claude には触れられません。
ノートのほうは GitHub にあり、DOI を持ちません。
この稿の正本は Figshare です（[canonical-sources.md](canonical-sources.md)）。

二行目は、黄金比の窓の予想を解いた稿です。
一行目の新しい版ではなく、別の項目です。
ノートの命題 8 と命題 9 を、証明とともに収めています。
原稿・PDF・台本は [golden-window-resolution](https://github.com/cpsbvbng26-dotcom/golden-window-resolution) にあります。
DOI は 2026-11-18 に利用者から受け取りました。
Figshare で公開された日と、番号が指す記録の中身は、確かめていません。
学部一年次の成果の続きにあたります。決めごと 15 は、黄金比の窓の予想の続きを許しています。

`check_ecosystem.js` が、この表の DOI と [doi-index.md](doi-index.md) の Figshare の番号を突き合わせます。

## 稿に添えた技術報告（2026-12-16）

| 稿 | DOI | 出した日 |
| --- | --- | --- |
| Lean 4 formalisation of the resolution of the golden-window conjecture (Theorem 3.2(3) and Theorems A–D) | `10.6084/m9.figshare.35335351` | 2026-12-16 |
| A Lean 4 Formalisation of the Pure-Strategy Set on the Face x1 = 1 of the Three-Player Game G3: Scope, Assumptions and Checks | `10.6084/m9.figshare.35476471` | 2026-12-23 |

解決の稿の新しい部分を Lean 4 で形式化したものについて、範囲・axiom・監査・限界を書いた短い技術報告です。
Lean の束（`lean/` と根の Lean の設定）を添えます。
はじめに用意した手順は、Lean の束だけを Software として出すものでした。
それは「出さないもの」の一つ目（データだけの束）に当たります。
Claude は手順を用意する前に、この頁の決めと照らしていませんでした。
2026-11-24 の五つの品と同じ見落としです。
DOI を書く段で気づき、2026-12-16 に利用者が、短い稿にして出すことを選びました。
稿は、題・著者・要旨・本文・参考文献を持ちます。
著者に ORCID iD が付き、言語モデルの使い方を紙面と説明の欄で開示しています。
本文は CC BY 4.0、添えるコードは MIT です。
黄金比の窓の予想の続きにあたります。
新しい数学の結果は持たないので、篇の数には入れません。
表の題は、Figshare の記録の題です。
稿の PDF の題は「A Lean 4 Formalisation of the New Results in the Resolution of the Golden-Window Conjecture: Scope, Assumed Results and Audit」で、記録の題と違います。
記録の題は、束だけを出す手順のときに用意した題のままです。
記録の題を直すことは、利用者のアカウントでしかできず、Claude には触れられません。
公開は 2026-12-16（日本時間。記録の時刻は 2026-12-15T19:31:52Z）です。
Figshare の API と DataCite で、公開されていること（DataCite の状態は findable）を確かめました。
上げた二つのファイルは、こちらで作ったものと MD5 まで同じです。
記録の分類（Categories）の欄は空です。

2026-12-23 の稿は、コードの DOI の置き場の決め（下の節）に沿って出した最初のものです。
g3-face-palomar の形式化について、範囲・仮定・確かめ方・限界を書いた短い報告に、Palomar に登録したコミットの束を添えました。
稿の源は g3-face-palomar の `report/` にあります。
題は、記録の題と稿の題を、出す前に一字一句そろえました。前回の食い違いを繰り返さないためです。
種類は Preprint で、前回と同じです。
分類（Categories）と関連資料の欄は空です。直すことは利用者のアカウントでしかできず、Claude には触れられません。

## 稿ではない品（2026-11-24）

| 品 | DOI | 出した日 |
| --- | --- | --- |
| 図（Image） | `10.6084/m9.figshare.35094328` | 2026-11-24 |
| 数表（Dataset） | `10.6084/m9.figshare.35094355` | 2026-11-24 |
| 台本の束（Software） | `10.6084/m9.figshare.35094370` | 2026-11-24 |
| ポスター（Poster） | `10.6084/m9.figshare.35094385` | 2026-11-24 |
| スライド（Presentation） | `10.6084/m9.figshare.35094490` | 2026-11-24 |

この五つは、上の二行目の稿（解決の稿）に添えた品で、稿ではありません。
上の「出すもの」の一つ目（一つの稿として完結していること）を満たしません。
数表と台本の束は、「出さないもの」の一つ目（検査の結果の表、データだけの束）に当たります。
2026-11-24 に利用者が「Figshare に於ける黄金比の窓の予想のいろんなもの作って」と求め、Claude が作り、利用者が出しました。
Claude は作る前に、この頁の決めと照らしていませんでした。
食い違いに気づいたのは、出したあとで DOI を書くときです。
この頁の決めは変えていません。
これらを残すか取り下げるかは、利用者のアカウントでしか触れられません。
番号は、2026-11-24 に DataCite で読み、利用者が書くことを認めました。
中身と作り方は、[golden-window-resolution の figshare/](https://github.com/cpsbvbng26-dotcom/golden-window-resolution/tree/main/figshare) にあります。

## コードの DOI の置き場（2026-12-22）

2026-12-22 に、利用者がコードの DOI の置き場を決めました。
コードの保管の DOI は、今後すべて Figshare で出します。
証書や数表などのデータは、Zenodo の Dataset に置きます。
論文の DOI は、掲載先のものを使います。

コードは、短い技術報告の稿に添えて出します。
報告には、コードの範囲と、確かめ方と、限界を書きます。
コードだけの束は出しません。上の「出さないもの」の一つ目のままです。
決めごと 15 の条件は、報告の稿で満たします。
手本は、上の「稿に添えた技術報告（2026-12-16）」です。
この形は、利用者が同じ日に選びました。

Zenodo にあるソフトウェアの記録は、移しません。
DOI がすでに引かれているためです。
Zenodo に新しい Software の記録は作りません。これは前からの決まりです。
JOSS など、出す先が保管の DOI を求めるときも、この形で Figshare を使います。

Software Heritage への保存は、これまで Zenodo の Software の記録から起きていました。
Figshare の記録で同じことが起きるかは、確かめていません。
errata-check の `swh-save.yml` が頼む保存は、これとは別に続きます。
Figshare に出すのは利用者のアカウントです。Claude は番号を受け取って書きます（決めごと 12）。

## 出す前に確かめること

1. 上の「出すもの」の条件を、一つずつ確かめます。
2. 同じ本文が Zenodo やほかの置き場に無いことを、[doi-index.md](doi-index.md) で確かめます。
3. 出したら、受け取った DOI を doi-index.md の表と、この頁の表に足します。番号を推測して書きません。

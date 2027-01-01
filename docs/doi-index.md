# DOI の一覧

**この一覧は、リポジトリ内部の記述から起こしたものです**。作業環境から
`zenodo.org` にも `doi.org` にも届きません。DataCite の API には、2026-11-12 に届きました。
番号の種類（版の DOI か概念 DOI か）は、そこで確かめています。
2027-01-02 には、`zenodo.org` の API にも届きました。そこで確かめたのは、投稿のために置いた写しの一組だけです。

**番号の存在は疑っていません**。登録したのは著者本人であり、番号は Zenodo が発行した
ものを著者が読み取って渡しています。**確かめられないのは、書き写しが合っているかと、
どのレコードを指すかです**。決まらないものは「未確認」と書きます。番号を当てにいきません。

`check_ecosystem.js` が、この一覧と実際にリポジトリに出てくる番号を突き合わせます。
片方にしか無い番号があれば落ちます。Zenodo・SSRN・Figshare・OSF の 4 種の番号を見ます。
一覧とは、この文書の表の行のことです。散文の中で触れた番号は、一覧に入れていません。
「どこかに出てくる」は、この文書の外で数えます。この文書の中を数えると、一覧の番号が必ず見つかってしまうからです。

---

## 著者自身の Zenodo DOI

| # | DOI | 何か | 状態 |
| --- | --- | --- | --- |
| 1 | `10.5281/zenodo.17173703` | Trinity-Infinity 初版（2025年10月） | **引用してはいけない**。この系列が訂正の対象としているもの。レコードは生きたまま |
| 2 | `10.5281/zenodo.22055709` | A Naval Gazette Entry for Lieutenant Otani Tsune | 現行。史料ノートであり論文ではない |
| 3 | `10.5281/zenodo.22057583` | Manifesto of Imperial Selfhood | 現行（改訂版 2026年8月） |
| 4 | `10.5281/zenodo.22058254` | The Nobility and Exemplarity of the Celibate Individual | 現行（v2 2026年8月） |
| 5 | `10.5281/zenodo.22058624` | Trinity-Infinity Series I 改訂版 | 現行。Series I はこの番号で引く |
| 6 | `10.5281/zenodo.22058777` | Trinity-Infinity Series II 改訂版 | 現行 |
| 7 | `10.5281/zenodo.22058964` | Trinity-Infinity Series III | 現行 |
| 8 | `10.5281/zenodo.22064241` | Fragmentarian Spiritual Individualism | 現行 |
| 9 | `10.5281/zenodo.22335676` | 正義論とアルゴリズム | 現行。論点の整理であり研究成果ではない |
| 10 | `10.5281/zenodo.22335691` | researcher-profile のすべての版 | 概念 DOI。いちばん新しい版を指す |
| 11 | `10.5281/zenodo.22335692` | researcher-profile v1.0.0 | 現行 |
| 12 | `10.5281/zenodo.22649054` | errata-check v0.1.0 | 旧版。**だが消してはいけない**（下記） |
| 13 | `10.5281/zenodo.22649899` | errata-check v0.2.0 | 旧版。**だが消してはいけない**（下記） |
| 14 | `10.5281/zenodo.22685687` | errata-check v0.3.0 | 現行 |
| 15 | `10.5281/zenodo.22765695` | solitary-school v1.0.0 | 現行。版の DOI |
| 16 | `10.5281/zenodo.23114131` | 「30歳魔法使い」都市伝説の構造分析 | 現行（v1.0、2026年10月3日）。版の DOI |

## 一括置換してはいけない二つ

**`17173703` を消しません**。この番号は「訂正の対象」として指すために置いてあります。
消すと、何を訂正したのかが分からなくなります。Series II と III の参考文献欄は、
改訂版を指すつもりでこの番号を印字しています（`trinity-infinity/ERRATA.md` の E1）。
紙面は直せません。

**`22649054` と `22649899` を `22685687` に置換しません**。写して使っている側は、
それぞれ v0.1.0（`trinity-infinity`）と v0.2.0（`autonomy-and-self-cultivation`、
`naval-gazette-notes`）を写したものです。番号だけ新しくすると、写した実物と
食い違います。`check_ecosystem.js` が、写した版と書いてある DOI の対応を当たっています。

新しい番号を足したのは、道具そのものの現行版が v0.3.0 になったからです。
`CITATION.cff` と README の記章がこれを指します。写しの側は動きません。

## 確かめた番号

2026-11-12 まで、次の三つを「概念か版かを確かめていない」として置いていました。
同じ日に DataCite の記録を読み、版の関係（HasVersion と IsVersionOf）で決まりました。
対になる概念 DOI は、この表に置きます。例外は、オーバーレイジャーナルに出すために置いた写しの一組で、その節にまとめて置きます。「著者自身の Zenodo DOI」の表は成果物の番号を並べるもので、検査がその行の数を数えています。

| 番号 | 何か | 対になる番号 |
| --- | --- | --- |
| `10.5281/zenodo.22335691` | researcher-profile の概念 DOI | 版の DOI は `10.5281/zenodo.22335692`（v1.0.0） |
| `10.5281/zenodo.22765695` | solitary-school の版の DOI（v1.0.0） | 概念 DOI は `10.5281/zenodo.22765694` |
| `10.5281/zenodo.23114131` | 「30歳魔法使い」の版の DOI | 概念 DOI は `10.5281/zenodo.23114130` |
| `10.5281/zenodo.18262622` | Fragmentarian Spiritual Individualism の概念 DOI | 版の DOI は `10.5281/zenodo.22064241` ほか |
| `10.5281/zenodo.19497268` | Trinity-Infinity Series II の概念 DOI | 版の DOI は `10.5281/zenodo.22058777`（改訂版）ほか |
| `10.5281/zenodo.19512869` | Trinity-Infinity Series III の概念 DOI | 版の DOI は `10.5281/zenodo.22058964` ほか |
| `10.5281/zenodo.22335675` | 正義論とアルゴリズムの概念 DOI | 版の DOI は `10.5281/zenodo.22335676` |
| `10.5281/zenodo.22649053` | errata-check の概念 DOI | 版の DOI は `10.5281/zenodo.22649054`、`10.5281/zenodo.22649899`、`10.5281/zenodo.22685687` |

表の `10.5281/zenodo.18262622` から下の行は、2026-12-16 に足しました。
OpenAlex がこの概念 DOI で作品を立てており、名寄せの記録（`name-disambiguation.md`）がその番号を挙げるためです。
同じ日に、DataCite の記録で版の関係（HasVersion）と、作成者の ORCID iD を確かめました。

`10.5281/zenodo.22335691` は、`researcher-profile/README.md` の Software Heritage
リンクの中に一度だけ出ます。他の六箇所は `22335692` です。
書き写しの誤りではなく、概念 DOI と版 DOI の違いでした。

Software Heritage はこの DOI を origin として持っており、その snapshot `83f09cc8…` に
researcher-profile の版があります。木の名前は `cpsbvbng26-dotcom-researcher-profile-65b3622` です。
Software Heritage の中身は、利用者から受け取ったものです（`証言`）。
commit `65b3622`（`Add Zenodo and citation metadata`、2026-09-05）は researcher-profile の履歴に実在します。
`check_ecosystem.js` が当たっています。

solitary-school の番号と同じ日に、`10.5281/zenodo.22765621` も作られ、利用者が消しました。
2026-11-12 に DataCite に問い合わせると、この番号の記録はありませんでした（404）。
この一覧には載せません。載せれば、実在する番号として引かれる余地が残ります。

## OSF のプロジェクトの DOI

OSF のプロジェクトに付いた DOI です。プロジェクトは置き場を束ねる入口で、論文の引用には使いません（[identifiers.md](identifiers.md)）。
番号は小文字で書きます。DataCite は大文字で返しますが、DOI は大文字と小文字を区別しません。

| # | DOI | 何か | 状態 |
| --- | --- | --- | --- |
| O1 | `10.17605/osf.io/mq7za` | Sophaxis: An Independent Overlay Preprint Server | 現行。2026-11-12 に DataCite で確かめた。種類は Text |
| O2 | `10.17605/osf.io/7kr5n` | Takuya Nemoto: first-year research repositories（学部一年次の研究のプロジェクト。GitHub の `cpsbvbng26-dotcom` につないだ入口） | 現行。2026-11-12 に利用者から受け取り、同じ日に DataCite で確かめた。種類は Project、ライセンスは CC BY 4.0。論文の引用には使わない |
| O3 | `10.17605/osf.io/6ew38` | A confirmatory numerical scan of the golden-window conjecture on a preregistered grid（trinity-operator の黄金比の窓の予想の、確かめの走査の事前登録） | 現行。2026-11-16 20:15:06 JST に利用者が出し、2026-11-17 に承認した。DataCite の登録は 2026-11-16T21:10:44Z（2026-11-17 06:10 JST）。2026-11-17 に利用者から受け取り、同じ日に DataCite で確かめた。種類は Pre-registration（StudyRegistration）、ライセンスは CC BY 4.0。登録の文は OSF のものが優先する |

学部一年次の研究のプロジェクトは O2 です。部品は持たず、`cpsbvbng26-dotcom` 一つをつないでいます。計画は [osf.md](osf.md) にあります。
O3 はプロジェクトではなく、事前登録に付いた DOI です。登録の頁は trinity-operator の `games/PREREGISTRATION.md` にあります。

## リポジトリの保存版の DOI

2026-11-07 に、リポジトリの版を Zenodo に保存したときの番号です。上の表とは別に置きます。
上の表は成果物の番号で、こちらはそれを収めたリポジトリの記録です。論文と史料ノートは、上の表の番号で引きます。
版の番号は利用者から受け取り、DataCite の記録で確かめました。DataCite には GitHub Actions から読みに行きました。
確かめたのは、版の番号、種類、著者の ORCID iD、ライセンスと、すべての版に共通する DOI との関係（IsVersionOf）です。
R15 と R16 は、2026-11-20 に利用者から受け取り、同じ日に DataCite の記録を直に読んで確かめました。

| # | DOI | 何か | 状態 |
| --- | --- | --- | --- |
| R1 | `10.5281/zenodo.24033459` | trinity-operator v1.0.0 | 現行 |
| R2 | `10.5281/zenodo.24033458` | trinity-operator のすべての版 | 概念 DOI。いちばん新しい版を指す |
| R3 | `10.5281/zenodo.24033597` | self-correction v1.0.0 | 現行 |
| R4 | `10.5281/zenodo.24033596` | self-correction のすべての版 | 概念 DOI |
| R5 | `10.5281/zenodo.24033809` | autonomy-and-self-cultivation v1.0.1（リポジトリの保存版。論文ではない） | 現行 |
| R6 | `10.5281/zenodo.22765620` | autonomy-and-self-cultivation のすべての版 | 概念 DOI |
| R7 | `10.5281/zenodo.24033961` | trinity-infinity v1.0.0（リポジトリの保存版。論文ではない） | 現行 |
| R8 | `10.5281/zenodo.24033960` | trinity-infinity のすべての版 | 概念 DOI |
| R9 | `10.5281/zenodo.24034131` | naval-gazette-notes v1.0.0（リポジトリの保存版。史料ノートではない） | 現行 |
| R10 | `10.5281/zenodo.24034130` | naval-gazette-notes のすべての版 | 概念 DOI |
| R11 | `10.5281/zenodo.24034360` | cpsbvbng26-dotcom v1.0.0（サイトと検査の保存版） | 現行 |
| R12 | `10.5281/zenodo.24034359` | cpsbvbng26-dotcom のすべての版 | 概念 DOI |
| R13 | `10.5281/zenodo.24033372` | sophaxis v1.0.0（十の外） | 現行 |
| R14 | `10.5281/zenodo.24033082` | deposit-check v0.1.0（十の外） | 現行 |
| R15 | `10.5281/zenodo.24382288` | golden-window-resolution v1.0.0（十の外。稿は Figshare の番号で引く） | 現行 |
| R16 | `10.5281/zenodo.24382287` | golden-window-resolution のすべての版 | 概念 DOI |

## 横断の検査がまだ読まないリポジトリの保存版

verification-hub と reading-ledger の Zenodo の保存版の番号です。
2026-11-20 に利用者から受け取り、同じ日に DataCite の記録を直に読んで確かめました。
確かめたのは、題、種類、著者、ライセンス、すべての版に共通する DOI との関係（IsVersionOf）です。
横断の検査は、まだこの二つのリポジトリを読みません。
上の表に置くと、表の番号が表の外に出てくることを確かめる検査が、どこにも見つけられずに落ちます。
そのため、表ではなくここに挙げます。
二つのリポジトリを横断の検査に足したときに、上の表へ移します。

- `10.5281/zenodo.24382351`：verification-hub の最初の版（ソフトウェア、MIT）
- `10.5281/zenodo.24382350`：verification-hub のすべての版
- `10.5281/zenodo.24382375`：reading-ledger の最初の版（データセット、CC BY 4.0）
- `10.5281/zenodo.24382374`：reading-ledger のすべての版

次の番号も同じ扱いです。
budo-first-person-notes、family-history-archive、social-data-experiments の保存版です。
2026-11-20 に利用者から受け取り、同じ日に DataCite の記録を直に読んで確かめました。
確かめたのは、題、種類、著者、版、ライセンス、すべての版に共通する DOI との関係（IsVersionOf）です。
これらのリポジトリも、横断の検査に足したときに上の表へ移します。

- `10.5281/zenodo.24396795`：budo-first-person-notes の最初の版（その他、CC BY 4.0）
- `10.5281/zenodo.24396794`：budo-first-person-notes のすべての版
- `10.5281/zenodo.24397144`：family-history-archive の最初の版（データセット、CC BY 4.0）
- `10.5281/zenodo.24397143`：family-history-archive のすべての版
- `10.5281/zenodo.24397158`：social-data-experiments の最初の版（その他、CC BY 4.0）
- `10.5281/zenodo.24397157`：social-data-experiments のすべての版

## 同じ記録の前の版

史料ノートの Zenodo の記録には、前の版があります。前の版の題は A Minor Officer in the Imperial Japanese Navy でした。
別の作品ではありません。上の表には載せず、ここに分けて置きます。引くのは上の表の `22055709` です。
2026-11-11 に、DataCite の記録で版の関係（IsVersionOf）と発行日を確かめました。

| # | DOI | 何か | 状態 |
| --- | --- | --- | --- |
| V1 | `10.5281/zenodo.18525532` | A Minor Officer in the Imperial Japanese Navy（2026-02-08） | 旧版。引かない |
| V2 | `10.5281/zenodo.22055553` | A Minor Officer in the Imperial Japanese Navy（2026-08-22） | 旧版。引かない |
| V3 | `10.5281/zenodo.18525531` | 史料ノートのすべての版 | 概念 DOI。いちばん新しい版を指す |

## 数えない表に置く番号

2026-11-18 に、横断の検査が十の外の二つの配る文も走るようにしました。
そのとき、一覧に無い番号が三つ出てきました。ここに分けて置きます。
上の R の表は、検査がその行を数えて現状評価の頁と突き合わせています。ここは数えません。
どれも、この日には DataCite に届かず、確かめていません。引用には使いません。

| DOI | 何か | 出てくる所と状態 |
| --- | --- | --- |
| `10.5281/zenodo.24033371` | sophaxis のすべての版（概念 DOI と書いてある） | 2026-11-07 から sophaxis の CITATION.cff と README ほかにある。版の DOI は R13 |
| `10.5281/zenodo.24033081` | deposit-check のすべての版（概念 DOI と書いてある） | 2026-11-07 から deposit-check の CITATION.cff と README にある。2026-11-11 の deposit-check の実行の記録（`docs/runs/2026-11-11-catalog/README.md`）が、DataCite から読んだ番号として挙げている。版の DOI は R14 |
| `10.5281/zenodo.17173702` | Series I の改訂版（`22058624`）の版の関係（IsVersionOf）の先 | 2026-11-11 の deposit-check の実行の記録に一度だけ出る。何の記録かは確かめていない。Series I は上の表の `22058624` で引く |

## 別の所在にある同一本文

正本は Zenodo です。片方だけを直すと食い違います。

| 論文 | 正 | 別の所在 |
| --- | --- | --- |
| The Nobility and Exemplarity of the Celibate Individual | `10.5281/zenodo.22058254` | SSRN `10.2139/ssrn.7358779`、PhilArchive `NEMTNA`、国立国会図書館 `info:ndljp/pid/15017937`、全国書誌（電子書籍編） [`R100000039-I15017937`](https://ndlsearch.ndl.go.jp/books/R100000039-I15017937) |
| Manifesto of Imperial Selfhood | `10.5281/zenodo.22057583` | SSRN `10.2139/ssrn.7358818`、PhilArchive `NEMMOI`、国立国会図書館 `info:ndljp/pid/15017938`、全国書誌（電子書籍編） [`R100000039-I15017938`](https://ndlsearch.ndl.go.jp/books/R100000039-I15017938) |
| Fragmentarian Spiritual Individualism | `10.5281/zenodo.22064241` | PhilArchive `NEMFSI` |
| 自己実験としての名乗り（英語版 Naming as Self-Experiment） | `10.5281/zenodo.22765695` | PhilArchive `NEMNAS` |
| Trinity-Infinity Series II 改訂版 | `10.5281/zenodo.22058777` | SSRN `10.2139/ssrn.7446961` |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game（v2） | `10.5281/zenodo.25528468` | Hexagon `hexagon:2612.04870v2` |
| Exact Rational Certificates for the Equilibrium Payoff Set of the Trinity-Infinity Series II Game G3: A Generator--Checker Pipeline | `10.5281/zenodo.25662581` | Hexagon `hexagon:2612.05764v1` |
| A Naval Gazette Entry for Lieutenant Otani Tsune | `10.5281/zenodo.22055709` | SSRN `10.2139/ssrn.7449338`、Knowledge Commons `q36z2-98e12`、国立国会図書館 `info:ndljp/pid/15017939`、全国書誌（電子書籍編） [`R100000039-I15017939`](https://ndlsearch.ndl.go.jp/books/R100000039-I15017939) |

PhilArchive の `NEMNAS` は、2026-12-07 に置きました。記号は利用者から受け取りました。
置いた PDF は、solitary-school の `preprint/solitary-school-en.pdf` です。
PhilArchive の `NEMTVO-3`（The Value of Public Boys' Schools）も、2026-12-07 に置きました。記号は利用者から受け取りました。
置いた PDF は、boys-school-philosophy の `paper/boys-school-philosophy.pdf` です。
PhilArchive の `NEMCAA-2`（Celibacy, Attachment, and the Non-Reproducing Individual）も、2026-12-07 に置きました。記号は利用者から受け取りました。
置いた PDF は、利用者が SSRN から落とした版です。

国立国会図書館の番号は、デジタルコレクションの資料の番号です。DOI ではありません。
独身の論文、帝国的自己の論文、海軍公報の史料ノートが、e デポで収集されて載りました。
書誌が登録されたのは 2026-11-21 です。
番号は、2026-11-23 に国立国会図書館サーチの検索 API とデジタルコレクションの資料 API から読みました。
公開の範囲は、どれもインターネット公開です。
書誌の刊行の日付は、独身の論文が 2026-08-22、ほかの二つが 2026-08 です。

三つの書誌は、全国書誌（電子書籍編）の 2026-11-24 提供分に載りました。
提供のファイルは `digital_20261124.zip` で、中の `digital_20261124.tsv` に、三篇の行があります。
ファイルは、国立国会図書館の[全国書誌（電子書籍編）の提供の頁](https://www.ndl.go.jp/data/data_service/ebej_tsv)に置かれています。
表の `R100000039-I…` は、その行の ID です。国立国会図書館サーチの書誌の番号でもあります。
受理日は、三篇のどの行も 2026-10-06 です。収集根拠は、三篇のどの行もオンライン資料収集制度です。
2026-11-24 に、三篇の行の ID・永続的識別子・DOI が、この表の篇と合うことを確かめました。

### Zenodo に無い本文

正本が Zenodo に無いものです。いまの正本は下の所在です。正本を Zenodo に置いたら、上の表へ移します。
Machine-mediated Rediscovery は、投稿のための写しを Zenodo に置きました。
正本は SSRN のままです。写しの番号は、「オーバーレイジャーナルに出すために置いた写し（Zenodo）」の節にあります。

| 論文 | 所在 |
| --- | --- |
| Machine-mediated Rediscovery: A Case Study in Novelty, Priority, and Self-correction | SSRN `10.2139/ssrn.7537983`、PhilArchive `NEMMRA`、aiXiv.science `aixiv.261024.000001` |
| Repeated Games through a Cyclic Operator: A Golden-Ratio Threshold, Fractal Payoff Sets, and the Golden-Window Conjecture | Figshare `10.6084/m9.figshare.34419198` |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game | Figshare `10.6084/m9.figshare.35050300` |
| Celibacy, Attachment, and the Non-Reproducing Individual: A Psychiatric and Biological Re-examination of “The Nobility and Exemplarity of the Celibate Individual” | SSRN `10.2139/ssrn.7726682`、PhilArchive `NEMCAA-2` |
| Legal Risk Management by Domain for Website Operation in the Age of AI: A Case Study of a Single Operator's Sites | SSRN `10.2139/ssrn.7744398` |
| The Value of Public Boys' Schools: A Social-Scientific Perspective | SSRN `10.2139/ssrn.7744599`、PhilArchive `NEMTVO-3` |

2026-10-13 の Figshare の稿は凍結しており、黄金比の窓の予想の (a) と (b) を予想のまま載せています。
二つは、2026-11-18 に trinity-operator のノートの命題 8 と命題 9 で証明しました。(a) と (b) の式は既知の定理の特別な場合です。

SSRN に載ったのは 2026-09-30 です。番号は SSRN からの通知で受け取りました。
PhilArchive にも同じ日に置きました。記号は利用者から受け取りました。

aiXiv.science に出したのは 2026-10-24 です。番号は利用者から受け取りました。DOI ではありません。著者の種別は Human とし、言語モデルの使い方は要旨の欄に開示しました。

場の設計には DOI が含まれています。運営が場の仕組みを書いた論文（arXiv `2508.15126`）は、arXiv や論文誌と並べた機能の比較表に DOI の項目を置いています。DOI が場の計画に入っていることは、利用者から受け取りました。この稿には、2026-10-30 の時点でまだ DOI が振られていません。比較表のうち aiXiv.science 自身の欄の値は、こちらでは確かめていません。

Figshare に載ったのは 2026-10-13 です。DOI は利用者から受け取りました。trinity-operator の games のノートを、英語の論文の形にしたものです。ノートのほうは GitHub にあり、DOI を持ちません。

黄金比の窓の予想の解決の稿（Resolution of the Golden-Window Conjecture …）の DOI は、2026-11-18 に利用者から受け取りました。
2026-10-13 の Figshare の稿の新しい版ではなく、別の項目です。
ノートの命題 8 と命題 9 を、証明とともに収めています。
原稿・PDF・台本は golden-window-resolution にあります。このリポジトリは 10 リポジトリの外です。
番号が指す記録の中身と、DataCite の資源の種類は、確かめていません。

独身論の続き（Celibacy, Attachment, and the Non-Reproducing Individual …）の SSRN の DOI は、2026-11-24 に利用者から受け取りました。
2026-11-24 の時点では、題は原稿のもので、SSRN の記録とは突き合わせていませんでした。
2026-11-24 に、Crossref の API はこの DOI に Resource not found を返しました。
2026-11-25 に、Crossref の API で記録を確かめました。
記録が作られた時刻は 2026-11-24T05:11:04Z です。
Resource not found を受け取った時刻は書き留めていません。そのため、二つの前後は分かりません。
記録の題は、原稿の題と同じです。違うのは引用符の形だけで、Crossref の記録はまっすぐな引用符を使っています。
記録の著者は Takuya Nemoto です。著者には ORCID `0009-0000-1406-0547` が、ORCID の認証を経て付いています。
この DOI は、ORCID の公開の記録にも載っています。これも 2026-11-25 に確かめました。
SSRN が頁を公開した日は確かめていません。SSRN の頁は、作業の環境から開けません。
原稿は十のリポジトリのどれにも置いていません。
独身論の正本は Zenodo のままです。この続きだけ、SSRN の DOI を正本とします。2026-11-18 に利用者が決めました。
SSRN の受け付けの数は、ほかの篇と同じく、受け取った SSRN の DOI の数で数えています。

法的リスクの稿（Legal Risk Management by Domain …）と男子校の稿（The Value of Public Boys' Schools …）の SSRN の DOI は、2026-12-04（日本時間）に利用者から受け取りました。
2026-12-03T16:54Z（UTC）に、Crossref の API は法的リスクの稿の DOI に Resource not found を返しました。
2026-12-03T21:58Z（UTC）に、Crossref の API で二つの記録を確かめました。
記録が作られた時刻は、法的リスクの稿が 2026-12-03T16:47:28Z、男子校の稿が 2026-12-03T16:58:41Z です。
記録の題は、受け取った題と同じです。男子校の稿の記録だけ、アポストロフィが文字参照のまま登録されています。
二つの記録の著者は Takuya Nemoto で、ORCID の認証を経た ORCID iD（0009-0000-1406-0547）が付いています。
原稿は十のリポジトリのどれにも置いていません。
二つとも新しい主題で、学部一年次の成果の続きではありません。
決めごと 15 は新しい主題を独学の系列に足さないと決めているので、二つはその系列に数えません。

### 論文の頁をまだ作っていない本文

Zenodo にはありますが、このサイトに論文の頁も正誤表も無いものです。
論文の頁は作りません。2026-11-12 に、論文の頁と研究の系列のリポジトリを増やさないと Claude が決めたためです（[運営の決まり](governance.md)）。

| 論文 | 正 | 別の所在 |
| --- | --- | --- |
| 「30歳魔法使い」都市伝説の構造分析 —— クラスチェンジと強化解除の物語的メカニズム | `10.5281/zenodo.23114131` | Knowledge Commons `vaa96-ss949` |

公開は 2026-10-03 です。DOI は利用者から受け取りました。PDF は Grok（xAI）で起こしたもので、言語モデルの利用は紙面の末尾に開示されています。

Knowledge Commons に置いたのは 2026-10-22 です。レコードの番号は利用者から受け取りました。同じ本文です。KCWorks は DOI を振る場ですが、このレコードの DOI は受け取っていません。言語モデルの利用は、場の欄（AI Use）にも紙面と同じ中身で開示しました。

公開版には、直っていない点が三つあります。正誤表を作るまで、ここに置きます。

1. 要旨・第1章・第3.4節は、反証できないことを理由の一つに挙げながら、主張を「経験的に偽」と退けています。反証できない主張は、経験によって偽とも示せません。第3.4節が検証できないとした「場が冷える」を、第4.4節は検証できるとしています。
2. 「年齢ごとに上位の称号が続く変種」に出典がありません。第3.4節の理由4（変種どうしの矛盾）は、年齢が違えば条件も違うので、矛盾になりません。
3. 1頁目の上の欄に「公開候補：Zenodo」が残っています。公開済みの版です。

## 削除した所在

HAL に置いていた notice のうち、SSRN に同じ本文が無いものを 2026-09-26 に削除しました。
notice は PDF を持たない書誌の登録で、モデレーションを通らずに公開されます。
**人の門を一つも通っていない置き場を、業績の側から外すためです**。

残っていた 4 件も、2026-11-06 に著者が削除しました。HAL の公開の検索でも、その日のうちに 0 件になったことを確かめています。
これからは、HAL の ID はモデレーションを通って公開されたものだけを書きます。審査待ちの投稿の番号は書きません。

| HAL の ID | 本文 | 削除した日 | 本文が残る場所 | 2026-11-26 の OpenAlex が所在に挙げる作品 |
| --- | --- | --- | --- | --- |
| `hal-05759279` | Fragmentarian Spiritual Individualism | 2026-09-26 | Zenodo、PhilArchive | `W7124264941` |
| `hal-05759325` | Trinity-Infinity Series I 改訂版 | 2026-09-26 | Zenodo | 挙げない |
| `hal-05759296` | Trinity-Infinity Series III | 2026-09-26 | Zenodo | `W7153479597` |
| `hal-05759717` | 正義論とアルゴリズム | 2026-09-26 | Zenodo | `W7208835517` |
| `hal-05759721` | 自己実験としての名乗り | 2026-09-26 | Zenodo | `W7213343790` |
| `hal-05758942` | The Nobility and Exemplarity of the Celibate Individual | 2026-11-06 | Zenodo、SSRN、PhilArchive | 挙げない |
| `hal-05758968` | Manifesto of Imperial Selfhood | 2026-11-06 | Zenodo、SSRN、PhilArchive | `W7203972664` |
| `hal-05759064` | Trinity-Infinity Series II 改訂版 | 2026-11-06 | Zenodo、SSRN | `W7153175910` |
| `hal-05759080` | A Naval Gazette Entry for Lieutenant Otani Tsune | 2026-11-06 | Zenodo、SSRN、Knowledge Commons | `W7128304807` |
| `hal-05680130` | A Naval Gazette Entry for Lieutenant Otani Tsune | 確かめていません | Zenodo、SSRN、Knowledge Commons | `W7128304807` |
| `hal-05680131` | Manifesto of Imperial Selfhood | 確かめていません | Zenodo、SSRN、PhilArchive | `W7203972664` |
| `hal-05680137` | Fragmentarian Spiritual Individualism | 確かめていません | Zenodo、PhilArchive | `W7124264941` |

**削除した ID は、この表にだけ残します**。ほかの記録からは所在として外してあります。
`check_site.js` が、この表の ID へのリンクがどこにも残っていないことを確かめます。

2026-11-26 に、OpenAlex を著者の ORCID iD で引きました。
右の列に作品の番号がある 10 件の ID を、OpenAlex は 7 件の作品の所在として、まだ挙げていました。
同じ日に、hal.science はこの 10 件のどれにも 404 を返しました。
比べるために引いた `hal-00000001` は 200 を返しました。
OpenAIRE の記録も、ORCID iD で引くと、収集元（collectedfrom）に Hyper Article en Ligne をまだ挙げていました。
削除した日の列が「確かめていません」の 3 件は、この日に OpenAlex の所在から見つけて足しました。
それまで、どの記録にも書いていなかった ID です。
いつ削除したかは、記録に残っていません。

PhilArchive の `NEMFSI`（Fragmentarian Spiritual Individualism）も、2026-09-26 に削除を依頼しました。
PhilPapers は削除を依頼として受け付けるので、まだ消えていません。消えたら、この節に足します。

## 解決の稿に添えた品（Figshare）

解決の稿（`10.6084/m9.figshare.35050300`）に添えて、Figshare に置いた品です。
稿ではないので、上の「別の所在にある同一本文」の表にも、篇の数にも入れません。

| 品 | 所在 |
| --- | --- |
| 図（Image） | Figshare `10.6084/m9.figshare.35094328` |
| 数表（Dataset） | Figshare `10.6084/m9.figshare.35094355` |
| 台本の束（Software） | Figshare `10.6084/m9.figshare.35094370` |
| ポスター（Poster） | Figshare `10.6084/m9.figshare.35094385` |
| スライド（Presentation） | Figshare `10.6084/m9.figshare.35094490` |

2026-11-24 に利用者が出しました。
番号は、同じ日に DataCite で読み、利用者が書くことを認めました。
中身と作り方は、golden-window-resolution の `figshare/` にあります。
これらが Figshare の水準に合わないことは、[figshare.md](figshare.md) に書いています。

## 解決の稿に添えた技術報告（Figshare）

解決の稿の新しい部分を Lean 4 で形式化したものについて、範囲・axiom・監査・限界を書いた短い技術報告です。Lean の束を添えます。
新しい数学の結果を持たないので、上の「別の所在にある同一本文」の表にも、篇の数にも入れません。

| 品 | 所在 |
| --- | --- |
| Lean 4 の形式化の技術報告（Preprint） | Figshare `10.6084/m9.figshare.35335351` |

2026-12-16 に利用者が DOI を予約し、同じ日に公開しました。
Figshare の API と DataCite で、公開されていることを確かめました。
中身は、golden-window-resolution の `lean/` にあります。

## 解決の稿の改訂版（Hexagon）

解決の稿を改めた版が、Hexagon に公開されました。
識別子は `hexagon:2612.04870v1` で、DOI は付いていません。

| 稿 | 所在 |
| --- | --- |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game | Hexagon [`hexagon:2612.04870v1`](https://hexagonmath.org/2612.04870v1) |

公開は 2026-12-21 です。
2026-12-22 に、Hexagon の公開の頁で読みました。
モデレーションを通った稿で、査読は受けていません。
モデレーターの求めた直しを入れた、2026 年 12 月の改訂版です。
上の「別の所在にある同一本文」には入れません。
Figshare の稿（`10.6084/m9.figshare.35050300`）と、本文が同じではないためです。
Figshare の稿は凍結したままで、PDF には手を入れていません。
Hexagon の頁は、文の出どころを「主に言語モデルが書き、一部を人が確かめて理解した」と示しています。
v1 は、使った道具として Claude Code と Lean 4 だけを挙げていました。
2 回目の直しには Muse（Meta）も使っていましたが、v1 の開示はそれを書いていませんでした。

この開示を直した v2 が、Hexagon に公開されました。

| 稿 | 所在 |
| --- | --- |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game | Hexagon [`hexagon:2612.04870v2`](https://hexagonmath.org/2612.04870v2) |

頁が示す版の日付は 2026-12-21 です。
公開の知らせは 2026-12-22 に届き、同じ日に Hexagon の公開の頁で読みました。
著者の注記は、開示を直したこと（2026-12-21 の改訂の 2 回目に Muse も使ったこと）と、クロスリストを一つに減らしたことです。
クロスリストは math.CO だけになりました。投稿の画面が一つしか受け付けなかったためです。主の分類 math.DS は変わりません。
注記は、ほかに変えたところは無いと書いています。
使った道具として、Claude Code、Lean 4、Muse を挙げています。
v1 は、版の履歴に置き換えられた版として残っています。
DOI は付いていません。

v2 の写しが、Zenodo に置かれました。
利用者のアカウントで、Muse が登録しました。2026-12-23 に利用者が知らせました。

| 稿 | 所在 |
| --- | --- |
| v2 の写し（Preprint） | Zenodo `10.5281/zenodo.25528468`（全版用 `10.5281/zenodo.25528467`） |

2026-12-23 に、Zenodo の API と DataCite で、公開されていることを確かめました。
記録は版の欄に「Hexagon 2612.04870v2 (identical copy)」と書き、Hexagon の v2 と同一（IsIdenticalTo）と結んでいます。
Hexagon の PDF とのバイトの照合はしていません。ここから Hexagon に届かないためです。
Figshare の稿（`10.6084/m9.figshare.35050300`）の新しい版（IsNewVersionOf）としても結んでいます。
PDF の開示の節は、Claude Code と Muse を使ったことを書いています。
記録の説明の欄は空で、言語モデルの開示は PDF の中にだけあります。

## G3 の証書の稿（Hexagon）

三人のゲーム G3 の均衡集合の証書の稿が、Hexagon に公開されました。
新しい稿で、上の稿の新しい版ではありません。

| 稿 | 所在 |
| --- | --- |
| Exact Rational Certificates for the Equilibrium Payoff Set of the Trinity-Infinity Series II Game G3: A Generator--Checker Pipeline | Hexagon [`hexagon:2612.05764v1`](https://hexagonmath.org/2612.05764v1) |

公開は 2026-12-22 で、同じ日に Hexagon の公開の頁で読みました。
モデレーションを通った稿で、査読は受けていません。
主の分類は math.OC、クロスリストは cs.GT です。
証書と、生成器と、独立の検査器は、trinity-operator の `games/g3/` にあります（PR #102）。
頁は、文の出どころを「主に言語モデルが書き、一部を人が確かめて理解した」と示し、使った道具として Claude Code と Muse を挙げています。
要旨の中に、証書の Dataset の DOI を入れる場所が「[DOI to be inserted at publication]」のまま残っています。
Hexagon の記録には DOI が付いていません。

Hexagon の v1 の PDF の写しが、2026-12-26 に Zenodo に置かれました。
利用者のアカウントで、Muse が登録しました。番号は同じ日に利用者から受け取りました。

| 稿 | 所在 |
| --- | --- |
| Hexagon の v1 の写し（Preprint） | Zenodo `10.5281/zenodo.25662581`（全版用 `10.5281/zenodo.25662580`） |

同じ日に、Zenodo の公開の頁と DataCite の API で、公開されていることを確かめました。
版の欄は「Hexagon 2612.05764v1 (identical copy)」、公開日は 2026-12-22、ライセンスは CC BY 4.0 です。
題は Hexagon の記録と同じ綴りです。
置いた PDF の md5 は `4e4e24852812930135574b2126164ba9` です。Hexagon の PDF とのバイトの照合はしていません。
Hexagon の頁と alphaXiv の頁に同一（IsIdenticalTo）、証書の Dataset を説明する（Documents）、trinity-operator の `games/g3/` に補われる（IsSupplementedBy）と結んでいます。
記録の説明の欄には、要旨のあとに、PDF の空欄が証書の Dataset の DOI を指すことと、言語モデルの開示を置いています。
稿を引くときは、この DOI を使います。

証書の Dataset が、Zenodo に出ました。
利用者のアカウントで、Muse が登録しました。2026-12-23 に利用者が知らせました。

| 稿 | 所在 |
| --- | --- |
| G3 の証書（Dataset） | Zenodo `10.5281/zenodo.25547586`（全版用 `10.5281/zenodo.25547585`） |

2026-12-23 に、Zenodo の API と DataCite で、公開されていることを確かめました。
版は 1.0.0、公開日は 2026-12-22、ライセンスは CC BY 4.0 です。
中身は、証書の JSON と、検査の結果の表（CSV）です。
証書の JSON はすべて、trinity-operator のコミット `98f1b2b` の `games/g3/certificates/` と、md5 と大きさが一致しました。
稿（IsDocumentedBy）と、解決の稿の v2（IsDerivedFrom）に結んでいます。
生成器と検査器は、この記録に入っていません。GitHub にだけあります。
記録の説明の欄には、言語モデルの開示がありません。生成器と検査器を書いた道具の開示は、trinity-operator の `games/g3/README.md` にあります。
稿の要旨の空欄は、次の版でこの DOI に替えると、利用者が知らせました。

## alphaXiv の AI Track に置いた写し

2026-12-26 に、Hexagon に出してある数学の稿を、alphaXiv の AI Track に置きました。
利用者のアカウントで、Muse が出しました。ID は同じ日に利用者から受け取りました。

| 稿 | 所在 |
| --- | --- |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game | alphaXiv [`2612.golden-window-beta-transformations-trinity-game`](https://www.alphaxiv.org/abs/2612.golden-window-beta-transformations-trinity-game) |
| Exact Rational Certificates for the Equilibrium Payoff Set of the Trinity-Infinity Series II Game G3: A Generator--Checker Pipeline | alphaXiv [`2612.rational-certificates-equilibrium-payoff`](https://www.alphaxiv.org/abs/2612.rational-certificates-equilibrium-payoff) |

同じ日に、alphaXiv の公開の頁で二つとも読みました。
AI Track は、主に言語モデルが書いた稿の枠です。
査読は受けていません。
PDF は、Muse が Hexagon の公開の頁から落とした版を、そのまま出しました。
Hexagon の PDF とのバイトの照合はしていません。
黄金比の窓の稿は Hexagon の v2 で、主の分類は math.DS、クロスリストは math.CO です。
G3 の稿は Hexagon の v1 で、主の分類は math.OC、クロスリストは cs.GT です。
ライセンスは、どちらも CC BY 4.0 です。
要旨の欄は Hexagon の要旨に、Hexagon の版をそのまま置いたことと、文の出どころを足したものです。
G3 の要旨では、空欄の「[DOI to be inserted at publication]」を Zenodo の DOI に替え、PDF には空欄が残っていると書きました。
言語モデルの開示は、投稿の画面の欄に Claude Code と Muse を登録して示しています。

同じ日に、二つとも alphaXiv の DOI を取りました。
利用者のアカウントで、Muse が取りました。番号は同じ日に利用者から受け取りました。
DOI は投稿の画面ではなく、公開したあとの稿の管理の画面から取るものでした。費用は掛かっていません。

| 稿 | DOI |
| --- | --- |
| Resolution of the Golden-Window Conjecture and Related Results on β-Transformations with a Hole and on the Trinity-Infinity Series II Game | `10.83249/rkka-9r19` |
| Exact Rational Certificates for the Equilibrium Payoff Set of the Trinity-Infinity Series II Game G3: A Generator--Checker Pipeline | `10.83249/cehv-8s81` |

接頭辞 `10.83249` の登録機関は DataCite です。doi.org の登録機関の照会で確かめました。
二つとも、同じ日に DataCite の API で findable と出ました。publisher は alphaXiv で、指す先は上の alphaXiv の頁です。
Crossref の API では、alphaXiv の DOI は見つかりません。
どちらの稿も、引くときは Zenodo の DOI を使います。alphaXiv の DOI は、写しの所在を示すときに使います。

黄金比の窓の稿は、2026-12-26 に alphaXiv で新しい版を出しました。v1 の頁で、要旨の不等号を含む数式が二か所欠けて表示されたためです。
新しい版の画面は、題と要旨を PDF から読み直しました。
そのため、その版の頁では、不等号の二か所は正しく表示されましたが、別の崩れが出ました。
題の「with a Hole」が「With a Hole」になり、DataCite の記録の題もこの綴りになりました。
要旨の和の式の添字 `A_\delta` が `A` になり、`11.4760\ldots` の点が崩れました。
要旨の末尾にあった、Hexagon の版をそのまま置いたことと文の出どころの二文が、要旨から消えました。
PDF の本文には、どの崩れもありません。

2026-12-27 に、もう一度新しい版を出しました。
利用者のアカウントで、Muse が出しました。
題と要旨は、画面が自動で埋めた中身を消し、全文で貼り直しました。
頁の版の表示は v3 です。これは Muse の報告で、こちらで読んだ頁には版の欄が出ていませんでした。
同じ日に、公開の頁で読み直しました。
題は「with a Hole」に戻っています。
要旨には、添字の `A_\delta`、`11.4760\ldots`、末尾の二文がそろっています。
同じ日の 08:42（UTC）に、DataCite の記録も更新されました。
DataCite の記録の題も「with a Hole」で、要旨の末尾の二文もあります。
DataCite の記録は、alphaXiv の頁の題と要旨を写しているようです。
分類の表示は、主の分野が数学、副の分類が math.CO と math.DS になりました。これは Muse の報告で、こちらでは確かめていません。
言語モデルの道具の欄の「行ったこと」には、「論文の執筆、解析、計算」と入れました。
alphaXiv には、公開した稿を消す機能がありません。取り下げだけができます。

## G3 の面の形式化の技術報告（Figshare）

三人のゲーム G3 の面 x1 = 1 の集合についての Lean 4 の形式化（g3-face-palomar）を、短い技術報告とコードの束にして Figshare に出しました。

| 稿 | 所在 |
| --- | --- |
| A Lean 4 Formalisation of the Pure-Strategy Set on the Face x1 = 1 of the Three-Player Game G3: Scope, Assumptions and Checks | Figshare `10.6084/m9.figshare.35476471` |

公開は 2026-12-23（07:56Z）です。番号は、利用者が予約して受け取り、知らせました。
同じ日に、DataCite（状態は findable、種類は Preprint）と Figshare の API で確かめました。
上げた二つのファイル（報告の PDF と、コミット `617598c` の束の zip）は、こちらの手元のものと MD5 まで同じです。
束のコミットは、Palomar に PALOMAR-2026-12-23-000098 の版 1 として登録されたものです。番号は提出の頁で見たもので、2026-12-23 の時点では Palomar の公開データにまだ出ていません。
報告の本文は Claude Code が書き、紙面と説明の欄で開示しています。Lean の形式化は Muse が書きました。どちらも著者ではありません。
報告は CC BY 4.0、コードは MIT です。査読は受けていません。
記録の頁の URL は、題を付ける前に番号を予約したため、`Untitled_Item` を含む形になっています。DOI からは正しく開きます。

## 削除された道具の記録（Harvard Dataverse）

errata-check と deposit-check を、Harvard Dataverse に登録していました。
2026-12-19 に利用者が登録して公開を申請し、番号を渡しました。
どちらも公開されないまま、下書きが削除されました。
2026-12-21 に、利用者がそのことを知らせました。

| 道具 | DOI | 状態 |
| --- | --- | --- |
| errata-check | `10.7910/DVN/B8H39I` | 下書きのまま削除。公開されていない |
| deposit-check | `10.7910/DVN/OE8SFN` | 下書きのまま削除。公開されていない |

2026-12-21 の昼に、Dataverse の API にどちらも尋ねました。
どちらも 401 で、鍵なしには読めない下書きのままでした。
削除の知らせのあと、同じ日に DataCite の API にどちらも尋ねました。
どちらも 404 で、番号は登録されていません。
Dataverse の側で削除されたことは、作業環境から Dataverse に届かないので確かめていません。
二つの番号は、解決しない番号として残します。
引用には使わず、各リポジトリの README と CITATION.cff にも書きません。

## オーバーレイジャーナルに出すために置いた写し（Zenodo）

JDMDH は、Zenodo・HAL・arXiv に置いた稿を審査します。誌の投稿の手引きにそう書いてあります。
Machine-mediated Rediscovery の正本は SSRN にあるので、JDMDH に出すために写しを Zenodo に置きました。
置いたのは利用者で、番号は利用者から受け取りました。
全バージョン用の DOI も、この節に置きます。写しの二つの番号を、一か所にまとめるためです。

| DOI | 何か | 状態 |
| --- | --- | --- |
| `10.5281/zenodo.25870278` | Machine-Mediated Rediscovery（Zenodo の写し） | 版の DOI。種類は Preprint。版の欄は空 |
| `10.5281/zenodo.25870277` | 同じ写しのすべての版 | 全バージョン用の DOI |

2027-01-02 に、Zenodo の記録の API を読みました。
読んだことは次のとおりです。
- 二つの番号の組は、API の doi と conceptdoi に合います。
- ライセンスは CC BY 4.0 です。
- 著者は Nemoto, Takuya で、ORCID iD が付いています。所属の欄は空です。
- 説明の欄には、要旨と、言語モデルの利用の開示があります。
- 公開日は 2027-01-01 です。作成の時刻は、日本時間で 2027-01-02 の 0 時 31 分です。
- 題の大文字は、SSRN の PDF の紙面と同じ形です。Sophaxis の目録の題とは、大文字の位置が違います。

ファイルは SSRN の PDF そのままです。
記録の MD5 は、Sophaxis の `data/pdf/2026.0002v1.pdf` と合いました。
SHA-256 が合うことは、利用者の知らせによります。
同一（Is identical to）として結んだ先は、SSRN、JDMDH の投稿の頁、Sophaxis の頁、PhilArchive、aiXiv.science の五つでした。
JDMDH の投稿の頁は、種類を記事として結んでありました。投稿は審査の前で、まだ記事ではありません。
2027-01-02 に、利用者の許可のもとで Muse がその行を外しました。
残りの四つは変わらず、版は v1、DOI も同じです。
Claude が記録の頁で確かめました。
写しは新しい成果物ではないので、篇の数にも「著者自身の Zenodo DOI」の件数にも入れません。

## 研究の系列の外の記録（Zenodo）

研究の系列の外にある、創作のサイトの記録です。
リポジトリ `tenki-kenri-ryu` の成立を、日付と変更の記録で確かめた稿で、DOI は `10.5281/zenodo.25253067` です（Preprint）。
2026-12-16 に利用者が公開しました。
Zenodo の記録で、公開されていることと、上げた三つのファイルがこちらで作ったものと MD5 まで同じことを確かめました。
同じ記録に、そのサイトの本の第1版（日英）を一次資料として添えています。
篇の数にも、プロフィールの研究の一覧にも入れません。
そのリポジトリは、自らを研究の系列ではないと定めています。
表に載せないのは、横断の検査が表の番号を研究の系列の中で探すためです。
流派の名は、そのサイトの中でだけ使う決まりなので、ここには書きません。

## 第三者の SSRN DOI

著者のものではありません。引用している他人の論文です。書き換えません。

| DOI | 文献 | 所在 |
| --- | --- | --- |
| `10.2139/ssrn.2477899` | Barocas & Selbst, "Big Data's Disparate Impact" (2016) | `justice-and-algorithms/docs/issues/disparate-impact.md` |
| `10.2139/ssrn.3063289` | Wachter, Mittelstadt & Russell, "Counterfactual Explanations without Opening the Black Box" (2018) | `justice-and-algorithms/docs/issues/explainability.md` |

## 実在しない番号

道具の見本と試験に使っています。検索に拾われても中身はありません。

| DOI | 所在 |
| --- | --- |
| `10.5281/zenodo.00000001` | `errata-check/examples/minimal/` |
| `10.5281/zenodo.00000002` | 同上、および `errata-check/README.md` |
| `10.5281/zenodo.99999999` | `errata-check/tests/check_tool.py` |
| `10.5281/zenodo.1` | `doi-index-check/verification/check_tool.js`。DOI の斜線を潰さないことを見る |

## 例として置いた番号

十の外の二つのリポジトリが、使い方の例と様式の書き方の例に置いている番号です。
著者のものではありません。番号が実在するか、何を指すかは確かめていません。
2026-11-18 に、横断の検査がこの二つの配る文も走るようにしたので、ここに並べました。

| DOI | 所在 |
| --- | --- |
| `10.2139/ssrn.0000000` | `sophaxis/.github/ISSUE_TEMPLATE/submission.yml` と `submission-ja.yml` の書き方の例。2026-11-23 に、Zenodo の形の例から替えました |
| `10.5281/zenodo.1234567` | `deposit-check/README.md` の使い方の例 |
| `10.5281/zenodo.2345678` | 同上 |
| `10.6084/m9.figshare.7654321` | 同上 |
| `10.2139/ssrn.7654321` | 同上 |
| `10.2139/ssrn.8765432` | 同上 |

## DOI を持たないもの

2026-11-07 に、十のリポジトリのすべてが Zenodo の DOI を持ちました。
errata-check・justice-and-algorithms・researcher-profile・solitary-school の番号は、上の「著者自身の Zenodo DOI」の表にあります。
残りの六つの番号は、「リポジトリの保存版の DOI」の表にあります。
それまでこの節には、DOI を持たないリポジトリを六つ並べていました。

## Zenodo のコミュニティ

2026-11-07 に、Zenodo に Sophaxis のコミュニティを開きました。
所在は <https://zenodo.org/communities/sophaxis> です。
これは DOI ではなく、記録の集まりです。
入れるのは、Sophaxis に載っている稿のうち、Zenodo にあるものだけです。
公開であること、誰でも投稿できること、追加がどれも審査を経ることは、Zenodo の API で確かめました。
Zenodo との提携ではありません。

---

**関連** —— どれを正とするかは [canonical-sources.md](canonical-sources.md) に固定してあります。

# 正本の優先順位

同じ内容が複数の場所にあるとき、**どれを正とするか**を固定します。
新しい順位を作るのではなく、**すでにそう運用しているもの**を書き留めるだけです。

---

## 種類ごとの正本

| 対象 | 正本 | 理由 |
|---|---|---|
| **論文の PDF と書誌** | **Zenodo** | DOI が付き、版が固定されます。GitHub 上の PDF は同じものの控え |
| **実装と版管理** | **GitHub** | 履歴・差分・CI がある。Zenodo のアーカイブは特定時点の写し |
| **著者の識別子** | **ORCID** `0009-0000-1406-0547` | 同姓同名と区別できる唯一の識別子 |
| **公開の入口** | **Vercel** `https://cpsbvbng26-dotcom.vercel.app/` | 核の主張・撤回・全成果への導線が一枚にある。2026-10-27 に GitHub Pages から移した |
| **撤回と正誤** | **`trinity-infinity/ERRATA.md`** | 何が撤回されたかは、ここだけが正 |

---

## 縄張りは castle.md にある

**城の縄張り図は、この repo の [castle.md](castle.md) が持っています**。2026-11-12 に README から移しました。十のリポジトリと
その外側を、城の部位に当てて並べてあります —— 天守閣・本丸・石垣・出丸・
武具蔵・作事方・二の丸・三の丸、そして堀・狭間・物見櫓・番所・大手門・
搦手・虎口・高札場・検地帳・城絵図・検分状。

**ここで同じ語を、別のものに当てません**。この文書は README が言うところの
`城絵図` です。絵図が縄張りと食い違えば、絵図のほうが誤りです。

**2026年9月17日、実際に食い違わせました**。外のプロフィール頁を `本丸` と呼びながら、
README では `本丸` が `trinity-infinity` を指したままでした。同じ語が二つを指していました。

**2026年9月18日、README のほうを組み直しました**。外の六つが `本丸` です。
`trinity-infinity` は `詰丸` に移しました。最後に退く曲輪です。
いま `本丸` は、両方の文書で同じ六つを指しています。

---

## 同じ人物について、別の媒体に別の記述があるとき

**大谷恒について、GitHub の外にも記述があると外部の点検が述べています**（Google Sites の家系図。
`docs/external-evaluations.md` の九件目）。その媒体は作業環境から開けないので、内容は確かめていません。

| 対象 | 正 | 理由 |
| --- | --- | --- |
| **1943年9月11日時点の階級・受章・假記番号** | **史料ノート**（`10.5281/zenodo.22055709`） | 原資料（JACAR `C12070491000`）に当たって書いてある |
| **最終階級・乗艦・配置** | **どこも正ではない** | 公報だけでは確定できないと、そのノート自身が書いている |
| 続柄 | 先祖の公的記録の頁 | 根拠を文書・証言・未確認に分けてある |

**階級が二つ出てくることは、それ自体では矛盾ではありません**。公報が記録しているのは、その日の階級です。
のちの昇進を否定しません。**問題は事実ではなく確度です** —— こちらが「確定できない」と書いていることを、
別の媒体で確定して書けば、同じ著者が二つの基準を使っていることになります。

**揃え方は一つしかありません**。別の媒体の断定に、それを支える別の出典を付けるか、断定をやめるかです。
こちらの記述を、確度の低いほうへ合わせることはしません。

---

## 論文に DOI が複数あるとき

引用には Zenodo を使います。

| 論文 | 正（Zenodo） | 別の DOI と所在 |
|---|---|---|
| The Nobility and Exemplarity of the Celibate Individual | `10.5281/zenodo.22058254` | SSRN `10.2139/ssrn.7358779`、国立国会図書館 [`info:ndljp/pid/15017937`](https://dl.ndl.go.jp/pid/15017937)（[全国書誌（電子書籍編）](https://ndlsearch.ndl.go.jp/books/R100000039-I15017937)の 2026-11-24 提供分に収録） |
| Manifesto of Imperial Selfhood | `10.5281/zenodo.22057583` | SSRN `10.2139/ssrn.7358818`、国立国会図書館 [`info:ndljp/pid/15017938`](https://dl.ndl.go.jp/pid/15017938)（[全国書誌（電子書籍編）](https://ndlsearch.ndl.go.jp/books/R100000039-I15017938)の 2026-11-24 提供分に収録） |
| A Naval Gazette Entry for Lieutenant Otani Tsune | `10.5281/zenodo.22055709` | SSRN `10.2139/ssrn.7449338`、Knowledge Commons [レコード](https://works.hcommons.org/records/q36z2-98e12)、国立国会図書館 [`info:ndljp/pid/15017939`](https://dl.ndl.go.jp/pid/15017939)（[全国書誌（電子書籍編）](https://ndlsearch.ndl.go.jp/books/R100000039-I15017939)の 2026-11-24 提供分に収録） |
| The Trinity-Infinity Framework, Series II | `10.5281/zenodo.22058777` | SSRN `10.2139/ssrn.7446961` |
| 「30歳魔法使い」都市伝説の構造分析 | `10.5281/zenodo.23114131` | Knowledge Commons [レコード](https://works.hcommons.org/records/vaa96-ss949) |

SSRN 版は同一本文です。片方だけを直すと食い違うため、**Zenodo を正**とします。

Knowledge Commons のレコードも同一論文の別の所在です。**二つのレコードが DOI を
持つかどうかは未確認です**（外部への接続が遮断されているため、この環境から
確かめられません）。持っているなら、URL ではなく DOI を書きます。

番号の全一覧は [doi-index.md](doi-index.md) にあります。確かめていない番号も、確かめていないと書いてあります。

### 引用してはいけない DOI

| DOI | 理由 |
|---|---|
| `10.5281/zenodo.17173703` | Trinity-Infinity Series I の**初版（2025年）**。この系列が訂正の対象としているもの。改訂版は `10.5281/zenodo.22058624` |

Series II・III の参考文献欄は、改訂版を指すつもりでこの初版の番号を書いています。
**印刷された PDF は直しません**。代わりに `ERRATA.md` の E1 に記録してあります。
どちらが正かは、PDF ではなく ERRATA.md で判断します。

---

## Zenodo との連携についての但書

Zenodo を正としていますが、この連携は自動ではありません。
上の表を「仕組みで保証されている」と読まれると誤ります。実際にどこまで保証されて
いるかを、ここに書き出します。

### 1. この作業環境から Zenodo へは、何も送れません

Zenodo には、GitHub の Release を拾って版を固定し DOI を付ける連携があります。
**この作業環境からは、その入口に触れられません**。タグの push が 403 で通らないため、
Release を作れないからです。

Zenodo への登録も、新しい版の作成も、すべて著者が手で行っています。
この環境がしているのは、受け取った番号を書き写すことだけです。

### 2. 番号は転記であって、確認ではありません

`zenodo.org` にも `doi.org` にも、この環境からは届きません。
DataCite の API には、2026-11-12 に届きました。届いたのは記録を読むことだけで、書き込むことはできません。

**番号が実在しないと言っているのではありません**。登録したのは著者本人です。
番号は Zenodo が発行したものを、著者が読み取って渡しています。
**存在は著者の証言で立っています**。登録簿が根拠を「紙面」と「証言」に分けて
どちらも数えているのと、同じ扱いです。

確かめられないのは、その先です。

| 疑っていないこと | 確かめられないこと |
|---|---|
| 番号が Zenodo で発行されたこと | ここに書き写した文字列が、その番号と一字一句同じか |
| 著者がそれを読み取ったこと | その番号が、指すつもりのレコードを指しているか |

起きる誤りは、存在ではなく書き写しのほうです。
`10.5281/zenodo.22335691` と `...692` の食い違いがその例で、六箇所が `692`、
一箇所だけが `691` です。書き写しの誤りか、概念 DOI と版 DOI の違いかは、
レコードを開かなければ決まりません（次の節）。決まらないものは「未確認」と
書いてあります（[doi-index.md](doi-index.md)）。

この例は、2026-11-12 に DataCite の記録で決まりました。`...691` は概念 DOI で、`...692` が v1.0.0 の版の DOI です。
書き写しの誤りではありませんでした。

### 3. 版の DOI か、概念 DOI かも、判別できません

Zenodo は、全版を代表する DOI（concept DOI）と、その版だけを指す DOI（version DOI）
を別に発行します。一覧にある番号がどちらなのかは、この環境からは分かりません。
Zenodo のレコードを開かなければ判別できないからです。

「最新版を指したい」場合に使うべき番号は、この一覧からは選べません。
`10.5281/zenodo.22335691` を未確認のまま置いていたのは、この区別が付かなかったためです。
2026-11-12 に、DataCite の記録の版の関係（HasVersion と IsVersionOf）で区別が付きました。
Zenodo のレコードは、いまも開けません。

### 4. 食い違ったときは Zenodo が正です

書誌、ライセンス表示、版の日付。GitHub 側の記載と Zenodo 側の設定が食い違った
場合は、**Zenodo を正とします**。GitHub 上の PDF は控えです。

これは `trinity-infinity/README.md` にある注記と同じ扱いです。

### 5. 新しい版を作っても、ここの PDF は変わりません

Zenodo で新しい版を作ることと、このリポジトリの PDF を差し替えることは、
別の操作です。公開済みの PDF は改変も再生成もしません。
誤りが見つかったときに直すのは、PDF ではなく `ERRATA.md` のほうです。

逆も同じで、ここで正誤表を直しても Zenodo 側のレコードは変わりません。

### 6. Release が無いことは、何も意味しません

タグの push が 403 で通らないため、この環境から Release を作った実績はありません。
GitHub に Release が並んでいないことから、Zenodo の登録状況は推測できません。

### 7. この環境がしないこと

| | |
|---|---|
| **番号を推測して埋めない** | 受け取った番号だけを書きます |
| **Release を勝手に作らない** | Zenodo での公開と版の作成は著者の操作です |
| **タグを push しない** | 通らないだけでなく、勝手に版を切らないためでもあります |

---

## 外部からの評価が付く先

外部の公開レビューの場が受け付けたのは **SSRN の DOI** だけでした。Zenodo の DOI は
対象外です。つまり「引用は Zenodo で」と固定している一方で、**第三者の評価は
SSRN 側にしか残りません**。片方だけを見た読者は、もう片方に気づきません。

SSRN 版があるのは四篇です。Trinity-Infinity の Series I と III、Fragmentarian は、
この経路では評価を受けられません。三篇とも弾かれています。
Series I の改訂版と Series III は 2026-09-18 に落とされました。

記録は [external-evaluations.md](external-evaluations.md) にあります。

## 本丸は六つある —— 特性ごとに一つ

**本丸と正本は別のものです**。ここを混ぜると、どちらの規則も効かなくなります。

| | 何を決めるか | どこ |
| --- | --- | --- |
| **正本** | **写しが食い違ったとき、どちらが勝つか** | 論文は Zenodo、識別子は ORCID、実装は GitHub、撤回は `ERRATA.md` |
| **本丸** | **人を探しに来た者が、どこに着くか** | 下の六つ |

**Zenodo は本丸ではありません**。プロフィールの頁を持たないためです。論文の正本では
ありますが、**そこに着いても人は出てこない**。番号と PDF が出てきます。

**本丸は特性ごとに一つずつ置きます**。六つを一つに寄せません。読者の来る道が六本あり、
どの道から来ても本丸に着くようにするほうが、一つを本丸と決めて残りを門にするより
壊れにくい。

| 特性 | 本丸 | 運営 | 性格 |
| --- | --- | --- | --- |
| **国内** | **researchmap** | **JST**（科学技術振興機構）が提供、**NII**（国立情報学研究所）が研究開発 | 国の機関 |
| **欧州** | **CV HAL** `cv.hal.science/nemoto-takuya` | **CCSD**（Centre pour la communication scientifique directe）—— **CNRS** の一部門 | 国の機関 |
| **哲学分野** | **PhilPeople** | **PhilPapers Foundation** と、Western University の **Centre for Digital Philosophy** | 学界の非営利。国の機関ではない。購読で自立している |
| **英語圏の社会科学** | **SSRN** | **Elsevier**。2016年5月に買収 | 営利企業。国の機関ではない |
| **引用の索引** | **Google Scholar** | **Google**。2004年11月20日に公開。Google は 2015年から Alphabet Inc. の完全子会社 | 営利企業。国の機関ではない |
| **平易な説明** | **Kudos** | **Kudos Innovations Ltd**（英国オックスフォード。2013年設立） | 営利企業。国の機関ではない |

**運営の三行は `検索で確認（原典未読）` です**。`researchmap.jp`・`hal.science`・
`philpeople.org` のいずれにも作業環境から届きません。公式の記載そのものは読んでいません。

**六つのうち三つは営利企業が持っています**。SSRN と Google Scholar と Kudos です。

そしてその三つはいずれも、同じ手が計測も持っています。

| 本丸 | 同じ手が持つ計測 |
| --- | --- |
| SSRN（Elsevier） | **PlumX**（Elsevier） |
| Google Scholar（Google） | **被引用数**（Google Scholar 自身が数える） |
| Kudos（Kudos Innovations） | **共有の経路と閲覧の数**（Kudos 自身が数える） |

**本丸と計測が同じ手にあります**。三例あります。そこは分けて読みます。
置いた先が数えているとき、数は独立した外部の目ではありません。

**これは規則ではありません**。営利であれば必ず数える、という話ではなく、
**いま並んでいる三つがそうだというだけです**。四つ目が出てきたときに
同じとは限りません。

**Kudos の欄には、他所の数も混ざります**。自分で数えているのは共有の経路と閲覧で、
**Altmetric の点数と被引用数は引いてきたものです**（前者は Altmetric、
後者は Crossref）。同じ画面に並んでいても、出所が違います。

**欧州の本丸は CV HAL であって、HAL そのものではない**（利用者の指摘）。
**HAL は置き場で、CV HAL がその上に立つ面です**。両方とも CCSD が動かしていますが、
人を探しに来た者が着くのは面のほうです。

置き場と面を分けるのは、他の本丸でも同じです。

| 本丸（面） | その下の置き場 |
| --- | --- |
| CV HAL | HAL |
| SSRN の著者頁 | SSRN |
| Google Scholar の著者頁 | Google Scholar の索引 |

researchmap と PhilPeople と Kudos は、面と置き場が同じ一つです。

**researchmap と HAL の論文の枠に入れるものは限っています**。学位論文、分野の区分で Q1 の誌、
分野のダイヤモンド・オープンアクセスの査読誌に載ったものだけです。ほかはワーキングペーパー・
プレプリント・MISC として扱います（[submission-disclosure.md](submission-disclosure.md) の
2026-09-26 の節）。

**論文以外の枠の下限は、SSRN・PhilPapers・Hexagon のどれかに載っていることです**。
Hexagon は 2026-12-23 に足しました。利用者が決めました。
Hexagon は、人のモデレーターが一本ずつ見て公開する場です。査読ではなく、モデレーションを通っています。
arXiv は 2026-12-27 に外しました。参照するだけにしたためです（[経路ごとの、出さない理由](routes.md#arxiv-について)）。arXiv に載った稿は、もとから一つもありません。
**Zenodo にしか無いものは、業績の枠に入れません**。Zenodo は、それらのスクリーニングを
通らなかったものを研究の透明性のために置いておく場として扱います。
引用に使う正の DOI が Zenodo であることは変わりません。

**作品の枠に入れるものも限っています**。
リポジトリの登録簿に載った自作運営サイト、Palomar の登録、Lean Pool への取り込み、aiXiv.science の稿のどれかです。
2026-12-23 に利用者が決めました。
リポジトリの登録簿は、ROAR や FAIRsharing のように、リポジトリを登録する場を指します。大学の機関リポジトリそのものではありません。
どの場も査読をしていません。載ったことは、場の基準を満たしたことだけを示します。

| 作品 | 種類 | 所在 |
| --- | --- | --- |
| Sophaxis | 登録簿に載った自作運営サイト | ROAR `27422`（FAIRsharing `9430` は記録が公開、キュレーターの審査待ち） |
| 黄金比の窓の予想 定理 3.2(3) の条件付き Lean 4 形式化 | Palomar | `PALOMAR-2026-12-19-000318` |
| Trinity-Infinity 第 4 論文 面 x1 = 1 上の純粋戦略の集合の Lean 4 形式化 | Palomar | `PALOMAR-2026-12-23-000098` |
| 符号付きグラフの構造的均衡 | Lean Pool | [`LeanPool/SignedGraphBalance`](https://leanpool.github.io/lean-pool/LeanPool/SignedGraphBalance.html) |
| Machine-mediated Rediscovery | aiXiv.science | `aixiv.261024.000001` |

Machine-mediated Rediscovery は、SSRN と PhilArchive にも載っているので、論文以外の枠にも数えています。

Lean Pool の文書の頁は、それまでの巡回では開きませんでした。2027-01-01 に開くことを、Claude が検索の道具で確かめました。頁には Status: verified と出ています。

**researchmap の公開範囲は、研究者のみを基本にしています**。
一般に公開するのは、数学の項目と平和活動の項目だけです。
2026-12-23 に利用者が決めました。

HAL は 2001年に École normale supérieure で始まり、のちに CCSD へ移っています。
PhilPapers Foundation は David Bourget（Western）と David Chalmers（NYU・ANU）が
共同で運営しています。どちらも同じ等級です。

### 六つとも写しである

**本丸であることと、正本であることは両立しません**。六つの中身はいずれも
Zenodo と ORCID から写したものです。

**Google Scholar だけは、写し方が違います**。他の四つは中身をこちらが入れますが、
Google Scholar が載せるものは向こうが集めてきます。

**ただし「管理していない」は誤りです**。2026年9月17日に直しました。
著者は一覧を自動更新にするか自分で確認するかを選べ、項目を足すことも
外すこともできます。選べないのは、収集が何を見つけるかと、被引用数の数え方です。

**SSRN だけは、全篇が揃っていません**。別の DOI が付いているのは四篇で、
**残る三篇は弾かれています** —— Fragmentarian Spiritual Individualism、
Trinity-Infinity の Series I 改訂版と Series III です
（[external-evaluations.md](external-evaluations.md)）。
七篇のうち三篇が落ちています。揃わないのは待っているからではありません。
本丸でありながら、そこだけを見た読者は全部を見ていないことになります。

**推薦ではなく、HAL に登録したプレプリントを業績として出して審査を通っています**
（証言。[external-evaluations.md](external-evaluations.md)）。
ただし、その審査が見たのは登録の要件であって、論文の中身ではありません。

食い違いが見つかったときは、Zenodo と ORCID に合わせて六つの側を直します。逆はしません。
本丸だからといって、正本に勝つことはありません。

### 使っている場の運営母体

**誰が動かしているかを並べます**。格を測るためではありません。**同じ手に二つ以上あるかを
見るためです**。置き場と計測が同じ会社なら、独立した二つの目があるように見えて、
実は一つです。

**この表は全部 `検索で確認（原典未読）` です**。どの頁にも作業環境から届きません。

| 場 | 運営 |
| --- | --- |
| **Zenodo** | **CERN**（欧州原子核研究機構）。欧州委員会のために運用。OpenAIRE の計画で 2013年に開始 |
| **SSRN** | **Elsevier**。2016年5月に買収 |
| **PlumX** | **Elsevier**。Plum Analytics を 2017年ごろに買収 |
| **PhilPeople** | **PhilPapers Foundation** と、Western University の Centre for Digital Philosophy |
| **PhilArchive** | **PhilPapers Foundation**。PhilPeople と同じ手である |
| **HAL / CV HAL** | **CCSD** —— **CNRS**（フランス国立科学研究センター）の一部門 |
| **researchmap** | **JST**（科学技術振興機構）が提供、**NII**（国立情報学研究所）が研究開発 |
| **J-GLOBAL** | **JST** |
| **Knowledge Commons / KCWorks** | 学界が持つ非営利の網。**Michigan State University** が運営。もとは MLA（現代言語学会） |
| **OSF / SocArXiv** | 土台は **Center for Open Science**（非営利）。SocArXiv は **University of Maryland** の行政単位で、2021年から大学図書館が institutional home |
| **MERLOT** | **California State University** |
| **PREreview** | **Code for Science & Society**（米国の 501(c)(3)）の会計上の被支援事業 |
| **ORCID** | **ORCID, Inc.** —— 国際的な非営利 |
| **Figshare** | **Digital Science** —— **Springer Nature** の子会社 |
| **Kudos**（growkudos） | **Kudos Innovations Ltd**（英国オックスフォード。2013年設立） |
| **Google Scholar** | **Google** —— 2015年から **Alphabet Inc.** の完全子会社。2004年11月20日に公開 |
| **CORE** | **The Open University**（英国）の Knowledge Media Institute が開発し、**Jisc** と共に運営する非営利のサービス |
| **GitHub / GitHub Pages** | **GitHub, Inc.** —— **Microsoft** の子会社。2018年10月25日に買収が完了 |
| **Vercel** | **Vercel Inc.**（米国サンフランシスコ）。2015年に `ZEIT` として設立され、2020年に改称 |
| **Crossref** | **Publishers International Linking Association, Inc.**（PILA）—— 米国ニューヨーク州法の非営利法人。1999年末に設立 |
| **DataCite** | **DataCite – International Data Citation Initiative e.V.** —— ドイツの登記社団。本部はハノーファー。登記は `VR 201182` |
| **Medium** | **A Medium Corporation**（米国サンフランシスコ）。2012年8月に公開 |
| **DEV Community**（dev.to） | **Major League Hacking**（MLH）—— **2026年2月18日に買収された**。土台の Forem は MLH と DEV が共同で管理している |
| **ランサーズ** | **ランサーズ株式会社**（東京都渋谷区）。東証グロース上場、証券コード `4484`。上場は2019年12月 |
| **ココナラ** | **株式会社ココナラ**（東京都渋谷区）。東証グロース上場、証券コード `4176`。上場は2021年3月 |

**Internet Archive・NDL WARP・Semantic Scholar・OpenAlex・Qeios・Preprints.org・
ScienceOpen・Episciences は、まだこの表に入れていません**。この session で調べていないためです。
知っていると思っていることを、調べたことの欄に混ぜません。

**この表は誰が動かしているかだけを書きます**。善し悪しを書きません。会員資格の有無も、
第三者の一覧に載っているかどうかも、ここには入れません。
それは「受けた勧誘」の欄が出典ごとに分けて扱っています。

### 同じ手に二つ以上あるもの

**JST が二つ持っています**。researchmap（提供）と J-GLOBAL です。
候補に挙げた Jxiv を入れると三つになります。
**国内側の窓口が、ほぼ一つの機関に寄っています**。そこが止まれば同時に止まります。

**Elsevier が二つ持っています**。SSRN と PlumX です。
**これは本丸と計測が同じ会社だということです**。SSRN に置いた論文の数を
PlumX が数えています。独立した二つの目に見えて、一つです。
**Google Scholar も同じ形です** —— 面を置いている先が、被引用数も数えています。
[external-evaluations.md](external-evaluations.md) の「計測されているもの」を
読むときは、そこを分けて読みます。

**PhilPapers Foundation が二つ持っています**。PhilPeople（本丸）と PhilArchive（置き場）。
哲学分野の本丸と置き場が同じ手にあります。

**CNRS が二つに関わります**。HAL と、候補に挙げた Episciences です。どちらも CCSD が動かしています。

**Figshare は Springer Nature の系列です**。締め出された先が、大手出版の子会社の
子会社でした。**それが締め出しの理由だとは書きません**。運営母体と締め出しの理由を
結ぶ材料を持っていません。並べたのは所属だけです。

**Microsoft が関わるのは GitHub です**。実装の正本が GitHub にあります。
2026-10-27 から、公開の入口の正は Vercel です。GitHub Pages は同じ中身を出し続けますが、正ではありません。
**正本と配信先の正は、別の手にあります**。2026-10-27 までは、どちらも Microsoft の手にありました。

**受注の二社は日本の上場企業です**。ランサーズとココナラ。
**研究成果とは別種であることは、上の表に書いてあります**。運営母体をここに並べたのは、
**同じ人物の面が幾つあるかを数えるためです**。格を測るためではありません。

### 買収で運営が変わった先がある

DEV Community は 2026年2月18日に Major League Hacking へ移りました。
記事を置いた時点の運営と、いまの運営が違います。

**この種の変化は、こちらが見ていなければ気づきません**。置いた先の運営が
入れ替わっても、置いたものは残ります。運営母体の表は、書いた日のものです。
上の Elsevier（2016年）・Microsoft（2018年）・Figshare（Digital Science）も、
いずれも買収を経た形です。

### 本丸ではないもの

| 場所 | 役割 |
|---|---|
| Knowledge Commons | 一篇の置き場。**プロフィールの面は使っていない** |
| CORE | オープンアクセスの索引。こちらは何も置いていない。向こうが集めてくる |
| ランサーズ / ココナラ | 受注のプロフィール。**研究成果とは別種** |

**受注のプロフィールを本丸に数えません**。人の面が立っている点では同じですが、
そこに着いた者が探しているのは研究者ではありません。

CORE は、SSRN に置いた The Nobility and Exemplarity of the Celibate Individual を拾っています。
記録は `https://core.ac.uk/works/403307066` にあります。利用者から受け取った番号で、
この頁は開いていません。作業環境から `core.ac.uk` へ出られません。

頁の表示は、利用者の画面写しで見ました（証言）。

| 表示 | 中身 |
| --- | --- |
| 出どころ | Crossref。SSRN の頁から直接ではない |
| 識別子 | `info:doi/10.2139/ssrn.7358779`。SSRN の DOI そのもの |
| 発行者 | Elsevier BV |
| 全文 | 置かれていない。`Full text removed upon author's request` と表示される |
| 最終更新 | 2026-08-30 |

著者が CORE に全文の削除を依頼したという話は、受け取っていません。表示の理由は確かめていません。

CORE は、Crossref に登録された DOI の書誌を集めてきます。SSRN の DOI が
Crossref に登録されていれば、中身の審査を経ずに載ります。
置いた場所が増えたのではありません。索引に拾われただけです。
業績の枠は動きません。

2026-11-09 に、利用者が SSRN のほかの四篇も CORE で見つけました。CORE の検索で、SSRN の DOI を引いた結果です。
これで、SSRN に置いた五篇がすべて CORE に拾われています。番号は利用者から受け取りました。頁は開いていません。

| 論文 | SSRN の DOI | CORE の記録 |
| --- | --- | --- |
| The Nobility and Exemplarity of the Celibate Individual | `10.2139/ssrn.7358779` | `https://core.ac.uk/works/403307066` |
| Manifesto of Imperial Selfhood | `10.2139/ssrn.7358818` | `https://core.ac.uk/works/403307068` |
| The Trinity-Infinity Framework, Series II（改訂版） | `10.2139/ssrn.7446961` | `https://core.ac.uk/works/419090748` |
| A Naval Gazette Entry for Lieutenant Otani Tsune | `10.2139/ssrn.7449338` | `https://core.ac.uk/works/419778611` |
| Machine-mediated Rediscovery | `10.2139/ssrn.7537983` | `https://core.ac.uk/works/427072165` |

四篇の頁の表示（出どころ・全文の有無）は、まだ見ていません。

---

## 配信先

2026-10-27 から、Vercel（`https://cpsbvbng26-dotcom.vercel.app/`）が唯一の正です。
利用者の決めです。

理由は検索結果のアイコンです。Google は、アイコンをホスト名の一番上の頁から取ります。
GitHub Pages の頁は `cpsbvbng26-dotcom.github.io` の下の階層にあり、一番上の頁がありません。
そのためロゴが出ませんでした。Vercel では、頁がホスト名の一番上にあります。

サイトの内容と検証スクリプトは、すべて `vercel.app` を指します。
`check_site.js` の「別の配信先を指す URL が無い」が、これを強制しています。
GitHub Pages は同じ中身を出し続けますが、全頁の canonical は `vercel.app` を指します。

Vercel の `cpsbvbng26-dotcom` プロジェクトは、`main` から組まれます。
`ssoProtection` は `preview` にしました。production は誰でも見られます。

この節より下は、GitHub Pages を正としていた頃に書いたものです。書き換えていません。

> 2026年9月10日、利用者が「Website は Vercel のままでよい」と決めました。
> リポジトリの About → Website は `vercel.app` を指したままにします。**正本が
> GitHub Pages であることは変わりません** —— サイトの内容と検証スクリプトは
> すべて `github.io` を指しており、`check_site.js` がそれを強制しています。
>
> その配信先がいまどの版を出しているかは、こちらから確かめていません。
> 作業環境から `vercel.app` を開けないためです。GitHub と連携していれば追随し、
> していなければ古い写しのままです。入口として出す以上、そこは利用者が
> 確かめる必要があります。

### 古い写しのままであることが分かりました

2026年9月17日、利用者が Vercel 側にまだ古い版が出ていることを確かめました。
`courses.json` を直して GitHub へ push したあと、GitHub Pages では新しい科目名が
出ているのに、`vercel.app` では前の科目名が残っていました。

上の但し書きの後半が当たっていたことになります。「GitHub と連携していれば追随し、
していなければ古い写しのままです」の、していない側です。

**こちらでは確かめていません**。`vercel.app` は作業環境から開けず、Vercel の API も
チームの一覧が空で返ります。**根拠は利用者の観察です**（`証言`）。

**入口が古い写しを出しています**。リポジトリの About → Website は `vercel.app` を
指しており、外から来た人が最初に見るのはそちらです。いま出ているのは、
17 科目 34 単位になる前の版です。

道は二つあります。

| | すること | 結果 |
| --- | --- | --- |
| 追随させる | Vercel のプロジェクトを GitHub と連携し直す | push のたびに新しくなります |
| 入口を移す | About → Website を `github.io` に変える | 正本がそのまま入口になります |

どちらも、この作業環境からは届きません。
Vercel の設定にも GitHub の About にも触れられないためです。

### 三つ目の道を採った —— 入口から中身を抜いた

2026年9月17日、Vercel へ直に配備し、入口を正本への転送だけにしました。
上の二つは通りませんでした。GitHub との連携し直しは Vercel の API が 403 を返し、
About → Website を変える道具はこの環境に無い。

**書き込みだけが通ることが分かりました**。プロジェクトの取得も配備の一覧も 403 で返りますが、
配備そのものは通ります。そこで、中身の写しではなく転送を配備しました。

| | |
| --- | --- |
| 配備 ID | `dpl_GJcEjYdx2MopxR6EvvNcKqmznZ1W` |
| 対象 | `production` |
| 中身 | [`deploy/vercel/`](../deploy/vercel/) の二枚。`vercel.json` と `index.html` |
| 動き | あらゆる経路を `https://cpsbvbng26-dotcom.github.io/cpsbvbng26-dotcom/` の同じ経路へ送る |
| 向き | 307。恒久ではありません。戻せる |

**古くなる中身を置かないことが、この道の眼目です**。写しは push に追随しなければ
古くなります。転送には古くなる中身がありません。科目名がずれることは、もう起こりません。

**こちらでは確かめていません**。`vercel.app` は作業環境から開けず、Vercel の読み取りは
すべて 403 で返ります。道具が返したのは「production を対象に配備を作成した（INITIALIZING）」
までです。**組み上がったかどうかと、`cpsbvbng26-dotcom.vercel.app` が実際に
転送するようになったかどうかは、こちらからは確かめられません**（等級 `未確認`）。

**試しの一枚が preview に残っています**（`dpl_GkEgwtWZ55c4YMZAw296UCeL3DaP`）。
権限を確かめるために出したものです。消す操作はこの環境から通りません。

### Vercel に残っていた二つ目のプロジェクト

2026年9月11日、`portfolio` という別のプロジェクトが同じアカウントにあることを確かめました。
外部の点検がそれを指摘し、Vercel の API で実在を確かめたものです。

| | |
| --- | --- |
| 作成 | 2026-09-05 22:28 JST。**本体プロジェクトの 46 分前** |
| 最後の配備 | 2026-09-05 23:00 JST |
| GitHub 連携 | **無し**。9 つのリポジトリのどれからも生成されません |
| 割り当て URL | `portfolio-eight-ashen-a2e98yzjuk.vercel.app`、`portfolio-cpsbvbng26-dotcoms-projects.vercel.app` |

**中身は確かめていません**。配備の一覧も HTML の取得も 403 で返り、
このアカウントの当該スコープへ再認証するよう求められます。外部の点検は
別名義のデモだと述べていますが、こちらはその名を見ていません。

**2026年9月11日、利用者の指示で停止しました**（`paused: true`）。戻せる操作です。
ただし、この停止が二つの URL の両方を塞ぐかどうかは確かめていません ——
最後の配備は `target: null` かつ別名の割り当てが無く、何が配られていたのかが
こちらからは読めないためです。

正本は GitHub Pages のままで、この件で変わりません。

### 読み取りが通った日

2026年9月21日、Vercel の API の読み取りが通りました。上の節が「すべて 403 で返ります」と
書いていたところです。通っていたのは短い間で、いまは再び 403 に戻っています。
求められるのは当該スコープへの再認証です。

読めた間に取ったものを並べます。

| 読んだもの | 値 |
| --- | --- |
| プロジェクト | `prj_tnMn3G2Zoq5njDNBPIVuDnPhB4Jr`。チームは `team_09XQQ30ksHXDRaLNWYkzbJEh` |
| GitHub 連携 | **生きています**。どの配備にも `githubCommitRef` と `githubCommitSha` が付いています |
| 枝の扱い | `claude/` で始まる枝にも preview が組まれています |
| 最後の production | `dpl_5tbcwnLnsp3LKF8bVwkaqXnfNRtB`。`READY`、コミット `e2f4a7d`、2026-09-21 16:53 JST |
| 別名 | `cpsbvbng26-dotcom.vercel.app` はその配備に割り当たっています |
| 閲覧の壁 | `ssoProtection` が `enabled`。対象は `all_except_custom_domains` |
| 知らなかったプロジェクト | `jakusha-dansei-note`（2026-09-14 12:39 JST）と `solitary-school`（2026-09-15 17:50 JST） |

`ssoProtection` が、取りに行くと 401 と 403 で返る理由です。Vercel Authentication が
`vercel.app` の側を丸ごと塞いでいます。配備が組み上がっていても、外から HTML を
取りに行くところで止まります。

**設定はこちらから触っていません**。読んだだけです。

この節より上に書いた断りのうち、**三つ**が当たらなくなりました。

| 上の断り | 読み取りが示したこと |
| --- | --- |
| 「Vercel の読み取りはすべて 403 で返ります」 | 2026-09-21 に通りました |
| 「していなければ古い写しのままです」の、していない側 | 連携は生きています |
| 「入口を正本への転送だけにしました」 | リポジトリの根に `vercel.json` がありません |

転送の配備は、あとの配備に上書きされています。`deploy/vercel/` はリポジトリに
残っていますが、配られているのはそちらではありません。配られているのは、GitHub 連携が
`main` から組んだサイトそのものです。

2026-11-07 に、リポジトリの根に `vercel.json` を置きました。
置いたときの中身は安全のヘッダーだけで、転送も書き換えも含みませんでした。
2026-11-08 に、`main` 以外の枝を配信しない決まりを足しました。
無料の枠の一日の上限を、その日は作業の枝の配信で使い切ったためです。
今も転送と書き換えは含みません。
上の表の行は、2026-09-21 に読んだときの記録として残します。

**上の節は消しません**。書いた日にそう読めたことの記録です。当たらなくなったことは、
この節が引き受けます。

### 利用者が、変わったことを確かめました

同じ日、利用者が「反映されてない」と述べ、そのあと「変わった」と述べました。
`vercel.app` がいま新しい版を出しています。

**こちらでは確かめていません**。`ssoProtection` が塞いでいるため、この環境から
`vercel.app` の HTML は取れません。**根拠は利用者の観察です**（`証言`）。

古い写しが出ていた理由は、連携の有無ではなかったことになります。連携は生きていました。
残っていたのは配信の側の写しだと見ていますが、**その機構は確かめていません**（`未確認`）。


### 例外：黄金比の窓の予想の英語サイト

2026-10-26 に、黄金比の窓の予想だけを英語で載せたサイトを Vercel に置きました。利用者の決めです。
このサイトの正は、GitHub Pages ではなく Vercel の側です。

| | |
| --- | --- |
| 配信先 | `https://golden-window-conjecture.vercel.app/` |
| プロジェクト | `golden-window`（`prj_j0MgsOQCVCOzR2lUwBltCBMukSvU`） |
| 中身 | `trinity-operator` の `site/`。`main` への push のたびに配り直されます |
| 閲覧の壁 | `ssoProtection` は `preview`。production は誰でも見られます |
| 費用 | Hobby プランで、無料です |

`golden-window.vercel.app` は、Vercel 全体ですでに使われていました。
自動で付いた `golden-window-psi.vercel.app` も残っていますが、canonical は上の URL を指します。

本文は一つの設定から生成しています。researcher-profile の `golden-window.en.json` です。
プロフィールサイトの `notes/golden-window.en.html` も同じ設定から出ており、canonical はプロフィールの正（`cpsbvbng26-dotcom.vercel.app`）を指します。
二つの頁は同じ本文を持ちます。
写しが手で直されていないことは、`check_ecosystem.js` が生成し直して確かめています。

途中で作った `golden-window-unlinked`（`prj_IzBVsE1eFZE1LpcRSOcD0nrUe8fS`）は、配備の無い空のプロジェクトです。
消す操作はこの環境から通らず、こちらからは消せません。

---

## この文書が扱わないこと

- 新しい優先順位の発明。ここにあるのは既存運用の記述だけです
- DOI の推測。未取得のものは「無し」と書きます
- 外部サービスの内容の保証。こちらから管理できるのは GitHub・Zenodo・ORCID だけです

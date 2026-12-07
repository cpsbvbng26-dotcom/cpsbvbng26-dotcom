# JOSS に出す —— 三本と、十の状態

定期的な目標は、Journal of Open Source Software（JOSS。ISSN `2475-9066`）に通すことです。
**出すのは `errata-check`・`sophaxis`・`deposit-check` の三本です**。2026-11-02 に `deposit-check` を足しました。
それまでは「出すのは `errata-check` と `sophaxis` の二本です」と書いていました。`sophaxis` は 2026-11-01 に足しました。
それまでは「出すのは `errata-check` 一本です」と書いていました。
その前、2026-09-26 に一度絞っています。
それまでは「出すのは十全部です」と書いていました。
この文書は、その三本がどの門をいつどう満たすかと、ほかを出さない理由を並べます。
最初のコミットの日と、そこから数えた最短の日は、どれも git の履歴が記す協定世界時（UTC）の日付です。

**明文は `openjournals/joss` の `docs/` から写しています**。リンクと強調の記法だけ外してあります。
**`joss.theoj.org` にはこの作業環境から届きません**。照合したのは、その公開リポジトリの中身です。

## 一本に絞った —— 2026-09-26

**JOSS が載せるのは研究ソフトウェアです**（`JOSS publishes articles about research software.`）。
範囲の外のものまで、出す数に入れていました。規定を読み直して、一つずつ当てました。

| リポジトリ | 出すか | 理由 |
| --- | --- | --- |
| errata-check | **出す** | 公開した研究物の正誤表を監査する道具。範囲に入り、形もほぼ揃っている |
| cpsbvbng26-dotcom | 出さない | この場所と、横断の検査。研究ソフトウェアではない |
| researcher-profile | 出さない | プロフィールの頁を作る道具。研究ソフトウェアとは言いにくい |
| trinity-operator | 出さない | 既知の数学の実装。数学の側はここで終えた |
| self-correction | 出さない | 中心は訂正の登録簿で、検査はその付属 |
| trinity-infinity | 出さない | 論文 |
| autonomy-and-self-cultivation | 出さない | 論文 |
| justice-and-algorithms | 出さない | 論文 |
| naval-gazette-notes | 出さない | 史料ノート |
| solitary-school | 出さない | 覚書 |

**`errata-check` にも、まだ届いていないものがあります**。

- **門 2**。使っているのは著者自身の正誤表だけで、外の利用者はいません。
- **門 4**。作業は最初の数週間に集まっています。
- **大きさ**。場の側は `"Minor utility" packages, including "thin" API clients, and single-function packages are not acceptable` と書いています。本体は一つのファイルです。

**言語モデルの使用は、それだけでは壁になりません**。場の側は使用を認めています
（`The Journal of Open Source Software permits the use of generative AI in submissions with mandatory disclosure and human oversight requirements.`）。
ただし、人が主要な設計を決めたと書かせます
（`Authors must affirm that human team members thoroughly reviewed, modified, and validated all AI-generated content while making primary architectural and design decisions.`）。
**`errata-check` のコミットの大半は、Claude との共作です**。この一文は著者自身が署名する宣言で、Claude には代わって署名できません。

## 十の外から一本足した —— 2026-11-01

`sophaxis` は、哲学と数学のためのオーバーレイ型のプレプリントサーバーです。
ここの十には入っていません。2026-10-30 に作った、十の外のリポジトリです。
十の表には足さず、ここに分けて書きます。

- 門 1。最初のコミットは 2026-10-30 です。最短は 2027-05-01 です。最初のコミットの日から公開されていた場合の日付です。
- 門 2。載っている記録は、どれも運営者自身の投稿です。著者以外に使われた記録はありません。
- 門 3。試験と CI と文書はあります。`CONTRIBUTING` と変更履歴（`CHANGELOG.md`）は 2026-11-02 に置きました。2026-11-07 に版 1.0.0 のタグを公開し、Zenodo が保存しました（`10.5281/zenodo.24033372`）。変更履歴は、マージした PR を漏れなく挙げているかを Sophaxis の検査が見ています。
- 門 4。作業は、公開から数週間のうちに集まっています。それまでは「作業は最初の数日に集まっています」と書いていました。
- 範囲。プレプリントサーバーが research software に当たるかどうかは、JOSS が決めます。こちらでは決まりません。

JOSS が求める論文の下書き（`paper/paper.md` と `paper/paper.bib`）は、2026-11-02 に `sophaxis` に置きました。
2026-11-25 に、節を JOSS の今の手引きの順に合わせ、語数を 750 語から 1750 語の間にしました。
それまでの検査は、250 語から 1000 語を見ていました。
研究への影響の節には、ほかの著者の利用がまだ無いことをそのまま書いています。
参考文献の DOI は、2026-11-25 に api.crossref.org と api.datacite.org で確かめて入れました。
それまでは「参考文献に DOI は入れていません」と書いていました。
語数と節と引用と DOI の対応は、`sophaxis` の検査が見ています。
門と査読の一覧の各行の記録は、`sophaxis` の `docs/joss.md` にあります。
まだ出していません。

言語モデルの事情は `errata-check` と同じです。
コミットの大半は、Claude との共作です。
人が主要な設計を決めたという一文は著者自身が署名する宣言で、Claude には代わって署名できません。

## 十の外からもう一本足した —— 2026-11-02

`deposit-check` は、研究者の業績の DOI の登録情報を、ORCID の記録と突き合わせて点検する道具です。
要旨・ライセンス・ORCID iD・版の繋がりの欠けと、ORCID の記録に載っていない業績を挙げます。
これも十の外です。2026-11-02 に作りました。
十の表には足さず、ここに分けて書きます。

- 門 1。最初のコミットは 2026-11-02 です。最短は 2027-05-03 です。最初のコミットの日から公開されていた場合の日付です。
- 門 2。使っているのは、著者自身の業績の点検と、Sophaxis の投稿の確かめだけです。Sophaxis も著者が運営しています。著者以外に使われた記録はありません。
- 門 3。試験と CI と文書と変更履歴（`CHANGELOG.md`）はあります。`CONTRIBUTING` は 2026-11-03 に置きました。2026-11-07 に版 0.1.0 のタグを公開し、Zenodo が保存しました（`10.5281/zenodo.24033082`）。
- 門 4。2026-11-25 までの作業は、最初の四週間に集まっています。
- 範囲。業績の登録情報を点検する道具が research software に当たるかどうかは、JOSS が決めます。こちらでは決まりません。
- 大きさ。場の側は `"Minor utility" packages, including "thin" API clients, and single-function packages are not acceptable` と書いています。読み取り・規則・報告に分けてありますが、小さな道具と見られるおそれはあります。モジュールごとの行と規則の数は `deposit-check` の `docs/joss.md` にあり、その検査がコードと突き合わせます。

JOSS が求める論文の下書き（`paper/paper.md` と `paper/paper.bib`）は、2026-11-03 に `deposit-check` に置きました。
2026-11-25 に、節を JOSS の今の手引きの八つの順に合わせ、語数を 750 語から 1750 語の間にしました。
それまでの検査は、250 語から 1000 語を見ていました。
研究への影響の節には、ほかの著者の利用がまだ無いことをそのまま書いています。
参考文献の DOI は、2026-11-25 に api.crossref.org と api.datacite.org で確かめて入れました。
それまでは「参考文献に DOI は入れていません」と書いていました。
語数と節の順と引用の対応、DOI の題と年、本文の数は、`deposit-check` の検査が見ています。
門と査読の項目ごとの状態は、`deposit-check` の `docs/joss.md` にあります。まだ出していません。

言語モデルの事情は、ほかの二本と同じです。
コミットはすべて、Claude との共作です。

## 出す時期を決めた —— 2026-11-11

errata-check は、Sophaxis のコードと一緒に出します。
出すのは 2027 年 5 月以降です。
利用者が 2026-11-11 に決めました。
errata-check の最短は 2027-03-08 ですが、Sophaxis の最短（2027-05-01）に合わせます。
出す前の点検は、errata-check の `SUBMIT.md` の手順で行います。
Sophaxis のコードが JOSS に届くかの点検の一覧は、Sophaxis の側に置きます。

## trinity-operator の games を見直した —— 2026-11-19

`trinity-operator` の `games/` は、2026-11-18 までに Figshare の二つの稿の土台になりました（`10.6084/m9.figshare.34419198` と `10.6084/m9.figshare.35050300`）。
二つ目の稿は、`games/README.md` を文献に挙げています。
門 2 の、著者自身の研究利用に当たる材料が一つ増えました。

それでも、出さない判断は変えません。
`games/` は、スクリプト二本（`games.py` と `scan.py`）です。
場の側は、言語の慣習どおりの形を求めています（`packaged appropriately according to common community standards for the programming language being used`）。
一回の分析のための道具も、範囲の外です（`rather than being a one-off tool for a single analysis`）。
`games/` は、黄金比の窓の予想という一本の分析のために書いたものです。
二つ目の稿の計算も、`games/` ではなく `golden-window-resolution` の台本で回しています。

門 1 に届く最短は、下の表のとおり 2027-03-07 です。
外の人が `games/` を使った記録が出たら、見直します。
2026-11-19 に Claude が決めました。

## 門は四つある

査読に入る前に、四つの門があります。**一つでも欠ければ、査読に入らずに返されます**
（`will receive a desk rejection`）。**返されることは「まだ」であって「二度と」ではない**と
場の側が書いています（`A desk rejection on these grounds may be a "not yet," rather than a "never."`）。

| | 門 | 明文 |
| --- | --- | --- |
| 1 | 公開の期間 | `The repository must have been public for more than six months prior to submission, with active development spanning that period` |
| 2 | 研究に使われている証拠 | `There must be evidence that the software is being used for research` |
| 3 | 開かれた開発の実践 | 単独の著者なら、複数の指標が同時に要る |
| 4 | 反復した開発 | `The development history must show ongoing iteration, not a single burst of commits` |

## 十の状態

| リポジトリ | 種別 | OSI のライセンス | 公開したタグ | CONTRIBUTING | 最初のコミット | 門 1 に届く最短 |
| --- | --- | --- | --- | --- | --- | --- |
| cpsbvbng26-dotcom | 場所と横断の検査 | `LICENSE-CODE` が MIT | **1 件** | ある | 2026-06-12 | 2026-12-13 |
| researcher-profile | 道具 | `LICENSE` が MIT | **1 件** | ある | 2026-09-05 | 2027-03-06 |
| trinity-infinity | 論文 | `LICENSE-CODE` が MIT | **1 件** | ある | 2026-09-05 | 2027-03-06 |
| autonomy-and-self-cultivation | 論文 | `LICENSE-CODE` が MIT | **2 件** | ある | 2026-09-05 | 2027-03-06 |
| justice-and-algorithms | 論文 | `LICENSE-CODE` が MIT | **1 件** | ある | 2026-09-05 | 2027-03-06 |
| naval-gazette-notes | 史料ノート | `LICENSE-CODE` が MIT | **1 件** | ある | 2026-09-05 | 2027-03-06 |
| trinity-operator | 道具 | `LICENSE` が MIT | **1 件** | ある | 2026-09-06 | 2027-03-07 |
| errata-check | 道具 | `LICENSE` が MIT | **3 件** | ある | 2026-09-07 | 2027-03-08 |
| self-correction | 記録と道具 | `LICENSE` が MIT | **1 件** | ある | 2026-09-07 | 2027-03-08 |
| solitary-school | 覚書 | `LICENSE-CODE` が MIT | **1 件** | ある | 2026-09-15 | 2027-03-16 |

「門 1 に届く最短」は、最初のコミットの日から公開されていた場合の日付です。
公開に切り替えた日は、最初のコミットと同じとは限りません。こちらでは確かめていません。
遅れていれば、その分だけ後ろにずれます。

## 門 1 —— 期間が満ちるのを待つ

いちばん早いものでも、六か月を超えていません。
最初のコミットで数えて、最も早いのが 2026-06-12 です。
道具の側は、いちばん早いもので 2026-09-05 です。

**この門は日付で決まります**。六か月を超えるのは、この場所そのものが 2026-12-13、
道具の側が 2027-03-06 です。待てば満ちる唯一の門です。
出すうちの `errata-check` は 2027-03-08 です。`sophaxis` は 2027-05-01 です。`deposit-check` は 2027-05-03 です。

## 門 2 —— 証拠の側に、一つだけ材料がある

十とも、著者以外に使われた記録がありません。
ただし場の側は、著者自身の研究利用でも最低限は足りると書いています
（`at minimum by the developers themselves, and ideally by others`）。

ここで論文の側と道具の側が繋がっています。
哲学三篇の正誤表は、`errata-check` が実際に監査しています。
Trinity-Infinity の三篇も同じ道具で監査しています。
道具が、自分の外にある公開物に対して使われています。

それが証拠として足りるかは、編集側の判断です。こちらでは決まりません。
そして、場の側は釘を刺しています —— `Aspirational statements about future use are not sufficient`。

## 門 3 —— タグは十とも揃った

単独の著者の場合、複数の指標が同時に要ります ——
公開された履歴、タグ付きの版または変更履歴、試験と CI、文書、`CONTRIBUTING`、支援の方針です。
十とも、試験と CI と文書は揃っています。

**`CONTRIBUTING` は十とも揃いました**。2026-09-15 に、欠けていた七つへ置きました。
`solitary-school` は作ったときから置いてあります。
支援の範囲とこれからの見込みも、そのそれぞれに書いてあります。

**タグは十とも公開しています**。`errata-check` が **3 件**、`autonomy-and-self-cultivation` が **2 件**、残る八つが **1 件**ずつです。
2026-11-07 に、それまでタグの無かった五つに、利用者が GitHub の Release でタグを付けました。
同じ日に、Zenodo がそれぞれの版を保存して DOI を出しています（`docs/doi-index.md`）。
この作業環境からタグを push すると 403 で返ります。作業環境からは、タグを付けられません。

**ローカルのタグと、公開されたタグは別です**。数え直すまで、こちらは一つだけだと書いていました。
手元に残っているタグを数えていたためです。検査は `git ls-remote` のほうを見ます。
`autonomy-and-self-cultivation` の一件も、この検査が拾いました。

## 門 4 —— 履歴が伸びるのを待つ

**いまの作業は数週間に集中しています**。`not a single burst of commits` の逆です。
足して直せるものではありません。**ただし、待つだけでも満ちません**。
場の側が見るのは `evidence that the software has been refined through use and feedback over time` です。
使いながら手を入れ続けた跡が要ります。

## 種別で分かれるもの

**論文と史料ノートは、そもそも software ではありません**。覚書も同じです。
`LICENSE` が CC BY 4.0 で、MIT は `LICENSE-CODE` のほうにあります（決めごと 7）。
JOSS が受けるのは research software であって、論文そのものではありません。
この五つは出しません。
出せるとすれば同梱の検査の側ですが、切り出しません。

## 論文の側は誌に出さない —— 2026-12-07 に決めを変えた

**2026-12-07 に決めを変えました**。六篇は、どの誌にも出しません。趣味の枠とします。
決めごと 14 にも、同じことを書きました。利用者が求めて決めたものです。

| | 出す先 | 開示の形 |
| --- | --- | --- |
| **道具（リポジトリ）** | **JOSS** | git の履歴が、commit ごとに開示を裏づける |
| **論文（プレプリント）** | **誌には出さない（趣味の枠）** | プレプリントに書いた開示を、そのまま残す |

**出さないのは六篇です**。哲学三篇と Trinity-Infinity の三篇です。

**プレプリントは動かしません**。Zenodo・SSRN・PhilArchive から下ろすことはしません。
**取り下げるのではありません**。誌に出さないだけです。

### 2026-09-15 から 2026-12-06 までの決め

**2026-09-15 に決めを変えました**。それまでは、六篇を査読誌に出さないと決めていました。
2026-09-15 からは、ダイヤモンド・オープンアクセスの査読誌に出すと決めていました。
費用の問題ではありませんでした。決めごと 14 は、その六篇について障害になっていませんでした。

前は「開示が書けないから出さない」でした。
いまの学術誌は、道具と版、使った場所、人が検証したことを書かせます。
哲学三篇については、翻訳に用いた道具が特定できません
（[三篇の正誤表 E5](https://github.com/cpsbvbng26-dotcom/autonomy-and-self-cultivation/blob/main/ERRATA.md)）。
記録が残っておらず、著者の記憶でも定まりません。

2026-09-15 に変えた理由は一点でした。
「何を使ったか再構成できない」と書くことは、分かっていることの全部を書くことです。
不完全なのは開示ではなく、開示できる材料のほうです。
それを受け付けるかどうかは場の判断であって、こちらで先回りして落とすものではありません。
2026-12-07 の決めは、この考えを取り消すものではありません。

Trinity-Infinity の三篇については、位置づけを投稿に添えると決めていました。
道具と版は特定できます。穴があるのは中身の側です。`E8` が立っており、この作用素は
Friedkin–Johnsen 意見動学の特殊例です。新しい結果はありません。

### 丸を付けない欄がある

「文章は実質的に著者自身のものである」という申告には、丸を付けません。
開示を求める場と、著者自身の筆であることを申告させる場は、別です。
前者には出します。後者には出しません。道具を JOSS に出すときも、同じです。

貼る形の開示文は [`submission-disclosure.md`](submission-disclosure.md) にあります。
2026-12-07 からは、六篇には使いません。

## 覆し方

**(1)** 十のいずれかについて、この表より早く門 1 を満たせる公開日を示します。
**(2)** あるいは、表が「無い」と書いたリポジトリに公開されたタグがあることを示します。
どちらも一件で覆ります。表の数は `check_ecosystem.js` が git から数え直しています。

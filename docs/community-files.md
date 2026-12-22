# 外から関わるための一式

2026-12-21 に、利用者の求めで、研究と道具のリポジトリに、外の人がフォークや issue で関わるための一式をそろえました。
行動規範（`CODE_OF_CONDUCT.md`）、PR の雛形（`.github/pull_request_template.md`）、問い合わせの窓口（`SUPPORT.md`）の正本は、このリポジトリにあります。
ほかのリポジトリには、一字一句同じ写しを置きます。
`check_ecosystem.js` の 13s が、写しが正本と同じかを確かめます。

## 置くリポジトリ

cpsbvbng26-dotcom、researcher-profile、sophaxis、errata-check、deposit-check、self-correction、autonomy-and-self-cultivation、justice-and-algorithms、trinity-operator、trinity-infinity、golden-window-resolution、golden-window-palomar、g3-face-palomar、lean-all-papers、site-legal-risk、boys-school-philosophy、naval-gazette-notes、research-collaboration、verification-hub、trinity-ii-game、submission-templates、legal-and-governance、reading-ledger、social-data-experiments。

創作の系列のリポジトリと、個人の記録のリポジトリには置きません。
利用者がそう決めました。
where-the-proof-stands は、2026-12-21 の時点で GitHub に見当たらないので、外しました。

## 行動規範

本文は、Contributor Covenant 3.0 の公式の日本語訳と英文です。
2.1 ではなく 3.0 を選んだのは、3.0 の本文がライセンスを CC BY-SA 4.0 と明記しているからです。
2.1 の本文にはライセンスの記載が無く、取り寄せた時点の公式のリポジトリの LICENSE は Hippocratic License 3.0 でした。
文に何が掛かるのかがはっきりしないので、2.1 は使いませんでした。
利用者が 2026-12-21 に 3.0 を選びました。

行動規範のファイルのライセンスは CC BY-SA 4.0 です。
リポジトリのほかの散文（CC BY 4.0）や実装（MIT）のライセンスは、変えていません（決めごと 7）。
行動規範のファイルの冒頭に、ライセンスと、原文から変えたところを書いています。
CC BY-SA 4.0 が求める帰属の表示は、原文の「帰属」の節がそのまま担います。

原文は `verification/contributor-covenant/` に、取り寄せたまま置いています。
ファイルの名の末尾には `.txt` を足しました。
他人の文を、このリポジトリの散文の書き方の検査に掛けないためです。
SHA-256 は次のとおりです。

| ファイル | SHA-256 |
| --- | --- |
| `code_of_conduct.md` | `3ed76835231ecfe4f8624097cae57a919a07287af3dd7e5623dc494579a9ed89` |
| `code_of_conduct.ja.md` | `bafc7e01e2ceff71d9768c33fe0fa6f54b4b7c7aba3c2332fbc885eae8489bc2` |

一つの頁に大見出しが一つになるよう、本文の見出しを一段ずつ下げました。
サイトに頁として出すリポジトリで、キーボードの検査が大見出しの数を確かめているためです。

日本語訳のうち、依頼の形で終わる文は、意味を変えずに言い換えました。
このリポジトリ群は、依頼の形の文を検査で止めているためです。

報告の窓口は、`SECURITY.md` と同じく、運営者の ORCID の記録にあるメールアドレスです。
新しい連絡先は公開していません（決めごと 9）。
届いた報告は、Claude を含むどの言語モデルにも渡しません（決めごと 17）。

## PR の雛形と問い合わせの窓口

PR の雛形には、言語モデルに渡すことへの同意の欄を置いていません（決めごと 17）。
言語モデルを使ったなら、その道具の名と使った範囲を書く欄があります（決めごと 8 の開示と同じ向きです）。
問い合わせの窓口は、知らせたいことごとに受ける場所を並べます。
安全の問題と行動規範の知らせは、公開の issue では受けません。

## 設定でしか満たせないもの

GitHub の Community Standards のうち、「Repository admins accept content reports」は、リポジトリの設定でしか満たせません。
設定は運営者のアカウントの側にあり、Claude は触れられません。

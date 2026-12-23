# 続けられなくなったとき

この頁は、運営を続けられなくなったときの手順と、頼っている外のサービスが止まったときの影響をまとめた記録です。
2026-11-11 に置きました。
研究の系列のサイト全部に共通です。
百本ノック四の 302〜305・308・310 の答えです。

## 順番

止めるときは、凍結・告知・保存の順に進めます。
順番を入れ替えると、告知のあとに中身が動き、告知した状態と配っている状態が食い違います。

| 段 | すること | 作業環境から |
| --- | --- | --- |
| 1. 凍結 | 各リポジトリの README の札の状態を「凍結」に変え、目録の状態の列も同じにします | 届きます（PR で直します）。止まったことには、この頁を読んだ人も issue で知らせられます |
| 2. 凍結 | GitHub の各リポジトリを Archive にします（Settings → General → Danger Zone → Archive this repository） | 届きません。リポジトリの設定です |
| 3. 告知 | トップの頁の冒頭に、止めた日と理由を一文で書きます | 届きます（生成もとを直して作り直します） |
| 4. 保存 | Zenodo に最後の版を出します | 届きません。Zenodo の版は Release から作られ、Release は作れません |
| 5. 保存 | 配っている頁の写しを Wayback Machine に頼みます（`wayback.yml` を手で起こす） | workflow を起こすことは、作業環境から試していません |
| 6. 保存 | Software Heritage に保存を頼みます | 届きません。errata-check の `swh-save.yml` は、2026-11-13 から errata-check だけを頼みます。ほかのリポジトリを頼む仕事は、GitHub の規約の許す使い方の外なので外しました |

作業環境からは、Release の作成も枝の削除も通りません（403）。
届かない段は、作業環境からは進められません。

## 保存先の現状

2026-12-08 に、Claude が Software Heritage の API と Wayback Machine の API を引いて読んだ値です。
どちらも、作業環境からは直に届かないので、取得の道具を通して読みました。

Software Heritage が持っているリポジトリと、最後に訪れた日（協定世界時）です。

| リポジトリ | 最後に訪れた日 |
| --- | --- |
| errata-check | 2026-11-23 |
| researcher-profile | 2026-11-23 |
| cpsbvbng26-dotcom | 2026-11-26 |
| trinity-infinity | 2026-11-26 |
| trinity-operator | 2026-11-26 |
| autonomy-and-self-cultivation | 2026-11-28 |

上の表のうち、errata-check と researcher-profile のほかは、それまでの記録に無かった保存です。
誰が頼んだ保存かは、Software Heritage の記録からは読んでいません。

次のリポジトリは、Software Heritage が持っていませんでした（API が 404 を返しました）。創作の系列のリポジトリは、この頁には並べません。
sophaxis、tenki-kenri-ryu、quiet-wizard、writings、golden-window-resolution、deposit-check、self-correction、where-the-proof-stands、solitary-school、boys-school-philosophy、site-legal-risk、research-collaboration、naval-gazette-notes です。
justice-and-algorithms は、取得の途中で通信が切れ、読めませんでした。

### 2026-12-23 の保存

2026-12-23 に、利用者が Software Heritage の Save code now で、次のリポジトリの保存を頼みました。
ログインも費用もいらない手続きです。
手順の 6 で外したのは、ワークフローが自動で頼む仕事です。今回の保存は利用者が頼んだもので、それとは別です。
同じ日に、Claude が Software Heritage の API を取得の道具を通して読みました（作業環境からは直に届きません）。
値は、Muse が同じ日に API で読んだものと一致しました。

| リポジトリ | 保存の日時（協定世界時） | スナップショット | そのときの main |
| --- | --- | --- | --- |
| golden-window-palomar | 2026-12-23 02:52 | `swh:1:snp:bec5faf25a14f2d9dc7f6af331287fcb2f8c3bc0` | `swh:1:rev:345abc66773174983003db7726556238573c60a4` |
| g3-face-palomar | 2026-12-23 02:52 | `swh:1:snp:ab950da2a7690fab99fbe7378839a81d22df5a8c` | `swh:1:rev:595dac7edbeb400b94a4201760399ad8cd08c8c0` |
| lean-all-papers | 2026-12-23 02:53 | `swh:1:snp:0f52e5311353f23720933a49ccf9831005cb71a6` | `swh:1:rev:6f381f8d930371a17b0f03a1a782f3bd452c88e4` |
| trinity-operator | 2026-12-23 02:54 | `swh:1:snp:1d5535bdac7ae557b8535662340e34fc9a2a59c3` | `swh:1:rev:2e04c342e93cadd02179428a0ffe4187a8d4016a` |

どの main も、保存の時点の各リポジトリの main のマージコミットと同じでした。手元の git で確かめました。

同じ日の 14:21〜14:23（協定世界時）に、Muse が Save code now で、次のリポジトリの保存を頼みました。
どれを頼むかは、Claude が決めました。研究と道具のリポジトリに限っています。
sophaxis は頼んでいません。削除の規程で消すと約束した記録が、保存に残るためです。
値は、Muse が 2026-12-24（日本時間）に visits の頁で読んだものです。どの保存も full でした。
Claude は、この保存の値を Software Heritage から読んでいません。
main の完全な hash は、Muse が読んだ短い形から、手元の git で引きました。

| リポジトリ | 保存の日時（協定世界時） | スナップショット | そのときの main |
| --- | --- | --- | --- |
| trinity-ii-game | 2026-12-23 14:21 | `swh:1:snp:789aac1992a4efc48527c0d835723170f739ec39` | `swh:1:rev:5f3766f6436065acb9e781fef72e97009e0c4286` |
| golden-window-resolution | 2026-12-23 14:22 | `swh:1:snp:e619329d68c6fb5261ed5d6b1f6bc4522ddc3ba9` | `swh:1:rev:2c30add935dde6beea4dd4466038c64fcdf12be9` |
| trinity-infinity | 2026-12-23 14:22 | `swh:1:snp:d4f221032a65eaed48f97fa8bb56624626d8a178` | `swh:1:rev:5ef44998c72ea9715a7cc0d2ae11aaf8fdaf1843` |
| errata-check | 2026-12-23 14:22 | `swh:1:snp:c366ff6527f672291d65d651165540ebbf616498` | `swh:1:rev:d76e4cb2a90735ee440057ae5e361d23dc629292` |
| deposit-check | 2026-12-23 14:23 | `swh:1:snp:98da49cdb1891cfab61bb98d90b38e2942dd3978` | `swh:1:rev:2c29e57cafab57e86d119d6533c8fa28f690abe0` |
| verification-hub | 2026-12-23 14:23 | `swh:1:snp:9794c334f3d453ba942df5ae000597960d5250f8` | `swh:1:rev:34bccacf4d1e8188db47b8844eb837be1ed4f09c` |

この表の main も、保存の時点の各リポジトリの main の先端と同じでした。手元の git で確かめました。
上の 2026-12-08 の表は、その日の値として残しています。
保存はコードを残すもので、査読でも索引でもありません。

Wayback Machine に写しのあるサイトと、いちばん新しい写しの日です。
創作の系列のサイトは、この頁には並べません。

| サイト | 写しの日 |
| --- | --- |
| sophaxis.vercel.app | 2026-12-03 |
| golden-window-conjecture.vercel.app | 2026-11-24 |
| quiet-wizard.vercel.app | 2026-11-24 |

cpsbvbng26-dotcom.vercel.app、tenki-kenri-ryu.vercel.app、where-the-proof-stands.vercel.app は、写しが見つかりませんでした。

## GitHub が使えなくなったとき（写しの場所）

GitHub の外に、履歴ごとの写しを置く案です。
写し先は Codeberg を想定しています。
写しを作るには Codeberg のアカウントが要り、作業環境からは届きません。
写しはまだありません。
写すときの段は次のとおりです。

1. Codeberg でアカウントを作り、二段階認証を入れます
2. 「New Migration」から GitHub を選び、リポジトリの URL を一つずつ入れます
3. 「This repository will be a mirror」に印を付けます。Codeberg が定期に取り込みます
4. 研究の系列の 10 と、Sophaxis・deposit-check を同じ手順で写します

写しは読むためのもので、そこで書き換えはしません。
写しを作った日は、この頁の表に足します。

| リポジトリ | 写し先 | 作った日 |
| --- | --- | --- |
| （まだ無い） | | |

## Vercel が使えなくなったとき（配信先の切り替え）

サイトの中身は、リポジトリの根にある静的な頁です。
生成は手元で済ませてから写しているので、配信先では何も組み立てません。
GitHub Pages に切り替えるときの段は次のとおりです。
1 の Settings は、作業環境から届きません。

1. リポジトリの Settings → Pages で、Source を「Deploy from a branch」、Branch を `main`、フォルダを `/ (root)` にします
2. 公開の URL は `https://cpsbvbng26-dotcom.github.io/cpsbvbng26-dotcom/` になります
3. `sitemap.xml`・`robots.txt`・各頁の `canonical` は、いまの URL のまま残します（下の「URL が変わったとき」）

予想のサイト（`trinity-operator` の `site/`）と Sophaxis も、同じ手順で GitHub Pages に移せます。
どれも無料の範囲で済みます。

## URL が変わったとき

独自のドメインは持ちません。
いまの正の URL は `https://cpsbvbng26-dotcom.vercel.app/` です。

方針は三つです。

1. 正の URL は、変わるまで動かしません。DOI と CITATION.cff と ORCID が指しているからです
2. 変わったときは、古い場所に、新しい場所への一本のリンクだけを置いた頁を残します。転送の設定が使えるなら 301 を使います
3. DOI の側（Zenodo の記録）の URL は、新しい版を出すときに直ります。Zenodo の版は作業環境から作れないので、それまでは古い URL のままです

以前に一度、GitHub Pages を正本にして Vercel から 307 で送り返していた時期があります。
その記録は `deploy/vercel/README.md` にあります。

## オフラインで読める一つのファイル

サイト全体を ZIP にして、Release に添える仕組みを置きました。
`.github/workflows/offline.yml` を手で起こすと、配っている頁と図を一つの ZIP にまとめ、Actions の成果物として残します。
外へ要求を出さない作りなので、ZIP を展開して `index.html` を開けば、そのまま読めます。
Release は作業環境から作れないので、ZIP を Release に添えたことはありません。

## 頼っている外のサービス

| サービス | 何に使っているか | 止まったときの影響 | 代わり |
| --- | --- | --- | --- |
| GitHub | リポジトリ、検査（Actions）、issue、GitHub Pages | 書き換えも検査も止まります。配っている頁は Vercel に残ります | 上の写し（Codeberg） |
| Vercel | サイトの配信（トップ、予想のサイト、Sophaxis） | サイトが読めなくなります。中身は GitHub に残ります | GitHub Pages |
| Zenodo | DOI と、版ごとの保存 | 新しい版の DOI が出せなくなります。出した DOI は DataCite に残ります | Software Heritage に保存を頼んだリポジトリは、そこに中身が残ります |
| DataCite | DOI の登録情報 | DOI の名前解決と登録情報が引けなくなります | DOI の番号は各リポジトリの CITATION.cff と doi-index に残っています |
| ORCID | 著者の識別子 | 著者の名寄せが引けなくなります。番号はどこにでも書いてあります | 無し。番号は残ります |

## アカウントを失わないために

GitHub のアカウントを失うと、全部に手が届かなくなります。
二段階認証と復旧の手段は、アカウントの設定にあります。
作業環境からは届かず、こちらでは確かめていません。
見る所は次のとおりです。

1. Settings → Password and authentication で、二段階認証が有効なことを見ます
2. 復旧用のコード（Recovery codes）を表示し、手元の控えと一致することを確かめます
3. 予備の手段（二つ目の鍵か、認証のアプリ）が登録されていることを見ます

確かめた日も手段そのものも、この頁には書きません（決めごと 9）。

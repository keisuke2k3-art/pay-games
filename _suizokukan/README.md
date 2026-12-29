# なにがいる水族館

公開ページは `suizokukan/`、台帳と道具はここ(`_` で始まるので公開されない)。

## 台帳(data/ の .psv。1行1件、| 区切り。表計算でも開ける)

| ファイル | 中身 | 足し方 |
|---|---|---|
| aquariums | 館の一覧 | 1行足す。status は open / paused / paused:再開前日 / unverified / closed。open と paused だけ地図に出る |
| coords | 緯度経度と出典 | 館を足したら1行足す |
| facts | 営業時間・休み・料金(公式ページを読んで確かめたもの) | 空欄のままでよい。推測で埋めない |
| pages | 公式サイトの営業時間・料金・生き物・お知らせのURL | 無ければトップページから自動で探す。生き物のURLの末尾に `#only` を付けるとその1ページだけ読む。「これまでに飼った生き物」の図鑑には `#zukan` を付ける(両方なら `#only#zukan`)。`List.jsp` のJSONも読める |
| species | 生き物の名前・仲間(group)・細かい分類(kind)・別名 | 1行足すと次の取得から探す。kind は同じ仲間にある言葉にそろえる。無ければ「そのほか」 |
| holdings | どの館に何がいるか(出典URLつき) | 自動。手で足すときは seen を `manual 日付` にすると消されない |
| candidates | species に無かった名前の候補 | 見て species に移す |

項目を増やすときは .psv に列を足し、`tools/build.py` の items に1行足す。

## 使い方

    python3 tools/test_common.py
    python3 tools/update.py live.json --animals   # 公式サイトを読む
    python3 tools/build.py live.json ../suizokukan # ページ・data.json・SQLite を作る

毎朝の更新は `.github/workflows/suizokukan-daily.yml`。結果は `suizokukan-data` ブランチに置き、ページがそこから読む。
facts の値と公式サイトの表示が食い違うと、ページに「公式サイトの表示が変わっています」と出る。

## 生き物の動き

毎日、お知らせの見出しに台帳の生き物の名前と「展示開始・終了・中止・赤ちゃん・死亡」などの言葉があるものを拾う(`common.py` の MOVE / NOT_MOVE)。
週1回、生き物の紹介ページの前回との差も見る。1回見つからないだけでは消さず、2回続けて無いときに「紹介から消えた」とする。
結果は live.json の moves と SQLite の moves 表にたまる。

## 決めごと

- 図鑑(`#zukan`)だけに名前がある生き物は「いる」に数えず、ページでは「図鑑に載っている」として分ける。来た・いなくなったの動きにも使わない。
- 図鑑しか無い館は、公式の飼育日記やショー案内で今年いると分かったものを holdings に手で足す(いまは鳥羽・マリンピア)。日記の出典は月のページ。
- 名前が説明文に出てくるだけの生き物は数えない(`Matcher.names`)。
- robots.txt に従い、同じサイトへは1.5秒以上あける。海遊館の料金・図鑑は自動取得を防ぐ仕組みがあるので読まない。JAZA の飼育動物検索は転載不可なので使わない。
- 地図は国土地理院「地球地図日本」をもとにした jpn-atlas(BSD-3)。座標は Wikidata(CC0)と国土地理院の住所検索。

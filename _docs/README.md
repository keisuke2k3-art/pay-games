# PAY games 公式サイト

PAY のブラウザゲームの公式サイト一式です。GitHub Pages にそのまま置けます。

## フォルダ構成

```
index.html              トップページ(ゲームの棚+無料ツールの棚)
top/                    トップだけで使うもの(shelf.js 棚の動き / spines.js 背表紙の体裁 / shelf.css / img/ 絵)
_tools/tools.js         ツール台帳。トップのツールの棚に出る名前・見出し・札の文言
_tools/top-list.js      games.js と tools.js の中身を index.html に書き込む(足したり直したりしたら実行)
games.js                作品台帳。新作はここに1件足すだけで一覧に出る
site.js / site.css      全ページ共通(上部バー・日本語/EN切替・ほかの作品・作品ページの「遊ぶ」帯・フッター)
404.html                アドレスが間違っているときに出るページ
og.png                  トップを共有したときの画像(1200×630)
robots.txt / sitemap.xml  検索エンジン向け(サイトのアドレスは記入済み)
_docs/                  公開されない資料置き場
  README.md             この説明書
  PUBLISH.md            公開の手順と、公開後にやること
  blog-banner.html      Seesaa ブログのサイドバーに貼るバナー
games/
  clockwork-republic/   歯車の共和国 Clockwork Republic(注目作)
  goldie/               Goldie — 異世界を時価で叩いて買い占める
  the-silent-press/     沈黙の輪転機 The Silent Press
  ponpon-stamper/       連打決裁 ポンポン・スタンパー Press & Pass(体験版)
  160cm/                布1枚で60cm水槽をサイドテーブルだと言い張るゲーム
  fish-match/           フィッシュマッチ
  frogbit-sweeper/      FROGBIT SWEEPER
  project-genesis/      PROJECT GENESIS//One-Shot-Setup
_template/              新作ページのひな形(公開されません)
```

`_template` はフォルダ名が `_` で始まるため、GitHub Pages では公開されません(ひな形置き場として意図的にそうしています)。

## 公開手順

`_docs/PUBLISH.md` を見てください(GitHub の画面だけで公開できます)。

## 新作を追加する手順

1. `_template` フォルダをコピーして `games/` の中に置き、フォルダ名を作品のスラッグにする
   (英小文字・数字・ハイフンのみ。例: `games/arowana-high-jump/`)
2. コピーした `index.html` の「★」を検索して、順番に書き換える
   - `<body data-game="★slug">` はフォルダ名と同じにする
   - itch.io 埋め込みの `00000` は作品ID(作品の編集画面URL `itch.io/game/edit/1234567` の数字)
   - 色は `:root` の5色を変えるだけで全体が切り替わる
3. `games.js` の配列の**先頭**に1件追加する(下の例をコピー)。無料なら `price: { ja: "無料", en: "Free" }`、遊ぶ目安は `tags` に書く
4. `node _tools/top-list.js` を実行する(検索エンジン向けの一覧と、背表紙の書体がトップに入ります)
5. 公開後は `sitemap.xml` に新しいページの `<url>` を1行足す

```js
  {
    slug: "arowana-high-jump",                 // フォルダ名と同じ
    itch: "https://pay-k.itch.io/xxxx",
    itchId: 1234567,
    released: "2026-10-01",
    status: { ja: "公開中", en: "Released" },
    title: { ja: "アロワナ・ハイジャンプ選手権", en: "Arowana High Jump Championship" },
    tagline: { ja: "キャッチコピー", en: "Catchphrase" },
    genre: { ja: "物理アクション", en: "Physics action" },
    short: { ja: "アロワナ・ハイジャンプ", en: "Arowana High Jump" },   // 背表紙に出す短い名前
    cover: "https://img.itch.zone/……/original/……png",
    accent: "#E85D3A",                          // 背表紙の地の色(体裁を作るまで)
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "1プレイ約3分", en: "About 3 min a play" }, { ja: "マウスだけ", en: "Mouse only" }]
  },
```

これだけで、トップの棚と、全作品ページ下部の「ほかの作品」、作品ページの「遊ぶ」帯に自動で反映されます。

## 注目作(featured)の仕組み

`games.js` で `featured: { … }` を付けた作品は「注目作」になります(付けるのは1作だけ)。

- トップの棚で、はじめから箱が出て開いている
- 全ページ上部のバー中央に「NEW」リンクが出る(注目作のページ自身では出ない)
- 各作品ページ下部の「ほかの作品」で、先頭に NEW バッジ付きで並ぶ

注目作を入れ替えるときは、今の作品から `featured` を外し、新しい作品に付けるだけです。
`featured` の中身(題字・見出し・箇条書き・ボタン文言)は Silent Press の例をコピーして書き換えてください。
外した作品は、ふつうの背表紙に戻ります。

## トップの棚について

- 背表紙を押すと箱が棚から出て、説明・遊ぶボタン・値札が横に並びます。並び順は `games.js` の順です。
- 画面の幅で並べ方が変わります。1240px以上で全部の背が入りきれば1段(15作品なら約1310px以上)、900px以上は2段、720px以上は3段、それより狭いと横に積みます。
- 値札は `games.js` から自動で決まります。無料は「無料」、発売前は発売日、セール中は赤い札になり、値下げ前の価格に線が引かれます。
- 新作は、何もしなくても `accent` の色の背表紙と `cover` の画像で棚に並びます。
- 専用の絵を付けるときは、`top/img/` に `s-<スラッグ>.webp`(背)・`h-<スラッグ>.webp`(横に積んだときの背)・`f-<スラッグ>.webp`(表紙)を置き、`top/spines.js` に書体・色・大きさを1件足して `node _tools/top-list.js` を実行します。題名は画像に入れず、文字のまま重ねます。
- 注目作(`featured`)の項目:`play` 体験版ボタンの文言 / `priceShort` 製品版の価格 / `bar` 上部バーの NEW の後ろの一言 / `points` 棚で開いたときに並ぶ特徴。

## 無料ツールの棚について

- `_tools/tools.js` に1件足し、`top/img/t-<フォルダ名>.webp`(660×1000)を置いて `node _tools/top-list.js` を実行します。
- `head` は表紙の見出し、`fact` は下の数字、`go` は棚の札の文言です。数字は、ツールのデータを更新したら見直してください。

### カバー画像・スクショのURLの取り方

itch.io の作品ページで画像を右クリック →「画像アドレスをコピー」。
カバー画像は作品ページの共有用画像(`og:image`)が `…/original/…` 形式のURLで使えます。

## 注意点

- **画像は itch.io のサーバーから直接読み込んでいます。** itch.io 側で画像を差し替えるとURLが変わり、サイトの画像が切れます。気になる場合は画像をダウンロードして `games/<スラッグ>/img/` に置き、`src` をそのファイル名に書き換えてください。
- フォントは Google Fonts から読み込んでいます。オフラインで開くと代わりのフォントで表示されます。
- 日本語/EN の切替は、`<span lang="ja">…</span><span lang="en">…</span>` の組で書いた部分が出し分けられます。片方しか書かない場合は `lang` を付けなければ両言語で表示されます。
- 各ページのヒーローにある小さなデモ(布めくり・スワイプ・浮き草すくい・水質ログ・写真の切り取り・競り)は、サイト用の演出です。実際のゲームの仕様や計算式とは別物です。

## 発売日の切り替え(launch)

体験版だけ先に出して、発売日に製品版の販売へ切り替える作品は、`games.js` に `launch: { at: "発売日時", then: { … } }` を付けます。
`at` を過ぎると `then` の中身(`buy`・価格・状態・`featured` など)で上書きされ、`g.launched` が `true` になります。`then` に `featured` があると、その作品が注目作になり、ほかの作品の `featured` は外れます。
作品ページでは `class="pre"` の要素が発売前だけ、`class="post"` の要素が発売後だけ出ます(例:`games/abyss-graft/`)。発売が延びたら `at` を書き換えるだけです。
itch のページがまだ開かない作品は、発売前の `itch` を作品ページの `#shots` にしておき、`then` の `itch` で本当のURLに替えます(例:`gate-to-be-announced`)。`then` の価格が無料の作品は、値札が「発売」でなく「公開」になります。
発売後に落ち着いたら、`then` の中身を通常の項目に移して `launch` を消し、作品ページの JSON-LD(`ld-game`)の価格も直します。

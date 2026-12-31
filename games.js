/* =========================================================
   PAY GAMES — 作品台帳 (games.js)
   ---------------------------------------------------------
   新作を公開したら、この配列の「先頭」に1件追加するだけで
   ・トップページ(水槽の泡と作品一覧)
   ・各作品ページ下部の「ほかの作品」
   の両方に自動で並びます。手順は README.md を参照。

   featured を付けた作品は「注目作」として扱われ、
   ・トップの水槽で、大きな泡に NEW を付けて最初に浮かんでくる
   ・全ページ上部のバーに「NEW」リンク
   ・「ほかの作品」に NEW バッジ
   になります。注目作を入れ替えるときは featured を付け替えるだけ。
   ========================================================= */
window.PAY_GAMES = [
  {
    slug: "gate-to-be-announced",
    short: { ja: "搭乗口はまだ言えません", en: "Gate To Be Announced" },
    itch: "https://keisuke2k3-art.github.io/pay-games/games/gate-to-be-announced/#shots",   // 発売前は itch のページがまだ開かないので、作品ページの画面写真へ。発売と同時に then の itch に替わる
    itchId: 5860460,
    play: { ja: "ゲームの画面を見る", en: "See screenshots" },
    released: "2027-01-06",
    status: { ja: "1/6 発売", en: "Out Jan 6" },
    title: { ja: "搭乗口はまだ言えません(Gate To Be Announced)", en: "Gate To Be Announced" },
    tagline: {
      ja: "搭乗口を発表するのを遅らせるほど、空港の売店は儲かる。遅すぎると、お客さんが飛行機に乗り遅れる。",
      en: "Keep passengers shopping until the last possible minute, then announce the gate and watch them run."
    },
    genre: { ja: "空港の売店マネジメント", en: "Airport shop management" },
    cover: "https://keisuke2k3-art.github.io/pay-games/games/gate-to-be-announced/img/cover.jpg",
    accent: "#FFC917",
    price: { ja: "体験版 無料 / 製品版 $2.99(1/6 発売)", en: "Free demo / Full game $2.99 (out Jan 6)" },
    tags: [{ ja: "売店を並べて買わせる", en: "Place shops, sell more" }, { ja: "発表は1便に1回", en: "One call per flight" }, { ja: "PC・スマホ対応", en: "PC and phone" }],
    launch: {
      at: "2027-01-06T18:00:00+09:00",
      then: {
        itch: "https://pay-k.itch.io/gate-to-be-announced",
        buy: "https://pay-k.itch.io/gate-to-be-announced/purchase",
        play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
        priceShort: { ja: "$2.99", en: "$2.99" },
        status: { ja: "製品版 販売中", en: "Full game on sale" },
        price: { ja: "体験版 無料 / 製品版 $2.99", en: "Free demo / Full game $2.99" },
        featured: {                                  // 発売と同時に注目作にする(1/22 にアビス・グラフトへ移る)
          bar: { ja: "空港の売店マネジメント", en: "Airport shop management" },
          priceShort: { ja: "$2.99", en: "$2.99" },
          label: { ja: "新作", en: "New release" },
          points: [
            { ja: "売店を並べて買わせる", en: "Place shops, sell more" },
            { ja: "1人置いていくと売上1割減", en: "Each person left costs 10%" },
            { ja: "PC・スマホ対応", en: "PC and phone" }
          ],
          play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" }
        }
      }
    }
  },
  {
    slug: "let-others-wage-war",
    short: { ja: "戦争は他家に任せよ", en: "Let Others Wage War" },
    itch: "https://keisuke2k3-art.github.io/pay-games/games/let-others-wage-war/#shots",    // 公開前は作品ページの画面写真へ。公開と同時に then の itch に替わる
    itchId: 5860431,
    play: { ja: "ゲームの画面を見る", en: "See screenshots" },
    released: "2027-01-01",
    status: { ja: "1/1 公開", en: "Out Jan 1" },
    title: { ja: "戦争は他家に任せよ(Let Others Wage War)", en: "Let Others Wage War" },
    tagline: {
      ja: "軍隊はありません。子どもはいます。結婚と相続だけで、欧州の半分を受け継ぐ。",
      en: "You have no army. You have children. Take half of Europe with weddings and inheritances."
    },
    genre: { ja: "結婚と相続の戦略", en: "Marriage and inheritance strategy" },
    cover: "https://keisuke2k3-art.github.io/pay-games/games/let-others-wage-war/img/cover.jpg",
    accent: "#7A1A26",
    price: { ja: "無料(1/1 公開)", en: "Free (out Jan 1)" },
    tags: [{ ja: "1局 約10分", en: "About 10 min a game" }, { ja: "顔が遺伝する", en: "Faces are inherited" }, { ja: "PC・スマホ対応", en: "PC and phone" }],
    launch: {
      at: "2027-01-01T18:00:00+09:00",
      then: {
        itch: "https://pay-k.itch.io/let-others-wage-war",
        play: { ja: "無料で遊ぶ", en: "Play free" },
        status: { ja: "公開中", en: "Released" },
        price: { ja: "無料", en: "Free" }
      }
    }
  },
  {
    slug: "abyss-graft",
    short: { ja: "アビス・グラフト", en: "ABYSS GRAFT" },
    itch: "https://pay-k.itch.io/abyss-graft",
    itchId: 5674404,
    play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
    released: "2026-12-20",
    status: { ja: "体験版 公開中・1/22 発売", en: "Demo out now, full game Jan 22" },
    title: { ja: "アビス・グラフト(ABYSS GRAFT)", en: "ABYSS GRAFT" },
    tagline: {
      ja: "骨だけの魚に深海生物の部位を縫い付けて、水深5,000mへ沈める。途中で出会う深海生物は実在の40種。",
      en: "Stitch deep-sea parts onto a bare fish skeleton and sink it to 5,000 m. You meet 40 real deep-sea species on the way down."
    },
    genre: { ja: "深層生体ローグライク", en: "Deep-sea biograft roguelike" },
    cover: "https://keisuke2k3-art.github.io/pay-games/games/abyss-graft/img/cover.jpg",
    accent: "#4FC3D9",
    price: { ja: "体験版 無料 / 製品版 $2.99(1/22 発売)", en: "Free demo / Full game $2.99 (out Jan 22)" },
    tags: [{ ja: "体験版は無料", en: "Free demo" }, { ja: "ブラウザ・スマホ対応", en: "Browser & mobile" }, { ja: "日本語 / English", en: "English / Japanese" }],
    crop: [.5, .42, .72],
    // 発売日時(日本時間 1/22 23:00)を過ぎると、下の then の中身が自動で上書きされる(下の「発売日の切り替え」)。
    // 発売が延びたら at を書き換えるだけ。作品ページ(games/abyss-graft/)の表示もこの日時で切り替わる
    launch: {
      at: "2027-01-22T23:00:00+09:00",
      then: {
        buy: "https://pay-k.itch.io/abyss-graft/purchase",
        priceShort: { ja: "$2.99", en: "$2.99" },
        status: { ja: "製品版 販売中", en: "Full game on sale" },
        price: { ja: "体験版 無料 / 製品版 $2.99", en: "Free demo / Full game $2.99" },
        released: "2027-01-22",
        featured: {                                  // 発売と同時にこの作品を注目作にする(ほかの作品の featured は外れる)
          bar: { ja: "深層生体ローグライク", en: "Deep-sea biograft roguelike" },
          priceShort: { ja: "$2.99", en: "$2.99" },
          label: { ja: "新作", en: "New release" },
          masthead: "ABYSS GRAFT",
          sub: "アビス・グラフト",
          points: [
            { ja: "実在の深海生物40種", en: "40 real deep-sea species" },
            { ja: "エンディング12種", en: "12 endings" },
            { ja: "日本語 / English", en: "English / Japanese" }
          ],
          play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
          playNote: { ja: "ブラウザ・スマホ対応", en: "Plays in your browser, PC or phone" },
          demo: { ja: "体験版は水深1,000m(5層)まで。製品版は25層・5,000m。", en: "The demo goes down to 1,000 m (5 layers). The full game has 25 layers down to 5,000 m." },
          shots: [
            { src: "https://keisuke2k3-art.github.io/pay-games/games/abyss-graft/img/shot-surgery.jpg", cap: { ja: "骨に部位を縫い付ける", en: "Stitch parts onto the bone" } },
            { src: "https://keisuke2k3-art.github.io/pay-games/games/abyss-graft/img/shot-giant.jpg", cap: { ja: "深く潜ると巨大生物が横切る", en: "Giants pass in the deep" } }
          ]
        }
      }
    }
  },
  {
    slug: "clockwork-republic",
    short: { ja: "歯車の共和国", en: "Clockwork Republic" },
    fx: "gold",
    itch: "https://pay-k.itch.io/clockwork-republic",
    buy: "https://pay-k.itch.io/clockwork-republic/purchase",
    priceShort: { ja: "$4.99", en: "$4.99" },         // 注目作から外れたとき(1/22 にアビス・グラフトへ移る)にも価格とボタン名が出るように
    play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
    itchId: 5560134,
    sale: {
      from: "2026-12-18T03:00:00+09:00", to: "2027-01-05T03:00:00+09:00",   // Winter Sale 2026(自前のセール。itch の sale 232717/232719/232720 とバンドル 232722 に合わせる)
      priceShort: { ja: "$3.49(30%オフ)", en: "$3.49 (30% off)" },
      price: { ja: "体験版 無料 / 製品版 $3.49(1/5 3:00まで30%オフ)", en: "Free demo / Full game $3.49 (30% off through Jan 4 UTC)" },
      bar: { ja: "冬のセール 30%オフ・全5作バンドル $7.99", en: "Winter sale: 30% off, 5-game bundle $7.99" },
      pct: 30, salePrice: "$3.49"
    },
    released: "2026-12-09",
    status: { ja: "公開中", en: "Released" },
    title: { ja: "歯車の共和国(Clockwork Republic)", en: "Clockwork Republic" },
    tagline: {
      ja: "大時計は、あなたの法を一字一句そのとおりに執行する。泥棒だけを捕まえる一文を書け。",
      en: "The Great Clock enforces your law word for word. Write the one sentence that catches only the thief."
    },
    genre: { ja: "硬派な推理パズル", en: "Hardcore deduction puzzle" },
    price: { ja: "体験版 無料 / 製品版 $4.99", en: "Free demo / Full game $4.99" },
    cover: "https://keisuke2k3-art.github.io/pay-games/games/clockwork-republic/img/cover.png",
    accent: "#C9A45C",
    crop: [.5, .3, .62],
    featured: {
      bar: { ja: "硬派な推理パズル", en: "Hardcore deduction puzzle" },
      priceShort: { ja: "$4.99", en: "$4.99" },
      label: { ja: "新作", en: "New release" },
      masthead: "Clockwork Republic",
      sub: "歯車の共和国",
      points: [
        { ja: "全8章・36の事件", en: "8 chapters, 36 cases" },
        { ja: "泥棒も法典を読む", en: "The thief reads your laws" },
        { ja: "日本語 / English", en: "English / Japanese" }
      ],
      play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
      playNote: { ja: "ブラウザ・ダウンロード不要", en: "Plays in your browser, no download" },
      demo: { ja: "体験版は第1章と第2〜3章から3話。製品版は全8章・36の事件。", en: "The demo covers Chapter 1 and three cases from Chapters 2–3. The full game has 8 chapters and 36 cases." },
      shots: [
        { src: "https://keisuke2k3-art.github.io/pay-games/games/clockwork-republic/img/en-3-codex.jpg", cap: { ja: "法典を書き、住人帳で確かめる", en: "Write the codex, check the ledger" } },
        { src: "https://keisuke2k3-art.github.io/pay-games/games/clockwork-republic/img/en-4-thief.jpg", cap: { ja: "泥棒は法典を読んで手口を変える", en: "The thief reads your codex" } }
      ]
    }
  },
  {
    slug: "sink-or-swindle",
    short: { ja: "沈めて儲けろ", en: "Sink or Swindle" },
    fx: "gold",
    itch: "https://pay-k.itch.io/sink-or-swindle",
    buy: "https://pay-k.itch.io/sink-or-swindle/purchase",
    priceShort: { ja: "$2.99", en: "$2.99" },
    play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
    itchId: 5529578,
    sale: {
      from: "2026-12-18T03:00:00+09:00", to: "2027-01-05T03:00:00+09:00",   // Winter Sale 2026(自前のセール。itch の sale 232717/232719/232720 とバンドル 232722 に合わせる)
      priceShort: { ja: "$1.97(34%オフ)", en: "$1.97 (34% off)" },
      price: { ja: "体験版 無料 / 製品版 $1.97(1/5 3:00まで34%オフ)", en: "Free demo / Full game $1.97 (34% off through Jan 4 UTC)" },
      pct: 34, salePrice: "$1.97"
    },
    released: "2026-12-06",
    status: { ja: "製品版 販売中", en: "Full game on sale" },
    title: { ja: "保険金チェス 沈めて儲けろ(Sink or Swindle)", en: "Sink or Swindle" },
    tagline: {
      ja: "沈まないボロ船に保険を掛け、海賊に正しく沈めてもらう。負けて勝つチェスパズル。",
      en: "Insure your old ships, then let the pirates sink them. Properly."
    },
    genre: { ja: "負けて勝つチェスパズル", en: "Lose-to-win chess puzzle" },
    cover: "https://img.itch.zone/aW1nLzMzMzczNDE3LnBuZw==/original/u9kBSs.png",
    accent: "#7a2a1d",
    price: { ja: "体験版 無料 / 製品版 $2.99", en: "Free demo / Full game $2.99" },
    tags: [{ ja: "全6章・36面", en: "6 chapters, 36 boards" }, { ja: "チェス未経験でも", en: "No chess needed" }, { ja: "時間制限なし", en: "No timers" }],
    crop: [.5, .45, .9]
  },
  {
    slug: "cycle",                                   // 公式サイトの中で遊ぶ無料の試作(itch には出していない)
    short: { ja: "水を立ち上げる", en: "Cycling the Tank" },
    itch: "https://keisuke2k3-art.github.io/pay-games/games/cycle/?src=site",   // 遊ぶボタンの先(サイト内)
    released: "2026-11-28",
    status: { ja: "プロトタイプ(無料)", en: "Prototype (free)" },
    title: { ja: "水を立ち上げる(試作)", en: "Cycling the Tank (prototype, Japanese only)" },
    tagline: {
      ja: "あなたの街の水道水で、はじめての水槽を立ち上げる。合う生き物もわかる。",
      en: "Cycle your first fish tank with your own city's tap water."
    },
    genre: { ja: "水槽の立ち上げパズル", en: "Fish-tank cycling puzzle" },
    cover: "https://keisuke2k3-art.github.io/pay-games/games/cycle/cover.png",
    accent: "#3F8F8A",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "ブラウザ・スマホ対応", en: "Browser & mobile" }, { ja: "1面 約1分", en: "About 1 min per stage" }, { ja: "日本語のみ", en: "Japanese only" }],
    crop: [.32, .38, .7]
  },
  {
    slug: "the-launch-was-a-success",
    short: { ja: "打ち上げは成功しました", en: "The Launch Was a Success" },
    fx: "sealed",
    itch: "https://pay-k.itch.io/the-launch-was-a-success",
    buy: "https://pay-k.itch.io/the-launch-was-a-success/purchase",
    priceShort: { ja: "$2.99", en: "$2.99" },
    play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
    itchId: 5451712,
    sale: {
      from: "2026-12-18T03:00:00+09:00", to: "2027-01-05T03:00:00+09:00",   // Winter Sale 2026(自前のセール。itch の sale 232717/232719/232720 とバンドル 232722 に合わせる)
      priceShort: { ja: "$1.97(34%オフ)", en: "$1.97 (34% off)" },
      price: { ja: "体験版 無料 / 製品版 $1.97(1/5 3:00まで34%オフ)", en: "Free demo / Full version $1.97 (34% off through Jan 4 UTC)" },
      pct: 34, salePrice: "$1.97"
    },
    released: "2026-11-26",
    status: { ja: "製品版 販売中", en: "Full version on sale" },
    title: { ja: "打ち上げは成功しました(The Launch Was a Success)", en: "The Launch Was a Success" },
    tagline: {
      ja: "書記長は報告書しか読まない。欠陥を隠して高度10kmまでもたせろ。",
      en: "The Secretary only reads reports. Hide the defects until 10 km."
    },
    genre: { ja: "報告書の管理シミュレーション", en: "Paperwork management sim" },
    cover: "https://img.itch.zone/aW1nLzMyODU0NjI2LnBuZw==/original/g8lPsh.png",
    accent: "#B8322A",
    price: { ja: "体験版 無料 / 製品版 $2.99", en: "Free demo / Full version $2.99" },
    tags: [{ ja: "体験版は無料", en: "Free demo" }, { ja: "1回の計画 約25分", en: "About 25 min per plan" }, { ja: "日本語 / English", en: "English / Japanese" }],
    crop: [.5, .5, .8]
  },
  {
    slug: "gun-dojo",
    short: { ja: "銃道場", en: "Gun Dojo" },
    itch: "https://pay-k.itch.io/gun-dojo",
    itchId: 5425530,
    released: "2026-11-23",
    status: { ja: "公開中", en: "Released" },
    title: { ja: "銃道場(Gun Dojo: Read the Draw)", en: "Gun Dojo: Read the Draw" },
    tagline: {
      ja: "相手の癖を読み、撃つ瞬間を奪い合う。2ボタンの決闘。",
      en: "Read their habits. Beat them to the shot. A two-button duel."
    },
    genre: { ja: "2ボタンの決闘", en: "Two-button duel" },
    cover: "https://img.itch.zone/aW1nLzMyNjg3NTkwLnBuZw==/original/fTno3D.png",
    accent: "#D9B25F",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "キー2つ・横向きタッチ", en: "Two keys or touch" }, { ja: "相手9人", en: "9 opponents" }, { ja: "日本語 / English", en: "English / Japanese" }],
    crop: [.5, .5, .8]
  },
  {
    slug: "goldie",
    short: { ja: "Goldie", en: "Goldie" },
    fx: "gold",                                      // 泡が割れると金貨が飛び散る
    itch: "https://pay-k.itch.io/goldie",
    itchId: 5276185,
    released: "2026-11-01",
    status: { ja: "公開中", en: "Released" },
    title: { ja: "Goldie(異世界を時価で叩いて買い占める)", en: "Goldie" },
    tagline: {
      ja: "値札が付けば、買える。敵を金貨で殴り倒す、40ターンの悪徳買収ゲーム。",
      en: "If it has a price tag, it's for sale. A 40-turn game of buying out the corrupt."
    },
    genre: { ja: "競り×悪徳買収ストラテジー", en: "Auction & takeover strategy" },
    cover: "https://img.itch.zone/aW1nLzMxNjU3MDUzLnBuZw==/original/Eqipi2.png",
    accent: "#C9961E",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "PCのみ・マウスだけ", en: "PC only, mouse only" }, { ja: "1回30〜60分・自動保存", en: "30–60 min a run, autosaves" }, { ja: "日本語のみ", en: "Japanese only" }],
    crop: [.72, .5, .5]
  },
  {
    slug: "the-silent-press",
    short: { ja: "沈黙の輪転機", en: "The Silent Press" },   // 泡の下に出す短い名前
    itch: "https://pay-k.itch.io/the-silent-press",
    buy: "https://pay-k.itch.io/the-silent-press/purchase",   // 購入ページ(有料作品のみ)
    priceShort: { ja: "$4.99", en: "$4.99" },
    play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
    itchId: 5177559,
    sale: {                                   // 期間中だけ価格の表示が変わる(下の「期間限定のセール表示」)。itch のセールの日程と必ず合わせる
      from: "2026-12-18T03:00:00+09:00", to: "2027-01-05T03:00:00+09:00",   // Winter Sale 2026(自前のセール。itch の sale 232717/232719/232720 とバンドル 232722 に合わせる)
      priceShort: { ja: "$2.49(50%オフ)", en: "$2.49 (50% off)" },
      price: { ja: "体験版 無料 / 製品版 $2.49(1/5 3:00まで50%オフ)", en: "Free demo / Full game $2.49 (50% off through Jan 4 UTC)" },
      pct: 50, salePrice: "$2.49"
    },
    released: "2026-10-18",
    status: { ja: "公開中", en: "Released" },
    title: { ja: "沈黙の輪転機(The Silent Press)", en: "The Silent Press" },
    tagline: {
      ja: "一行も嘘を書かずに、読者に結論を出させる。",
      en: "Never print a single lie. Let the readers reach the verdict."
    },
    genre: { ja: "紙面を組む物語パズル", en: "Front-page layout puzzle" },
    price: { ja: "体験版 無料 / 製品版 $4.99", en: "Free demo / Full game $4.99" },
    cover: "https://img.itch.zone/aW1nLzMxMDA2OTkyLnBuZw==/original/MfExsu.png",
    accent: "#9E2B25",
    crop: [.5, .52, .8],
    fx: "press",                             // トップの泡のアイコンに使う部分 [中心x, 中心y, 大きさ](カバー画像に対する割合)
    tags: [{ ja: "体験版は無料", en: "Free demo" }, { ja: "全10章・結末31種", en: "10 chapters, 31 endings" }, { ja: "日本語 / English", en: "English / Japanese" }]
  },
  {
    slug: "ponpon-stamper",
    short: { ja: "ポンポン・スタンパー", en: "Press & Pass" },
    fx: "stamp",
    itch: "https://pay-k.itch.io/ponpon-stamper",
    buy: "https://pay-k.itch.io/ponpon-stamper-full",   // 完全版(ダウンロード版)のページ
    priceShort: { ja: "$2.99", en: "$2.99" },            // 「製品版」ボタンの横に出す価格(featured でない作品用)
    play: { ja: "無料体験版を遊ぶ", en: "Play the free demo" },
    itchId: 5098909,
    sale: {
      from: "2026-12-18T03:00:00+09:00", to: "2027-01-05T03:00:00+09:00",   // Winter Sale 2026(自前のセール。itch の sale 232717/232719/232720 とバンドル 232722 に合わせる)
      priceShort: { ja: "$1.97(34%オフ)", en: "$1.97 (34% off)" },
      price: { ja: "体験版 無料 / 完全版 $1.97(1/5 3:00まで34%オフ)", en: "Free demo / Full version $1.97 (34% off through Jan 4 UTC)" },
      pct: 34, salePrice: "$1.97"
    },
    released: "2026-10-04",
    status: { ja: "完全版 販売中", en: "Full version on sale" },
    title: { ja: "連打決裁 ポンポン・スタンパー", en: "Press & Pass" },
    tagline: {
      ja: "トン、ポン、ポン、シュパッ!山積みの稟議書を捌く物理押印アクション",
      en: "Stamp, flick, next! A physics game about clearing a mountain of paperwork."
    },
    genre: { ja: "物理押印アクション", en: "Physics stamping action" },
    cover: "https://img.itch.zone/aW1nLzMwNTI0ODE3LnBuZw==/original/6OX%2Bph.png",
    accent: "#C8102E",
    price: { ja: "体験版 無料 / 完全版 $2.99", en: "Free demo / Full version $2.99" },
    tags: [{ ja: "体験版は無料", en: "Free demo" }, { ja: "1ステージ約1分", en: "About 1 min per stage" }, { ja: "全5日+残業モード", en: "5 days + Overtime Mode" }],
    crop: [.5, .5, .8]
  },
  {
    slug: "160cm",                                   // games/ 以下のフォルダ名
    short: { ja: "布1枚で60cm水槽", en: "One Cloth, One Tank" },
    fx: "cloth",                                     // 泡が割れたときに飛ぶもの(press 新聞 / stamp 押印済みの書類 / cloth 布 / match ハート / frogbit 浮き草 / sealed 警告の火花 / gold 金貨)
    itch: "https://pay-k.itch.io/160cm",
    itchId: 5030538,                                 // itch.io 埋め込みウィジェット用ID
    released: "2026-09-20",
    status: { ja: "公開中", en: "Released" },
    title: {
      ja: "布1枚で60cm水槽をサイドテーブルだと言い張るゲーム",
      en: "One Cloth, One 60cm Tank, One Side Table"
    },
    tagline: {
      ja: "家族に隠れて水槽を持ち込むアクアリストあるある",
      en: "Sneak a fish tank past your family. Every aquarist has been there."
    },
    genre: { ja: "だるまさんがころんだ系アクション", en: "Red-light-green-light action" },
    cover: "https://img.itch.zone/aW1nLzMwMTE4Njg5LnBuZw==/original/E5rYqR.png",
    accent: "#C8343B",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "1プレイ約1分", en: "About 1 min per run" }, { ja: "PC・スマホ対応", en: "PC & mobile" }],   // 作品一覧とカードに出す目安
    crop: [.5, .21, .46]
  },
  {
    slug: "fish-match",
    short: { ja: "フィッシュマッチ", en: "Fish Match" },
    fx: "match",
    itch: "https://pay-k.itch.io/fish-match",
    itchId: 4928042,
    released: "2026-08-23",
    status: { ja: "公開中", en: "Released" },
    title: { ja: "フィッシュマッチ", en: "Fish Match" },
    tagline: {
      ja: "その魚、本当にうちの水槽に入れて大丈夫……?",
      en: "Is this fish really safe for your tank...?"
    },
    genre: { ja: "アクアリウム・マッチングシミュレーター", en: "Aquarium matchmaking sim" },
    cover: "https://img.itch.zone/aW1nLzMzMzEzNTI1LnBuZw==/original/gSYSB0.png",
    accent: "#FF4F7B",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "1プレイ約3分", en: "About 3 min per run" }, { ja: "PC・スマホ対応", en: "PC & mobile" }],
    crop: [.29, .56, .6]
  },
  {
    slug: "frogbit-sweeper",
    short: { ja: "FROGBIT SWEEPER", en: "FROGBIT SWEEPER" },
    fx: "frogbit",
    itch: "https://pay-k.itch.io/frogbit-sweeper",
    itchId: 4850905,
    released: "2026-08-01",
    status: { ja: "プロトタイプ", en: "Prototype" },
    title: { ja: "FROGBIT SWEEPER", en: "FROGBIT SWEEPER" },
    tagline: {
      ja: "すくっても、すくっても、また生えてくる。",
      en: "Sweep and sweep, and it just keeps growing back."
    },
    genre: { ja: "8-bit アクアリウム・アクション", en: "8-bit arcade action" },
    cover: "https://img.itch.zone/aW1nLzI4OTc3NzMwLmpwZw==/original/vAJVb1.jpg",
    accent: "#5BBF3A",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "1プレイ約3分", en: "About 3 min per run" }, { ja: "PC・スマホ対応", en: "PC & mobile" }],
    crop: [.5, .53, .44]
  },
  {
    slug: "project-genesis",
    short: { ja: "PROJECT GENESIS", en: "PROJECT GENESIS" },
    fx: "sealed",
    itch: "https://pay-k.itch.io/projectgenesis-one-shot-setup",
    itchId: 4721036,
    released: "2026-08-01",                           // ※itch.io の最終更新日。初公開日が分かれば書き換えてください
    status: { ja: "公開中", en: "Released" },
    title: { ja: "PROJECT GENESIS//One-Shot-Setup", en: "PROJECT GENESIS//One-Shot-Setup" },
    tagline: {
      ja: "設計は一度きり。100日間、介入不可。",
      en: "One design. 100 days. Zero intervention."
    },
    genre: { ja: "ディストピア生態系シミュレーション", en: "Dystopian ecosystem simulation" },
    cover: "https://img.itch.zone/aW1nLzMxODk0MzAyLnBuZw==/original/S3jiEJ.png",
    accent: "#F2A93B",
    price: { ja: "無料", en: "Free" },
    tags: [{ ja: "18の実験・★54", en: "18 experiments, 54 stars" }, { ja: "サイトで遊べる", en: "Play on this site" }],
    crop: [.5, .47, .78]
  }
];

window.PAY_PROFILE = {
  name: "PAY",
  itch: "https://pay-k.itch.io/",
  x: "https://twitter.com/ART_HELPS_YOU",
  xHandle: "@ART_HELPS_YOU",
  blog: "https://synth-aquarium.xblog.jp/",
  blogName: "Synth-Aquarium",
  ga: "G-YRLZTCPTSE"          // Google アナリティクスの測定 ID(サイト・ブログ・itch.io で共通)
};

/* 発売日の切り替え
   launch を付けた作品は、launch.at を過ぎると launch.then の中身で上書きされ、g.launched が true になる。
   体験版だけ先に出して、発売の瞬間に「製品版を買う」ボタンと価格を出すためのもの。発売前は何も変わらない */
(function () {
  var now = Date.now();
  (window.PAY_GAMES || []).forEach(function (g) {
    var L = g.launch;
    if (!L) return;
    g.launched = now >= Date.parse(L.at);
    if (!g.launched || !L.then) return;
    for (var k in L.then) g[k] = L.then[k];
    if (L.then.featured) (window.PAY_GAMES || []).forEach(function (o) { if (o !== g) delete o.featured; });
  });
})();

/* 期間限定のセール表示
   sale を付けた作品は、from 〜 to の間だけ価格の表示(price・priceShort・上部バーの一言)がセール用に変わり、
   g.onSale が true になる。期間の外では何も変わらないので、セールが終わっても書き換えは要らない */
(function () {
  var now = Date.now();
  (window.PAY_GAMES || []).forEach(function (g) {
    var s = g.sale;
    if (!s || !(now >= Date.parse(s.from) && now < Date.parse(s.to))) return;
    g.onSale = true;
    g.regular = g.priceShort || (g.featured && g.featured.priceShort);   // 値下げ前の価格(トップの棚で線を引いて見せる)
    if (s.price) g.price = s.price;
    if (s.priceShort) {
      if (g.priceShort) g.priceShort = s.priceShort;
      if (g.featured && g.featured.priceShort) g.featured.priceShort = s.priceShort;
    }
    if (s.bar && g.featured) g.featured.bar = s.bar;
  });
})();

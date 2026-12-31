/* 作品ごとの背表紙と表紙の体裁。絵は top/img/ の3枚:
     s-<slug>.webp 背(192×1376)/ h-<slug>.webp スマホ用の横向きの背(1032×144)/ f-<slug>.webp 表紙(680×940、題字なし)
   ここに無い作品は、games.js の accent の色と cover の画像で自動の背表紙になる。
   ink 背の題字の色 / h 高さ(px)/ font [書体, 太さ, 大きさpx] / w スマホで積んだときの幅% / glow 題字の影 / bar スマホで積んだときの題字の大きさpx(既定19)
   face 表紙の題字 { ink 色, size 大きさ(表紙の幅に対する%), at 位置, ja 改行つきの題 } / key 「遊ぶ」ボタンの色 */
(function () {
  var MIN = "Shippori Mincho B1", DELA = "Dela Gothic One", DOT = "DotGothic16";
  window.PAY_SPINES = {
    "gate-to-be-announced": { ink: "#121214", h: 410, font: ["BIZ UDPGothic", 700, 21], w: 97, key: "#121214", face: { ink: "#ffc917", size: 12, en: 12, at: "top:11%", ja: "搭乗口は\nまだ言えません" } },
    "let-others-wage-war": { ink: "#ffe2a0", h: 392, font: [MIN, 800, 27], w: 93, glow: 1, key: "#7a1a26", face: { ink: "#ffe2a0", size: 13.5, en: 12, at: "top:10%", glow: 1, ja: "戦争は\n他家に任せよ" } },
    "abyss-graft": { ink: "#9fe9f5", h: 404, font: ["Zen Antique", "", 27], w: 95, glow: 1, key: "#0d5c70", face: { ink: "#9fe9f5", size: 11.5, at: "bottom:6%", ja: "アビス・\nグラフト" } },
    "clockwork-republic": { ink: "#f0cf86", h: 416, font: [MIN, 800, 30], w: 100, glow: 1, key: "#7a5410", face: { ink: "#f6d894", size: 14, at: "bottom:7%", ja: "歯車の\n共和国" } },
    "sink-or-swindle": { ink: "#2c1509", h: 380, font: [MIN, 800, 29], w: 92, key: "#7a2a1d", face: { ink: "#2c1509", size: 13, en: 9.8, at: "top:3%" } },
    "cycle": { ink: "#0d3f3c", h: 356, font: ["RocknRoll One", "", 23], w: 86, bar: 17, key: "#12695f", face: { ink: "#0d3f3c", size: 11.3, en: 9.8, at: "top:5%", ja: "水を\n立ち上げる" } },
    "the-launch-was-a-success": { ink: "#a81f17", h: 400, font: [DELA, "", 21], w: 98, key: "#a81f17", face: { ink: "#a81f17", size: 12.5, en: 9, at: "top:4%", ja: "打ち上げは\n成功しました" } },
    "gun-dojo": { ink: "#ff6d57", h: 368, font: [MIN, 800, 34], w: 83, key: "#a8291a", face: { ink: "#ff6d57", size: 19, at: "bottom:3%" } },
    "goldie": { ink: "#2b1505", h: 408, font: [DELA, "", 32], w: 93, key: "#7d5406", face: { ink: "#ffd667", size: 22, at: "bottom:5%", glow: 1 } },
    "the-silent-press": { ink: "#fff0d8", h: 386, font: [MIN, 800, 29], w: 96, key: "#8f1d24", face: { ink: "#1d1712", size: 13, at: "top:6%", ja: "沈黙の\n輪転機" } },
    "ponpon-stamper": { ink: "#ffffff", h: 374, font: ["Potta One", "", 25], w: 89, key: "#0f5a40", face: { ink: "#ffffff", size: 13.5, at: "bottom:3.5%", ja: "ポンポン・\nスタンパー" } },
    "160cm": { ink: "#b81f26", h: 396, font: ["Kaisei Decol", 700, 25], w: 94, key: "#b81f26", face: { ink: "#b81f26", size: 14.5, at: "top:9%", ja: "布1枚で\n60cm水槽" } },
    "fish-match": { ink: "#ffce4a", h: 362, font: [DOT, "", 28], w: 85, key: "#1c3a8c", face: { ink: "#ffce4a", size: 11.5, at: "top:9%", ja: "フィッシュ\nマッチ" } },
    "frogbit-sweeper": { ink: "#b6ec5c", h: 378, font: [DOT, "", 24], w: 90, key: "#2c6a1e", face: { ink: "#b6ec5c", size: 15, at: "top:4%" } },
    "project-genesis": { ink: "#0b4f74", h: 400, font: ["Zen Kaku Gothic New", 900, 22], w: 97, key: "#0b4f74", face: { ink: "#ffffff", size: 13.5, at: "top:4%", glow: 1 } }
  };
})();

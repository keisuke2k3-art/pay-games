/* トップページの作品の棚。games.js(中身)と spines.js(体裁)から組み立てる。
   幅で並べ方が変わる: 1240px以上=1段 / 900px以上=2段 / 720px以上=3段(背表紙を立てる)、それより狭いと横に積む。
   段ごとに1冊ずつ開いている */
(function () {
  "use strict";
  var P = window.PAY, G = P.games, S = window.PAY_SPINES || {}, bi = P.bi, esc = P.esc;
  var list = document.getElementById("list"), IMG = "top/img/", open = {}, rows = 0;
  var PLAY = '<svg class="key__i" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14"/><path d="M11 8.300v11.400a.6.6 0 0 0 .92.500l8.700-5.700a.6.6 0 0 0 0-1L11.920 7.800a.6.6 0 0 0-.92.500z"/></svg>';

  function free(g) { return g.price && /^(無料|Free)$/.test(g.price.ja); }
  function label(g) { return g.play || (g.featured && g.featured.play) || (free(g) ? { ja: "無料で遊ぶ", en: "Play free" } : { ja: "ブラウザで遊ぶ", en: "Play in browser" }); }
  function lum(h) { var n = parseInt((h || "#555555").slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)); }
  function br(s) { return esc(s).replace(/\n/g, "<br>"); }
  function two(j, e) { return j === e ? j : '<span lang="ja">' + j + '</span><span lang="en">' + e + "</span>"; }
  function style(g) {
    var s = S[g.slug]; if (s) return s;
    var ink = lum(g.accent) > 150 ? "#201018" : "#ffffff";
    return { ink: ink, h: 384, font: ["Zen Kaku Gothic New", 900, 23], w: 91, plain: g.accent || "#555555", key: "#3a1622", face: { ink: ink, size: 10, at: "bottom:6%" } };
  }
  // 値札: 発売前は発売日、セール中は赤い札
  function tag(g) {
    if (free(g)) return '<span class="tag">' + bi({ ja: "無料", en: "Free" }) + "</span>";
    if (g.onSale && g.sale.salePrice) return '<span class="tag tag--sale">' + esc(g.sale.salePrice) + "</span>";
    if (g.launch && !g.launched) {
      var d = new Date(Date.parse(g.launch.at) + 324e5), M = d.getUTCMonth(), D = d.getUTCDate();
      return '<span class="tag">' + two((M + 1) + "/" + D + (free(g.launch.then || {}) ? "<br>公開" : "<br>発売"), "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[M] + "<br>" + D) + "</span>";
    }
    var p = (g.priceShort || (g.featured && g.featured.priceShort) || {}).ja || (/\$[\d.]+/.exec((g.price || {}).ja) || [""])[0];
    return p ? '<span class="tag">' + esc(p.replace(/\(.*/, "")) + "</span>" : "";
  }
  function note(o) { var m = /[((]([^))]*)[))]\s*$/.exec(o || ""); return m ? m[1] : ""; }
  function buy(g) {
    var n = g.price && !free(g) ? two(esc(note(g.price.ja)), esc(note(g.price.en))) : "", h = "";
    if (g.buy) {
      var now = g.onSale ? g.sale.salePrice : (g.priceShort || (g.featured && g.featured.priceShort) || {}).ja || "";
      h = '<a class="ticket" href="' + esc(g.buy) + '" rel="noopener"><span class="ticket__in">' + bi({ ja: "製品版を買う", en: "Buy full game" }) +
        "<b>" + (g.onSale && g.regular ? "<s>" + esc(g.regular.ja.replace(/\(.*/, "")) + "</s>" : "") + esc(now) + "</b></span></a>";
    }
    return h + (n && !/^<span lang="ja"><\/span>/.test(n) ? '<p class="info__n">' + n + "</p>" : "");
  }
  function card(g, on) {
    var s = style(g), f = s.face, name = bi(g.short || g.title), id = "g-" + g.slug;
    var ja = (g.short || g.title).ja, en = (g.short || g.title).en;
    var bg = s.plain ? "" : "url(" + IMG + "s-" + g.slug + ".webp)", bh = s.plain ? "" : "url(" + IMG + "h-" + g.slug + ".webp)";
    var tags = ((g.featured && g.featured.points) || g.tags || []).filter(function (t) { return !/体験版は無料|日本語 \/ English|サイトで遊べる/.test(t.ja); });
    return '<article class="bk' + (on ? " on" : "") + '" data-g="' + g.slug + '" style="--spine:' + s.ink + ";--h:" + s.h + ";--w:" + s.w + "%;--ff:'" + s.font[0] + "';--fw:" + (s.font[1] || 400) + ";--fs:" + s.font[2] + ";--fb:" + (s.bar || 19) +
      ";--fj:" + f.size + ";--fe:" + (f.en || Math.min(f.size, 12.5)) + ";--fi:" + f.ink + ";--key:" + s.key + (s.plain ? ";--plain:" + s.plain : "") + '">' +
      '<button type="button" class="bar" aria-expanded="' + on + '" aria-controls="' + id + '" data-bg="' + bh + '"><strong class="' + (ja.length > 9 ? "lj " : "") + (en.length > 20 ? "le" : "") + (s.glow ? " glow" : "") + '">' + name + "</strong>" + tag(g) + "</button>" +
      '<div class="scene"><div class="box"><button type="button" class="side" aria-expanded="' + on + '" aria-controls="' + id + '" data-bg="' + bg + '"><strong class="' + (en.length > 20 ? "le" : "") + (s.glow ? " glow" : "") + '">' + name + "</strong>" + tag(g) + "</button>" +
      '<div class="face' + (s.plain ? " face--plain" : "") + '" aria-hidden="true" data-bg="url(' + (s.plain ? esc(g.cover) : IMG + "f-" + g.slug + ".webp") + ')"><b class="' + (s.glow || f.glow ? "glow" : "") + '" style="' + f.at + '">' + two(br(f.ja || ja), br(en)) + '</b></div></div></div>' +
      '<div class="info" id="' + id + '"><div class="info__b"><h2>' + name + '</h2><p class="info__t">' + bi(g.tagline) + "</p>" +
      '<ul class="info__p">' + tags.slice(0, 3).map(function (t) { return "<li>" + bi(t) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="act"><a class="key" href="' + esc(g.itch) + '" rel="noopener">' + PLAY + "<span>" + bi(label(g)) + "</span></a>" + buy(g) +
      '<a class="info__m" href="games/' + esc(g.slug) + '/">' + bi({ ja: "作品のページ", en: "About this game" }) + "</a></div></div></article>";
  }
  // 見えている向きの背だけ絵を読み込む。表紙は開いたときに読む
  function paint() {
    list.querySelectorAll("[data-bg]").forEach(function (e) {
      if (!e.dataset.bg || e.classList.contains("face") && !e.closest(".on")) return;
      if (e.classList.contains(rows ? "bar" : "side") && !(e.classList.contains("side") && e.closest(".on"))) return;
      e.style.backgroundImage = e.dataset.bg; e.removeAttribute("data-bg");
    });
  }
  function layout() {
    var w = document.documentElement.clientWidth;
    // 1段に並べるのは、開いた箱と説明(約300px)を置いても背表紙が入りきる時だけ。作品が増えたら自動で2段になる
    var fit = (w - 362) / (305 + 50 * (G.length - 1)), r = w >= 1240 && fit >= .94 ? 1 : w >= 900 ? 2 : w >= 720 ? 3 : 0;
    var z = r === 1 ? Math.min(1.3, w < 1280 ? .96 + (w - 1240) / 40 * .04 : 1 + (w - 1280) / 480 * .3, fit) : .86;
    // 背の低い画面(ノートPC・横向きスマホ)では、棚が1画面に収まる高さにする
    if (r) z = Math.max(.8, Math.min(z, (window.innerHeight - 60) / 440));
    list.style.setProperty("--z", z.toFixed(3));
    if (r === rows && list.dataset.ready) return;
    rows = r; list.dataset.ready = "1"; list.className = "list " + (r ? "stand" : "stack");
    var n = Math.max(1, r), out = [], at = 0, feat = G.filter(function (g) { return g.featured; })[0] || G[0];
    for (var i = 0; i < n; i++) {
      var c = Math.ceil((G.length - at) / (n - i)), part = G.slice(at, at + c); at += c;
      var has = part.filter(function (g) { return open[i] === g.slug; })[0] || (part.indexOf(feat) >= 0 ? feat : part[0]);
      open[i] = has.slug;
      out.push('<li class="deck" data-row="' + i + '" style="--rest:' + (part.length - 1) + '"><div class="books">' + part.map(function (g) { return card(g, g === has); }).join("") + '</div><div class="wood" aria-hidden="true"></div></li>');
    }
    list.innerHTML = out.join(""); paint();
  }
  list.addEventListener("click", function (e) {
    var b = e.target.closest(".side,.bar"); if (!b) return;
    var bk = b.closest(".bk"), deck = b.closest(".deck"), shut = !rows && bk.classList.contains("on"), y = b.getBoundingClientRect().top;
    if (rows && bk.classList.contains("on")) return;
    list.classList.add("live"); clearTimeout(list._t); list._t = setTimeout(function () { list.classList.remove("live"); }, 700);
    deck.querySelectorAll(".bk").forEach(function (k) {
      var on = k === bk && !shut; k.classList.toggle("on", on);
      k.querySelectorAll(".side,.bar").forEach(function (q) { q.setAttribute("aria-expanded", on); });
    });
    open[deck.dataset.row] = bk.dataset.g; paint();
    if (!rows) window.scrollBy(0, b.getBoundingClientRect().top - y);   // 上の作品が閉じても、押した背を同じ位置に保つ
    if (!shut) P.track("shelf_open", { game: bk.dataset.g });
  });
  document.addEventListener("click", function (e) { var a = e.target.closest("a[data-tool]"); if (a) P.track("tool_click", { tool: a.dataset.tool }); });

  function day() {
    var d = new Date(), ja = P.lang() === "ja", l = ja ? "ja-JP" : "en-US";
    document.getElementById("cal-d").textContent = d.getDate();
    document.getElementById("cal-w").innerHTML = d.toLocaleDateString(l, { month: "long" }) + "<br>" + d.toLocaleDateString(l, { weekday: ja ? "long" : "short" });
  }
  document.addEventListener("paylang", day);
  window.addEventListener("resize", layout);
  layout(); day();
  document.querySelectorAll("[data-href]").forEach(function (a) { a.href = P.profile[a.dataset.href]; });
})();

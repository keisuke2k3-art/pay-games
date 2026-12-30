#!/usr/bin/env node
/* トップページ(index.html)の中身を、台帳から作り直す。
   使い方: リポジトリのルートで `node _tools/top-list.js`
   ・games.js        → 作品の棚の静的なリンクと、検索エンジン向けの作品一覧(ld+json)
   ・_tools/tools.js → 調べものツールの棚
   ・top/spines.js   → 背表紙の題字に使う書体(使う字だけを読み込む)
   ブラウザでは top/shelf.js が作品の棚を組み直す(値段はセール・発売日で変わるため、ここには書かない)。
   何度実行してもよい。games.js・_tools/tools.js・top/spines.js を書き換えたら、もう一度実行する */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
global.window = {};
require(path.join(ROOT, "games.js"));
require(path.join(ROOT, "top/spines.js"));
const TOOLS = require("./tools.js");
const GAMES = window.PAY_GAMES, SPINES = window.PAY_SPINES;
const URL0 = "https://keisuke2k3-art.github.io/pay-games/";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const nl = s => esc(s).replace(/\n/g, "<br>");
const bi = o => `<span lang="ja">${nl(o.ja)}</span><span lang="en">${nl(o.en)}</span>`;

const file = path.join(ROOT, "index.html");
let html = fs.readFileSync(file, "utf8");
function put(name, body) {
  const re = new RegExp(`<!-- ${name} -->[\\s\\S]*?<!-- /${name} -->`);
  if (!re.test(html)) throw new Error("index.html に <!-- " + name + " --> がありません");
  html = html.replace(re, () => `<!-- ${name} -->\n${body}\n<!-- /${name} -->`);
}

// 作品
put("pay-list", GAMES.map(g =>
  `<li><a href="games/${esc(g.slug)}/">${esc(g.title.ja)}</a>${g.tagline ? `<small>${esc(g.tagline.ja)}</small>` : ""}</li>`).join("\n"));

// 題字の書体。使う字だけに絞る(9書体でも軽い)
const fams = [...new Set(Object.values(SPINES).map(s => s.font[0]))], glyphs = {};
for (const f of fams) glyphs[f] = new Set();
for (const g of GAMES) { const s = SPINES[g.slug]; if (s) for (const c of (g.short.ja + g.short.en)) if (c !== " ") glyphs[s.font[0]].add(c); }
put("pay-fonts", fams.filter(f => glyphs[f].size).map(f =>
  `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${f.replace(/ /g, "+")}${Object.values(SPINES).find(s => s.font[0] === f).font[1] ? ":wght@" + Object.values(SPINES).find(s => s.font[0] === f).font[1] : ""}&amp;text=${encodeURIComponent([...glyphs[f]].sort().join(""))}&amp;display=swap">`).join("\n"));

// ツール。名前は表紙の幅いっぱいになるよう、字数から大きさを決める
const wid = s => [...s].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? .47 : .86), 0);
const size = s => Math.min(15.5, 87 / wid(s)).toFixed(1);
const MARK = ['<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>', '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.6"/></svg>'];
const OK = [{ ja: "禁止", en: "banned" }, { ja: "できる", en: "allowed" }];
put("pay-tools", TOOLS.map((t, i) =>
  `<li${t.wide ? ' class="wide"' : ""} style="--i:${i}"><a href="${t.slug}/" data-tool="${t.slug}">` +
  `<span class="mag${t.pair ? " mag--pair" : ""} mag--${t.slug}" style="--c:${t.bg};--k:${t.fg};--nj:${size(t.name.ja)};--ne:${size(t.name.en)}">` +
  (t.art ? `<picture class="mag__art">${t.wide ? `<source media="(max-width: 719px)" srcset="top/img/t-${t.slug}-w.webp" width="960" height="660">` : ""}<img src="top/img/t-${t.slug}.webp" alt="" width="660" height="1000" loading="lazy"></picture>` : "") +
  `<strong class="mag__n">${bi(t.name)}</strong><span class="mag__h">${bi(t.head)}</span>` +
  (t.calendar ? '<span class="mag__cal"><img src="top/img/mz.png" alt="" width="768" height="402" loading="lazy"><span class="mag__d"><b id="cal-d"></b><span id="cal-w"></span></span></span>' : "") +
  (t.pair ? `<span class="mag__p">${t.pair.map(p => `<span>${bi(p)}</span>`).join("")}</span>` : "") +
  (t.marks ? `<span class="mag__m">${t.marks.map(m => `<span class="${m[1] ? "o" : "x"}">${bi(m[0])}${MARK[m[1]]}<i class="vh">${bi(OK[m[1]])}</i></span>`).join("")}</span>` : "") +
  (t.fact ? `<span class="mag__f">${bi(t.fact)}</span>` : "") +
  `</span><span class="ledge"><span class="pop">${bi(t.go)}</span></span></a></li>`).join("\n"));

// 件数と、検索エンジン向けの作品一覧
html = html.replace(/(<span data-n="games">)[^<]*/g, "$1" + GAMES.length).replace(/(<span data-n="tools">)[^<]*/g, "$1" + TOOLS.length);
html = html.replace(/(<script type="application\/ld\+json" id="ld-site">)([\s\S]*?)(<\/script>)/, (m, a, j, z) => {
  const d = JSON.parse(j), l = d["@graph"].find(x => x["@type"] === "ItemList");
  l.itemListElement = GAMES.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: URL0 + "games/" + g.slug + "/", name: g.title.ja }));
  return a + JSON.stringify(d).replace(/</g, "\\u003c") + z;
});
fs.writeFileSync(file, html);
console.log(`作品 ${GAMES.length}・ツール ${TOOLS.length} を入れました`);
const no = GAMES.filter(g => !SPINES[g.slug]).map(g => g.slug);
if (no.length) console.log("背表紙の絵がない作品(色だけの背で並びます): " + no.join(", "));

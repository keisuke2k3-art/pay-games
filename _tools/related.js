#!/usr/bin/env node
/* ツールのページの下に「PAY のゲーム」(関連ゲームの紹介欄)を入れる。
   使い方: リポジトリのルートで `node _tools/related.js`
   ・games.js から名前・紹介文・カバーを読み、静的なHTMLとして </body> の直前に入れる
   ・<!-- pay-related --> 〜 <!-- /pay-related --> の間を毎回置き換えるので、何度実行してもよい
   ・水質スキャナの県・市区町村ページや保健室の病気ページを作り直したら、もう一度実行する */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
global.window = {};
require(path.join(ROOT, "games.js"));
const GAMES = Object.fromEntries(window.PAY_GAMES.map(g => [g.slug, g]));
const SITE = "https://keisuke2k3-art.github.io/pay-games/";

// ページの種類ごとに、並べるゲーム(先頭がいちばん近い話題)
const GROUPS = [
  { from: "suishitsu",   files: ["suishitsu/index.html", "suishitsu/p/*/index.html", "suishitsu/a/*/index.html"], games: ["cycle", "fish-match", "160cm"] },
  { from: "hokenshitsu", files: ["hokenshitsu/index.html", "hokenshitsu/d/*/index.html"], games: ["cycle", "fish-match", "frogbit-sweeper"] },
  { from: "kizai",       files: ["kizai/index.html"],    games: ["cycle", "fish-match", "160cm"] },
  { from: "esa",         files: ["esa/index.html"],      games: ["fish-match", "cycle", "frogbit-sweeper"] },
  { from: "ryutsu",      files: ["ryutsu/index.html"],   games: ["fish-match", "cycle", "project-genesis"] },
  { from: "mizukusa",    files: ["mizukusa/index.html"], games: ["frogbit-sweeper", "cycle", "project-genesis"] },
  { from: "gairai",      files: ["gairai/index.html"],   games: ["frogbit-sweeper", "project-genesis", "fish-match"] },
  { from: "mizugoyomi",  files: ["mizugoyomi/index.html"], games: ["cycle", "fish-match", "frogbit-sweeper"] },
  { from: "kokkai-log",  files: ["kokkai-log/index.html"], games: ["clockwork-republic", "the-launch-was-a-success", "the-silent-press"] },
];

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function priceLabel(g) {
  const p = g.price.ja;
  if (p === "無料") return "無料";
  if (/体験版\s*無料/.test(p)) return "体験版 無料";
  return p;
}

const CSS = `.pay-rel{max-width:1040px;margin:40px auto 32px;padding:0 16px;box-sizing:border-box;color:inherit;font:inherit}
.pay-rel h2{font-size:1rem;margin:0 0 4px;letter-spacing:.02em}
.pay-rel p.pay-rel-lead{margin:0 0 14px;font-size:.85rem;opacity:.72}
.pay-rel ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.pay-rel li{margin:0}
.pay-rel a.pay-rel-card{display:flex;flex-direction:column;height:100%;color:inherit;text-decoration:none;border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:10px;overflow:hidden;background:color-mix(in srgb,currentColor 4%,transparent)}
.pay-rel a.pay-rel-card:hover,.pay-rel a.pay-rel-card:focus-visible{border-color:color-mix(in srgb,currentColor 45%,transparent)}
.pay-rel img{display:block;width:100%;height:auto;aspect-ratio:63/50;object-fit:cover;background:color-mix(in srgb,currentColor 10%,transparent)}
.pay-rel .pay-rel-t{padding:10px 12px 12px;display:flex;flex-direction:column;gap:4px;flex:1}
.pay-rel b{font-size:.95rem;line-height:1.35}
.pay-rel .pay-rel-s{font-size:.8rem;line-height:1.5;opacity:.8}
.pay-rel .pay-rel-m{margin-top:auto;font-size:.75rem;opacity:.65}
.pay-rel a.pay-rel-all{display:inline-block;margin-top:14px;font-size:.85rem;color:inherit}
@media (max-width:640px){.pay-rel ul{grid-template-columns:1fr}.pay-rel a.pay-rel-card{flex-direction:row}.pay-rel img{width:120px;flex:none;aspect-ratio:63/50;height:auto;align-self:flex-start}}`;

function block(group) {
  const cards = group.games.map(slug => {
    const g = GAMES[slug];
    if (!g) throw new Error("games.js に無い: " + slug);
    const href = `${SITE}games/${slug}/?src=${group.from}`;
    return `<li><a class="pay-rel-card" href="${href}" data-game="${slug}"><img src="${esc(g.cover)}" alt="" loading="lazy" decoding="async" width="630" height="500"><span class="pay-rel-t"><b>${esc(g.short.ja)}</b><span class="pay-rel-s">${esc(g.tagline.ja)}</span><span class="pay-rel-m">${esc(g.genre.ja)} ・ ${esc(priceLabel(g))}</span></span></a></li>`;
  }).join("");
  return `<!-- pay-related -->
<style>${CSS}</style>
<aside class="pay-rel" aria-labelledby="pay-rel-h"><h2 id="pay-rel-h">PAY のゲーム</h2><p class="pay-rel-lead">このページの作者が作っているゲームです。</p><ul>${cards}</ul><a class="pay-rel-all" href="${SITE}?src=${group.from}">ほかの作品も見る →</a></aside>
<script>document.querySelectorAll('.pay-rel a').forEach(function(a){a.addEventListener('click',function(){if(window.gtag)gtag('event','related_click',{from:'${group.from}',to_game:a.dataset.game||'top'})})})</script>
<!-- /pay-related -->`;
}

function expand(pattern) {
  const parts = pattern.split("/");
  let dirs = [ROOT];
  for (const part of parts) {
    const next = [];
    for (const d of dirs) {
      if (part === "*") {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) next.push(path.join(d, e.name));
      } else next.push(path.join(d, part));
    }
    dirs = next;
  }
  return dirs.filter(f => fs.existsSync(f));
}

let n = 0;
for (const group of GROUPS) {
  const html = block(group);
  for (const pat of group.files) {
    for (const file of expand(pat)) {
      let src = fs.readFileSync(file, "utf8");
      src = src.replace(/\n?<!-- pay-related -->[\s\S]*?<!-- \/pay-related -->\n?/, "\n");
      const i = src.lastIndexOf("</body>");
      if (i < 0) { console.warn("</body> が無い:", file); continue; }
      src = src.slice(0, i) + html + "\n" + src.slice(i);
      fs.writeFileSync(file, src);
      n++;
    }
  }
}
console.log(n + " ページに入れました");

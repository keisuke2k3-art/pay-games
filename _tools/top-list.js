#!/usr/bin/env node
/* トップページの作品一覧(<ul id="list">)に、games.js から作った静的なリンクを入れる。
   使い方: リポジトリのルートで `node _tools/top-list.js`
   ・ブラウザでは renderList() がこの中身を作り直すので、見た目は変わらない
   ・検索エンジンが JS を動かさなくても各作品ページ(games/<slug>/)へのリンクをたどれるようにするためのもの
   ・<!-- pay-list --> 〜 <!-- /pay-list --> の間を毎回置き換えるので、何度実行してもよい
   ・games.js に作品を足したら、もう一度実行する */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
global.window = {};
require(path.join(ROOT, "games.js"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const items = window.PAY_GAMES.map(g =>
  `<li class="row"><a class="row__main" href="games/${esc(g.slug)}/"><span class="t">${esc(g.title.ja)}` +
  (g.tagline ? `<small>${esc(g.tagline.ja)}</small>` : "") + `</span></a></li>`
).join("\n");

const file = path.join(ROOT, "index.html");
let html = fs.readFileSync(file, "utf8");
const block = `<!-- pay-list -->\n${items}\n<!-- /pay-list -->`;
if (/<!-- pay-list -->[\s\S]*?<!-- \/pay-list -->/.test(html)) {
  html = html.replace(/<!-- pay-list -->[\s\S]*?<!-- \/pay-list -->/, block);
} else {
  const tag = '<ul class="list" id="list"></ul>';
  if (!html.includes(tag)) throw new Error("index.html に " + tag + " が見つかりません");
  html = html.replace(tag, `<ul class="list" id="list">\n${block}\n</ul>`);
}
fs.writeFileSync(file, html);
console.log(window.PAY_GAMES.length + " 作品のリンクを入れました");

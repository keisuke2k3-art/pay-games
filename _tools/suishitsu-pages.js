// 水質スキャナの市区町村ページ(suishitsu/a/<code>/index.html)を index.html のデータから作り直す。
// 使い方: node _tools/suishitsu-pages.js [出力先ディレクトリ(既定: suishitsu)] [--only=code,code]
// 本体アプリ(index.html の renderResult)と同じ判定・文言で、静的なページを書き出す。
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "suishitsu");
const OUT = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : ROOT;
const ONLY = (process.argv.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const BASE = "https://keisuke2k3-art.github.io/pay-games/suishitsu/";

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const json = id => JSON.parse(html.match(new RegExp('<script id="' + id + '" type="application/json">([\\s\\S]*?)</script>'))[1]);
const MUNIS = json("munis-json");
const UTILS = json("utils-json");
const UPDATED = process.env.DATA_UPDATED || "2026-11-05";

// ページの固定部分は既存ページ(札幌市)から取る
const TPL = fs.readFileSync(path.join(ROOT, "a", "01100", "index.html"), "utf8");
const T_HEAD0 = TPL.slice(0, TPL.indexOf("<title>"));
const T_ICON_STYLE = TPL.slice(TPL.indexOf('<link rel="icon"'), TPL.indexOf('<script type="application/ld+json">'));
const T_GA = TPL.slice(TPL.indexOf("</script>", TPL.indexOf("application/ld+json")) + 9, TPL.indexOf("</head>"));
const T_SVG = TPL.slice(TPL.indexOf("</head>"), TPL.indexOf('<div class="wrap">'));
const T_TAIL = TPL.slice(TPL.indexOf("<!-- pay-related -->"));

const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県",
  "新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県",
  "鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const PARAMS = [
  { key: "ph", short: "pH", name: "pH値", unit: "" },
  { key: "tds", short: "TDS", name: "蒸発残留物", unit: "mg/L" },
  { key: "chlorine", short: "残留塩素", name: "残留塩素", unit: "mg/L" },
  { key: "nitrate", short: "硝酸態窒素", name: "硝酸態窒素及び亜硝酸態窒素", unit: "mg/L" },
  { key: "phosphate", short: "リン酸", name: "リン酸", unit: "mg/L" },
  { key: "potassium", short: "カリウム", name: "カリウム", unit: "mg/L" },
  { key: "copper", short: "銅", name: "銅及びその化合物", unit: "mg/L" },
  { key: "calcium", short: "カルシウム", name: "カルシウム", unit: "mg/L" },
  { key: "magnesium", short: "マグネシウム", name: "マグネシウム", unit: "mg/L" },
  { key: "hardness", short: "硬度", name: "硬度(CaCO₃換算)", unit: "mg/L" },
];
const ORDER = ["ph", "tds", "nitrate", "chlorine", "copper", "calcium", "magnesium", "potassium", "phosphate"];
const GH_ZONES = [["軟水", 0, 4, "#4aa3f0"], ["やや軟水", 4, 8, "#3fc4cf"], ["中硬水", 8, 12, "#5fe0a8"], ["硬水", 12, 20, "#e8c04f"], ["超硬水", 20, 24, "#ef8a76"]];

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s).normalize("NFKC").replace(/[\s　]/g, "").replace(/ヶ/g, "ケ");
const icon = (id, cls) => '<svg class="ico' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const fmt = (v, d) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);
const ghOf = p => p.hardness != null ? p.hardness / 17.85 : (p.calcium != null && p.magnesium != null ? (p.calcium * 2.497 + p.magnesium * 4.118) / 17.85 : null);
const VAL = (p, nd, k) => p[k] != null ? { v: p[k] } : (nd[k] ? { nd: String(nd[k]) } : null);
function classifyGH(dh) {
  if (dh < 4) return ["軟水", "弱酸性の軟水を好む生体(ビーシュリンプ・南米系小型魚・多くの水草)に好適"];
  if (dh < 8) return ["やや軟水", "多くの熱帯魚・水草水槽で扱いやすい範囲"];
  if (dh < 12) return ["中硬水", "グッピー・プラティなど卵胎生メダカ類、一部シクリッド向き"];
  if (dh < 20) return ["硬水", "軟水を好む生体にはRO水などでの調整を推奨"];
  return ["超硬水", "アクアリウム用途では軟水化処理がほぼ必須"];
}
function haversine(la1, lo1, la2, lo2) {
  const R = 6371, r = Math.PI / 180;
  const a = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const parentCity = name => { const r = name.match(/^(.+?市)(.+区)$/); return r ? r[1] : null; };

const AREA_INDEX = new Map();
for (const u of UTILS) for (const a of u.areas) AREA_INDEX.set(u.pref + "|" + norm(a), u);
function lookup(m) {
  const k = m.p + "|" + norm(m.n);
  if (AREA_INDEX.has(k)) return AREA_INDEX.get(k);
  const pc = parentCity(m.n);
  if (pc && AREA_INDEX.has(m.p + "|" + norm(pc))) return AREA_INDEX.get(m.p + "|" + norm(pc));
  return null;
}
const code5 = m => m.c.slice(0, 5);
const COVERED = MUNIS.filter(m => lookup(m)).map(m => ({ m, u: lookup(m) }));
const prefCode = p => String(PREFS.indexOf(p) + 1).padStart(2, "0");

function zones(gh) {
  return GH_ZONES.map(([name, lo, hi, c]) => {
    const on = gh != null && gh >= lo && (gh < hi || hi === 24);
    const pos = on ? Math.min((gh - lo) / (hi - lo), 0.98) * 100 : 0;
    return '<div class="zone' + (on ? " on" : "") + '" style="--zc:' + c + '">' + (on ? '<span class="mk" style="left:' + fmt(pos, 1) + '%"></span>' : "") + "<i></i><b>" + name + "</b></div>";
  }).join("");
}
const ghLabel = u => { const g = ghOf(u.params); return g != null ? fmt(g, 1) + "°dH" : "—"; };
function nearCards(list, withKm) {
  return list.map(({ m, u, km }) => '<a href="../../a/' + code5(m) + '/">' + esc(m.n) + "<b>" + ghLabel(u) + "</b><span>" + (withKm ? "約" + Math.round(km) + "km・" : "") + esc(u.utility) + "</span></a>").join("");
}
function nearBlock(id, title, list, withKm) {
  if (!list.length) return "";
  const a = list.slice(0, 4), b = list.slice(4);
  return '<section class="block" aria-labelledby="h-' + id + '"><h2 class="sec-title" id="h-' + id + '">' + icon("drop") + esc(title) + '</h2><div class="near">' + nearCards(a, withKm) + "</div>" +
    (b.length ? '<details class="more-near"><summary>ほか ' + b.length + ' 件を見る</summary><div class="near">' + nearCards(b, withKm) + "</div></details>" : "") + "</section>";
}

function page(m, u) {
  const p = u.params, nd = u.nd || {}, pn = u.param_notes || {};
  const c5 = code5(m), url = BASE + "a/" + c5 + "/", pc = prefCode(m.p);
  const gh = ghOf(p);
  const when = String(u.report_date || "").split(" — ")[0];
  const ghTxt = gh != null ? "GH " + fmt(gh, 1) + "°dH(" + classifyGH(gh)[0] + ")" : "";
  const phTxt = p.ph != null ? "pH " + p.ph : "";
  const tdsTxt = p.tds != null ? "TDS " + p.tds + "mg/L" : "";
  const title = m.n + "(" + m.p + ")の水道水の硬度・水質" + ([ghTxt, phTxt].filter(Boolean).length ? " — " + [ghTxt, phTxt].filter(Boolean).join("・") : "") + "｜水質スキャナ";
  const vals = [ghTxt, phTxt, tdsTxt].filter(Boolean).join("、");
  const desc = m.p + m.n + "の水道水の水質。" + (vals ? vals + "。" : "") + "出典: " + u.utility + "の公表した水質検査結果(" + when + ")。硬度・残留塩素・硝酸態窒素など、アクアリウムの水合わせ・換水の参考に。";
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "水質スキャナ", item: BASE },
    { "@type": "ListItem", position: 2, name: m.p, item: BASE + "p/" + pc + "/" },
    { "@type": "ListItem", position: 3, name: m.n, item: url }] };
  let h = T_HEAD0 + "<title>" + esc(title) + '</title>\n<meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '"><meta property="og:type" content="article"><meta property="og:url" content="' + url + '">\n' +
    T_ICON_STYLE + '<script type="application/ld+json">' + JSON.stringify(ld) + "</script>" + T_GA + T_SVG;

  h += '<div class="wrap">\n  <nav class="crumb"><a href="../../">水質スキャナ</a> › <a href="../../p/' + pc + '/">' + esc(m.p) + "</a> › " + esc(m.n) + "</nav>\n";
  h += '  <h1 class="pg">' + esc(m.p + m.n) + "の水道水の硬度・水質</h1>\n";
  h += '  <div class="pg-meta"><span class="tag ok">' + icon("check") + "公表値</span><span>" + esc(u.utility) + "</span></div>\n";
  if (u.area_notes && u.area_notes[m.n]) h += '  <p class="lead">' + esc(u.area_notes[m.n]) + "</p>\n";
  h += '  <p class="lead">' + esc(u.utility) + "が公表している水質検査結果(" + esc(when) + ")をもとに表示しています。</p>\n";

  // まとめ
  let s = '  <section class="block" aria-labelledby="h-sum"><h2 class="sec-title" id="h-sum">' + icon("drop") + '水質のまとめ</h2><div class="card"><div class="gh-head"><span class="gh-k">GH(総硬度)</span>';
  if (gh != null) s += '<span class="gh-v num">' + fmt(gh, 1) + '</span><span class="gh-u num">°dH</span><span class="tag plain">' + esc(classifyGH(gh)[0]) + "</span>";
  else s += '<span class="gh-v num">—</span><span class="gh-u num">°dH</span><span class="tag plain">公表なし</span>';
  s += '</div><div class="zones">' + zones(gh) + '</div><div class="ticks num" aria-hidden="true"><span>0</span><span>4</span><span>8</span><span>12</span><span>20</span></div>';
  s += '<p class="gh-from">' + esc(gh != null ? (p.hardness != null ? "硬度(CaCO₃換算)" + p.hardness + " mg/L から換算" : "カルシウム・マグネシウムの値から換算") : "この事業者は硬度・カルシウム・マグネシウムを公表していないため、GHを算出できません。") + "</p>";
  if (gh == null) {
    let best = null;
    for (const x of COVERED) { if (x.u === u || ghOf(x.u.params) == null) continue; const d = haversine(m.la, m.lo, x.m.la, x.m.lo); if (!best || d < best.km) best = { ...x, km: d }; }
    if (best) s += '<p class="gh-alt">参考: 近くの<b>' + esc(best.m.p + best.m.n) + "</b>(約" + Math.round(best.km) + 'km)は GH <b class="num">' + fmt(ghOf(best.u.params), 1) + " °dH</b>。水源が同じとは限りません。</p>";
  }
  s += '<div class="quick">' + [["pH", "ph", ""], ["TDS", "tds", "mg/L"], ["残留塩素", "chlorine", "mg/L"]].map(([k, key, un]) => {
    const x = VAL(p, nd, key);
    const v = !x ? '<div class="v">—<small>公表なし</small></div>'
      : x.nd ? '<div class="v nd num">&lt;' + esc(x.nd.replace(/^</, "")) + "<small>未満</small></div>"
      : '<div class="v num">' + esc(x.v) + (un ? "<small>" + un + "</small>" : "") + "</div>";
    return '<div class="q"><div class="k">' + k + "</div>" + v + "</div>";
  }).join("") + "</div></div></section>";

  // ポイント
  const tips = [];
  if (gh != null) { const [c, d] = classifyGH(gh); tips.push(["fish", "GH " + fmt(gh, 1) + "°dH は「" + c + "」", d]); }
  const cl = VAL(p, nd, "chlorine");
  if (cl && cl.v > 0) tips.push(["drop", "カルキ抜きが必要", "残留塩素(" + cl.v + " mg/L)は魚やろ過バクテリアに有害です。中和剤で除去してから使います。"]);
  else if (!cl) tips.push(["drop", "カルキ抜きは必要", "残留塩素は公表されていませんが、水道水には必ず含まれます。中和剤で除去してから使います。"]);
  const cu = VAL(p, nd, "copper");
  if (cu && cu.v != null) tips.push(["warn", "エビ・貝を飼うなら銅も確認", "銅 " + cu.v + " mg/L(水道の基準は1.0以下)。エビ・貝は銅に弱いとされ、水道管の影響で蛇口ごとにも変わります。"]);
  tips.push(["flask", "KHは試薬で測る", "KH(炭酸塩硬度)は水道の水質基準の項目ではなく、公表していない事業者が多い値です(アルカリ度として公表している事業者もありますが、このツールには入れていません)。"]);
  s += '<section class="block" aria-labelledby="h-tips"><h2 class="sec-title" id="h-tips">' + icon("fish") + 'アクアリウムで使うときは</h2><ul class="checks">' +
    tips.map(([ic, t, d]) => "<li>" + icon(ic) + "<div><b>" + esc(t) + "</b><span>" + esc(d) + "</span></div></li>").join("") + "</ul></section>";

  // すべての項目
  const na = []; let hasND = false; const rows = [];
  for (const key of ORDER) {
    const def = PARAMS.find(d => d.key === key);
    const x = VAL(p, nd, key);
    if (!x) { na.push(def.short); continue; }
    const nm = '<div class="n">' + esc(def.short) + (def.name !== def.short ? "<small>" + esc(def.name) + "</small>" : "") + "</div>";
    let vh;
    if (x.nd) { hasND = true; vh = '<div class="val nd">&lt;' + esc(x.nd.replace(/^</, "")) + (def.unit ? "<small>" + def.unit + "</small>" : "") + "<em>定量下限未満</em></div>"; }
    else vh = '<div class="val">' + esc(x.v) + (def.unit ? "<small>" + def.unit + "</small>" : "") + "</div>";
    const sub = key === "nitrate" && x.v != null ? '<div class="sub">硝酸塩(NO₃)に換算すると約 ' + fmt(x.v * 4.427, 1) + " mg/L(水槽用試薬と比べるときはこちら)</div>" : "";
    if (pn[key]) rows.push('<details class="row"><summary>' + nm + vh + sub + '<span class="more">' + icon("chev") + '注記</span></summary><p class="note">' + esc(pn[key]) + "</p></details>");
    else rows.push('<div class="row">' + nm + vh + sub + "</div>");
  }
  const foot = [];
  if (na.length) foot.push("公表なし: " + na.concat("KH").join("・"));
  if (hasND) foot.push("定量下限未満 = 検査はしたが、測れる下限より少なかった(ほぼ含まれない)");
  s += '<section class="block" aria-labelledby="h-all"><h2 class="sec-title" id="h-all">' + icon("list") + 'すべての項目</h2><div class="rows">' + rows.join("") + '</div><div class="foot">' + foot.map(t => "<span>" + esc(t) + "</span>").join("") + "</div></section>";

  // 出典
  const meta = [["事業者", u.utility], ["検査時期", u.report_date]];
  if (u.sampling) meta.push(["採水地点", u.sampling + (u.sampling_type && u.sampling_type !== "給水栓" ? "(" + u.sampling_type + ")" : "")]);
  const more = [], dl = [];
  if (u.source_doc) dl.push(["文書", u.source_doc]);
  if (u.water_source) dl.push(["水源", u.water_source]);
  if (u.checked) dl.push(["確認日", u.checked]);
  if (dl.length) more.push('<dl class="meta">' + dl.map(([k, v]) => "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>").join("") + "</dl>");
  if (gh != null) {
    let note = p.hardness != null ? "硬度 " + p.hardness + " mg/L ÷ 17.85 = " + fmt(gh, 2) + " °dH" : "(Ca " + p.calcium + "×2.497 + Mg " + p.magnesium + "×4.118) ÷ 17.85 = " + fmt(gh, 2) + " °dH";
    if (p.hardness != null && p.calcium != null && p.magnesium != null) note += "。参考: 簡易式 (Ca+Mg)÷10 では " + fmt((p.calcium + p.magnesium) / 10, 1) + " °dH";
    more.push("<h4>GHの計算</h4><p>" + esc(note) + (pn.hardness ? "<br>硬度の注記: " + esc(pn.hardness) : "") + "</p>");
  }
  if (u.system_note) more.push("<h4>系統・ほかの採水地点</h4><p>" + esc(u.system_note) + "</p>");
  s += '<section class="block" aria-labelledby="h-src"><h2 class="sec-title" id="h-src">' + icon("doc") + '出典</h2><div class="card"><p class="src-main">' + icon("doc") +
    '<a href="' + esc(u.source_url) + '" target="_blank" rel="noopener">' + esc(u.source_title || u.utility + " 水質検査結果") + ' ↗</a></p><dl class="meta">' +
    meta.map(([k, v]) => "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>").join("") + "</dl>" +
    (more.length ? '<details class="more-box"><summary>検査の条件をくわしく見る</summary>' + more.join("") + "</details>" : "") +
    '<p class="gh-from">水質は配水系統・採水地点・季節で変わります。精密な用途では試薬やTDSメーターで実測してください。</p></div></section>\n';
  h += s;
  h += '  <a class="btn btn-primary cta" href="../../">' + icon("search") + "<span>住所・郵便番号でほかの地域を調べる</span></a>\n  ";

  // 近く・同じ水道
  const pcity = parentCity(m.n) || m.n;
  const sameCity = x => x.m.p === m.p && (parentCity(x.m.n) || x.m.n) === pcity;
  const near = COVERED.filter(x => x !== null && x.m !== m && !sameCity(x) && ghOf(x.u.params) != null)
    .map(x => ({ ...x, km: haversine(m.la, m.lo, x.m.la, x.m.lo) })).sort((a, b) => a.km - b.km).slice(0, 8);
  h += nearBlock("near", "近くの地域の水道水", near, true);
  const same = COVERED.filter(x => x.m !== m && sameCity(x) && x.u === u);
  h += nearBlock("same", "同じ水道(" + u.utility + ")の地域", same, false);

  const shareText = m.n + "の水道水は " + [ghTxt, phTxt].filter(Boolean).join("・") + " でした(" + u.utility + "の公表値)";
  h += '\n  <div class="block actions"><a class="btn btn-secondary" href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText + "\n#水質スキャナ #アクアリウム") + "&url=" + encodeURIComponent(url) +
    '" target="_blank" rel="noopener"><span aria-hidden="true">𝕏</span>この地域の水質をシェア</a></div>\n  ';
  h += '<div class="credit">このページは、<a href="../../">水質スキャナ</a>(住所・郵便番号から水道水の水質を調べるツール)の一部です。\n  制作: <a href="https://keisuke2k3-art.github.io/pay-games/">PAY games</a> — アクアリウムをテーマにしたブラウザゲームも公開しています。</div>\n';
  h += "  <footer>水質データの著作権・出典は各水道事業者に帰属します。値は公表された検査結果の転記で、リアルタイムの値ではありません。データ最終更新: " + UPDATED + "<br>このサイトは Google アナリティクスでアクセス数を計測しています(Cookie を使います。名前などの個人情報は集めていません)。</footer>\n</div>\n";
  h += T_TAIL;
  return h;
}

let n = 0;
for (const { m, u } of COVERED) {
  const c5 = code5(m);
  if (ONLY.length && !ONLY.includes(c5)) continue;
  const dir = path.join(OUT, "a", c5);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(m, u));
  n++;
}
console.log("pages:", n, "covered:", COVERED.length);
module.exports = { COVERED };

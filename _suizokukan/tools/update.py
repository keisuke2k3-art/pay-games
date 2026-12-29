"""毎日の取得。data/pages.psv のページを読み、live.json(その日の状態)を書き出す。

使い方: python3 tools/update.py <出力 live.json> [--only id,id] [--animals]
  --animals を付けると生き物紹介ページもたどって data/holdings.psv を更新する(週1回)。
各サイトの robots.txt に従い、同じサイトへは1.5秒以上あけて1ページずつ読む。
"""
import datetime, json, os, re, sys, threading, time, unicodedata, urllib.error, urllib.request, urllib.robotparser
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C

UA = "suizokukan-map/1.0 (daily hours check)"
JST = datetime.timezone(datetime.timedelta(hours=9))
TODAY = datetime.datetime.now(JST).date().isoformat()
MAX_ANIMAL_PAGES = 80
# 生き物の紹介ではないページ(売店のメニューや関連団体の紹介に出る名前を拾わないため)
NOT_ANIMAL = re.compile(r"shop|cafe|restaurant|menu|goods|company|recruit|sponsor|diary|blog|link|news|access|faq|privacy|policy|schedule|research|study|event|ticket|price|guide/|contact|onboard|sitemap|calendar", re.I)


class Site:
    def __init__(self):
        self.last, self.robots, self.lock = 0.0, None, threading.Lock()


sites, sites_lock = {}, threading.Lock()


def _open(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ja"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(3_000_000), r.headers.get("Content-Type", ""), r.geturl()


def get(url, xml=False):
    """https を先に試し、つながらない古いサイトだけ http で読む。"""
    if url.startswith("http://"):
        try:
            return get("https://" + url[7:], xml)
        except (urllib.error.URLError, OSError) as e:
            if isinstance(e, (urllib.error.HTTPError, PermissionError)):
                raise
    p = urlsplit(url)
    with sites_lock:
        s = sites.setdefault(p.netloc, Site())
    with s.lock:
        if s.robots is None:
            rp = urllib.robotparser.RobotFileParser()
            try:
                rp.parse(_open(f"{p.scheme}://{p.netloc}/robots.txt")[0].decode("utf-8", "ignore").splitlines())
            except urllib.error.HTTPError as e:
                rp.parse([] if e.code in (404, 410) else ["User-agent: *", "Disallow: /"])
            s.robots, s.last = rp, time.time()
        if not s.robots.can_fetch(UA, url):
            raise PermissionError("robots.txt で不可")
        time.sleep(max(0, 1.5 - (time.time() - s.last)))
        try:
            raw, ctype, final = _open(url)
        finally:
            s.last = time.time()
    if ctype and "html" not in ctype and not xml:
        raise ValueError("HTMLではない: " + ctype)
    return C.decode(raw, ctype), final


# 台帳にページのURLが無い館は、トップページのリンクの文字とURLから探す(先に書いたものほど優先)
FIND = {
    "hours": (r"営業時間|開館時間|開園時間|営業日|開館日|営業案内|利用案内|ご利用|施設案内|インフォメーション", r"hour|time|open|info|guide|riyou|about"),
    "price": (r"入館料|入園料|料金|チケット|営業案内|利用案内|ご利用", r"price|fee|ticket|admission|charge|guide|riyou"),
    "animals": (r"図鑑|(?:生き?物|いきもの|仲間|なかま|魚|動物)たち|(?:生き?物|いきもの|動物|展示生物|魚)の?(?:紹介|情報|案内)|展示(?:紹介|案内|生物)|生き?物|いきもの", r"zukan|animal|creature|fish|ikimono|exhibit"),
    "news": (r"(?:お知らせ|ニュース|新着情報|NEWS)(?:一覧)?$|一覧", r"/(?:news|info|information|topics|oshirase|whatsnew)/?(?:index\.\w+)?$"),
}


def discover(home):
    """トップページから営業時間・料金・生き物・お知らせのページを探す。{種類: URL}"""
    src, final = get(home)
    host, links, out = urlsplit(final).netloc, C.parse(src, final)[1], {}
    same = [(u, t) for u, t in links if urlsplit(u).netloc == host and not re.search(r"\.(pdf|jpe?g|png|zip)$|/(en|english|cn|tw|kr|ko|zh|th)/", u, re.I)]
    for kind, (words, path) in FIND.items():
        best = (0, None)
        for u, t in same:
            score = 0
            for i, w in enumerate(words.split("|") if "(" not in words else [words]):
                if re.search(w, t):
                    score = 20 - i
                    break
            if len(t) > 24:
                score -= 8
            if re.search(path, urlsplit(u).path, re.I):
                score += 3
            if kind != "news" and re.search(r"団体|年間|パスポート|採用|/news/|/\d{4}/", t + u):
                score -= 15
            if score > best[0]:
                best = (score, u)
        out[kind] = best[1] or (final if kind != "animals" else None)
    return {k: v for k, v in out.items() if v}


def animals(start, matcher, cands):
    """生き物紹介の一覧と、その下の階層のページから名前を拾う。{種名: 見つけたURL}
    台帳に無いカタカナ名のリンクは cands に貯める(species.psv に足す候補)。"""
    # #zukan は「これまで飼育した生き物」の図鑑の印(build.py が使う)。読み方は変わらない
    start = start.replace("#zukan", "")
    if start.endswith("#only"):  # 下の階層が一般の図鑑(その館にいない生き物も載る)になっている館は、一覧の1ページだけ読む
        url = start[:-5]
        if "List.jsp" in url:  # 一覧を JSON で配っている館(うみの杜・うみがたり)
            return {n: url for n in matcher.names("\n".join(x["heading"] for x in json.loads(get(url, xml=True)[0])))}
        return {n: url for n in matcher.names(C.parse(*get(url))[0])}
    base = urlsplit(start)
    folder = base.path.rsplit("/", 1)[0] + "/"
    queue, seen, found = [start], {start}, {}
    if folder != "/":
        # 一覧がスクリプトで描かれる館のために、サイトマップに載る個別ページも読む
        try:
            for u in re.findall(r"<loc>\s*([^<\s]+)", get(f"{base.scheme}://{base.netloc}/sitemap.xml", xml=True)[0]):
                q = urlsplit(u)
                if q.netloc == base.netloc and q.path.startswith(folder) and u not in seen and len(seen) < MAX_ANIMAL_PAGES:
                    seen.add(u)
                    queue.append(u)
        except Exception:
            pass
    while queue:
        url = queue.pop(0)
        try:
            src, final = get(url)
        except Exception:
            if url == start:
                raise
            continue
        text, links = C.parse(src, final)
        for n in matcher.names(text):
            found.setdefault(n, url)
        for u, t in links:
            q = urlsplit(u)
            if q.netloc == base.netloc and u != start and q.path.startswith(folder) and folder != "/" and re.fullmatch(r"[ァ-ヺー・]{3,20}", t) and not matcher.find(t):
                cands.setdefault(t, url)
            if q.netloc == base.netloc and q.path.startswith(folder) and u not in seen and len(seen) < MAX_ANIMAL_PAGES \
                    and not re.search(r"\.(jpe?g|png|gif|pdf|webp|zip|mp4)$", q.path, re.I) and not NOT_ANIMAL.search(q.path[len(folder):]):
                seen.add(u)
                queue.append(u)
    return found


def one(aq, pages, fact, prev, matcher, deep, cands):
    r = {k: prev[k] for k in ("hours", "adult", "news", "since", "miss") if k in prev}
    errs, ok, holdings = [], 0, []
    if set(FIND) - {p["type"] for p in pages} and aq["url"]:
        # 見つけた場所は前回の結果に残し、読めなくなったら探し直す
        try:
            pg = prev.get("pg") if prev.get("pg") and not prev.get("err") and not deep else discover(aq["url"])
            r["pg"] = pg
            pages = pages + [{"type": k, "url": u} for k, u in pg.items() if k not in {p["type"] for p in pages}]
        except Exception as e:
            errs.append(f"top: {type(e).__name__} {e}"[:120])
    for p in sorted(pages, key=lambda p: "#zukan" in p["url"]):  # いまいる生き物のページを、図鑑より先に読む
        if p["type"] == "animals" and not deep:
            continue
        try:
            if p["type"] == "animals":
                got = {h["species"] for h in holdings}
                holdings += [{"id": aq["id"], "species": n, "source": u, "seen": TODAY, "zukan": "#zukan" in p["url"]} for n, u in sorted(animals(p["url"], matcher, cands).items()) if n not in got]
                continue
            src, final = get(p["url"])
            ok += 1
            text, _ = C.parse(src, final)
            if p["type"] == "news":
                items = C.news(src, final, 30)
                r["news"] = items[:5] or r.get("news", [])
                r["_moves"] = C.moves(items, matcher)
            if p["type"] == "hours":
                h = C.hours(text)
                if h:
                    if r.get("hours") and r["hours"] != h[:6]:
                        r.setdefault("since", {})["hours"] = TODAY
                    r["hours"] = h[:6]
                    base = C.hours(unicodedata.normalize("NFKC", fact.get("hours", "")).replace("\u301c", "~"))
                    r["hours_ok"] = bool(base) and all(b in h for b in base)
            if p["type"] == "price":
                a = C.adult_price(text)
                base = fact.get("adult", "")
                if base:
                    n = int(base)
                    r["price_ok"] = bool(re.search(rf"(?<!\d)({n}|{n:,})(?!\d)", text)) if n else "無料" in text
                if a is not None:
                    if "adult" in r and r["adult"] != a:
                        r.setdefault("since", {})["adult"] = TODAY
                    r["adult"] = a
        except Exception as e:
            errs.append(f'{p["type"]}: {type(e).__name__} {e}'[:120])
    r["checked"] = TODAY if ok else prev.get("checked", "")
    if errs:
        r["err"] = errs
    return aq["id"], r, holdings


def main():
    out = sys.argv[1]
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    deep = "--animals" in sys.argv
    prev = json.load(open(out, encoding="utf-8")) if os.path.exists(out) else {"aq": {}}
    pages, facts = {}, {f["id"]: f for f in C.read("facts")}
    for p in C.read("pages"):
        pages.setdefault(p["id"], []).append(p)
    matcher = C.Matcher(C.read("species"))
    jobs = [a for a in C.reopen(C.read("aquariums"), TODAY) if a["status"] == "open" and (a["id"] in pages or a["url"]) and "x.com" not in a["url"] and (not only or a["id"] in only)]
    new_h, cands, found_moves = [], {}, []
    known = set(prev.get("known", []))
    old_h = {}
    for h in C.read("holdings"):
        old_h.setdefault(h["id"], {})[h["species"]] = h
    live = dict(prev["aq"])
    with ThreadPoolExecutor(16) as ex:
        for i, r, h in ex.map(lambda a: one(a, pages.get(a["id"], []), facts.get(a["id"], {}), prev["aq"].get(a["id"], {}), matcher, deep, cands), jobs):
            found_moves += [{"id": i, **m} for m in r.pop("_moves", [])]
            if h and old_h.get(i):
                src = {x["species"]: x["source"] for x in h}
                zukan = {x["species"] for x in h if x["zukan"]}  # 図鑑の増減は、来た・いなくなったとは数えない
                zbase = [p["url"].split("#")[0].rsplit("/", 1)[0] + "/" for p in pages.get(i, []) if "#zukan" in p["url"]]
                auto = {n for n, x in old_h[i].items() if not x["seen"].startswith("manual")}
                new, gone, first = C.diff_holdings(set(old_h[i]) if auto else set(), set(src) | set(old_h[i]) - auto, set(r.get("miss", [])), known)
                found_moves += [{"id": i, "d": TODAY, "t": "add", "s": [n], "x": "", "u": src[n]} for n in sorted(new - zukan)]
                found_moves += [{"id": i, "d": TODAY, "t": "gone", "s": [n], "x": "", "u": old_h[i][n]["source"]} for n in sorted(gone) if n not in zukan and not any(old_h[i][n]["source"].startswith(z) for z in zbase)]
                h = h + [old_h[i][n] for n in sorted(first)]  # 1回見つからなかっただけなら、まだ消さない
                r["miss"] = sorted(first)
            live[i] = r
            new_h += h
            print(i, "ok" if "err" not in r else r["err"], r.get("hours"), r.get("adult"), len(r.get("news", [])), len(h))
    if new_h:
        # 今回読めた館だけ入れ替える。人が足した行(seen が manual で始まる)は残す。
        got = {h["id"] for h in new_h}
        keep = [h for h in C.read("holdings") if h["id"] not in got or h["seen"].startswith("manual")]
        have = {(h["id"], h["species"]) for h in keep}
        rows = keep + [h for h in new_h if (h["id"], h["species"]) not in have]
        C.write("holdings", ["id", "species", "source", "seen"], sorted(rows, key=lambda h: (h["id"], h["species"])))
    if cands:
        old = {c["name"]: c for c in C.read("candidates")}
        for n, u in cands.items():
            old.setdefault(n, {"name": n, "source": u})
        C.write("candidates", ["name", "source"], sorted(old.values(), key=lambda c: c["name"]))
    if jobs and not any(r.get("checked") == TODAY for r in live.values()):
        sys.exit("1館も読めなかったので live.json は書き換えない")
    json.dump({"updated": datetime.datetime.now(JST).isoformat(timespec="minutes"), "moves": C.add_moves(prev.get("moves", []), found_moves), "known": [s["name"] for s in C.read("species")] if deep else sorted(known), "aq": live},
              open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()

"""台帳(data/*.psv)と live.json から、公開ページと SQLite を作る。

使い方: python3 tools/build.py <live.json または -> <出力フォルダ>
  出力: index.html(データ埋め込み)・data.json(毎日の更新で配る分)・suizokukan.sqlite
"""
import datetime, json, math, os, sqlite3, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C

KINDS = {"aquarium", "small", "zoo", "museum"}
STATUS = {"open", "paused", "unverified", "closed"}


def project(lat, lon):
    """data/map.json と同じ投影(jpn-atlas。正積方位図法、中心 138.5E 35.7N)。"""
    la, dl, c = math.radians(lat), math.radians(lon - 138.5), math.radians(35.7)
    # 回転後の球面座標
    x, y, z = math.cos(la) * math.cos(dl), math.cos(la) * math.sin(dl), math.sin(la)
    x, z = x * math.cos(c) + z * math.sin(c), z * math.cos(c) - x * math.sin(c)
    lam, phi = math.atan2(y, x), math.asin(z)
    raw = lambda l, p: (lambda k: (k * math.cos(p) * math.sin(l), k * math.sin(p)))(math.sqrt(2 / (1 + math.cos(p) * math.cos(l))))
    a, b = raw(lam, phi)
    a0, b0 = raw(math.radians(138.5), c)
    return round(2500 + 1700 * (a - a0), 2), round(-1930 - 1700 * (b - b0), 2)


def load(live_path):
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
    aqs, species = C.reopen(C.read("aquariums"), today), C.read("species")
    facts = {f["id"]: f for f in C.read("facts")}
    coords = {c["id"]: c for c in C.read("coords")}
    pages, held, zukan = {}, {}, {}
    ids, names = {a["id"] for a in aqs}, {s["name"] for s in species}
    if len(ids) != len(aqs) or len(names) != len(species):
        raise ValueError("id か種名が重複しています")
    if any(not s["kind"] for s in species):
        raise ValueError("species.psv の kind(細かい分類)が空の行があります")
    for p in C.read("pages"):
        url, _, marks = p["url"].partition("#")
        if "zukan" in marks:  # 「これまで飼育した生き物」の図鑑。ここだけに載る名前は「いる」と言い切らない
            zukan.setdefault(p["id"], []).append(url.rsplit("/", 1)[0] + "/")
        pages.setdefault(p["id"], {}).setdefault(p["type"], p["url"].replace("#only", "").replace("#zukan", ""))
    for h in C.read("holdings"):
        if h["species"] not in names:  # 台帳の名前を直したあとも毎日の更新は止めない
            print("species.psv に無い種名を飛ばす:", h["id"], h["species"])
            continue
        h["zukan"] = any(h["source"].startswith(u) for u in zukan.get(h["id"], []))
        held.setdefault(h["id"], {})[h["species"]] = h
    for label, keys in (("facts", facts), ("coords", coords), ("pages", pages), ("holdings", held)):
        if set(keys) - ids:
            raise ValueError(f"{label}.psv に台帳に無い id: {set(keys) - ids}")
    live = json.load(open(live_path, encoding="utf-8")) if live_path != "-" else {"updated": "", "aq": {}}
    return aqs, species, facts, coords, pages, held, live


def main():
    live_path, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    aqs, species, facts, coords, pages, held, live = load(live_path)
    order = {s["name"]: i for i, s in enumerate(species)}
    items, missing = [], []
    for a in aqs:
        if a["kind"] not in KINDS or a["status"] not in STATUS:
            raise ValueError(f'{a["id"]}: kind / status の値が不正')
        if a["status"] not in ("open", "paused"):
            continue
        c, f, l = coords.get(a["id"]), facts.get(a["id"], {}), live["aq"].get(a["id"], {})
        if not c:
            missing.append(a["name"])
            continue
        x, y = project(float(c["lat"]), float(c["lon"]))
        hs = held.get(a["id"], {})
        items.append({k: v for k, v in {
            "id": a["id"], "n": a["name"], "p": a["pref"], "c": a["city"], "k": a["kind"], "u": a["url"], "note": a["note"], "off": 1 if a["status"] == "paused" else 0,
            "x": x, "y": y, "la": float(c["lat"]), "lo": float(c["lon"]), "rough": 1 if c["source"] in ("市区町村", "住所検索(おおよそ)") else 0,
            "h": f.get("hours"), "cl": f.get("closed"), "a": int(f["adult"]) if f.get("adult") else None, "ch": f.get("child"), "pn": f.get("price_note"),
            "sh": f.get("source_hours"), "sp": f.get("source_price"), "ck": f.get("checked"),
            "pg": {**l.pop("pg", {}), **pages.get(a["id"], {})}, "sch": max((h["seen"].replace("manual ", "") for h in hs.values()), default=None),
            "s": sorted(order[n] for n, h in hs.items() if not h["zukan"]), "z": sorted(order[n] for n, h in hs.items() if h["zukan"]), "live": {k: v for k, v in l.items() if k != "miss"} or None}.items() if v not in (None, "", 0, []) or k in ("a", "s")})
    ids = {i["id"] for i in items}
    moves = [m for m in live.get("moves", []) if m["id"] in ids and all(n in order for n in m["s"])]
    data = {"updated": live["updated"], "moves": [{**m, "s": [order[n] for n in m["s"]]} for m in reversed(moves)][:300], "groups": list(dict.fromkeys(s["group"] for s in species)), "species": [], "aq": items}
    gi = {g: i for i, g in enumerate(data["groups"])}
    data["species"] = [[s["name"], gi[s["group"]], s["aliases"], s["kind"]] for s in species]
    dump = lambda d: json.dumps(d, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(out, "data.json"), "w", encoding="utf-8") as fo:
        fo.write(dump(data))
    with open(os.path.join(C.DATA, "map.json")) as fm:
        prefs = json.load(fm)["pref"]
    with open(os.path.join(C.ROOT, "src", "index.html"), encoding="utf-8") as fs:
        page = fs.read()
    safe = lambda s: s.replace("</", "<\\/")
    page = page.replace("/*DATA*/null", safe(dump(data))).replace("/*MAP*/null", dump({k: v for k, v in sorted(prefs.items())})).replace("{{COUNT}}", str(len(items)))
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as fo:
        fo.write(page)

    db = os.path.join(out, "suizokukan.sqlite")
    if os.path.exists(db):
        os.remove(db)
    con = sqlite3.connect(db)
    for name in ("aquariums", "pages", "species", "facts", "coords", "holdings"):
        with open(os.path.join(C.DATA, name + ".psv"), encoding="utf-8") as fp:
            head = fp.readline().strip().split("|")
        con.execute(f'create table {name} ({", ".join(chr(34) + h + chr(34) for h in head)})')
        con.executemany(f'insert into {name} values ({",".join("?" * len(head))})', [[r[h] for h in head] for r in C.read(name)])
    con.execute("create table moves (date, id, type, species, title, source)")
    con.executemany("insert into moves values (?,?,?,?,?,?)", [(m["d"], m["id"], m["t"], n, m["x"], m["u"]) for m in moves for n in m["s"]])
    con.commit()
    con.close()
    print(f"{len(items)}館 / 種 {len(species)} / 展示 {sum(len(i['s']) for i in items)}件・{sum(bool(i['s'] or i.get('z')) for i in items)}館 / 図鑑のみ {sum(len(i.get('z', [])) for i in items)}件 / 営業時間あり {sum('h' in i for i in items)} / 料金あり {sum(i['a'] is not None for i in items)}")
    if missing:
        print("座標が無く地図に出ない館:", "、".join(missing))


if __name__ == "__main__":
    main()

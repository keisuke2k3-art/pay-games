"""水族館DBの読み書きと、ページから営業時間・料金・お知らせ・生き物名を抜き出す共通処理。標準ライブラリのみ。"""
import html, os, re, unicodedata
from html.parser import HTMLParser
from urllib.parse import urljoin, urldefrag

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def read(name):
    with open(os.path.join(DATA, name + ".psv"), encoding="utf-8") as f:
        rows = [l.rstrip("\n").split("|") for l in f if l.strip()]
    head = rows[0]
    for i, r in enumerate(rows[1:], 2):
        if len(r) != len(head):
            raise ValueError(f"{name}.psv {i}行目: 列の数が {len(r)}(見出しは {len(head)})")
    return [dict(zip(head, r)) for r in rows[1:]]


def write(name, head, rows):
    clean = lambda v: re.sub(r"[|\r\n]+", " ", str(v if v is not None else "")).strip()
    path = os.path.join(DATA, name + ".psv")
    with open(path + ".tmp", "w", encoding="utf-8") as f:
        f.write("|".join(head) + "\n")
        for r in rows:
            f.write("|".join(clean(r.get(h)) for h in head) + "\n")
    os.replace(path + ".tmp", path)


class _Text(HTMLParser):
    SKIP = {"script", "style", "noscript", "template", "svg"}
    BLOCK = {"p", "div", "li", "tr", "br", "h1", "h2", "h3", "h4", "h5", "dt", "dd", "section", "article", "table", "ul", "a", "time"}

    def __init__(self, base):
        super().__init__(convert_charrefs=True)
        self.base, self.skip, self.out, self.links, self.href, self.buf = base, 0, [], [], None, []

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self.skip += 1
        if tag in self.BLOCK:
            self.out.append("\n")
        elif tag in ("td", "th"):
            self.out.append("\t")
        a = dict(attrs)
        if tag == "img" and a.get("alt"):
            self._add(" " + a["alt"] + " ")
        if tag == "a" and a.get("href"):
            self.href, self.buf = a["href"], []

    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip:
            self.skip -= 1
        if tag in self.BLOCK:
            self.out.append("\n")
        if tag == "a" and self.href:
            try:
                u = urldefrag(urljoin(self.base, self.href))[0]
            except ValueError:
                u = ""
            if u.startswith("http"):
                self.links.append((u, re.sub(r"\s+", " ", "".join(self.buf)).strip()))
            self.href = None

    def _add(self, s):
        if not self.skip:
            self.out.append(s)
            if self.href:
                self.buf.append(s)

    def handle_data(self, d):
        self._add(d)


def parse(src, base):
    """HTML → (本文テキスト, [(URL, リンク文字)])"""
    p = _Text(base)
    p.feed(src)
    t = unicodedata.normalize("NFKC", "".join(p.out)).replace("\u301c", "~")
    t = re.sub(r"[ \t\u3000]+", " ", t)
    return re.sub(r"\s*\n\s*", "\n", t).strip(), p.links


def decode(raw, ctype=""):
    m = re.search(r"charset=[\"']?([\w-]+)", ctype) or re.search(r"charset=[\"']?([\w-]+)", raw[:3000].decode("ascii", "ignore"))
    enc = (m.group(1) if m else "utf-8").lower()
    enc = {"shift_jis": "cp932", "shift-jis": "cp932", "x-sjis": "cp932"}.get(enc, enc)
    try:
        return raw.decode(enc, "replace")
    except LookupError:
        return raw.decode("utf-8", "replace")


TIME = r"(?:午前|午後|AM|PM)?\s*\d{1,2}\s*(?::\s*\d{2}|時(?:\s*\d{1,2}\s*分|半)?)"
RANGE = re.compile(rf"({TIME})\s*(?:~|-|–|—|―|ー|から|より)\s*({TIME})")


def _hm(s):
    pm = "午後" in s or "PM" in s
    m = re.search(r"(\d{1,2})\s*(?::\s*(\d{2})|時(?:\s*(\d{1,2})\s*分|(半))?)", s)
    h, mi = int(m.group(1)), int(m.group(2) or m.group(3) or (30 if m.group(4) else 0))
    if pm and h < 12:
        h += 12
    return f"{h}:{mi:02d}" if h <= 24 and mi < 60 else None


def hours(text):
    """営業時間の候補を、出てくる順に [「9:00〜17:00」…]。4時間未満はショーなどとみなして捨てる。"""
    out = []
    for m in RANGE.finditer(text):
        a, b = _hm(m.group(1)), _hm(m.group(2))
        if not a or not b:
            continue
        mins = lambda s: int(s.split(":")[0]) * 60 + int(s.split(":")[1])
        if mins(b) - mins(a) < 240 or mins(a) < 300:
            continue
        s = f"{a}〜{b}"
        if s not in out:
            out.append(s)
    return out


ADULT = r"(?:大人|おとな|一般|成人)"


def adult_price(text):
    """「大人 … 2,400円」の最初の金額。団体・年間パスポートの行は飛ばす。無料は0。"""
    for m in re.finditer(ADULT + r"[^\d円¥無]{0,40}(?:\([^)]{0,30}\)[^\d円¥無]{0,20})?[¥]?\s*(\d{1,2},?\d{3}|\d{3})\s*円?", text):
        before = text[max(0, m.start() - 12):m.start()]
        if re.search(r"団体|年間|パスポート|割引", before):
            continue
        return int(m.group(1).replace(",", ""))
    return None


DATE = re.compile(r"(20\d{2})\s*[./年-]\s*(\d{1,2})\s*[./月-]\s*(\d{1,2})")


def tidy(t):
    """見出しの前後に付く分類名や「もっと見る」を外す。"""
    t = re.sub(r"^(?:(?:日|\([月火水木金土日]\)|ニュース|お知らせ|新着情報|生きもの情報|施設情報|展示情報|イベント情報|新しい生き物たち)\s+)+", "", t)
    return re.sub(r"\s*(?:もっと見る|記事を読む|詳細はこちら)$", "", t).strip() or t


def news(src, base, limit=5):
    """日付つきのリンクを新しい順に。見出しとURLだけを持ち、本文は持たない。"""
    found, seen = [], set()
    text = re.sub(r"(?is)<(script|style).*?</\1>", " ", src)
    for m in re.finditer(r'(?is)<a\b[^>]*?href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', text):
        strip = lambda s: re.sub(r"\s+", " ", unicodedata.normalize("NFKC", html.unescape(re.sub(r"<[^>]+>", " ", s)))).strip()
        inner = strip(m.group(2))
        d = DATE.search(inner)
        if not d:
            near = strip(text[max(0, m.start() - 260):m.start()])
            ds = list(DATE.finditer(near))
            d = ds[-1] if ds and len(near) - ds[-1].end() < 40 else None
            title = inner
        else:
            title = (inner[:d.start()] + " " + inner[d.end():]).strip(" .-")
        if not d or len(title) < 6:
            continue
        y, mo, da = map(int, d.groups())
        if not (1 <= mo <= 12 and 1 <= da <= 31):
            continue
        url = urldefrag(urljoin(base, html.unescape(m.group(1))))[0]
        if not url.startswith("http") or url in seen:
            continue
        seen.add(url)
        found.append({"d": f"{y}-{mo:02d}-{da:02d}", "t": tidy(title)[:80], "u": url})
    found.sort(key=lambda x: x["d"], reverse=True)
    return found[:limit]


KATA = "ァ-ヺー・"


# ふつうの言葉や人・動物の愛称と同じつづりの名前。お知らせの文からは拾わない(一覧に名前だけで載っていれば拾う)
COMMON = {"イラ", "ギマ", "ギギ", "ムツ", "スギ", "ハス", "ヒシ", "ミル", "ガンコ", "テンス", "クマドリ", "オスカー", "マーラ", "カイヤン", "ハツメ", "コンペイトウ", "カマキリ", "ディスカス", "アサザ", "ハイハット"}


class Matcher:
    """生き物の台帳(名前と別名)で本文を引く。カタカナ名は前後がカタカナでないときだけ当てる(アカマンボウをマンボウとしない)。"""

    def __init__(self, species):
        self.map = {}
        for s in species:
            for n in [s["name"]] + [a for a in s["aliases"].split(",") if a]:
                self.map[unicodedata.normalize("NFKC", n)] = s["name"]
        names = sorted(self.map, key=len, reverse=True)
        self.rx = re.compile(rf"(?<![{KATA}])(?:" + "|".join(map(re.escape, names)) + rf")(?![ァ-ヺー])")

    def find(self, text):
        return {self.map[m.group(0)] for m in self.rx.finditer(text) if m.group(0) not in COMMON}

    def names(self, text):
        """見出し・一覧・写真の説明のように、名前だけが置かれた行から拾う。
        「コウテイペンギンの次に大きい」のような説明文の中の名前は、そこにいるとは限らないので拾わない。"""
        out = set()
        for line in text.splitlines():
            if len(line) > 60:
                continue
            if line.strip() in self.map:  # 「ピラニア・ナッテリー」のように区切りの記号を含む名前
                out.add(self.map[line.strip()])
                continue
            for part in re.split(r"[|/、,,・()「」『』【】\[\]:!?♪☆★●■◆>\s]+", line):
                m = self.rx.search(part)
                rest = m and (part[:m.start()] + re.sub(r"^(?:の)?(?:仲間|なかま|赤ちゃん|展示|水槽|たち|さん|ちゃん|くん|の|類|\d+)*", "", part[m.end():]))
                if m and not rest:
                    out.add(self.map[m.group(0)])
        return out


def reopen(aqs, today):
    """status が paused:2027-03-31 の館は、その日を過ぎたら open として扱う(休館のメモも外す)。"""
    for a in aqs:
        st, _, until = a["status"].partition(":")
        if st == "paused" and until and today > until:
            a["status"], a["note"] = "open", ""
        else:
            a["status"] = st
    return aqs


# お知らせの見出しから「生き物の動き」を拾う。上から順に当てる
NOT_MOVE = re.compile(r"グッズ|福袋|写真展|映画|映像|講演|標本|販売|相関図|チケット|キャンペーン|パフォーマンス|誕生日|募集|クラウドファンディング|ぬいぐるみ|ワークショップ|ツアー|配布|の日(?![にのよか])")
MOVE = [
    ("bye", re.compile(r"死亡|亡くな|お別れ|永眠")),
    ("out", re.compile(r"展示(?:を|は)?終了|終了しました.*展示|搬出|転出|旅立")),
    ("pause", re.compile(r"展示(?:を|は)?(?:中止|休止|見合わせ)")),
    ("baby", re.compile(r"赤ちゃん|誕生|ふ化|孵化|出産|妊娠|生まれ|産まれ|ヒナ")),
    ("in", re.compile(r"展示(?:を|の)?(?:再開|開始|スタート)|再展示|初展示|展示(?:いたし|し)(?:ます|ました|ています)|お披露目|デビュー")),
    ("come", re.compile(r"仲間入り|来園|来館しました|搬入")),
]


def moves(items, matcher):
    """news() の結果から [{d, t:種類, s:[種名], x:見出し, u}]。台帳にある生き物の名前が見出しに無いものは拾わない。"""
    out = []
    for n in items:
        if NOT_MOVE.search(n["t"]):
            continue
        if re.search(r"再開しました[)】]", n["t"]):  # 「中止します(追記: 再開しました)」
            t = "in"
        else:
            t = next((k for k, rx in MOVE if rx.search(n["t"])), None)
        names = sorted(matcher.find(n["t"])) if t else []
        if names:
            out.append({"d": n["d"], "t": t, "s": names, "x": n["t"], "u": n["u"]})
    return out


def add_moves(old, new, limit=600):
    """同じ館・同じ生き物・同じ種類の動きが30日以内に続くとき(続報など)は、先に出たものだけ残す。"""
    import datetime
    day = lambda m: datetime.date.fromisoformat(m["d"])
    out = []
    for m in sorted(old + new, key=lambda m: m["d"]):
        if any(o["id"] == m["id"] and o["t"] == m["t"] and set(o["s"]) & set(m["s"]) and (day(m) - day(o)).days <= 30 for o in out[-200:]):
            continue
        out.append(m)
    return out[-limit:]


def diff_holdings(prev, now, miss, known):
    """生き物の紹介ページの前回と今回を比べる。(新しく載った名前, 2回続けて消えた名前, 次回に持ち越す1回目の消失)
    台帳に足したばかりの種名と、サイトの作り直しらしい大きな変化は、動きとは数えない。"""
    if not prev:
        return set(), set(), set()
    gone = {n for n in prev - now if n in miss}
    first = prev - now - gone
    new = {n for n in now - prev if n in known}
    if len(new) > max(8, len(prev) // 2):
        new = set()
    shown = gone if len(gone) <= max(5, len(prev) // 3) else set()
    return new, shown, first

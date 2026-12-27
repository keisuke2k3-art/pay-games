import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C


class T(unittest.TestCase):
    def test_hours(self):
        t, _ = C.parse("<p>営業時間 午前9時30分〜午後5時</p><td>10:00～20:00</td><p>ショー 11:00〜11:20</p>", "http://x/")
        self.assertEqual(C.hours(t), ["9:30〜17:00", "10:00〜20:00"])

    def test_price(self):
        t, _ = C.parse("<table><tr><td>団体</td><td>大人</td><td>1,000円</td></tr><tr><th>大人(高校生以上)</th><td>２，４００円</td></tr></table>", "http://x/")
        self.assertEqual(C.adult_price("年間パスポート 大人 5,000円\n" + t), 2400)

    def test_news(self):
        n = C.news('<li><time>2026.12.01</time><a href="/n/1">年末年始の営業について</a></li><a href="/n/2"><span>2026年12月20日</span>ペンギンの赤ちゃん誕生</a>', "http://x/")
        self.assertEqual([(i["d"], i["u"]) for i in n], [("2026-12-20", "http://x/n/2"), ("2026-12-01", "http://x/n/1")])

    def test_match(self):
        m = C.Matcher([{"name": "マンボウ", "aliases": ""}, {"name": "ジンベエザメ", "aliases": "ジンベイザメ"}, {"name": "クマノミ", "aliases": ""}])
        self.assertEqual(m.find("アカマンボウとジンベイザメ、クマノミの仲間"), {"ジンベエザメ", "クマノミ"})

    def test_names(self):
        m = C.Matcher([{"name": n, "aliases": ""} for n in ("ボラ", "トド", "オウサマペンギン", "コウテイペンギン", "ミズクラゲ")])
        self.assertEqual(m.names("ボラ|生きもの図鑑\nコウテイペンギンの次に大きなペンギンです\n地方名はトドです\nオウサマペンギン1\nミズクラゲの仲間"), {"ボラ", "オウサマペンギン", "ミズクラゲ"})

    def test_moves(self):
        m = C.Matcher([{"name": n, "aliases": ""} for n in ("ラッコ", "メンダコ", "セイウチ", "ペンギン")])
        t = lambda x: [(i["t"], i["s"]) for i in C.moves([{"d": "2026-12-01", "t": x, "u": "http://x/"}], m)]
        self.assertEqual(t("12月7日より、9年ぶりにラッコを展示します"), [("in", ["ラッコ"])])
        self.assertEqual(t("メンダコ展示終了のお知らせ"), [("out", ["メンダコ"])])
        self.assertEqual(t("セイウチ「ウチオ」の死亡について"), [("bye", ["セイウチ"])])
        self.assertEqual(t("ラッコグッズが登場! 展示再開記念"), [])
        self.assertEqual(t("新エリアの展示を開始"), [])
        self.assertEqual(t("ペンギンの展示を中止します(10/26更新:展示を再開しました)"), [("in", ["ペンギン"])])
        self.assertEqual(C.tidy("新しい生き物たち 日 ペンギンのヒナ もっと見る"), "ペンギンのヒナ")
        a = {"id": "a", "d": "2026-12-01", "t": "in", "s": ["ラッコ"], "x": "1", "u": ""}
        self.assertEqual(C.add_moves([a], [{**a, "d": "2026-12-07", "x": "2"}]), [a])

    def test_diff(self):
        p = set("abcdef")
        self.assertEqual(C.diff_holdings(set(), p, set(), p), (set(), set(), set()))
        self.assertEqual(C.diff_holdings(p, p - {"a"} | {"g", "h"}, set(), p | {"g"}), ({"g"}, set(), {"a"}))
        self.assertEqual(C.diff_holdings(p, p - {"a"}, {"a"}, p), (set(), {"a"}, set()))

    def test_reopen(self):
        mk = lambda: [{"status": "paused:2027-03-31", "note": "休館"}]
        self.assertEqual(C.reopen(mk(), "2027-03-31")[0], {"status": "paused", "note": "休館"})
        self.assertEqual(C.reopen(mk(), "2027-04-01")[0], {"status": "open", "note": ""})
        self.assertEqual(C.reopen([{"status": "paused", "note": "x"}], "2030-01-01")[0]["status"], "paused")


unittest.main()

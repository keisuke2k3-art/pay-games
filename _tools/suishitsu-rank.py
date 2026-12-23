#!/usr/bin/env python3
# 水質スキャナの都道府県ページ(suishitsu/p/NN/)に「硬度ランキング」(GHが低い順・高い順)を入れる。
# 使い方: リポジトリのルートで `python3 _tools/suishitsu-rank.py`
# ・各ページの一覧表(table.pt)から値を読み、<!-- pay-rank --> 〜 <!-- /pay-rank --> の間を毎回置き換える(何度実行してもよい)
# ・suishitsu-static.py で一覧表を作り直したら、もう一度実行する
import glob, re, html as H

def rows_of(s):
    t = re.search(r'<table class="pt">(.*?)</table>', s, re.S).group(1)
    out = []
    for r in re.findall(r'<tr>(.*?)</tr>', t, re.S):
        m = re.search(r'<a href="([^"]+)">([^<]+)</a>', r)
        g = re.search(r'<td class="g">([\d.]+)°dH</td>', r)
        if m and g:
            out.append((m.group(1), H.unescape(m.group(2)), float(g.group(1))))
    return out

def li(href, name, gh):
    return ('<li><a href="%s">%s</a><span class="g">GH %.1f°dH(硬度 約%dmg/L)</span></li>'
            % (href, H.escape(name), gh, round(gh * 17.85)))

CSS = ('<style>.rk{margin:0;padding:4px 10px 4px 2.2em;font-size:var(--fs-s)}.rk li{padding:var(--sp-2) 0;border-top:1px solid var(--border-soft)}'
       '.rk li:first-child{border-top:none}.rk .g{float:right;font-family:var(--mono);color:var(--accent);white-space:nowrap;margin-left:8px}'
       '.rk-note{font-size:var(--fs-xs);color:var(--text-2);margin:6px 2px 0}</style>')

n = 0
for f in sorted(glob.glob('suishitsu/p/*/index.html')):
    s = open(f, encoding='utf-8').read()
    pref = re.search(r'<h1 class="pg">(.+?)の水道水', s).group(1)
    rs = rows_of(s)
    block = ''
    if len(rs) >= 3:
        k = min(10, len(rs))
        low = sorted(rs, key=lambda x: x[2])[:k]
        high = sorted(rs, key=lambda x: -x[2])[:min(5, len(rs))]
        block = (CSS + '<div class="sec"><h2>%sの水道水 硬度ランキング</h2>' % H.escape(pref) +
                 '<h3 style="font-size:var(--fs-s);margin:8px 2px">硬度が低い順(軟水)</h3><div class="rows"><ol class="rk">' + ''.join(li(*x) for x in low) + '</ol></div>' +
                 '<h3 style="font-size:var(--fs-s);margin:12px 2px 8px">硬度が高い順</h3><div class="rows"><ol class="rk">' + ''.join(li(*x) for x in high) + '</ol></div>' +
                 '<p class="rk-note">上の一覧と同じ公表値(GH=総硬度)を並べ替えたものです。硬度mg/LはGH×17.85で換算した目安です。</p></div>')
    blk = '<!-- pay-rank -->' + block + '<!-- /pay-rank -->'
    if '<!-- pay-rank -->' in s:
        s2 = re.sub(r'<!-- pay-rank -->.*?<!-- /pay-rank -->', lambda _: blk, s, flags=re.S)
    else:
        i = s.find('</table></div>') + len('</table></div>')
        s2 = s[:i] + '\n  ' + blk + s[i:]
    # タイトル: 「◯◯の水道水の硬度ランキングと水質一覧(GH・pH)」
    s2 = s2.replace('の水道水の水質(GH・硬度・pH)一覧｜', 'の水道水の硬度ランキングと水質一覧(GH・pH)｜')
    if s2 != s:
        open(f, 'w', encoding='utf-8').write(s2); n += 1
print(n, 'ページを更新')

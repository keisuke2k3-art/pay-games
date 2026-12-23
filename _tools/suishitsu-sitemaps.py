#!/usr/bin/env python3
# suishitsu/sitemap.xml(全ページ)を、都道府県ごとの小さなサイトマップと目次(サイトマップ インデックス)に分ける。
# 使い方: リポジトリのルートで `python3 _tools/suishitsu-sitemaps.py`
# ・出力: suishitsu/sitemaps/index.xml(目次)、suishitsu/sitemaps/pNN.xml(県ページ+その県の市区町村ページ)、suishitsu/sitemaps/misc.xml(その他)
# ・元の suishitsu/sitemap.xml はそのまま残す。sitemap.xml を更新したら、もう一度実行する
import os, re
BASE = 'https://keisuke2k3-art.github.io/pay-games/suishitsu/'
src = open('suishitsu/sitemap.xml', encoding='utf-8').read()
urls = re.findall(r'<url>.*?</url>', src, re.S)
groups = {}
for u in urls:
    loc = re.search(r'<loc>([^<]+)</loc>', u).group(1)
    m = re.search(r'/suishitsu/(?:a/(\d\d)\d{3}|p/(\d\d))/$', loc)
    key = 'p' + (m.group(1) or m.group(2)) if m else 'misc'
    groups.setdefault(key, []).append(u)
os.makedirs('suishitsu/sitemaps', exist_ok=True)
for f in os.listdir('suishitsu/sitemaps'):
    if f.endswith('.xml'): os.remove(os.path.join('suishitsu/sitemaps', f))
head = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
idx = []
for key in sorted(groups):
    body = head + '\n'.join(groups[key]) + '\n</urlset>\n'
    open('suishitsu/sitemaps/%s.xml' % key, 'w', encoding='utf-8').write(body)
    last = max(re.findall(r'<lastmod>([\d-]+)</lastmod>', ''.join(groups[key])) or [''])
    idx.append('<sitemap><loc>%ssitemaps/%s.xml</loc>%s</sitemap>' % (BASE, key, ('<lastmod>%s</lastmod>' % last) if last else ''))
open('suishitsu/sitemaps/index.xml', 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(idx) + '\n</sitemapindex>\n')
print(len(urls), 'URL を', len(groups), 'ファイルに分けました')

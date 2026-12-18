# 都道府県ページ(p/)・出典一覧(sources/)・sitemap を index.html のデータから作り直す
# 使い方: python3 build_static.py <suishitsu dir> <データ更新日 YYYY-MM-DD> [--check]
import json,re,sys,os,unicodedata,html as H
R=sys.argv[1]; DATE=sys.argv[2]; CHECK='--check' in sys.argv
h=open(R+'/index.html',encoding='utf-8').read()
J=lambda i:json.loads(re.search(r'<script id="'+i+r'" type="application/json">(.*?)</script>',h,re.S).group(1))
U=J('utils-json'); M=J('munis-json')
norm=lambda s:unicodedata.normalize('NFKC',s).replace(' ','').replace('　','').replace('ヶ','ケ')
idx={}
for u in U:
  for a in u['areas']: idx.setdefault(u['pref']+'|'+norm(a),u)
def lookup(m):
  u=idx.get(m['p']+'|'+norm(m['n']))
  if u: return u
  mm=re.match(r'^(.+?市).+区$',m['n'])
  return idx.get(m['p']+'|'+norm(mm.group(1))) if mm else None
esc=lambda s:H.escape(str(s),quote=True)
def gh(p):
  if p.get('hardness') is not None: return p['hardness']/17.85
  if p.get('calcium') is not None and p.get('magnesium') is not None: return (p['calcium']*2.497+p['magnesium']*4.118)/17.85
PREFS=[]
for m in M:
  if m['p'] not in PREFS: PREFS.append(m['p'])
out={}
def numfmt(v): return str(int(v)) if isinstance(v,float) and v.is_integer() else repr(v)
for pi,P in enumerate(PREFS,1):
  f=f'{R}/p/{pi:02d}/index.html'; s=open(f,encoding='utf-8').read()
  ms=[m for m in M if m['p']==P]; cv=[(m,lookup(m)) for m in ms if lookup(m)]
  rows=''
  for m,u in cv:
    g=gh(u['params']); ph=u['params'].get('ph')
    rows+='<tr><td><a href="../../a/%s/">%s</a><br><span class="sm">%s</span></td><td class="g">%s</td><td class="g">%s</td></tr>'%(m['c'][:5],esc(m['n']),esc(u['utility']),('%.1f°dH'%g) if g is not None else '—',('pH '+numfmt(ph)) if ph is not None else '')
  s2=re.sub(r'<table class="pt">.*?</table>','<table class="pt">'+rows+'</table>',s,count=1,flags=re.S)
  s2=re.sub(r'(content="'+P+r'の)\d+(市区町村)',lambda x:x.group(1)+str(len(cv))+x.group(2),s2)
  s2=re.sub(r'\d+市区町村のうち\d+市区町村を収録',f'{len(ms)}市区町村のうち{len(cv)}市区町村を収録',s2)
  s2=s2.replace('データ最終更新: 2026-11-05','データ最終更新: '+DATE)
  out[f]=(s,s2)
# sources
f=R+'/sources/index.html'; s=open(f,encoding='utf-8').read()
secs=''
for pi,P in enumerate(PREFS,1):
  us=[u for u in U if u['pref']==P]
  if not us: continue
  li=''; groups={}
  for u in us: groups.setdefault(u['utility'],[]).append(u)
  for name,g in groups.items():
    areas=[]; srcs=[]; seen=set()
    for u in g:
      areas+= [a for a in u['areas'] if a not in areas]
      t=u.get('source_title') or '水質検査結果'
      x='<li><a href="%s" target="_blank" rel="noopener">%s ↗</a><span class="d">%s</span></li>'%(esc(u['source_url']),esc(t),esc(u.get('report_date','')))
      if u['source_url'] not in seen: seen.add(u['source_url']); srcs.append(x)
    li+='<li class="u"><b>%s</b><span class="a">%s</span><ul class="s">%s</ul></li>'%(esc(name),esc('・'.join(areas)),''.join(srcs))
  secs+='<section id="p%02d"><h2>%s<small>%d</small></h2><ul class="list">%s</ul></section>'%(pi,P,len({u['utility'] for u in us}),li)
a=s.find('<section id="p01">'); b=s.find('</section>',s.rfind('<section id="p'))+10
s2=s[:a]+secs+s[b:]
nu=len({u['utility'] for u in U}); na=sum(len(u['areas']) for u in U)
s2=re.sub(r'\(\d+事業者・\d+市区町村',f'({nu}事業者・{na}市区町村',s2)
s2=s2.replace('データ最終更新 2026-11-05','データ最終更新 '+DATE)
out[f]=(s,s2)
if CHECK:
  for f,(a_,b_) in out.items():
    if a_!=b_:
      i=next((k for k in range(min(len(a_),len(b_))) if a_[k]!=b_[k]),min(len(a_),len(b_)))
      print('DIFF',f,'\n  old:',a_[i-80:i+120].replace('\n',' '),'\n  new:',b_[i-80:i+120].replace('\n',' '))
  sys.exit()
for f,(a_,b_) in out.items(): open(f,'w',encoding='utf-8').write(b_)
# sitemap: add new a/ pages
sm=open(R+'/sitemap.xml',encoding='utf-8').read()
have=set(re.findall(r'/suishitsu/a/(\d{5})/',sm))
codes=sorted(d for d in os.listdir(R+'/a') if os.path.exists(f'{R}/a/{d}/index.html'))
add=''.join(f'<url><loc>https://keisuke2k3-art.github.io/pay-games/suishitsu/a/{c}/</loc><lastmod>{DATE}</lastmod></url>\n' for c in codes if c not in have)
sm=sm.replace('</urlset>',add+'</urlset>')
sm=re.sub(r'(/suishitsu/(?:sources/|p/\d\d/)?</loc><lastmod>)[\d-]+',lambda x:x.group(1)+DATE,sm)
open(R+'/sitemap.xml','w',encoding='utf-8').write(sm)
print('p pages',len(out)-1,'sitemap added',add.count('<url>'))

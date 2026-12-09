from pathlib import Path
import re,json
from html.parser import HTMLParser
P='/chilterngardenmaintenance-updatedsite/'
motifs={
'lawn':'<path d="M10 79H110M10 94H110M24 78Q25 52 15 43M24 78Q28 49 39 38M44 78Q43 43 35 24M44 78Q50 49 61 36M66 78Q66 45 58 29M66 78Q75 45 84 31M91 78Q91 48 82 42M91 78Q98 58 108 49M24 80l-7 10m27-10 7 10m15-10-6 10m31-10 8 10"/>',
'soil':'<path d="M12 73Q36 65 60 73T108 73M12 85Q36 77 60 85T108 85M12 97H108M60 72V24M60 48Q35 48 31 29Q52 27 60 48M60 59Q84 59 91 38Q69 38 60 59M60 72l-16 18m16-18 16 18m-16-18v28"/>',
'hedge':'<path d="M13 83H107M21 82V48Q21 33 36 33Q46 18 60 32Q76 18 87 33Q100 34 100 48V82M18 49H103M38 49V83M60 49V83M82 49V83"/>',
'water':'<path d="M60 16Q42 42 42 53a18 18 0 0 0 36 0Q78 42 60 16ZM16 82Q38 74 60 82T104 82M16 94Q38 86 60 94T104 94M49 54a11 11 0 0 0 11 11"/>',
'design':'<rect x="14" y="18" width="92" height="84" rx="3"/><path d="M20 58H100M57 24V96M20 86Q40 58 57 69T100 45"/><circle cx="37" cy="37" r="11"/><circle cx="81" cy="77" r="13"/><path d="M72 27h23v13H72zM24 70h13v17H24z"/>',
'season':'<circle cx="60" cy="60" r="40"/><path d="M60 20V100M20 60H100M39 43V29M31 36H47M76 38Q94 22 92 43Q82 52 76 38ZM39 76v15m-9-8 9-7 9 7M79 73v19m-9-9h18"/>',
'plant':'<path d="M60 106V18M60 44Q35 45 23 23Q45 21 60 44ZM60 67Q89 65 98 41Q71 41 60 67ZM60 90Q36 88 24 66Q46 64 60 90Z"/><path d="M60 44 32 30M60 67 89 49M60 90 33 73"/>',
'tools':'<path d="M31 103 83 26M76 20l14 10M26 98l10 7M43 29l46 68M33 18l12 8-7 9-12-8zM83 97l12-8 6 8-12 8z"/>',
'book':'<path d="M60 28Q35 13 14 24V91Q36 80 60 95Q84 80 106 91V24Q85 13 60 28ZM60 28V95M23 36Q39 29 51 39M23 48Q39 41 51 51M23 60Q39 53 51 63M69 39Q83 29 97 36M69 51Q83 41 97 48M69 63Q83 53 97 60"/>'}
def art(k):
 return '<div class="kv-art" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="56" stroke-dasharray="1 5" opacity=".55"/>'+motifs[k]+'</svg></div>'
def choose(s):
 m=re.search(r'Category:\s*([^<]+)',s);c=(m[1] if m else '').lower()
 for k,words in [('lawn',['lawn','grass']),('hedge',['hedge','pruning','tree']),('water',['pressure washing','drainage','water']),('soil',['soil','compost','mulch']),('design',['design','layout','property']),('season',['season','weather']),('plant',['plant','border','wildlife']),('tools',['clearance','maintenance','cost','fencing'])]:
  if any(w in c for w in words):return k
 return 'book'
class Check(HTMLParser):
 def __init__(self):
  super().__init__();self.links=[];self.ids=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a' and 'href'in a:self.links.append(a['href'])
  if 'id'in a:self.ids.append(a['id'])
def parse(s):
 p=Check();p.feed(s);return p
types={};skipped=[]
for p in sorted(x for f in ('tips','plants','guides') for x in Path(f).rglob('*.html')):
 s=p.read_text()
 if not re.search(r'<main\b[^>]*id="main-content"',s) or re.search(r'<meta[^>]*http-equiv=["\x27]refresh',s,re.I):
  skipped.append(str(p));continue
 def opt(m):
  tag=m[0]
  return tag.replace('class="','class="cgm-knowledge-v4 ',1) if 'class="' in tag else tag[:-1]+' class="cgm-knowledge-v4">'
 out=re.sub(r'<main\b[^>]*id="main-content"[^>]*>',opt,s,count=1)
 kind='guide'
 if p.parent==Path('tips') and p.name!='index.html':
  kind='article'
  m=re.search(r'<section class="page-header page-header-editorial">\s*<div class="page-header-bg"><img[^>]*></div>\s*<div class="container">([\s\S]*?)</div>\s*</section>',out)
  if m:
   body=m[1];nav=re.search(r'<nav class="breadcrumbs"[\s\S]*?</nav>',body)
   if nav:
    rest=(body[:nav.start()]+body[nav.end():]).strip()
    out=out[:m.start()]+'<section class="page-header page-header-editorial kv-article-hero"><div class="container">'+nav[0]+'<div>'+rest+'</div>'+art(choose(s))+'</div></section>'+out[m.end():]
 elif p in [Path('tips/index.html'),Path('plants/index.html')]:
  kind='library'
  out=re.sub(r'(?m)^[ \t]*<div class="page-header-bg"><img[^>]*></div>[ \t]*\n','',out,count=1)
  out=re.sub(r'(<aside class="knowledge-hero__index"[^>]*>)',lambda m:m[1]+art('plant' if p.parent.name=='plants' else 'book'),out,count=1)
 elif p.parent==Path('plants'):kind='plant'
 out=out.replace('</head>','  <link rel="stylesheet" href="'+P+'css/knowledge-v4.css?v=20261209v4">\n  <script src="'+P+'js/knowledge-v4.js?v=20261209v4" defer></script>\n</head>',1)
 if p==Path('plants/index.html'):out=out.replace('right-plant-tool.js?v=20260830-combinedmatcher','right-plant-tool.js?v=20261209v4')
 a,b=parse(s),parse(out)
 assert a.links==b.links and a.ids==b.ids,str(p)
 for pattern in [r'<title>[\s\S]*?</title>',r'<meta\b[^>]*>',r'<link[^>]*rel="canonical"[^>]*>',r'<script type="application/ld\+json">[\s\S]*?</script>',r'<h1\b[^>]*>[\s\S]*?</h1>',r'<article class="article-body[\s\S]*?</article>']:
  assert re.findall(pattern,s)==re.findall(pattern,out),(str(p),pattern)
 p.write_text(out);types[kind]=types.get(kind,0)+1
print('V4_SCOPE',json.dumps({'types':types,'skipped':skipped}))

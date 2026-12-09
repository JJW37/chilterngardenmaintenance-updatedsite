from pathlib import Path
from html.parser import HTMLParser
import re,json
P='/chilterngardenmaintenance-updatedsite/'
motifs={
'clearance':'<path d="M17 94H103M26 85V25M26 44l-13-13m13 24 15-19M48 85V42m0 18-14-13m14 3 15-20M76 85V30m0 24-15-14m15 7 17-18M96 85V56"/><path d="M12 105h96" stroke-dasharray="3 5"/>',
'lawn':'<path d="M12 80H108M12 93H108M25 80Q24 47 15 40M25 80Q34 50 40 37M52 80Q48 41 43 25M52 80Q60 49 66 34M80 80Q78 48 72 40M80 80Q90 49 100 36M25 82l-8 10m35-10 10 10m18-10-6 10"/>',
'lawn-recovery':'<path d="M13 80H107M13 94H107M27 80V52m0 18-12-9m12 2 11-15M60 80V36m0 18-13-14m13 9 15-20M92 80V20m0 24-11-13m11 7 12-17"/><path d="M17 32 48 20l25 3 28-13m-10 0h10v10"/>',
'pressure-wash':'<path d="M15 81H105V104H15ZM45 81v23m30-23v23M15 92h90M28 18l31 31m-9-9 9-9 16 16-9 9M69 55l20 13M65 61l12 17M75 50l23 6"/>',
'maintenance':'<rect x="18" y="23" width="84" height="81" rx="5"/><path d="M18 45h84M38 15v16m44-16v16M31 60l4 5 8-10m11 7h32M31 77l4 5 8-10m11 7h32M31 94h55"/>',
'privacy-planner':'<path d="M12 99H108M17 98V47H103V98M27 47v51m17-51v51m17-51v51m17-51v51m17-51v51M22 42Q19 17 39 17Q60 9 68 28Q86 9 100 24V42"/><path d="M12 30h14m-7-7 7 7-7 7"/>',
'wildflower':'<path d="M30 101V42M60 101V28M90 101V53M30 75Q16 75 16 63Q29 63 30 75M60 71Q75 69 77 58Q64 58 60 71M90 83Q104 81 104 69Q91 69 90 83"/><circle cx="30" cy="35" r="10"/><circle cx="60" cy="20" r="12"/><circle cx="90" cy="46" r="10"/>',
'index':'<rect x="15" y="16" width="90" height="88" rx="6"/><path d="M15 42h90M60 42v62M15 73h90M26 29h25M30 53v9m-5-4h10M76 58h17M26 88h16M78 84l10 10m0-10-10 10"/>'}
def art(k):
 return '<div class="cv-art" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+motifs[k]+'</svg></div>'
class C(HTMLParser):
 def __init__(self):super().__init__();self.links=[];self.ids=[];self.fields=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='a' and 'href'in a:self.links.append(a['href'])
  if 'id'in a:self.ids.append(a['id'])
  if t in ('input','select','option','textarea','button'):self.fields.append((t,attrs))
def parse(s):c=C();c.feed(s);return c
for p in sorted(Path('calculators').glob('*.html')):
 s=p.read_text();k=p.stem
 out=re.sub(r'<body\b[^>]*>',lambda m:m[0].replace('class="','class="cgm-calculator-v6 ',1) if 'class="'in m[0] else m[0][:-1]+' class="cgm-calculator-v6">',s,count=1)
 if k=='index':
  out=re.sub(r'(?m)^[ \t]*<div class="hero-bg"[^>]*><img[^>]*></div>[ \t]*\n','',out,count=1)
  out=re.sub(r'(<aside class="estimator-hero__index"[^>]*>)',lambda m:m[1]+art('index'),out,count=1)
  def card(m):
   slug=m[2]
   return m[1]+art(slug) if slug in motifs else m[1]
  out=re.sub(r'(<a\b[^>]*class="[^"]*\beditorial-calc-card\b[^"]*"[^>]*href="[^"]*/calculators/([a-z-]+)\.html"[^>]*>)',card,out)
 else:
  m=re.search(r'<section class="page-header page-header-editorial">\s*<div class="page-header-bg"><img[^>]*></div>\s*<div class="container">([\s\S]*?)</div>\s*</section>',out)
  assert m,str(p)
  out=out[:m.start()]+'<section class="page-header page-header-editorial cv-hero"><div class="container"><div>'+m[1].strip()+'</div>'+art(k)+'</div></section>'+out[m.end():]
 out=out.replace('</head>','  <link rel="stylesheet" href="'+P+'css/calculators-v6.css?v=20261209v6">\n  <script src="'+P+'js/calculators-v6.js?v=20261209v6" defer></script>\n</head>',1)
 out=re.sub(r'(src="/chilterngardenmaintenance-updatedsite/js/main\.js)(?:\?v=[^"]*)?"',r'\1?v=20261209menuscroll"',out)
 a,b=parse(s),parse(out)
 assert a.links==b.links and a.ids==b.ids and a.fields==b.fields,str(p)
 for pattern in [r'<title>[\s\S]*?</title>',r'<meta\b[^>]*>',r'<link[^>]*rel="canonical"[^>]*>',r'<script type="application/ld\+json">[\s\S]*?</script>',r'<h1\b[^>]*>[\s\S]*?</h1>']:
  assert re.findall(pattern,s)==re.findall(pattern,out),(str(p),pattern)
 p.write_text(out)
 print('V6_TEMPLATE',p)

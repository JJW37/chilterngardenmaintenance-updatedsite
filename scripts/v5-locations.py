from pathlib import Path
from html.parser import HTMLParser
import re,json
P='/chilterngardenmaintenance-updatedsite/'
class Check(HTMLParser):
 def __init__(self):
  super().__init__();self.links=[];self.ids=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a' and 'href' in a:self.links.append(a['href'])
  if 'id' in a:self.ids.append(a['id'])
def parse(s):
 p=Check();p.feed(s);return p
counts={'town':0,'directory':0,'calendar':0}
for p in sorted(Path('locations').glob('*.html')):
 s=p.read_text()
 assert '<main id="main-content">' in s,str(p)
 out=s.replace('<main id="main-content">','<main id="main-content" class="cgm-location-v5">',1)
 if p.name!='index.html':
  pat=r'<section class="page-header page-header-editorial">\s*<div class="page-header-bg">(<img[^>]*>)</div>\s*<div class="container">([\s\S]*?)</div>\s*</section>'
  m=re.search(pat,out)
  assert m,str(p)
  if p.name=='calendar.html':
   art='<div class="lv-calendar-art" aria-hidden="true"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="13" y="21" width="94" height="86" rx="5"/><path d="M13 44H107M33 13v16M87 13v16"/>'+''.join('<rect x="%s" y="%s" width="12" height="9" rx="2" fill="%s" stroke="none"/>'%(25+i%4*19,55+i//4*15,['#a18447','#789477','#a9c0a5','#57765e'][i//3]) for i in range(12))+'</svg></div>'
   counts['calendar']+=1
  else:
   art='<figure class="lv-town-photo">'+m[1]+'</figure>'
   counts['town']+=1
  out=out[:m.start()]+'<section class="page-header page-header-editorial lv-town-hero"><div class="container">'+m[2].strip()+'</div>'+art+'</section>'+out[m.end():]
 else:counts['directory']+=1
 out=out.replace('</head>','  <link rel="stylesheet" href="'+P+'css/locations-v5.css?v=20261209v5">\n  <script src="'+P+'js/locations-v5.js?v=20261209v5" defer></script>\n</head>',1)
 a,b=parse(s),parse(out)
 assert a.links==b.links and a.ids==b.ids,str(p)
 for pattern in [r'<title>[\s\S]*?</title>',r'<meta\b[^>]*>',r'<link[^>]*rel="canonical"[^>]*>',r'<script type="application/ld\+json">[\s\S]*?</script>',r'<h1\b[^>]*>[\s\S]*?</h1>',r'<article class="article-body[\s\S]*?</article>']:
  assert re.findall(pattern,s)==re.findall(pattern,out),(str(p),pattern)
 p.write_text(out)
print('V5_SCOPE',json.dumps(counts))

# Update only shared public-navigation script cache keys, without editing any form/portal code.
import subprocess
for name in subprocess.check_output(['git','ls-files','*.html'],text=True).splitlines():
 if name.startswith(('portal/','cgm-client-portal-dev/')):continue
 path=Path(name);s=path.read_text()
 new=re.sub(r'(src="/chilterngardenmaintenance-updatedsite/js/main\.js)(?:\?v=[^"]*)?"',r'\1?v=20261209menuscroll"',s)
 if new!=s:path.write_text(new)

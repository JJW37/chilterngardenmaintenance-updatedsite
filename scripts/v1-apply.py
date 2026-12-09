from pathlib import Path
from urllib.parse import urlsplit,unquote
from xml.etree import ElementTree as ET
import re,subprocess,json
root='/chilterngardenmaintenance-updatedsite/'
urls=[e.text for e in ET.parse('sitemap.xml').iter() if e.tag.endswith('}loc') and e.text]
paths=set()
for url in urls:
    path=unquote(urlsplit(url).path)
    assert path.startswith(root),url
    path=path[len(root):]
    if not path or path.endswith('/'):path+='index.html'
    if path.startswith(('booking/','login/','portal/','cgm-client-portal-dev/')):continue
    paths.add(path)
# Include non-redirect legacy public mirrors using the public stylesheet and main element.
for p in Path('.').glob('*.html'):
    if p.name.startswith(('index (','login','privacy','terms','cookies')):continue
    h=p.read_text()
    if re.search(r'<meta[^>]*http-equiv=["\x27]refresh',h,re.I):continue
    if '<main' in h and '/css/styles.css' in h:paths.add(str(p))
link='  <link rel="stylesheet" href="'+root+'css/cgm-design-v1.css?v=20261209v1" data-cgm-design-system>\n'
changed=[]
for path in sorted(paths):
    p=Path(path);s=p.read_text()
    assert '<body' in s and '</head>' in s,path
    if 'data-cgm-design-system' in s:continue
    def body(m):
        tag=m[0]
        if re.search(r'\bclass="',tag):return tag.replace('class="','class="cgm-design-v1 ',1)
        return tag[:-1]+' class="cgm-design-v1">'
    h,n=re.subn(r'<body\b[^>]*>',body,s,count=1)
    assert n==1,path
    h=h.replace('</head>',link+'</head>',1)
    p.write_text(h)
    changed.append(path)
print('V1_SCOPE',json.dumps({'sitemap':len(urls),'styled':len(changed),'excluded':['booking','login','portal'],'files':changed}))

import json, collections, re, os
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote, urljoin
from xml.etree import ElementTree as ET
PREFIX='/chilterngardenmaintenance-updatedsite/'
ORIGIN='https://jjw37.github.io'
class Page(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True); self.refs=[]; self.ids=[]; self.canon=[]; self.desc=[]; self.robots=[]; self.h1=0; self.title='';self.in_title=False;self.imgs=[];self.refresh=False;self.viewport=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if a.get('id'):self.ids.append(a['id'])
  if tag=='title':self.in_title=True
  if tag=='h1':self.h1+=1
  if tag=='meta':
   if a.get('name')=='description':self.desc.append(a.get('content',''))
   if a.get('name')=='robots':self.robots.append(a.get('content',''))
   if a.get('name')=='viewport':self.viewport=True
   if a.get('http-equiv','').lower()=='refresh':self.refresh=True
  if tag=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href',''))
  if tag=='img':self.imgs.append(a)
  for key in ('href','src','poster','action'):
   if a.get(key) and not (tag=='link' and a.get('rel') in ('canonical','alternate')):self.refs.append((tag,key,a[key]))
  if a.get('srcset'):
   for v in a['srcset'].split(','):
    x=v.strip().split()
    if x:self.refs.append((tag,'srcset',x[0]))
 def handle_endtag(self,tag):
  if tag=='title':self.in_title=False
 def handle_data(self,d):
  if self.in_title:self.title+=d
pages={}
for f in sorted(Path('.').rglob('*.html')):
 if '.git' in f.parts:continue
 try:
  p=Page();p.feed(f.read_text(errors='replace'));pages[f.as_posix()]=p
 except Exception:pass
def local(ref,source):
 if ref.startswith(('#','data:','javascript:','mailto:','tel:','blob:')):return None
 u=urlsplit(urljoin(ORIGIN+PREFIX+source,ref))
 if u.netloc!='jjw37.github.io':return None
 path=unquote(u.path)
 if not path.startswith(PREFIX):return None
 dest=path[len(PREFIX):] or 'index.html'
 if dest.endswith('/'):dest+='index.html'
 if Path(dest).is_dir():dest+='/index.html'
 return dest,u.fragment
sitemap=ET.parse('sitemap.xml')
urls=[x.text for x in sitemap.iter() if x.tag.endswith('}loc') and x.text]
indexed={local(u,'index.html')[0] for u in urls if local(u,'index.html')}
public={k:p for k,p in pages.items() if k in indexed or (k=='index.html')}
print('AUDIT_COUNTS',json.dumps({'html_files':len(pages),'sitemap_urls':len(urls),'unique_sitemap_urls':len(set(urls)),'indexed_pages_found':len(public),'refresh_pages':sum(p.refresh for p in pages.values()),'indexed_missing':sorted(indexed-set(pages)),'indexed_redirects':sorted(k for k,p in public.items() if p.refresh)}))
missing=collections.defaultdict(set);anchors=collections.defaultdict(set);meta=collections.defaultdict(list);titles=collections.defaultdict(list);canon=collections.defaultdict(list);alt=collections.Counter();weights=[]
for k,p in public.items():
 for tag,key,ref in p.refs:
  d=local(ref,k)
  if not d:continue
  path,frag=d
  if not Path(path).exists():missing[(tag,key,path)].add(k)
  elif frag and path in pages and unquote(frag) not in pages[path].ids and not frag.startswith(':~:text='):anchors[(path,frag)].add(k)
 if len(p.canon)!=1:meta['canonical_count'].append(k)
 elif local(p.canon[0],k) and local(p.canon[0],k)[0]!=k:meta['canonical_mismatch'].append(k)
 if not p.title.strip():meta['missing_title'].append(k)
 else:titles[p.title.strip()].append(k)
 if not p.desc or not p.desc[0].strip():meta['missing_description'].append(k)
 if p.h1!=1:meta['h1_count_not_one'].append(k)
 if not p.viewport:meta['missing_viewport'].append(k)
 if any('noindex' in s.lower() for s in p.robots):meta['sitemap_noindex'].append(k)
 if len(p.ids)!=len(set(p.ids)):meta['duplicate_ids'].append(k)
 for i in p.imgs:
  if 'alt' not in i:alt[k]+=1
 sizes=set()
 for tag,key,ref in p.refs:
  if tag=='img' and key=='src':
   d=local(ref,k)
   if d and Path(d[0]).is_file():sizes.add(d[0])
 weights.append((sum(Path(x).stat().st_size for x in sizes),k,len(sizes)))
print('AUDIT_META',json.dumps({k:{'count':len(v),'examples':v[:12]} for k,v in meta.items()}))
print('AUDIT_DUP_TITLES',json.dumps([{'count':len(v),'pages':v[:8]} for v in titles.values() if len(v)>1][:20]))
print('AUDIT_MISSING',json.dumps({'unique':len(missing),'instances':sum(map(len,missing.values())),'items':[{'tag':k[0],'attribute':k[1],'path':k[2],'count':len(v),'examples':sorted(v)[:4]} for k,v in sorted(missing.items(),key=lambda q:-len(q[1]))[:65]]}))
print('AUDIT_ANCHORS',json.dumps({'unique':len(anchors),'items':[{'target':k[0],'fragment':k[1],'count':len(v),'examples':sorted(v)[:3]} for k,v in sorted(anchors.items(),key=lambda q:-len(q[1]))[:15]]}))
print('AUDIT_ALT',json.dumps({'pages':len(alt),'images':sum(alt.values()),'examples':alt.most_common(8)}))
print('AUDIT_IMAGE_WEIGHT',json.dumps(sorted(weights,reverse=True)[:12]))
# No private file content is read or printed. Only presence and public HTTP status.
print('AUDIT_PUBLISH_RISK',json.dumps({'private_data_files':sum(p.is_file() for p in Path('_private-data').rglob('*')),'sql_files':len(list(Path('.').glob('*.sql'))),'source_archives':len(list(Path('.').glob('*.zip'))),'duplicate_homepages':len(list(Path('.').glob('index (*).html')))}))

assert not missing, 'Unresolved missing resources'
assert not anchors, 'Unresolved cross-page anchors'
assert not (indexed-set(pages)), 'Missing sitemap pages'
assert not meta, 'SEO metadata defects'

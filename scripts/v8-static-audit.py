from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import collections,json,posixpath
ROOT=Path('.').resolve()
PREFIX='/chilterngardenmaintenance-updatedsite/'
HOSTS={'jjw37.github.io','www.chilterngardenmaintenance.com','chilterngardenmaintenance.com','www.chilterngardenmanagement.com','chilterngardenmanagement.com'}
PRIVATE={'portal','login','admin','functions','node_modules','.git','scripts'}
class Page(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True);self.ids=set();self.dupes=set();self.refs=[];self.title=False;self.description=False;self.canonical=[];self.h1=0;self.main_versions=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if a.get('id'):
   if a['id'] in self.ids:self.dupes.add(a['id'])
   self.ids.add(a['id'])
  if tag=='title':self.title=True
  if tag=='h1':self.h1+=1
  if tag=='meta' and a.get('name','').lower()=='description':self.description=bool(a.get('content','').strip())
  if tag=='link' and 'canonical' in a.get('rel','').lower().split():self.canonical.append(a.get('href',''))
  for attr in ('href','src','poster'):
   v=a.get(attr)
   if v and tag in ('a','link','script','img','source','video','audio','iframe'):
    self.refs.append((tag,attr,v))
    if tag=='script' and '/js/main.js' in v:self.main_versions.append(v)
  if tag in ('img','source') and a.get('srcset'):
   for item in a['srcset'].split(','):
    if item.strip():self.refs.append((tag,'srcset',item.strip().split()[0]))
 def handle_startendtag(self,t,a):self.handle_starttag(t,a)
pages={}
for f in ROOT.rglob('*.html'):
 rel=f.relative_to(ROOT).as_posix()
 if set(rel.split('/'))&PRIVATE:continue
 p=Page()
 try:p.feed(f.read_text(encoding='utf-8',errors='replace'));pages[rel]=p
 except Exception as e:print('PARSE_ERROR',rel,str(e))
def target(page,v):
 try:u=urlsplit(v)
 except ValueError:return None
 if u.scheme not in ('','http','https') or (u.netloc and u.hostname not in HOSTS):return None
 path=unquote(u.path)
 if path.startswith(PREFIX):path=path[len(PREFIX):]
 elif path.startswith('/'):path=path.lstrip('/')
 elif not path:return page
 else:path=posixpath.join(posixpath.dirname(page),path)
 path=posixpath.normpath(path)
 if path in ('.',''):return 'index.html'
 if path.startswith('../') or path=='..':return None
 if path.startswith('api/'):return None
 if (ROOT/path).is_dir():path=posixpath.join(path,'index.html')
 return path
missing=collections.defaultdict(set);anchors=collections.defaultdict(set);seo=[];dup=[];versions=collections.Counter();ref_count=0
for page,p in pages.items():
 for tag,attr,v in p.refs:
  t=target(page,v)
  if t is None:continue
  ref_count+=1
  if not (ROOT/t).is_file():missing[(tag,t)].add(page);continue
  frag=unquote(urlsplit(v).fragment)
  if tag=='a' and frag and not frag.startswith(':~:') and t in pages and frag not in pages[t].ids:anchors[(t,frag)].add(page)
 if not p.title or not p.description or len(p.canonical)!=1 or p.h1!=1:seo.append({'page':page,'title':p.title,'description':p.description,'canonicals':p.canonical,'h1':p.h1})
 if p.dupes:dup.append({'page':page,'ids':sorted(p.dupes)})
 versions.update(p.main_versions)
result={'html_pages':len(pages),'internal_references_checked':ref_count,'missing_targets':[{'tag':k[0],'target':k[1],'pages':sorted(v)} for k,v in sorted(missing.items())],'possible_missing_anchors':[{'target':k[0],'fragment':k[1],'pages':sorted(v)} for k,v in sorted(anchors.items())],'seo_flags':seo,'duplicate_ids':dup,'main_script_versions':dict(versions)}
Path('/tmp/v8-static.json').write_text(json.dumps(result,indent=2))
print('STATIC_SUMMARY',json.dumps({'html_pages':len(pages),'internal_references_checked':ref_count,'missing_targets':len(missing),'possible_missing_anchors':len(anchors),'seo_flags':len(seo),'duplicate_id_pages':len(dup),'main_script_versions':dict(versions)}))
for k in ('missing_targets','possible_missing_anchors','seo_flags','duplicate_ids'):
 for row in result[k][:25]:print(k,json.dumps({**row,**({'pages':row['pages'][:4],'page_count':len(row['pages'])} if 'pages'in row else {})}))

import urllib.request,json,re
root='https://jjw37.github.io/chilterngardenmaintenance-updatedsite/'
for p in ['','portfolio/','portfolio/oxford-garden-renovation-management.html','garden-passport/','booking/','sitemap.xml','robots.txt']:
 try:
  req=urllib.request.Request(root+p+'?audit=20261209',headers={'User-Agent':'CGM audit','Cache-Control':'no-cache'})
  with urllib.request.urlopen(req,timeout=20) as r:
   h=r.read().decode('utf-8',errors='replace')
   print('AUDIT_PUBLIC',json.dumps({'path':p or 'home','status':r.status,'title':re.findall(r'<title>(.*?)</title>',h,re.S)[:1],'projects':len(re.findall(r'data-pe-project=',h)),'panoramas':len(re.findall(r'data-pe-panorama>',h))}))
 except Exception as e:print('AUDIT_PUBLIC',json.dumps({'path':p,'error':str(e)}))
# HEAD only, never download potentially sensitive file contents.
for p in ['schema.sql','CGM-Client-Portal-Preview-Source.zip','index%20(1).html']:
 try:
  with urllib.request.urlopen(urllib.request.Request(root+p,method='HEAD'),timeout=15) as r:print('AUDIT_EXPOSURE',json.dumps({'path':p,'status':r.status,'content_type':r.headers.get('Content-Type')}))
 except Exception as e:print('AUDIT_EXPOSURE',json.dumps({'path':p,'status':getattr(e,'code',None)}))

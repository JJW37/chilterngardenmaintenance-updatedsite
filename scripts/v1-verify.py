from pathlib import Path
import re, subprocess, json
files=subprocess.check_output(['git','diff','--name-only'],text=True).splitlines()
assert files
for path in files:
    assert path.endswith('.html') and not path.startswith(('booking/','login/','portal/','cgm-client-portal-dev/')),path
    before=subprocess.check_output(['git','show','HEAD:'+path],text=True)
    after=Path(path).read_text()
    # Exact rollback of only our changes must reconstruct the previous page.
    undo=re.sub(r'^  <link rel="stylesheet" href="[^"]+css/cgm-design-v1.css\?v=20261209v1" data-cgm-design-system>\n','',after,flags=re.M)
    undo=undo.replace(' class="cgm-design-v1"','',1).replace('class="cgm-design-v1 ','class="',1)
    assert undo==before,path
print('V1_HTML_VERIFIED',len(files),'pages; only body class and stylesheet link changed')

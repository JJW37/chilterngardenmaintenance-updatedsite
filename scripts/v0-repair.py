from pathlib import Path
import re, subprocess, json
prefix='/chilterngardenmaintenance-updatedsite/'
missing=["images/project/topic-garden-clearance.webp","images/project/topic-planting-borders.webp","images/project/topic-lawn-care.webp","images/project/topic-soil-compost.webp","images/project/topic-design.webp","images/project/topic-maintenance.webp","images/project/topic-general-garden.webp","images/project/topic-property-sale.webp","images/project/topic-hedges-pruning.webp","images/project/topic-wildlife.webp","images/project/topic-patio.webp","images/project/topic-summer.webp","images/project/topic-autumn.webp","images/project/topic-weeds-pests.webp","images/project/topic-winter.webp","images/project/service-soft-landscaping.webp","images/project/topic-containers.webp","images/project/topic-rental.webp","images/project/topic-drainage.webp","images/project/topic-cost-pricing.webp","images/project/topic-fencing.webp","images/project/garden-tools-still-life.webp","images/project/premium-garden-method.webp","images/project/service-pressure-washing.webp","images/maps/cgm-coverage-basemap.webp","images/project/portfolio-clearance.webp","images/project/portfolio-fencing.webp","images/project/portfolio-hardstanding.webp","images/project/portfolio-maintenance.webp","images/project/portfolio-pressure-washing.webp","images/project/portfolio-tidy-up.webp","images/project/service-garden-design.webp","images/project/topic-spring.webp","images/project/topic-storm-damage.webp"]
mapping={p:p.removeprefix('images/') for p in missing}
for old,new in mapping.items():
    assert not Path(old).exists() and Path(new).is_file(), (old,new)
paths=[Path(x) for x in subprocess.check_output(['git','ls-files'],text=True).splitlines() if x.endswith(('.html','.css','.js','.json','.cjs')) and not x.startswith(('_private-data/','cgm-client-portal-dev/','portal/','login/','functions/','db/','booking/','scripts/','data/')) and not x.startswith(('portal','auth-','client-','admin-'))]
changed=[]
for p in paths:
    s=p.read_text(encoding='utf-8')
    out=s
    for old,new in mapping.items(): out=out.replace(prefix+old,prefix+new)
    if out!=s:
        p.write_text(out,encoding='utf-8')
        changed.append(str(p))
p=Path('locations/index.html');s=p.read_text()
for county in ['Oxfordshire','Buckinghamshire','Berkshire','Bedfordshire']:
    old='<div class="loc-text-list__county">\\s*<h3>'+county+'</h3>'
    # Add the anchor directly to the matching county heading.
    s,n=re.subn(r'(<div class="loc-text-list__county">\s*)<h3>'+county+'</h3>',lambda m:m[1]+'<h3 id="county-'+county.lower()+'" style="scroll-margin-top:140px;">'+county+'</h3>',s)
    assert n==1,county
p.write_text(s)
p=Path('guides/index.html');s=p.read_text()
for title,id_ in [('Lawn Care Guides','lawn-care-guides'),('Garden Design Plans','design-plans')]:
    old='<h3 class="guide-cat-card__title">'+title+'</h3>'
    assert s.count(old)==1
    s=s.replace(old,'<h3 class="guide-cat-card__title" id="'+id_+'" style="scroll-margin-top:140px;">'+title+'</h3>')
p.write_text(s)
p=Path('PRE_LAUNCH_ACTIONS.md');s=p.read_text()
s+='\n## Mandatory domain-switch gate (9 December 2026)\n\nBefore switching the www production domain, review these two explicitly deferred items with the owner.\n\n- Exclude the legacy portal source archive, database/schema files and other non-public deployment artefacts from the public output. The preview audit confirmed the archive and schema were HTTP 200 on GitHub Pages; a custom domain alone does not remove access. Check repository history/access separately if sensitive information is found, and rotate any exposed credentials. Verify public requests return 404/403 after exclusions, without breaking the portal.\n- Complete real quote submission tests on the production domain with owner-approved test data: iPhone Safari/WebKit, Android Chrome and desktop; service selection, required fields, Turnstile, photo uploads, delivery/storage and success/error states. The preview synthetic test timed out at service selection in both Chromium and WebKit; no live delivery was tested. Confirm existing production protection and mail delivery before DNS cutover, and repeat after. Do not disable verification.\n'
p.write_text(s)
print('V0_REPAIRS',json.dumps({'changed_resource_files':len(changed),'mapping':len(mapping),'section_anchors':6,'files':changed}))

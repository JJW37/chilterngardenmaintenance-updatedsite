const fs=require('node:fs'), crypto=require('node:crypto'), cp=require('node:child_process');
const dir='images/project/management-collection/', file=dir+'collection.json', m=JSON.parse(fs.readFileSync(file,'utf8'));
if(m.schemaVersion!==1||m.projects.length!==10||m.assets.length!==80)throw Error('Unexpected collection');
for(const a of m.assets){if(!/^[a-z0-9-]+\.(webp|mp4)$/.test(a.name))throw Error('Invalid filename');const b=fs.readFileSync(dir+a.name);if(b.length!==a.bytes||crypto.createHash('sha256').update(b).digest('hex')!==a.sha256)throw Error('Asset verification failed: '+a.name);}
const p='data/portfolio-projects.json', data=JSON.parse(fs.readFileSync(p,'utf8'));
const ids=new Set(m.projects.map(x=>x.id));if(ids.size!==10)throw Error('Duplicate IDs');
for(const cat of m.additionalCategories)if(!data.categories.some(x=>x[0]===cat[0]))data.categories.push(cat);
data.projects=data.projects.filter(x=>!ids.has(x.id)).map(x=>({...x,featured:false})).concat(m.projects);
fs.writeFileSync(p,JSON.stringify(data,null,2)+'\n');
cp.execFileSync(process.execPath,['scripts/build-portfolio.cjs'],{stdio:'inherit'});
console.log('Verified 80 media assets; generated '+data.projects.length+' portfolio records.');

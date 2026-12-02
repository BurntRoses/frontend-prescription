import tasks from '../vendor/templates/shadcn-tasks/manifest.json';
import dashboard from '../vendor/templates/shadcn-dashboard/manifest.json';
import mantine from '../vendor/templates/mantine-presets/provenance.json';
import material from '../vendor/templates/material-presets/provenance.json';
import editorial from '../vendor/templates/expanded-presets/source.json';

type Record = {owner:string; kind:'file'|'license'|'revision'; label:string; url:string; local?:string};
type Origin = {repository:string; commit:string};
const entries:Record[]=[];
function add(owner:string,origin:Origin,label:string,original:string,local:string,kind:'file'|'license'='file') {
  entries.push({owner,kind,label,url:`${origin.repository}/blob/${origin.commit}/${original}`,local});
}
for(const [owner,origin] of [['shadcn',tasks],['mantine',mantine],['mui',material]] as const){
  entries.push({owner,kind:'revision',label:'页面源码 '+origin.commit.slice(0,9),url:`${origin.repository}/tree/${origin.commit}`});
}
for(const file of tasks.files)add('shadcn',tasks,file.upstreamPath,file.upstreamPath,file.original);
for(const file of dashboard.files)add('shadcn',dashboard.upstream,file.upstream,file.upstream,file.original);
add('shadcn',tasks,'页面模板 · MIT','LICENSE.md','src/vendor/templates/shadcn-tasks/'+tasks.license.file,'license');
for(const block of mantine.blocks){
  for(const file of block.originals){
    const path=file.path.replace(/^originals\//,'').replace(/\.source$/,'');
    add('mantine',mantine,path,path,'src/vendor/templates/mantine-presets/'+file.path);
  }
}
add('mantine',mantine,'Mantine UI 页面区块 · '+mantine.license.spdx,mantine.license.file,'src/vendor/templates/mantine-presets/'+mantine.license.file,'license');
for(const file of [...material.sourceMapping,...material.archivedOnly])add('mui',material,file.originalPath,file.originalPath,file.archivedPath);
for(const file of editorial.originals){
  // The shared theme and its license are already indexed from the same Material UI commit above.
  if(!file.includes('/original/'))continue;
  const path=material.originalRoot+'/'+file.replace('/original/','/').replace(/\.source$/,'');
  add('mui',editorial,path,path,'src/vendor/templates/expanded-presets/'+file);
}
add('mui',material,'Material UI 页面模板 · '+material.license,'LICENSE',material.licenseFile,'license');
entries.push({owner:'mui',kind:'license',label:'编辑期刊摄影 · Unsplash License',url:'https://unsplash.com/license'});
export const templateSourceFiles=entries;

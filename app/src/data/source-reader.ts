import type { SourceFile } from './source-directory';

const localFiles=import.meta.glob<string>([
  '../vendor/{frameworks,curated,runtime,foundations,design-guides,charts,tables,icons,spatial,art-directions}/**/*',
  '../vendor/{optical/paper,optics/sohum,templates/shadcn-shared}/**/*',
  '../vendor/templates/{shadcn-tasks,shadcn-dashboard,material-presets,mantine-presets,expanded-presets}/**/*.source',
  '../vendor/templates/*/LICENSE*', '../vendor/site-presets/*/LICENSE',
  '!../vendor/**/assets/**', '!../vendor/**/provenance.json', '!../vendor/**/sources.json',
], {query:'?raw',import:'default'});
const siteArchives=import.meta.glob<string>('../vendor/site-presets/*/project.b64',{query:'?archive',import:'default'});

export async function readSourceFile(file:SourceFile):Promise<string> {
  const key=file.local;
  if(key?.startsWith('vault:') || key?.startsWith('vault-license:')){
    const {default:vault}=await import('./source-vault.json');
    const [section,id]=key.split(':');
    const entries:Record<string,string>=section==='vault'?vault.sources:vault.licenses;
    if(entries[id])return entries[id];
  } else if(key?.startsWith('package:')) {
    const {default:notices}=await import('./notices.json');
    const notice=notices.find(entry=>entry.name===key.slice(8));
    if(notice?.text && !/^License source:/i.test(notice.text))return notice.text;
  } else if(key?.startsWith('website:')) {
    const [,id,path]=key.split(':');
    const load=siteArchives[`../vendor/site-presets/${id}/project.b64`];
    if(load){
      const {strFromU8,unzipSync}=await import('fflate');
      const response=await fetch(await load());
      if(!response.ok)throw new Error('网站源码载入失败');
      const original='upstream-originals/'+path+'.source';
      const files=unzipSync(new Uint8Array(await response.arrayBuffer()),{filter:entry=>entry.name===original||entry.name===path});
      const content=files[original]??files[path];
      if(content)return strFromU8(content);
    }
  } else if(key?.startsWith('src/vendor/')){
    const load=localFiles['../'+key.slice(4)];
    if(load)return load();
  }
  throw new Error('这份文件的本地副本未能载入。');
}

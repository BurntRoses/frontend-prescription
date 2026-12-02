import {readFile} from 'node:fs/promises';
import {basename,dirname} from 'node:path';
import type {Plugin} from 'vite';
/** Archive bytes are assets, never multi-megabyte JavaScript string modules. */
export function websiteArchives(inline=false):Plugin{return {
 name:'binary-website-archives',
 async load(id){
  if(!id.endsWith('.b64?archive'))return;
  const path=id.slice(0,-8),bytes=Buffer.from(await readFile(path,'utf8'),'base64');
  if(inline)return 'export default '+JSON.stringify('data:application/zip;base64,'+bytes.toString('base64'))+';';
  const reference=this.emitFile({type:'asset',name:basename(dirname(path))+'-'+basename(path,'.b64')+'.zip',source:bytes});
  return 'export default import.meta.ROLLUP_FILE_URL_'+reference+';';
 },
};}

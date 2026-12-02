import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';

const photoPattern=/https:\/\/images\.unsplash\.com\/[^\s"'<>`\\)]+/g;
const keyFor=value=>new URL(value.replaceAll('&amp;','&').replaceAll('&#x26;','&')).pathname;
export async function collectWebsiteMedia(root,paths){
 const groups=new Map();
 for(const path of paths){
  if(!/\.(?:astro|html|md|mdx|ts|js|yaml|yml|css)$/.test(path))continue;
  const text=await readFile(path,'utf8');
  for(const raw of text.match(photoPattern)??[]){const key=keyFor(raw);const entry=groups.get(key)??{key,originalUrls:new Set()};entry.originalUrls.add(raw.replaceAll('&amp;','&').replaceAll('&#x26;','&'));groups.set(key,entry)}
 }
 const directory=resolve(root,'work/site-presets/media-cache');await mkdir(directory,{recursive:true});
 const results=[];const entries=[...groups.values()];
 const worker=async()=>{while(entries.length){const entry=entries.shift();const filename=createHash('sha256').update(entry.key).digest('hex').slice(0,20)+'.jpg';const path=resolve(directory,filename);let bytes;
  try{bytes=await readFile(path)}catch{const response=await fetch('https://images.unsplash.com'+entry.key+'?fm=jpg&fit=max&w=1400&q=80');if(!response.ok)throw new Error('Unsplash '+response.status+' '+entry.key);bytes=Buffer.from(await response.arrayBuffer());await writeFile(path,bytes)}
  results.push({key:entry.key,filename,bytes,originalUrls:[...entry.originalUrls],license:'Unsplash License',licenseUrl:'https://unsplash.com/license',sha256:createHash('sha256').update(bytes).digest('hex')});
 }};await Promise.all(Array.from({length:4},worker));return results.sort((a,b)=>a.key.localeCompare(b.key));
}
export function replaceWebsiteMedia(text,media,target){
 const lookup=new Map(media.map(entry=>[entry.key,entry]));
 return text.replace(photoPattern,raw=>{const entry=lookup.get(keyFor(raw));return entry?target(entry):raw});
}
export const websiteMediaNotice=media=>'# 图片许可\n\n本地图片取自上游示例使用的标准 Unsplash 照片。\n\n许可：https://unsplash.com/license\n\n允许下载、复制、修改和商业使用。Unsplash+ 付费图片未纳入。\n\n'+media.map(entry=>'- '+entry.filename+' · https://images.unsplash.com'+entry.key+'\n  SHA-256: '+entry.sha256).join('\n')+'\n';

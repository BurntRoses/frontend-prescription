import {decompress,strFromU8} from 'fflate';
import type {RecipeV2} from './catalog';
import {captureTemplateState,templateStateScript} from './template-state';
const bundles=import.meta.glob('../generated/template-previews/*.html.gz',{query:'?url',import:'default',eager:true}) as Record<string,string>;
/** Each standalone document contains its selected renderer, not the resource workbench. */
export async function standaloneTemplate(recipe:RecipeV2){
 const id=recipe.systemPresetId??(recipe.artDirection?'art':recipe.website?.presetId??recipe.visual.styleId??'upstream-tasks');
 const url=bundles['../generated/template-previews/'+id+'.html.gz'];
 if(!url)throw new Error('页面 HTML 尚未生成，请先构建项目');
 const response=await fetch(url);if(!response.ok)throw new Error('页面 HTML 加载失败');
 const compressed=new Uint8Array(await response.arrayBuffer());
 // HTTP servers may decode Content-Encoding:gzip; data URLs retain compressed bytes.
 const html=compressed[0]===0x1f&&compressed[1]===0x8b
  ?await new Promise<string>((resolve,reject)=>decompress(compressed,(error,bytes)=>error?reject(error):resolve(strFromU8(bytes))))
  :strFromU8(compressed);
 let archive='';
 if(recipe.website){
  const {embeddedWebsiteArchive}=await import('./embedded-website');
  const response=await fetch(await embeddedWebsiteArchive(recipe.website.presetId));
  if(!response.ok)throw new Error('网站资源加载失败');
  const bytes=new Uint8Array(await response.arrayBuffer());
  const encoded=typeof (bytes as Uint8Array&{toBase64?:()=>string}).toBase64==='function'?(bytes as Uint8Array&{toBase64:()=>string}).toBase64():(()=>{let text='';for(let i=0;i<bytes.length;i+=0x8000)text+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(text);})();
  archive='window.__FRONTEND_ARCHIVE__='+JSON.stringify('data:application/zip;base64,'+encoded)+';';
 }
 const seed=JSON.stringify(recipe).replace(/</g,'\\u003c');
 return html.replace('</head>','<script data-prescription-seed>window.__FRONTEND_RECIPE__='+seed+';'+archive+templateStateScript(captureTemplateState(recipe))+'</script></head>');
}

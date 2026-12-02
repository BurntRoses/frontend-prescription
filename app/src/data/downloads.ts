import type {RecipeV2} from './catalog';
import type {WebsiteSettings} from './website-presets';
export async function downloadWebsite(settings:WebsiteSettings){
 const {createWebsiteProject}=await import('./website-project');
 const zip=await createWebsiteProject(settings);
 downloadFile(settings.presetId+'-'+settings.variantId+'-website.zip',zip.slice().buffer as ArrayBuffer,'application/zip');
}
export function downloadFile(name:string,content:BlobPart,type='application/json;charset=utf-8'){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
/** Ship the program and its seed. Open panels and edited DOM belong to the current window. */
export async function portableDocument(seed: Record<string, unknown>, title: string) {
 let source = document;
 if (location.protocol !== 'file:') {
  const response = await fetch(new URL('portable.html', location.href));
  if (!response.ok) throw new Error('便携页面尚未生成');
  source = new DOMParser().parseFromString(await response.text(), 'text/html');
 }
 const page = document.implementation.createHTMLDocument(title);
 page.documentElement.lang = source.documentElement.lang || 'zh-CN';
 page.head.replaceWith(page.importNode(source.head, true));
 page.title = title;
 page.head.querySelectorAll('script[data-prescription-seed]').forEach(script => script.remove());
 const config = page.createElement('script');
 config.dataset.prescriptionSeed = '';
 config.textContent = 'Object.assign(window,' + JSON.stringify(seed).replace(/</g,'\\u003c') + ');';
 page.head.prepend(config);
 const root = page.createElement('div');
 root.id = 'root';
 page.body.append(root);
 for (const entry of source.body.querySelectorAll(':scope > script[type="module"]')) {
  page.body.append(page.importNode(entry, true));
 }
 return '<!doctype html>\n' + page.documentElement.outerHTML;
}
export async function exportProject(recipe:RecipeV2,mode:'scene'|'preset'='scene'){return (await import('./export')).exportProject(recipe,mode);}
export async function exportPortable(recipe:RecipeV2){return (await import('./export')).exportPortable(recipe);}

export async function exportGallery(recipe:RecipeV2){return (await import('./export')).exportPortable(recipe,false);}

/** Keep the clipboard request in the click gesture while export data loads. */
export function copyRecipe(recipe:RecipeV2){
 const text=import('./recipe-serialization').then(({createRecipeJson})=>createRecipeJson(recipe));
 if(typeof ClipboardItem!=='undefined'&&navigator.clipboard.write){
  return navigator.clipboard.write([new ClipboardItem({'text/plain':text.then(value=>new Blob([value],{type:'text/plain'}))})]);
 }
 return text.then(value=>navigator.clipboard.writeText(value));
}

import {strFromU8} from 'fflate';
import {readArchive} from './archive';

const archives=import.meta.glob('../vendor/site-presets/*/preview.b64',{query:'?archive',import:'default'}) as Record<string,()=>Promise<string>>;
const virtualOrigin='https://prescription.local';
const mime:Record<string,string>={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',ico:'image/x-icon',ttf:'font/ttf',woff:'font/woff',woff2:'font/woff2',wasm:'application/wasm',pagefind:'application/wasm',pf_meta:'application/octet-stream',pf_index:'application/octet-stream',pf_fragment:'application/octet-stream'};
const mediaType=(path:string)=>mime[path.split('.').pop()??'']??'application/octet-stream';
const escapeScript=(text:string)=>text.replace(/<\/script/gi,'<\\/script');

export type EmbeddedWebsite={document:(route:string,token:string)=>string;release:()=>void;hasRoute:(route:string)=>boolean};
export async function embeddedWebsiteArchive(id:string){
 const load=archives['../vendor/site-presets/'+id+'/preview.b64'];
 if(!load)throw new Error('网站预览尚未生成');
 return load();
}

/** Actual upstream pages and module graph are loaded from the same portable archive. */
export async function loadEmbeddedWebsite(id:string):Promise<EmbeddedWebsite>{
 const response=await fetch(await embeddedWebsiteArchive(id));
 if(!response.ok)throw new Error('网站预览加载失败');
 const files=await readArchive(new Uint8Array(await response.arrayBuffer()));
 const base=virtualOrigin+'/site-previews/'+id+'/';
 const urls:Record<string,string>={};
 const created:string[]=[];
 const urlFor=(name:string,content:BlobPart,type=mediaType(name))=>{
  const url=URL.createObjectURL(new Blob([content],{type}));created.push(url);urls[new URL(name,base).href]=url;return url;
 };
 const absolute=(value:string,path:string)=>value.startsWith('/')&&!value.startsWith('/site-previews/')?new URL(value.slice(1),base).href:new URL(value,new URL(path,base)).href;
 // First create binary URLs, then styles and modules. Module specifiers use a complete import map,
 // allowing circular module graphs without synthesizing a different implementation.
 for(const [name,content]of Object.entries(files))if(!/\.(?:html|css|js)$/.test(name))urlFor(name,content.slice().buffer as ArrayBuffer);
 for(const [name,bytes]of Object.entries(files))if(name.endsWith('.css')){
  const css=strFromU8(bytes).replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g,(_whole,quote,value:string)=>{
   if(value.startsWith('data:')||value.startsWith('#'))return `url(${quote}${value}${quote})`;
   return `url(${JSON.stringify(urls[absolute(value,name)]??'data:,')})`;
  });urlFor(name,css);
 }
 for(const [name,bytes]of Object.entries(files))if(name.endsWith('.js')){
  const sourceUrl=new URL(name,base).href;
  let source=strFromU8(bytes)
   .replaceAll('/site-previews/'+id,base.slice(0,-1))
   .replace(/import\.meta\.url/g,JSON.stringify(sourceUrl))
   .replace(/((?:from|import)\s*(?:\(\s*)?)(['"`])([^'"`]+)\2/g,(whole,prefix,quote,value:string)=>/^(?:\.\.?\/|\/)/.test(value)?prefix+quote+absolute(value,name)+quote:whole);
  if(name.endsWith('pagefind-worker.js'))source=workerBootstrap(files,base)+'\n'+source;
  urlFor(name,source);
 }
 const imports={imports:Object.fromEntries(Object.entries(urls).filter(([name])=>name.endsWith('.js')))};
 const localPath=(route:string)=>{
  const pathname=new URL(route,base).pathname.replace('/site-previews/'+id+'/','');
  const clean=decodeURIComponent(pathname).replace(/^\//,'');
  return [clean,clean.replace(/\/$/,'')+'/index.html',clean+'.html','index.html'].find(path=>files[path]&&path.endsWith('.html'))!;
 };
 const hasRoute=(route:string)=>{
  const pathname=new URL(route,base).pathname;
  if(!pathname.startsWith('/site-previews/'+id+'/'))return false;
  const clean=decodeURIComponent(pathname.slice(('/site-previews/'+id+'/').length));
  return [clean,clean.replace(/\/$/,'')+'/index.html',clean+'.html',clean===''?'index.html':''].some(path=>!!files[path]);
 };
 return {
  hasRoute,
  release:()=>created.forEach(url=>URL.revokeObjectURL(url)),
  document(route,token){
   const path=localPath(route),pageUrl=new URL(route.replace(/^\//,''),base).href;
   const doc=new DOMParser().parseFromString(strFromU8(files[path]),'text/html');
   doc.documentElement.dataset.embeddedRoute=path;
   doc.querySelectorAll('base,link[rel="modulepreload"],script[src*="ClientRouter"],iframe,lite-youtube').forEach(node=>node.remove());
   doc.querySelectorAll('script[src]').forEach(node=>{const script=node as HTMLScriptElement;const href=absolute(script.getAttribute('src')!,path);if(urls[href])script.src=urls[href];else script.remove();});
   doc.querySelectorAll('link[href]').forEach(node=>{const link=node as HTMLLinkElement;const href=absolute(link.getAttribute('href')!,path);if(urls[href])link.href=urls[href];else if(link.rel!=='canonical')link.remove();});
   doc.querySelectorAll('[src],[poster]').forEach(node=>{
    for(const attr of ['src','poster']){const value=node.getAttribute(attr);if(!value||value.startsWith('blob:')||value.startsWith('data:'))continue;const url=urls[absolute(value,path)];if(url)node.setAttribute(attr,url);else if(node.tagName==='IMG')node.remove();}
   });
   doc.querySelectorAll('[srcset]').forEach(node=>node.removeAttribute('srcset'));
   doc.querySelectorAll('style').forEach(node=>{node.textContent=(node.textContent??'').replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g,(whole,_quote,url:string)=>url.startsWith('data:')||url.startsWith('#')?whole:`url(${JSON.stringify(urls[absolute(url,path)]??'data:,')})`);});
   doc.querySelectorAll('[style]').forEach(node=>{const value=node.getAttribute('style')!;node.setAttribute('style',value.replace(/url\((['"]?)([^)'"\s]+)\1\)/g,(_whole,_quote,url:string)=>`url(${JSON.stringify(urls[absolute(url,path)]??'data:,')})`));});
   doc.querySelectorAll('[data-bundle-path]').forEach(node=>node.setAttribute('data-bundle-path',base+'pagefind/'));
   doc.querySelectorAll('script:not([src])').forEach(node=>{node.textContent=node.textContent?.replaceAll('/site-previews/'+id,base.slice(0,-1))??'';});
   const baseElement=doc.createElement('base');baseElement.href=pageUrl;
   const importmap=doc.createElement('script');importmap.type='importmap';importmap.textContent=JSON.stringify(imports);
   const bootstrap=doc.createElement('script');bootstrap.textContent=escapeScript(frameBootstrap(urls,base,pageUrl,token,Object.keys(files).filter(name=>name.endsWith('.html'))));
   doc.head.prepend(baseElement,importmap,bootstrap);
   return '<!doctype html>\n'+doc.documentElement.outerHTML;
  },
 };
}

function workerBootstrap(files:Record<string,Uint8Array>,base:string){
 const resources:Record<string,{data:string;type:string}>={};
 for(const [name,bytes]of Object.entries(files))if(name.startsWith('pagefind/')&&!/\.(?:js|css|html)$/.test(name)){
  let binary='';for(let offset=0;offset<bytes.length;offset+=0x8000)binary+=String.fromCharCode(...bytes.subarray(offset,offset+0x8000));
  resources[new URL(name,base).href]={data:btoa(binary),type:mediaType(name)};
 }
 // Opaque file:// origins cannot fetch parent-created blob URLs from a Worker.
 // Answer the upstream worker's native requests directly from the archived bytes.
 return `const __files=${JSON.stringify(resources)},__base=${JSON.stringify(base)};self.fetch=(input,options)=>{const value=typeof input==='string'?input:input.url??input.href;const key=new URL(value,__base);key.search='';key.hash='';const local=__files[key.href];return local?Promise.resolve(new Response(Uint8Array.from(atob(local.data),character=>character.charCodeAt(0)),{headers:{'Content-Type':local.type}})):Promise.reject(new Error('资源未收录'));};`;
}

function frameBootstrap(urls:Record<string,string>,base:string,page:string,token:string,pages:string[]){
 return `(()=>{
 const assets=${JSON.stringify(urls)},base=${JSON.stringify(base)},page=${JSON.stringify(page)},token=${JSON.stringify(token)},pages=${JSON.stringify(pages)};
 const resolve=value=>{try{const url=new URL(value,page);url.search='';url.hash='';return assets[url.href]}catch{return undefined}};
 const originalFetch=fetch.bind(window);window.fetch=(input,options)=>{const value=typeof input==='string'?input:input.url??input.href;const local=resolve(value);if(local)return originalFetch(local,options);if(String(value).startsWith('blob:')||String(value).startsWith('data:'))return originalFetch(input,options);return Promise.reject(new Error('资源未收录'));};
 const originalWorker=window.Worker;window.Worker=class extends originalWorker{constructor(url,options){super(resolve(String(url))??url,options)}};
 for(const [Constructor,property]of [[HTMLLinkElement,'href'],[HTMLScriptElement,'src']]){const descriptor=Object.getOwnPropertyDescriptor(Constructor.prototype,property);if(descriptor?.set)Object.defineProperty(Constructor.prototype,property,{...descriptor,set(value){descriptor.set.call(this,resolve(value)??value)}});}
 const originalSetAttribute=Element.prototype.setAttribute;Element.prototype.setAttribute=function(name,value){return originalSetAttribute.call(this,name,['href','src'].includes(name)&&this.tagName!=='A'?(resolve(value)??value):value)};
 const originalPush=history.pushState.bind(history),originalReplace=history.replaceState.bind(history);
 history.pushState=(state,title,url)=>{try{originalPush(state,title,url)}catch{}};history.replaceState=(state,title,url)=>{try{originalReplace(state,title,url)}catch{}};
 document.addEventListener('click',event=>{
  const anchor=event.target?.closest?.('a[href]');if(!anchor)return;const href=anchor.getAttribute('href');if(!href||href.startsWith('#'))return;
  let target;try{target=new URL(href,page)}catch{return};
  event.preventDefault();event.stopImmediatePropagation();
  const baseUrl=new URL(base);
  if(target.origin===baseUrl.origin){
   if(target.pathname===baseUrl.pathname.slice(0,-1))target=new URL(base+target.search+target.hash);
   else if(!target.pathname.startsWith(baseUrl.pathname))target=new URL(target.pathname.slice(1)+target.search+target.hash,base);
  }
  if(!target.href.startsWith(base)){
   if(target.protocol==='https:'||target.protocol==='http:'){
    if(target.hostname==='github.com')parent.postMessage({type:'prescription:website:download',token},'*');
    else window.open(target.href,'_blank','noopener,noreferrer');
   }return;
  }
  if(target.hash&&target.pathname===new URL(page).pathname){document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return;}
  const asset=resolve(target.href);if(asset){window.open(asset,'_blank','noopener');return;}
  const path=decodeURIComponent(target.pathname.slice(new URL(base).pathname.length));
  if([path,path.replace(/\\/$/,'')+'/index.html',path+'.html',path===''?'index.html':''].some(name=>pages.includes(name)))parent.postMessage({type:'prescription:website:navigate',token,route:target.href.slice(base.length)},'*');
 },true);
 document.addEventListener('submit',event=>{if(event.target instanceof HTMLFormElement&&event.target.hasAttribute('action'))event.preventDefault()},true);
 document.addEventListener('DOMContentLoaded',()=>{document.dispatchEvent(new Event('astro:page-load'));parent.postMessage({type:'prescription:website:ready',token},'*');const hash=new URL(page).hash;if(hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView())},{once:true});
})();`;
}

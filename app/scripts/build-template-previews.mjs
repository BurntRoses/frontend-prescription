import {build} from 'vite';
import react from '@vitejs/plugin-react';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {websiteArchives} from './website-archives.ts';

const root=resolve(import.meta.dirname,'..'),out=resolve(root,'src/generated/template-previews');
await mkdir(out,{recursive:true});
const notices=JSON.parse(await readFile(resolve(root,'src/data/notices.json'),'utf8'));
const absolute=path=>JSON.stringify(resolve(root,path));
const apps={
 'upstream-tasks':'shadcn/tasks/page', 'upstream-dashboard':'shadcn/dashboard/page',
 'mantine-team':'mantine-presets/TeamPreset', 'mantine-contact':'mantine-presets/ContactPreset',
 'material-checkout':'material-presets/CheckoutPreset', 'material-signin':'material-presets/SignInPreset',
 'material-editorial':'expanded-presets/BlogPreset', 'material-marketing':'expanded-presets/MarketingPreset',
};
const base=`import ${absolute('src/data/focus-policy.ts')};import {initialRecipe} from ${absolute('src/data/catalog.ts')};`;
for(const id of [...Object.keys(apps),'liquid-glass-system','art','astrowind','astro-paper','starlight'].filter(id=>process.argv.length===2||process.argv.slice(2).includes(id))){
 const site=['astrowind','astro-paper','starlight'].includes(id);
 const fallback=`{...initialRecipe,visual:{...initialRecipe.visual,styleId:${JSON.stringify(apps[id]?id:'upstream-tasks')}},${id==='art'?"artDirection:{id:'swiss'},":''}}`;
 const recipe=`const recipe=window.__FRONTEND_RECIPE__??${fallback};`;
 const entry=site?`${base}${recipe}
 import {loadEmbeddedWebsite} from ${absolute('src/data/embedded-website.ts')};
 import {syncWebsitePreview} from ${absolute('src/data/website-preview.ts')};
 import {websitePresetFor,defaultWebsiteSettings} from ${absolute('src/data/website-presets.ts')};
 const settings=recipe.website??defaultWebsiteSettings(websitePresetFor(${JSON.stringify(id)})),preset=websitePresetFor(settings.presetId),token=crypto.randomUUID();
 const frame=document.createElement('iframe');frame.title=settings.name;frame.style='display:block;width:100%;height:100vh;border:0';document.getElementById('root').append(frame);
 loadEmbeddedWebsite(${JSON.stringify(id)}).then(site=>{
 const show=route=>frame.srcdoc=site.document(route,token);show(preset.variants.find(v=>v.id===settings.variantId)?.route??'/');
 frame.addEventListener('load',()=>{syncWebsitePreview(frame,settings);frame.contentDocument?.querySelectorAll('a[href*="github.com"]').forEach(link=>link.remove());});
 window.addEventListener('message',event=>{if(event.source!==frame.contentWindow||event.data?.token!==token)return;if(event.data.type==='prescription:website:navigate'&&site.hasRoute(event.data.route))show(event.data.route);});
 });`:
 `${base}import {createRoot} from 'react-dom/client';${recipe}
 ${id==='liquid-glass-system'?`import GlassSpecimen from ${absolute('src/components/materials/GlassSpecimen.tsx')};import {glassEnvironment} from ${absolute('src/data/glass-settings.ts')};const selected=recipe.components?.find(c=>c.id==='rdev-glass/refraction-engine');createRoot(document.getElementById('root')).render(<GlassSpecimen variant={selected?.variant??'system'} reduced={recipe.motion.reducedMotion} parameters={{...selected?.parameters,...glassEnvironment(recipe)}}/>);`:
 id==='art'?`import {ArtDirectionCanvas} from ${absolute('src/components/art/ArtDirectionCanvas.tsx')};createRoot(document.getElementById('root')).render(<ArtDirectionCanvas recipe={recipe}/>);`:
 `import {PresetExperience} from ${absolute('src/components/presets/PresetExperience.tsx')};${id.startsWith('upstream-')?`import ${absolute('src/styles/upstream-shadcn.css')};`:''}createRoot(document.getElementById('root')).render(<PresetExperience recipe={recipe}/>);`}`;
 const result=await build({root,configFile:false,logLevel:'error',define:{'process.env.NODE_ENV':JSON.stringify('production')},plugins:[react(),websiteArchives(true),{
  name:'selected-template-only',resolveId(source){if(source==='virtual:template-entry'||source.endsWith('/virtual:template-entry'))return '\0template-entry.tsx';},
  async load(path){
   if(path==='\0template-entry.tsx')return entry;
   if(apps[id]&&path.endsWith('/presets/PresetRenderers.tsx'))return `import {lazy} from 'react';export const presetRenderers={${JSON.stringify(id)}:lazy(()=>import(${absolute('src/components/upstream/'+apps[id]+'.tsx')}))};`;
   if(site&&path.endsWith('/data/embedded-website.ts')){
    const source=await readFile(path,'utf8');
    return source.replace(/const archives=import\.meta\.glob[^\n]+/,`const archives={'../vendor/site-presets/${id}/preview.b64':()=>Promise.resolve(window.__FRONTEND_ARCHIVE__)};`);
   }
  },
 }],build:{write:false,emptyOutDir:false,assetsInlineLimit:Number.MAX_SAFE_INTEGER,cssCodeSplit:false,lib:{entry:'virtual:template-entry',name:'FrontendTemplate',formats:['iife']},rolldownOptions:{output:{codeSplitting:false}}}});
 const output=(Array.isArray(result)?result[0]:result).output;
 const code=output.filter(item=>item.type==='chunk').map(item=>item.code).join('\n');
 const css=output.filter(item=>item.type==='asset'&&item.fileName.endsWith('.css')).map(item=>item.source).join('\n');
 const packages=new Set(output.filter(item=>item.type==='chunk').flatMap(item=>Object.keys(item.modules)).filter(path=>path.includes('/node_modules/')).map(path=>{const name=path.slice(path.lastIndexOf('/node_modules/')+14);return name.startsWith('@')?name.split('/').slice(0,2).join('/'):name.split('/')[0];}));
 const attribution=JSON.stringify(notices.filter(notice=>packages.has(notice.name))).replace(/</g,'\\u003c');
 const sourceNotices=id==='liquid-glass-system'?JSON.stringify({appleLicense:await readFile(resolve(root,'src/vendor/optics/apple-landmarks/LICENSE.txt'),'utf8'),opticsLicense:await readFile(resolve(root,'src/vendor/optics/sohum/LICENSE'),'utf8'),interactionLicense:await readFile(resolve(root,'src/vendor/optics/oxysh/LICENSE'),'utf8'),photographs:JSON.parse(await readFile(resolve(root,'src/vendor/optics/apple-landmarks/media.json'),'utf8'))}).replace(/</g,'\\u003c'):'';
 const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>页面预览</title><style>html,body,#root{margin:0;min-height:100%;width:100%}*{box-sizing:border-box}button,input,textarea{font:inherit}'+(id==='liquid-glass-system'?'.liquid-glass-system{height:100dvh!important}':'')+css.replace(/<\/style/gi,'<\\/style')+'</style><script type="application/json" id="third-party-notices">'+attribution+'</script>'+(sourceNotices?'<script type="application/json" id="material-source-notices">'+sourceNotices+'</script>':'')+'</head><body><div id="root"></div><script>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
 const bytes=gzipSync(html,{level:9});await writeFile(resolve(out,id+'.html.gz'),bytes);
 console.log('Template '+id+': '+bytes.length+' bytes compressed');
}

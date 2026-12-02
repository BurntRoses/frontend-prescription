import paletteSystemSource from './palette-system.ts?raw';
import {presetCapabilities} from './preset-capabilities';
import {recipeWithButtonStyles} from '../components/atlas/buttons/project';
import {normalizeSourcePath as normalize,dependencyPackage,sourceImports,resolveSourceModule} from './source-modules';
import { withCuratedSources } from './curated-export';
import { foundationArtifactFiles } from './foundation-export';
import { withSelectedComponents } from './component-export';
import { fonts, libraries, palettes, type RecipeV2 } from './catalog';
import { applicationPresetFor } from './application-presets';
import { styleEntries } from './registry';
import { blueprintFor } from './preset-blueprints';
import { presetOriginFor } from './preset-origins';
import { createImplementationPrompt, createRecipeJson } from './recipe-serialization';
import notices from './notices.json';
import manifestRaw from '../../package.json?raw';
import catalogRaw from './catalog.ts?raw';
import gridResolverRaw from './grid-system.ts?raw';
import controlTokensRaw from './control-tokens.ts?raw';
import foundationResolverRaw from './foundations.ts?raw';
import foundationTokenData from './vendor/foundation-tokens.json';
import foundationSourceData from './vendor/foundation-sources.json';
import presetStyles from '../styles/preset-css';
import presetExperience from '../components/presets/PresetExperience.tsx?raw';
import primitives from '../components/presets/PresetPrimitives.tsx?raw';
import storedDraftSource from '../hooks/useStoredDraft.ts?raw';
import storedJsonSource from '../hooks/useStoredJson.ts?raw';
import richEditorSource from '../components/atlas/collections/RichTextEditor.tsx?raw';
import codeEditorSource from '../components/atlas/collections/CodeEditor.tsx?raw';
import editorialStyles from '../styles/editorial-composition.css?raw';
import presetOverrides from '../styles/preset-overrides.css?raw';
import systemColorMode from '../hooks/useSystemColorMode.ts?raw';
import reducedPreferenceSource from '../components/atlas/useReducedPreference.ts?raw';
import observersSource from '../components/atlas/observers.ts?raw';

const manifest=JSON.parse(manifestRaw) as {dependencies:Record<string,string>;devDependencies:Record<string,string>};
const runtime=import.meta.glob('../components/upstream/**/*.{ts,tsx,json,css,svg}',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const originals=import.meta.glob('../vendor/templates/**/*',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const styles=import.meta.glob('../styles/*presets.css',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const runtimeFiles:Record<string,string>={...Object.fromEntries(Object.entries({...runtime,...styles}).map(([path,source])=>[path.replace('../','src/'),source])),
 'src/components/atlas/collections/RichTextEditor.tsx':richEditorSource,
 'src/components/atlas/collections/CodeEditor.tsx':codeEditorSource,
 'src/styles/editorial-composition.css':editorialStyles,
 'src/styles/preset-overrides.css':presetOverrides,
 'src/components/atlas/observers.ts':observersSource,
 'src/components/atlas/useReducedPreference.ts':reducedPreferenceSource,
};

export function presetTemplateFiles(input:RecipeV2):Record<string,string>{
 const id=input.visual.styleId&&applicationPresetFor(input.visual.styleId)?input.visual.styleId:'upstream-tasks';
 const descriptor=applicationPresetFor(id),style=styleEntries.find(item=>item.id===id)!;
 const recipe={...input,website:undefined,visual:{...input.visual,styleId:id}};
 const dependencies=new Set(['react','react-dom','motion',...(descriptor.family==='mantine'?['@mantine/hooks']:descriptor.family==='material'?['@emotion/styled','@emotion/react','@emotion/cache']:[])]);
 const source=presetExperience.replace("import { presetRenderers } from './PresetRenderers';",'import '+descriptor.name+" from '../"+descriptor.file.replace('src/components/','').replace(/\.tsx$/,'')+"';\nconst presetRenderers={"+JSON.stringify(id)+':'+descriptor.name+'};')
  .replace("??presetRenderers['upstream-tasks']",'??'+descriptor.name);
 const types=catalogRaw.slice(catalogRaw.indexOf('export type RecipeV2'),catalogRaw.indexOf('export const foundations'));
 const files:Record<string,string>={
  ...foundationArtifactFiles(recipe),
  'index.html':'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+style.name+'</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  'vite.config.ts':"import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';export default defineConfig({base:'./',plugins:[react()]});",
  'tsconfig.json':JSON.stringify({compilerOptions:{target:'ES2022',lib:['ES2022','DOM','DOM.Iterable'],module:'ESNext',moduleResolution:'Bundler',jsx:'react-jsx',strict:true,skipLibCheck:true,esModuleInterop:true,resolveJsonModule:true,noEmit:true,types:['vite/client']},include:['src']},null,2),
  'src/main.tsx':"import './data/focus-policy';import {createRoot} from 'react-dom/client';import {PresetExperience} from './components/presets/PresetExperience';import type {RecipeV2} from './data/catalog';import recipe from './prescription.json';import './styles/base.css';import './styles/presets.css';createRoot(document.getElementById('root')!).render(<PresetExperience recipe={recipe as RecipeV2}/>);",
  'src/components/presets/PresetExperience.tsx':source,
  'src/components/presets/PresetPrimitives.tsx':primitives,
  'src/hooks/useStoredDraft.ts':storedDraftSource,
  'src/hooks/useStoredJson.ts':storedJsonSource,
  'src/hooks/useSystemColorMode.ts':systemColorMode,
  'src/data/catalog.ts':types+'\nexport const palettes='+JSON.stringify(palettes)+';\nexport const fonts='+JSON.stringify(fonts)+';\n',
  'src/data/palette-system.ts':paletteSystemSource,
  'src/data/foundations.ts':foundationResolverRaw,
  'src/data/control-tokens.ts':controlTokensRaw,
  'src/data/grid-system.ts':gridResolverRaw,
  'src/data/vendor/foundation-tokens.json':JSON.stringify(foundationTokenData),
  'src/data/vendor/foundation-sources.json':JSON.stringify(foundationSourceData),
  'src/data/registry.ts':'export const styleEntries='+JSON.stringify([style])+';',
  'src/prescription.json':JSON.stringify(recipeWithButtonStyles(recipe),null,2),
  'prescription.json':createRecipeJson(recipe,true),
  'CAPABILITIES.json':JSON.stringify(presetCapabilities(recipe),null,2),
  'implementation.md':createImplementationPrompt(recipe,true),
  'src/styles/base.css':'*{box-sizing:border-box}html,body,#root{margin:0;min-height:100%;width:100%}body{overflow-x:hidden}button,input,textarea{font:inherit}',
  'src/styles/presets.css':descriptor.family==='shadcn'?presetStyles:'html,body{margin:0}.upstream-experience{min-height:100vh}.v-compliance{display:flex;justify-content:center;gap:20px;padding:24px;font-size:14px}.v-compliance img{width:20px;height:20px;vertical-align:middle}',
 };
 const visited=new Set<string>();
 const copy=(path:string)=>{
  if(visited.has(path))return;
  visited.add(path);
  const code=files[path]??runtimeFiles[path];
  if(code===undefined)throw new Error('缺少模板依赖：'+path);
  files[path]=code;
  if(path.endsWith('.css'))for(const match of code.matchAll(/url\(\s*['"]?(\.[^'")]+)['"]?\s*\)/g)){const asset=normalize(path.split('/').slice(0,-1).join('/')+'/'+match[1]);if(asset in runtimeFiles)copy(asset);}
  for(const specifier of sourceImports(code,path)){
   if(specifier.startsWith('.')){
    const target=resolveSourceModule(path,specifier,candidate=>candidate in files||candidate in runtimeFiles);
    if(!target)throw new Error('缺少模板依赖：'+path+' → '+specifier);
    copy(target);
   }else dependencies.add(dependencyPackage(specifier));
  }
 };
 copy('src/main.tsx');
 // Shared shadcn manifests describe the complete adopted UI set. Preserve their mapped files.
 if(descriptor.family==='shadcn')for(const path of Object.keys(runtimeFiles)){
  if(path.includes('/shadcn/')&&!path.includes('/shadcn/'+(id==='upstream-tasks'?'dashboard':'tasks')+'/'))copy(path);
 }
 for(const [path,content]of Object.entries(originals))if(descriptor.vendor.some(family=>path.startsWith('../vendor/templates/'+family+'/')))files[path.replace('../vendor/','src/vendor/')]=content;
 const origin=presetOriginFor(id),blueprint=blueprintFor(id);
 const installed=notices.filter(item=>dependencies.has(item.name));
 const dev=['vite','typescript','@vitejs/plugin-react','@types/react','@types/react-dom'];
 files['package.json']=JSON.stringify({name:'frontend-preset-'+id,private:true,version:'3.0.0',type:'module',scripts:{dev:'vite --host 127.0.0.1',build:'tsc --noEmit && vite build',preview:'vite preview'},dependencies:Object.fromEntries([...dependencies].map(name=>[name,notices.find(item=>item.name===name)?.version??manifest.dependencies[name]])),devDependencies:Object.fromEntries(dev.map(name=>[name,manifest.devDependencies[name]]))},null,2);
 files['sources.json']=JSON.stringify({templateOrigin:origin,adopted:blueprint.sources.map(source=>({...source,...libraries.find(library=>library.id===source.id)})),runtime:installed.map(({name,version,repository,license})=>({name,version,repository,license}))},null,2);
 files['THIRD_PARTY_NOTICES.md']=installed.map(item=>'## '+item.name+' '+item.version+'\n\n'+item.license+'\n\n'+item.text).join('\n\n');
 files['README.md']='# '+style.name+'\n\n```sh\npnpm install\npnpm dev\n```\n\n构建：`pnpm build`。设计处方位于 `src/prescription.json`。\n\n## 来源\n\n'+origin.project+' / '+origin.originalPath+'\n\n固定提交：'+origin.commit+'。原稿、许可和修改记录位于 `src/vendor/templates/`；采用能力见 `sources.json`。\n';
 return withCuratedSources(recipe,withSelectedComponents(recipe,files));
}

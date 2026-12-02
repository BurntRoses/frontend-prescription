import {fonts,palettes,type RecipeV2} from './catalog';
import {resolveDesignSystem} from './design-system';
import {resolveResourcePlan,resourcePlanDocument} from './resource-framework/resolve';
import {referencesMarkdown} from './reference-sources';
import {normalizeResourcePlan} from './resource-plan-state';
import {systemBackdropModules} from '../components/design-system/SystemBackdropLayers';
import {createDesignRecipePayload,createImplementationPrompt,createPrescriptionDocument} from './recipe-serialization';
import {normalizeSourcePath,sourceImports,resolveSourceModule,dependencyPackage} from './source-modules';
import catalog from './catalog.ts?raw';
import manifest from '../../package.json';
import {downloadFile,portableDocument} from './downloads';
import {createArchive} from './archive';
import opticsLicense from '../vendor/optics/sohum/LICENSE?raw';
import {collectionImages} from './effect-collection-images';
import notices from './notices.json';
import opticalNotice from '../../THIRD_PARTY_OPTICS.md?raw';
const modules=import.meta.glob<string>([
 '../components/design-system/{SharedSample,SystemCanvas,RuleSpecimens,CatalogControls,ButtonMotionSample,EffectStage,EffectMedia,VoiceSpecimen,DesignGrammar,ImmersiveGallery,OrganizationLayout,GrainTexture,Artboard,DirectionArt,SystemPages,SystemEffects,SystemPrimitives,useButtonTimeline,SystemBackdropLayers,LightFieldLayer,SpatialLayer,BehaviorExamples,MediaSequence,AnchoredLayer}.{ts,tsx}',
 '../components/materials/{SpatialSpecimen,spatial/*,glass/{GlassSurface,optical-maps,optics,SceneArtwork,liquid-spring}}.{ts,tsx}',
 '../components/atlas/{OpticalSpecimen,types,observers,useReducedPreference}.{ts,tsx}',
 '../components/studio/{ChoiceGroup.tsx,IconHint.tsx,useControlPortal.ts,usePressFeedback.ts}',
 '../hooks/{useStoredDraft,useStoredJson,useActionFeedback,useFoundationProcess}.ts',
 './{button-motion,foundation-process,design-progression,palette-system,effect-types,effect-presets,effect-preview,effect-collection,effect-runtime,resource-plan-state,design-brief,design-system,foundations,grid-system,control-tokens,copy-library,design-principles,optical-presets,material-controls,glass-settings,spatial-presets}.ts',
 './{resource-framework-meta,design-contract,package-metadata,shader-presets}.json','./vendor/{foundation-tokens,foundation-sources}.json','../vendor/design-guides/sources.json',
 '../styles/{design-system-preview,direction-art,glass-lab,spatial-lab,optical-lab,focus-policy,rule-samples}.css',
],{query:'?raw',import:'default',eager:true});
const attribution=import.meta.glob<string>(['../vendor/foundations/**/LICENSE','../vendor/design-guides/*/LICENSE'],{query:'?raw',import:'default',eager:true});
const frameworkOriginals=import.meta.glob<string>(['../vendor/frameworks/**/*','../vendor/runtime/**/*'],{query:'?raw',import:'default',eager:true});
const sourceFiles={...Object.fromEntries(Object.entries(modules).map(([path,code])=>['src/'+path.replace(/^\.\.\//,'').replace(/^\.\//,'data/'),code])),'src/data/effect-collection-images.ts':'export const collectionImages='+JSON.stringify(collectionImages)+';'} as Record<string,string>;
export function designSystemProjectFiles(recipe:RecipeV2):Record<string,string>{
 const spec=resolveDesignSystem(recipe),plan=resolveResourcePlan(recipe),dependencies=new Set(['react','react-dom']);
 const prescription=createDesignRecipePayload(recipe);
 const referenceDocument=[resourcePlanDocument(recipe),referencesMarkdown(prescription.referenceSources)].filter(Boolean).join('\n\n');
 const effectSources=(prescription.visualEffects??[]).map(({id,name,source})=>({id:source.id,url:source.repository,version:source.version,license:source.license,adoption:name,presetId:id}));
 const activeBackdrops=Object.entries(systemBackdropModules).filter(([id])=>spec.effects.some(effect=>effect.id===id));
 const behavior=plan.frameworks.some(framework=>['media-sequence','anchored-panel'].includes(framework.id));
 const types=catalog.slice(catalog.indexOf('export type RecipeV2'),catalog.indexOf('export const foundations'));
 const files:Record<string,string>={
  'src/data/catalog.ts':"import type {EffectId,EffectConfig} from './effect-types';\nimport type {ButtonRelease} from './button-motion';\n"+types+'\nexport const fonts='+JSON.stringify(fonts)+';\nexport const palettes='+JSON.stringify(palettes)+';\n',
  'src/prescription.json':JSON.stringify(prescription,null,2),
  'prescription.json':JSON.stringify(prescription,null,2),
  'design-system.json':JSON.stringify(spec,null,2),'DESIGN.md':createPrescriptionDocument(recipe),'PROMPT.md':createImplementationPrompt(recipe),
  'sources.json':JSON.stringify([...spec.sources,...plan.sources,...plan.implementations,...effectSources],null,2),
  'resource-plan.json':JSON.stringify({...plan,selectedSources:prescription.referenceSources},null,2),
  ...(referenceDocument ? {'REFERENCES.md':referenceDocument} : {}),
  ...(behavior ? {'src/reference-selection.json':JSON.stringify(normalizeResourcePlan(recipe.resourcePlan),null,2)} : {}),
  'LICENSES/liquid-glass-MIT.txt':opticsLicense,'LICENSES/OPTICS.md':opticalNotice,
  'index.html':'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>设计规范样本</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  'src/main.tsx':[
   "import {createRoot} from 'react-dom/client';",
   "import {SharedSample} from './components/design-system/SharedSample';",
   "import recipe from './prescription.json';",
   "import type {RecipeV2} from './data/catalog';",
   ...['design-system-preview','glass-lab','focus-policy','rule-samples'].map(sheet=>"import './styles/"+sheet+".css';"),
   ...(behavior?["import BehaviorExamples from './components/design-system/BehaviorExamples';","import referenceSelection from './reference-selection.json';"]:[]),
   "const selected=recipe as unknown as RecipeV2;",
   "createRoot(document.getElementById('root')!).render(<SharedSample recipe={selected}>",
   ...(behavior?[' <BehaviorExamples recipe={{...selected,resourcePlan:referenceSelection as RecipeV2["resourcePlan"]}}/>']:[]),
   "</SharedSample>);",
  ].join('\n'),
  'vite.config.ts':"import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';export default defineConfig({base:'./',plugins:[react()]});",
  'tsconfig.json':JSON.stringify({compilerOptions:{target:'ES2022',lib:['ES2022','DOM','DOM.Iterable'],module:'ESNext',moduleResolution:'Bundler',jsx:'react-jsx',strict:true,skipLibCheck:true,esModuleInterop:true,resolveJsonModule:true,noEmit:true,types:['vite/client']},include:['src']},null,2),
  'README.md':'# 设计规范样本\n\n运行：`npm install`、`npm run dev`。构建：`npm run build`。\n\nDESIGN.md 与 prescription.json 定义共享规则。SystemCanvas 展示同一规则的整体样张、组件联动、工作台、表单与阅读场景。在样本 URL 添加 ?scene=rebound 试用选定的按压反馈，?scene=organization 查看同内容组织，?scene=commands 试筛选和行命令，?scene=feedback 试校验与重试，?scene=collection 查看馆藏效果。?scene=form 打开访问申请，?scene=workspace 打开专题列表，?scene=components 打开组件。示例数据独立保存于浏览器，项目按实际内容复用组件与行为。默认值可适配，designLanguage.locks 内的字段精确执行。\n\n来源、版本与采用范围见 sources.json；依赖许可证见对应 npm 包，光学原稿许可保存在 LICENSES。\n',
 };
 files['COLLECTION.md']='# 馆藏图像\n\n在预览地址添加 `?scene=collection` 打开中国器物样张。图像及登记资料来自大都会艺术博物馆 [Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access)，图像为 CC0。作品页附原始馆藏链接，可旋转材质样块不代表馆藏实物。\n';
 for(const source of [...plan.sources,...plan.implementations])for(const file of source.files??[]){
  const key='../'+file.localPath.replace(/^src\//,'');
  const code=frameworkOriginals[key];
  if(code===undefined)throw Error('缺少框架参考原稿：'+file.localPath);
  files['references/'+file.localPath]=code;
 }
 if(plan.sources.length)files['references/sources.json']=JSON.stringify(plan.sources.map(source=>({...source,files:source.files.map(file=>({...file,localPath:'references/'+file.localPath}))})),null,2);
 for(const [path,text]of Object.entries(attribution))files['LICENSES/'+path.replace('../vendor/','')+'.txt']=text;
 const visited=new Set<string>();
 const copy=(path:string)=>{
  if(visited.has(path)||path==='src/data/catalog.ts')return;visited.add(path);
  const code=path==='src/components/design-system/SystemBackdropLayers.tsx'
   ? sourceFiles[path].slice(0,sourceFiles[path].indexOf('export const systemBackdropModules'))+"export const systemBackdropLayers: readonly {id:EffectId;render:ComponentType<SystemBackdropProps>}[]=["+activeBackdrops.map(([id,module])=>`{id:'${id}',render:lazy(()=>import('${module}'))}`).join(',')+"];"
   : sourceFiles[path];if(code===undefined)throw Error('缺少共享规范模块：'+path);files[path]=code;
  for(const imported of sourceImports(code,path))if(imported.startsWith('.')){
   const resolved=resolveSourceModule(path,imported,candidate=>candidate in sourceFiles||candidate==='src/data/catalog.ts');
   if(!resolved)throw Error('缺少共享规范依赖：'+path+' → '+imported);copy(resolved);
  }else dependencies.add(dependencyPackage(imported));
 };
 copy('src/components/design-system/SharedSample.tsx');
 if(behavior)copy('src/components/design-system/BehaviorExamples.tsx');
 for(const path of ['design-system-preview','direction-art','glass-lab','focus-policy','rule-samples'])files['src/styles/'+path+'.css']=sourceFiles['src/styles/'+path+'.css'];
 const manifestDependencies=manifest.dependencies as Record<string,string>;
 const dev=manifest.devDependencies as Record<string,string>;
 files['THIRD_PARTY_NOTICES.md']=notices.filter(item=>dependencies.has(item.name)).map(item=>'## '+item.name+' '+item.version+'\n\n'+item.license+'\n\n'+item.text).join('\n\n');
 files['package.json']=JSON.stringify({name:'design-system-prescription',private:true,version:'1.0.0',type:'module',scripts:{dev:'vite --host 127.0.0.1',build:'tsc --noEmit && vite build'},dependencies:Object.fromEntries([...dependencies].sort().map(name=>{if(!manifestDependencies[name])throw Error('缺少共享规范依赖版本：'+name);return [name,manifestDependencies[name]];})),devDependencies:Object.fromEntries(['typescript','vite','@vitejs/plugin-react','@types/react','@types/react-dom',...(dependencies.has('three')?['@types/three']:[])].map(name=>[name,dev[name]]))},null,2);
 return files;
}
export async function exportDesignSystemProject(recipe:RecipeV2){
 const archive=await createArchive(designSystemProjectFiles(recipe));downloadFile('设计规范样本-react-vite.zip',archive.slice().buffer as ArrayBuffer,'application/zip');
}
export async function exportDesignSystemHtml(recipe:RecipeV2){
 const html=await portableDocument({
  __FRONTEND_DESIGN_SYSTEM_ONLY__:true,
  __FRONTEND_RECIPE__:createDesignRecipePayload(recipe),
  __FRONTEND_REFERENCE_SELECTION__:normalizeResourcePlan(recipe.resourcePlan),
 },'设计规范样本');
 downloadFile('设计规范样本.html',html,'text/html;charset=utf-8');
}
export const sharedModulePath=normalizeSourcePath('src/components/design-system/SystemCanvas.tsx');

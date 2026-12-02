import {compositionPlan,compositionDocument} from './composition-plan';
import {resolveButtonParameters} from '../components/atlas/buttons/project';
import {buttonItemId,buttonStyleParameters} from '../components/atlas/buttons/model';
import buttonProjectStyles from './button-project.css?raw';
import {normalizeSourcePath as normalize,dependencyPackage,sourceImports,resolveSourceModule} from './source-modules';
import {createArchive} from './archive';
import {foundationProjectFiles} from './foundation-export';
import {downloadFile} from './downloads';
import {withTemplateState} from './template-state';
import {glassDesignSystem,glassEnvironment,isGlassScene} from './glass-settings';
import {type RecipeV2} from './catalog';
import { atlasItemFor, specimenTokens, designFor } from './atlas';
import { atlasSources, sourceAtlasItems } from './atlas-archive';
import { specimenAdapter, type AdapterId } from './specimen-adapters';
import { designName } from './design-names';
import vault from './source-vault.json';
import notices from './notices.json';
import iconProvenance from '../vendor/icons/provenance.json';
import sharedProvenance from '../vendor/templates/shadcn-shared/provenance.json';
import manifestRaw from '../../package.json?raw';
import atlasStyles from '../styles/atlas.css?raw';
import workspaceStyles from '../styles/component-workspace.css?raw';
import controlStyles from '../styles/controls.css?raw';
import upstreamStyles from '../styles/upstream-shadcn.css?raw';

import opticalNotice from '../../THIRD_PARTY_OPTICS.md?raw';
import systemRuntimeBuilder from '../../scripts/build-system-runtime.mjs?raw';
import systemRuntimeLicenses from '../../scripts/system-runtime-licenses.json?raw';
const runtimeNotices=import.meta.glob<string>('../components/atlas/system-runtime/*-notices.json',{query:'?raw',import:'default',eager:true});
const opticalOriginals=import.meta.glob<string>('../vendor/optics/**/*',{query:'?raw',import:'default',eager:true});
const systemOriginals=import.meta.glob<string>('../vendor/systems/**/*',{query:'?raw',import:'default',eager:true});
const paperOriginals=import.meta.glob<string>('../vendor/optical/paper/**/*',{query:'?raw',import:'default',eager:true});
const iconOriginals=import.meta.glob<string>('../vendor/icons/**/*',{query:'?raw',import:'default',eager:true});
const chartOriginals=import.meta.glob<string>('../vendor/charts/**/*',{query:'?raw',import:'default',eager:true});
const tableOriginals=import.meta.glob<string>('../vendor/tables/**/*',{query:'?raw',import:'default',eager:true});
const scrollOriginals=import.meta.glob<string>('../vendor/scroll/**/*',{query:'?raw',import:'default',eager:true});
const spatialOriginals=import.meta.glob<string>('../vendor/spatial/**/*',{query:'?raw',import:'default',eager:true});
const sources=import.meta.glob<string>(['../components/atlas/**/*.{tsx,ts,css}','../components/atlas/scroll/media.json','../components/atlas/icons/catalog.json','./scroll-presets.ts','./palette-system.ts','./control-tokens.ts','./focus-policy.ts','../styles/focus-policy.css','../components/atlas/system-runtime/*-runtime.js','../components/atlas/system-runtime/*-notices.json','../components/materials/**/*.{tsx,ts,svg}','../styles/*-lab.css','../styles/icon-controls.css','../styles/icon-playground.css','../styles/optical-controls.css','../styles/optical-playground.css','../styles/glass-system.css','./material-controls.ts','./optical-presets.ts','../hooks/useStoredJson.ts','../hooks/useStoredDraft.ts','./shader-presets.json','./glass-settings.ts','./spatial-presets.ts','../components/upstream/**/*.{tsx,ts}','../components/presets/PresetPrimitives.tsx','../components/studio/ChoiceGroup.tsx','../components/studio/SegmentedControl.tsx','../components/studio/SelectionPill.tsx','../components/studio/ControlPrimitives.tsx','../components/studio/IconHint.tsx','../components/studio/useControlPortal.ts','../components/studio/usePressFeedback.ts','../components/studio/useWorkbenchMotion.ts','../components/studio/Disclosure.tsx','../components/studio/StudioSearch.tsx','./studio-motion.ts'],{query:'?raw',import:'default',eager:true});
const modules:Record<AdapterId,string>={upstream:'UpstreamSpecimen',registry:'RegistrySpecimen',fluid:'FluidSpecimen',mantine:'MantineSpecimen',ant:'AntSpecimen',material:'MaterialSpecimen',optical:'../materials/OpticalPlayground',glass:'../materials/GlassSpecimen',spatial:'../materials/SpatialPlayground',collection:'CollectionSpecimen',scroll:'scroll/ScrollPlayground',icons:'icons/IconPlayground',themes:'ThemesSpecimen',daisy:'DaisySpecimen'};
const projectManifest=JSON.parse(manifestRaw) as {dependencies:Record<string,string>;devDependencies:Record<string,string>};
const sourceFiles=Object.fromEntries(Object.entries(sources).map(([path,code])=>['src/'+path.replace(/^\.\.\//,'').replace(/^\.\//,'data/'),code]));

function isButtonSystem(component: NonNullable<RecipeV2['components']>[number]) {
 return component.id===buttonItemId && !!component.parameters?.buttonSystem;
}

/** Attach working adapters and original sources to either project export. */
export function withSelectedComponents(recipe:RecipeV2,base:Record<string,string>,entryPath='/components.html'):Record<string,string> {
 const selected=(recipe.components??[]).map(value=>({value,item:atlasItemFor(value.id)})).filter(entry=>entry.item);
 const files:Record<string,string>={...base,'composition.plan.json':JSON.stringify(compositionPlan(recipe),null,2),'COMPOSITION.md':compositionDocument(recipe)};
 const adopted=new Set([...recipe.sources,...selected.map(entry=>entry.item!.source)]);
 const archived=Object.entries(vault.sources).filter(([id])=>adopted.has(id.split('/')[0]));
 for(const [id,code] of archived)files['upstream/'+id+'.tsx']=code;
 for(const source of adopted){const license=(vault.licenses as Record<string,string>)[source];if(license)files['upstream/'+source+'/LICENSE']=license;}
 if(archived.length)files['assets.sources.json']=JSON.stringify(atlasSources.filter(source=>adopted.has(source.id)).map(source=>({id:source.id,name:source.name,license:source.license,repository:source.repository,sourceFiles:archived.filter(([id])=>id.startsWith(source.id+'/')).length})),null,2);
 if(!selected.length)return files;
 const hasButtons=selected.some(({value})=>isButtonSystem(value));
 const dependencies=new Set<string>(['react','react-dom']);
 const visited=new Set<string>();
 const copy=(path:string)=>{
  if(visited.has(path))return;
  visited.add(path);
  if(path==='src/data/catalog.ts')return; // Both exporters already provide the shared public types and tokens.
  if(path==='src/data/atlas.ts') {
   files[path]="export type Family="+ [...new Set(sourceAtlasItems.map(item=>JSON.stringify(item.family)))].join('|')+';\n';
   return;
  }
  const code=sourceFiles[path];
  if(!code)throw new Error('Missing component module: '+path);
  files[path]=code;
  if(path.endsWith('-runtime.js')||path.endsWith('-notices.json'))return; // Generated IIFE; its editable entry is copied separately.
  for(const specifier of sourceImports(code,path)) {
   if(specifier.startsWith('.')) {
    const resolved=resolveSourceModule(path,specifier,candidate=>candidate in sourceFiles||candidate==='src/data/catalog.ts'||candidate==='src/data/atlas.ts');
    if(!resolved)throw new Error('Missing component dependency: '+path+' → '+specifier);
    copy(resolved);
   } else dependencies.add(dependencyPackage(specifier));
  }
 };
 copy('src/data/focus-policy.ts');
 const imports:string[]=[],entries:string[]=[],metadata:Record<string,unknown>[]=[];
 for(const {item,value} of selected) {
  if(!item)continue;
  const adapter=specimenAdapter(item);
  const chart=item.source==='recharts'&&item.family==='chart';
  const buttons=isButtonSystem(value);
  const origin=atlasSources.find(source=>source.id===item.source)!;
  const upstream=item.source==='shadcn'?sharedProvenance.files.find(file=>file.originalPath.endsWith('/'+item.name.toLowerCase().replaceAll(' ','-')+'.tsx')):undefined;
  metadata.push({...(chart?{runtimeVersion:'3.10.1',runtimeProvenance:'src/vendor/charts/provenance.json',composition:'原例数据与图形交互；编辑、持久化、数据导出和工作台为本地组合。'}:{}),...(item.family==='table'&&['mantine','antd','mui'].includes(item.source)?{runtimeProvenance:'src/vendor/tables/provenance.json',composition:'本地业务数据与编辑、批量流程；采用原库表格、选择、筛选、分页与弹窗。'}:{}),id:item.id,component:item.name,label:value.parameters?.buttonSystem?'按钮规范':designName(item),source:item.source,url:item.url,repository:origin.repository,license:item.license,adapter:adapter?normalize(`src/components/atlas/${buttons?'buttons/ButtonSystemPreview':chart?'charts/ChartProject':modules[adapter.id]}.tsx`):undefined,kind:adapter?.kind??'archived-source',sourcePath:upstream?.originalPath??item.sourcePath,commit:upstream?sharedProvenance.commit:origin.audit?.treeCommit,runtimePath:upstream?.runtimePath,...(adapter?.id==='scroll'?{adoptedSources:['motion-primitives','magic','animata'],runtimeProvenance:'src/vendor/scroll/provenance.json',mediaProvenance:'src/vendor/scroll/media.json'}:{}),...(adapter?.id==='icons'?{runtimeProvenance:'src/vendor/icons/provenance.json',adoptedSources:iconProvenance.sources.map(source=>({id:source.id,package:source.package,version:source.version,license:source.license}))}:{}),...(item.source==='paper-shaders'?{runtimeVersion:projectManifest.dependencies['@paper-design/shaders-react'],runtimeProvenance:'src/vendor/optical/paper/provenance.json'}:{}),...(item.source==='rdev-glass'?{opticalSource:glassDesignSystem.source,designSample:glassDesignSystem.sample,designSystemPath:'glass.system.json',licenseFiles:['src/vendor/optics/apple-landmarks/LICENSE.txt','src/vendor/optics/apple-landmarks/media.json','src/vendor/optics/sohum/LICENSE']}:{})});
  if(buttons) {
   const parameters=buttonStyleParameters(resolveButtonParameters(recipe,value.parameters!));
   copy('src/components/atlas/buttons/ButtonSystemPreview.tsx');
   copy('src/components/atlas/buttons/project.ts');
   imports.push("import {ButtonSystemPreview} from './atlas/buttons/ButtonSystemPreview';", "import {readButtonConfig} from './atlas/buttons/model';", "import {resolveButtonParameters} from './atlas/buttons/project';");
   const current=`resolveButtonParameters(recipe,recipe.components?.find(component=>component.id===${JSON.stringify(item.id)})?.parameters??${JSON.stringify(parameters)})`;
   entries.push(`<section className="selected-button-system" data-system={true} style={${JSON.stringify(specimenTokens(item.source,recipe,true))} as CSSProperties}><ButtonSystemPreview config={readButtonConfig(${current})} disabled={${value.state==='disabled'}} reduced={recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict'}/></section>`);
   continue;
  }
  if(adapter) {
   const table=item.family==='table'&&['mantine','antd','mui'].includes(item.source);
   const alias='Design'+entries.length;
   const module=chart?'charts/ChartProject':modules[adapter.id];
   if(adapter.id==='themes'||adapter.id==='daisy'){copy('src/components/atlas/system-runtime/'+adapter.id+'-entry.tsx');copy('src/components/atlas/system-runtime/'+adapter.id+'-notices.json');}
   copy(normalize(`src/components/atlas/${module}.tsx`));
   imports.push(`import ${alias} from './atlas/${module}';`);
   const extra=adapter.id==='icons'?` source=${JSON.stringify(item.source)}`:'';
   const design=value.theme==='project'?` design={${JSON.stringify(designFor(recipe))}}`:'';
   const parameters={...value.parameters,...(adapter.id==='glass'?glassEnvironment(recipe):{})};
   const visualProps=` variant=${JSON.stringify(value.variant)} parameters={${JSON.stringify(parameters)}} reduced={recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict'}`;
   const props=chart?` name=${JSON.stringify(item.name)} parameters={${JSON.stringify(parameters)}} reduced={recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict'}`:adapter.id==='icons'?extra+` parameters={${JSON.stringify(parameters)}} reduced={recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict'}`:['glass','spatial'].includes(adapter.id)?visualProps:adapter.id==='optical'?` name=${JSON.stringify(item.name)}${visualProps}`:` name=${JSON.stringify(item.name)}${extra} disabled={${value.state==='disabled'}} invalid={${value.state==='error'}}${visualProps}${design}`;
   if(table){copy('src/components/atlas/tables/TableProject.tsx');if(!imports.some(line=>line.includes('import TableProject ')))imports.push("import TableProject from './atlas/tables/TableProject';");}
   const system=table||chart||item.name==='System'||adapter.id==='glass'&&isGlassScene(value.variant)||adapter.id==='spatial'||adapter.id==='optical'||adapter.id==='scroll'||adapter.id==='icons';
   entries.push(`<section data-system={${system}} key=${JSON.stringify(item.id)} style={${JSON.stringify(specimenTokens(item.source,recipe,value.theme==='project'))} as CSSProperties}>${system?'':'<h2>'+designName(item).replace(/[<>&]/g,'')+'</h2>'}${table?`<TableProject source=${JSON.stringify(item.source)} parameters={${JSON.stringify(parameters)}}>{parameters=><${alias}${props.replace(`parameters={${JSON.stringify(parameters)}}`,'parameters={parameters}')}/>}</TableProject>`:`<${alias}${props}/>`}</section>`);
  }
 }
 files['components.sources.json']=JSON.stringify(metadata,null,2);
 files['src/components/SelectedComponents.tsx']="import type {CSSProperties} from 'react';\nimport type {RecipeV2} from '../data/catalog';\n"+imports.join('\n')+"\nexport function SelectedComponents({recipe}:{recipe:RecipeV2}){return <div className=\"selected-components\">"+entries.join('')+'</div>;}\n';
 files['src/component-main.tsx']="import './data/focus-policy';import {createRoot} from 'react-dom/client';import {SelectedComponents} from './components/SelectedComponents';import type {RecipeV2} from './data/catalog';import recipe from './prescription.json';import './styles/selected-components.css';createRoot(document.getElementById('root')!).render(<SelectedComponents recipe={recipe as RecipeV2}/>);";
 files['components.html']='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>已选组件</title></head><body><div id="root"></div><script type="module" src="/src/component-main.tsx"></script></body></html>';
 files['src/styles/selected-components.css']='*{box-sizing:border-box}body{margin:0;background:#f7f8f5;color:#28322c;font:15px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}button,input,textarea{font:inherit}button{cursor:pointer}button:disabled{cursor:default}.selected-components{max-width:1100px;margin:0 auto;padding:40px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px}.selected-components>section{min-width:0;padding:20px 0;background:transparent;border:0;border-radius:0;box-shadow:none}.selected-components h2{font-size:18px;margin:0 0 26px}.selected-components .native-specimen{width:100%;max-width:100%}'+atlasStyles+workspaceStyles+controlStyles+upstreamStyles+'.selected-components:has(>[data-system=true]){display:block;max-width:none;padding:0}.selected-components>[data-system=true]{padding:0}.selected-components>[data-system=true] iframe{height:100vh!important;min-height:100vh!important}.selected-components>[data-system=true] .liquid-glass-system{height:100dvh}';
 if(hasButtons) {
  if(selected.length===1)files['src/styles/selected-components.css']=upstreamStyles;
  files['src/styles/selected-components.css']+='\n'+buttonProjectStyles;
 }
 const pkg=JSON.parse(files['package.json']);
 for(const name of dependencies)if(projectManifest.dependencies[name])pkg.dependencies[name]=projectManifest.dependencies[name];
 if(dependencies.has('@react-three/fiber')||dependencies.has('@react-three/drei'))pkg.dependencies.three=projectManifest.dependencies.three;
 if(dependencies.has('@mui/material'))for(const name of ['@emotion/react','@emotion/styled'])pkg.dependencies[name]=projectManifest.dependencies[name];
 if(dependencies.has('three'))pkg.devDependencies['@types/three']=projectManifest.devDependencies['@types/three'];
 if(selected.some(entry=>['radix-themes','daisyui'].includes(entry.item?.source??''))){
  files['scripts/build-system-runtime.mjs']=systemRuntimeBuilder;
  files['scripts/system-runtime-licenses.json']=systemRuntimeLicenses;
  pkg.scripts['systems:build']='node scripts/build-system-runtime.mjs';
  for(const key of ['dev','build'])pkg.scripts[key]='node scripts/build-system-runtime.mjs && '+pkg.scripts[key];
 }
 if(selected.some(entry=>specimenAdapter(entry.item!)?.id==='icons'))for(const source of iconProvenance.sources)pkg.dependencies[source.package]=source.version;
 files['vite.config.ts']=files['vite.config.ts'].replace('plugins:[react()]',"plugins:[react()],build:{rolldownOptions:{input:{main:'index.html',components:'components.html'}}}");
 if(selected.some(entry=>entry.item?.source==='recharts'))pkg.dependencies.recharts='3.10.1';
 files['package.json']=JSON.stringify(pkg,null,2);
 if(selected.some(entry=>entry.item?.source==='shadcn')){files['src/vendor/templates/shadcn-shared/provenance.json']=JSON.stringify(sharedProvenance,null,2);}
 if(selected.some(entry=>entry.item?.source==='rdev-glass')){files['THIRD_PARTY_OPTICS.md']=opticalNotice;files['glass.system.json']=JSON.stringify(glassDesignSystem,null,2);files['DESIGN.md']=(files['DESIGN.md']??'')+'\n## 液态玻璃体系\n\n'+Object.entries(glassDesignSystem.layers).map(([key,value])=>'- '+key+'：'+value).join('\n')+'\n\n'+glassDesignSystem.adaptation+'。\n'+glassDesignSystem.preferences.join('；')+'。\n';for(const [path,code]of Object.entries(opticalOriginals))files[path.replace('../vendor/','src/vendor/')]=code;}
 if(selected.some(entry=>['radix-themes','daisyui','magic'].includes(entry.item?.source??''))){for(const [path,code]of Object.entries(systemOriginals)){if(selected.some(entry=>path.includes('/'+entry.item?.source+'/')||entry.item?.source==='magic'&&path.includes('/magic-buttons/')))files[path.replace('../vendor/','src/vendor/')]=code;}}
 if(selected.some(entry=>specimenAdapter(entry.item!)?.id==='icons'))for(const [path,code]of Object.entries(iconOriginals))files[path.replace('../vendor/','src/vendor/')]=code;
 if(selected.some(entry=>entry.item?.source==='recharts'))for(const [path,code]of Object.entries(chartOriginals))files[path.replace('../vendor/','src/vendor/')]=code;
 if(selected.some(entry=>entry.item?.source==='drei')){for(const [path,code]of Object.entries(spatialOriginals))files[path.replace('../vendor/','src/vendor/')]=code;}
 if(selected.some(entry=>entry.item?.id==='motion/scroll-animation')){for(const [path,code]of Object.entries(scrollOriginals))files[path.replace('../vendor/','src/vendor/')]=code;}
 if(selected.some(entry=>entry.item?.family==='table'&&['mantine','antd','mui'].includes(entry.item.source)))for(const [path,code]of Object.entries(tableOriginals)){if(path.endsWith('/provenance.json')){const provenance=JSON.parse(code);provenance.sources=provenance.sources.filter((source:{id:string})=>selected.some(entry=>entry.item?.source===source.id&&entry.item?.family==='table'));files[path.replace('../vendor/','src/vendor/')]=JSON.stringify(provenance,null,2);}else if(selected.some(entry=>path.includes('/tables/'+entry.item?.source+'/')))files[path.replace('../vendor/','src/vendor/')]=code;}
 if(selected.some(entry=>entry.item?.source==='paper-shaders'))for(const [path,code]of Object.entries(paperOriginals))files[path.replace('../vendor/','src/vendor/')]=code;
 const addedNotices=notices.filter(notice=>dependencies.has(notice.name)).map(notice=>'## '+notice.name+' '+notice.version+'\n\n'+notice.license+'\n\n'+notice.text).join('\n\n');
 const includedRuntimeNotices=Object.entries(runtimeNotices).filter(([path])=>selected.some(entry=>path.includes('/'+(entry.item?.source==='radix-themes'?'themes':entry.item?.source==='daisyui'?'daisy':'none')+'-notices.json'))).flatMap(([,raw])=>JSON.parse(raw) as {name:string;version:string;text:string}[]);
 files['COMPONENT_LICENSES.md']=addedNotices+'\n\n'+[...new Map(includedRuntimeNotices.map(notice=>[notice.name,notice])).values()].map(notice=>'## '+notice.name+' '+notice.version+'\n\n'+notice.text).join('\n\n');
 if(hasButtons)files['README.md']+='\n## 按钮接入\n\n`button.system.json` 记录当前风格、尺寸和交互。`src/components/SelectedComponents.tsx` 展示如何从处方解析同一份配置。目标项目可从 `src/components/atlas/buttons/DesignedButton.tsx` 导入 `DesignedButton`，传入风格配置 `config`。用 `label` 设置操作名称，`doneLabel` 设置完成文案，`icon` 传入 Phosphor 图标组件。把业务操作交给 `onAction`，异步操作返回 Promise。抛出错误或拒绝 Promise 后，用户可以点击重试。切换按钮用 `pressed` 同步选中状态。移除按钮用 `removed` 同步移除状态，点击撤销时执行 `onUndo`。使用受控状态时，由业务回调更新对应的值。归属见 `components.sources.json`，shadcn/ui 原件和许可位于 `upstream/shadcn/`。\n';
 files['README.md']+='\n## 已选组件\n\n'+(entryPath==='/'?'':`运行后打开 ${entryPath}。`)+'`src/components/SelectedComponents.tsx` 组合所选组件，适配器与依赖随项目提供；原始源码与许可位于 `upstream/`，归属清单位于 `components.sources.json`。\n';
 return files;
}

/** A single selected system opens directly, with no unrelated template dependency. */
export function componentProjectFiles(recipe:RecipeV2):Record<string,string>{
 const base=foundationProjectFiles(recipe);
 for(const path of Object.keys(base))if(path.startsWith('src/components/foundations/')||path.startsWith('src/styles/foundation-'))delete base[path];
 base['README.md']='# 组件体系项目\n\n```sh\npnpm install\npnpm dev\n```\n\n执行 `pnpm build` 构建。首页直接运行所选组件，`src/prescription.json` 保存当前处方。\n';
 const files=withSelectedComponents(recipe,base,'/');
 files['src/main.tsx']=files['src/component-main.tsx'];
 files['index.html']=files['components.html'].replace('已选组件','组件体系');
 files['vite.config.ts']="import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';export default defineConfig({base:'./',plugins:[react()]});";
 return files;
}
export async function exportComponentProject(recipe:RecipeV2){
 const files=componentProjectFiles(recipe);
 // Button examples own their state. A component handoff must not copy records from an unrelated template.
 const buttonsOnly=recipe.components?.length===1 && isButtonSystem(recipe.components[0]);
 if(!buttonsOnly)withTemplateState(recipe,files);
 const archive=await createArchive(files);
 downloadFile('组件体系-react-vite.zip',archive.slice().buffer as ArrayBuffer,'application/zip');
}

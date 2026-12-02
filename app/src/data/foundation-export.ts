import paletteSystemSource from './palette-system.ts?raw';
import designContract from './design-contract.json';
import principleRuntime from './design-principles.ts?raw';
import principleSourceData from '../vendor/design-guides/sources.json';
import {selectedDesignPrinciples,principleSources,principlesDocument} from './design-principles';
import focusPolicy from './focus-policy.ts?raw';
import focusStyles from '../styles/focus-policy.css?raw';
import {createArchive} from './archive';
import {downloadFile} from './downloads';
import notices from './notices.json';
import { fonts, palettes, type RecipeV2 } from './catalog';
import { foundationReferences, foundationCss, foundationMetrics, foundationPolicies, foundationSources, resolveFoundation, spacingSpecification, spacingReferences, spacingCss } from './foundations';
import {gridSpecification,gridDocument,gridCss,gridReferences} from './grid-system';
import gridResolverSource from './grid-system.ts?raw';
import gridComponentSource from '../components/foundations/FoundationGrid.tsx?raw';
import gridStyles from '../styles/foundation-grid.css?raw';
import canvasSource from '../components/foundations/FoundationCanvas.tsx?raw';
import layoutSource from '../components/foundations/FoundationLayoutCanvas.tsx?raw';
import layoutStyles from '../styles/foundation-layout.css?raw';
import processSource from '../components/foundations/FoundationProcessCanvas.tsx?raw';
import resolverSource from './foundations.ts?raw';
import canvasCss from '../styles/foundation-canvas.css?raw';
import processCss from '../styles/foundation-process.css?raw';
import controlTokensSource from './control-tokens.ts?raw';
import catalogSource from './catalog.ts?raw';
import effectTypesSource from './effect-types.ts?raw';
import tokenData from './vendor/foundation-tokens.json';
import storedDraftSource from '../hooks/useStoredDraft.ts?raw';
import storedJsonSource from '../hooks/useStoredJson.ts?raw';
import { typographyResearch } from './typography';
import { designSpecification } from './design-workflow';
import {createCopyDocument,createCopyPrescription} from './copy';
import {recipeWithButtonStyles,resolveButtonParameters} from '../components/atlas/buttons/project';
import {buttonSpecification} from '../components/atlas/buttons/model';
const designGuides=import.meta.glob('../vendor/design-guides/**/*',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const upstream=import.meta.glob('../vendor/foundations/**/*',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
export function foundationArtifactFiles(recipe:RecipeV2):Record<string,string>{
 const button=recipe.components?.find(item=>item.parameters?.buttonSystem);
 const files:Record<string,string>={
 ...(button?{'button.system.json':JSON.stringify(buttonSpecification(resolveButtonParameters(recipe,button.parameters!)),null,2)}:{}),
 'src/data/design-contract.json':JSON.stringify(designContract,null,2),
 'src/data/design-principles.ts':principleRuntime,
 'src/vendor/design-guides/sources.json':JSON.stringify(principleSourceData,null,2),
 'PRINCIPLES.md':principlesDocument(recipe),
 'principles.json':JSON.stringify({selected:selectedDesignPrinciples(recipe),sources:principleSources},null,2),
 ...Object.fromEntries(Object.entries(designGuides).map(([path,text])=>['upstream/design-guides/'+path.split('/design-guides/')[1],text])),
 'src/data/focus-policy.ts':focusPolicy,
 'src/styles/focus-policy.css':focusStyles,
 'foundation.json':JSON.stringify({schema:'frontend-foundations/v1',selection:{foundations:recipe.foundations,palette:recipe.visual.palette,geometry:recipe.visual.geometry,density:recipe.visual.density,reducedMotion:recipe.motion.reducedMotion},tokens:resolveFoundation(recipe),metrics:foundationMetrics(recipe),policies:foundationPolicies},null,2),
 'foundation.css':foundationCss(recipe),
 'spacing.json':JSON.stringify(spacingSpecification(recipe),null,2),
 'spacing.css':spacingCss(recipe),
 'grid.json':JSON.stringify(gridSpecification(recipe.foundations),null,2),
 'grid.css':gridCss(recipe.foundations),
 'GRID.md':gridDocument(recipe.foundations),
 'grid.sources.json':JSON.stringify({kind:'parameter-adaptation',checked:'2026-11-07',references:gridReferences,implementation:'项目自有的参数解析、容器网格与校对层；未复制上游组件源码。'},null,2),
 'DESIGN.md':designSpecification(recipe),
 'COPY.md':createCopyDocument(recipe),
 'copy.prescription.json':JSON.stringify(createCopyPrescription(recipe),null,2),
 'foundation.sources.json':JSON.stringify({adopted:foundationSources,references:foundationReferences,spacing:spacingReferences,typography:typographyResearch,grid:gridSpecification(recipe.foundations)},null,2),
 '规范.md':'# 基础规范来源\n\nCarbon 提供间距尺度，Radix Themes 提供字阶，Open Props 提供非线性缓动。项目适配层将这些令牌映射到同一处方；交互样本由本项目实现。当前选择与质量规则见 DESIGN.md。\n\n常规文字按所选标准校准至 4.5:1 或 7:1。控件边线至少 3:1。点击区采用 32、40、44、48 CSS 像素；44 是本项目的触控选项，Apple 的 44pt 建议按平台适用。WCAG 2.2 AA 的最小目标尺寸为 24 CSS 像素，并包含间距等例外条件。\n\n来源、版本和采用文件见 foundation.sources.json；上游源码和完整授权位于 upstream/foundations。\n',
 };
 for(const [path,content]of Object.entries(upstream))files[path.replace('../vendor/','upstream/')]=content;
 return files;
}
export function foundationProjectFiles(recipe:RecipeV2):Record<string,string>{
 const types=catalogSource.slice(catalogSource.indexOf('export type RecipeV2'),catalogSource.indexOf('export const foundations'));
 return {...foundationArtifactFiles(recipe),
 'package.json':JSON.stringify({name:'foundation-prescription',private:true,version:'1.0.0',type:'module',scripts:{dev:'vite --host 127.0.0.1',build:'tsc --noEmit && vite build'},dependencies:{react:'19.3.1','react-dom':'19.3.1','@phosphor-icons/react':'2.1.10'},devDependencies:{vite:'8.3.5',typescript:'7.0.2','@vitejs/plugin-react':'6.1.2','@types/react':'19.2.15','@types/react-dom':'19.2.3'}},null,2),
 'index.html':'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>基础规范样本</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
 'tsconfig.json':JSON.stringify({compilerOptions:{target:'ES2022',lib:['ES2022','DOM','DOM.Iterable'],module:'ESNext',moduleResolution:'Bundler',jsx:'react-jsx',strict:true,skipLibCheck:true,esModuleInterop:true,resolveJsonModule:true,noEmit:true,types:['vite/client']},include:['src']},null,2),
 'vite.config.ts':"import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';export default defineConfig({base:'./',plugins:[react()]});",
 'src/hooks/useStoredDraft.ts':storedDraftSource,
 'src/hooks/useStoredJson.ts':storedJsonSource,
 'src/main.tsx':"import './data/focus-policy';import {useState} from 'react';import {createRoot} from 'react-dom/client';import {FoundationCanvas} from './components/foundations/FoundationCanvas';import {foundationScenes,type FoundationScene} from './data/foundations';import type {RecipeV2} from './data/catalog';import prescription from './prescription.json';import './styles/foundation-canvas.css';import './styles/foundation-process.css';import './styles/foundation-grid.css';import './styles/foundation-layout.css';function App(){const [scene,setScene]=useState<FoundationScene>('layout');return <><nav aria-label='规范样本' style={{display:'flex',gap:8,padding:16,flexWrap:'wrap',font:'15px system-ui',background:'#f5f1e9'}}>{foundationScenes.map(s=><button key={s.id} aria-pressed={scene===s.id} onClick={()=>setScene(s.id)} style={{border:0,background:scene===s.id?'#e2e7e0':'transparent',padding:'10px 16px',borderRadius:8,font:'inherit',cursor:'pointer'}}>{s.label}</button>)}</nav><FoundationCanvas recipe={prescription as RecipeV2} scene={scene}/></>};createRoot(document.getElementById('root')!).render(<App/>);",
 'src/components/foundations/FoundationCanvas.tsx':canvasSource,
 'src/components/foundations/FoundationLayoutCanvas.tsx':layoutSource,
 'src/styles/foundation-layout.css':layoutStyles,
 'src/components/foundations/FoundationProcessCanvas.tsx':processSource,
 'src/data/palette-system.ts':paletteSystemSource,
 'src/data/foundations.ts':resolverSource,
 'src/data/grid-system.ts':gridResolverSource,
 'src/components/foundations/FoundationGrid.tsx':gridComponentSource,
 'src/styles/foundation-grid.css':gridStyles,
 'src/data/control-tokens.ts':controlTokensSource,
 'src/data/effect-types.ts':effectTypesSource,
 'src/data/catalog.ts':"import type {ButtonRelease,EffectId,EffectConfig} from './effect-types';\n"+types+'\nexport const fonts='+JSON.stringify(fonts)+';\nexport const palettes='+JSON.stringify(palettes)+';\n',
 'src/data/vendor/foundation-tokens.json':JSON.stringify(tokenData,null,2),
 'src/data/vendor/foundation-sources.json':JSON.stringify(foundationSources,null,2),
 'src/styles/foundation-canvas.css':canvasCss,
 'src/styles/foundation-process.css':processCss,
 'src/prescription.json':JSON.stringify(recipeWithButtonStyles(recipe),null,2),
 'THIRD_PARTY_NOTICES.md':notices.filter(n=>['react','react-dom','@phosphor-icons/react'].includes(n.name)).map(n=>'## '+n.name+' '+n.version+'\n\n'+n.license+'\n\n'+n.text).join('\n\n'),
 'README.md':'# 基础规范样本\n\n```sh\nnpm install\nnpm run dev\n```\n\n构建：`npm run build`。构建过程、表单、目录、阅读共用处方令牌与网格参数，支持本地交互与持久化。`src/prescription.json` 保存当前选择，`DESIGN.md` 记录项目规范，`GRID.md` 记录所选网格与采用范围，`spacing.json` 记录间距体系和窄宽屏解析结果，`src/data/foundations.ts` 解析共享令牌。字体使用本机字面与系统回退。来源与许可证见 `foundation.sources.json` 和 `upstream/foundations`。\n',
 };
}
export async function exportFoundations(recipe:RecipeV2){const archive=await createArchive(foundationProjectFiles(recipe));downloadFile('基础规范-react-vite.zip',archive.slice().buffer as ArrayBuffer,'application/zip');}

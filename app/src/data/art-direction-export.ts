import paletteSystemSource from './palette-system.ts?raw';
import {withSelectedComponents} from './component-export';
import {recipeWithButtonStyles} from '../components/atlas/buttons/project';
import {withCuratedSources} from './curated-export';
import {fonts,palettes,type RecipeV2} from './catalog';
import {artDirectionFor,artDirectionSpecification} from './art-directions';
import {foundationArtifactFiles} from './foundation-export';
import {createImplementationPrompt,createRecipeJson} from './recipe-serialization';
import manifestRaw from '../../package.json?raw';
import catalogRaw from './catalog.ts?raw';
import gridResolverRaw from './grid-system.ts?raw';
import foundationRaw from './foundations.ts?raw';
import artDataRaw from './art-directions.ts?raw';
import systemColorMode from '../hooks/useSystemColorMode.ts?raw';
import storedJsonSource from '../hooks/useStoredJson.ts?raw';
import canvasRaw from '../components/art/ArtDirectionCanvas.tsx?raw';
import artCss from '../styles/art-canvas.css?raw';
import swissCss from '../styles/swiss-programme.css?raw';
import swissRaw from '../components/art/SwissProgramme.tsx?raw';
import programmeRaw from './swiss-programme.ts?raw';
import gridComponentRaw from '../components/foundations/FoundationGrid.tsx?raw';
import upstreamCss from '../styles/upstream-shadcn.css?raw';
import foundationTokenData from './vendor/foundation-tokens.json';
import foundationSourceData from './vendor/foundation-sources.json';
import shadcnLicense from '../vendor/templates/shadcn-shared/LICENSE.md?raw';
import utilsRaw from '../components/upstream/shadcn/lib/utils.ts?raw';
import notices from './notices.json';
const originals=import.meta.glob('../vendor/art-directions/**/*',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const controls=import.meta.glob('../components/art/upstream/*.tsx',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const manifest=JSON.parse(manifestRaw) as {dependencies:Record<string,string>;devDependencies:Record<string,string>};
export function artDirectionProjectFiles(recipe:RecipeV2):Record<string,string>{
 const direction=artDirectionFor(recipe.artDirection?.id);if(!direction)throw new Error('请选择艺术方向');
 const dependencyNames=['react','react-dom','motion','@radix-ui/react-toggle','@radix-ui/react-dialog','@radix-ui/react-checkbox','@radix-ui/react-radio-group','@radix-ui/react-slider','@phosphor-icons/react','@base-ui/react','class-variance-authority','lucide-react','clsx','tailwind-merge'];
 const devNames=['typescript','vite','@vitejs/plugin-react','@types/react','@types/react-dom'];
 const types=catalogRaw.slice(catalogRaw.indexOf('export type RecipeV2'),catalogRaw.indexOf('export const foundations'));
 const files:Record<string,string>={...foundationArtifactFiles(recipe),
  'package.json':JSON.stringify({name:'art-direction-'+direction.id,private:true,version:'1.0.0',type:'module',scripts:{dev:'vite --host 127.0.0.1',build:'tsc --noEmit && vite build'},dependencies:Object.fromEntries(dependencyNames.map(name=>[name,manifest.dependencies[name]])),devDependencies:Object.fromEntries(devNames.map(name=>[name,manifest.devDependencies[name]]))},null,2),
  'index.html':'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+direction.name+'</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  'tsconfig.json':JSON.stringify({compilerOptions:{target:'ES2022',lib:['ES2022','DOM','DOM.Iterable'],module:'ESNext',moduleResolution:'Bundler',jsx:'react-jsx',strict:true,skipLibCheck:true,esModuleInterop:true,resolveJsonModule:true,noEmit:true,types:['vite/client']},include:['src']},null,2),
  'vite.config.ts':"import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';export default defineConfig({base:'./',plugins:[react()]});",
  'src/main.tsx':"import './data/focus-policy';import {createRoot} from 'react-dom/client';import {ArtDirectionCanvas} from './components/art/ArtDirectionCanvas';import type {RecipeV2} from './data/catalog';import recipe from './prescription.json';createRoot(document.getElementById('root')!).render(<ArtDirectionCanvas recipe={recipe as RecipeV2}/>);",
  'src/prescription.json':JSON.stringify(recipeWithButtonStyles(recipe),null,2),
  'prescription.json':createRecipeJson(recipe),
  'PROMPT.md':createImplementationPrompt(recipe),
  'art-direction.json':JSON.stringify(artDirectionSpecification(recipe),null,2),
  'src/components/art/ArtDirectionCanvas.tsx':canvasRaw,
  'src/hooks/useStoredJson.ts':storedJsonSource,
  'src/hooks/useSystemColorMode.ts':systemColorMode,
  'src/components/upstream/shadcn/lib/utils.ts':utilsRaw,
  'upstream/shadcn/LICENSE.md':shadcnLicense,
  'src/data/art-directions.ts':artDataRaw,
  'src/data/palette-system.ts':paletteSystemSource,
  'src/data/foundations.ts':foundationRaw,
  'src/data/catalog.ts':types+'\nexport const fonts='+JSON.stringify(fonts)+';\nexport const palettes='+JSON.stringify(palettes)+';\n',
  'src/data/grid-system.ts':gridResolverRaw,
  'src/data/vendor/foundation-tokens.json':JSON.stringify(foundationTokenData),
  'src/data/vendor/foundation-sources.json':JSON.stringify(foundationSourceData),
  'src/styles/art-canvas.css':artCss,
  'src/styles/swiss-programme.css':swissCss,
  'src/components/art/SwissProgramme.tsx':swissRaw,
  'src/components/foundations/FoundationGrid.tsx':gridComponentRaw,
  'src/data/swiss-programme.ts':programmeRaw,
  'src/styles/upstream-shadcn.css':upstreamCss,
  'THIRD_PARTY_NOTICES.md':notices.filter(notice=>dependencyNames.includes(notice.name)).map(notice=>'## '+notice.name+' '+notice.version+'\n\n'+notice.license+'\n\n'+notice.text).join('\n\n'),
  'README.md':'# '+direction.name+'\n\n```sh\nnpm install\nnpm run dev\n```\n\n构建：`npm run build`。当前入口渲染选中的艺术方向；共享运行文件保留七种方向的布局与交互，可在 `src/prescription.json` 修改 `artDirection.id`。各方向的本地状态独立保存。瑞士排版提供日期与类型筛选、活动详情、预约、取消、撤销及日历导出；内容为项目本地活动样本。网格、列距与页边距来自同一处方解析器，右上角按钮显示实际列轨。\n\n配色、字体、密度、圆角从处方解析。风格派的构图颜料、卡带的设备外壳、工业图的金属与包豪斯练习的辅助色作为内容材料保留；主色与文字跟随处方。\n\n`art-direction.json` 记录排版、图形、材质、交互、适用任务及参考。历史艺术方向由本项目研究组合；Neobrutalism Button/Checkbox 与 Terminal.css 来自对应开源项目，原稿、固定版本、Registry 摘要与许可位于 `src/vendor/art-directions`。博物馆与 NASA 页面为设计研究资料。图形与文本采用项目自有内容。\n',
 };
 for(const [path,source] of Object.entries({...originals,...controls}))files[path.replace('../','src/')]=source;
 return withCuratedSources(recipe,withSelectedComponents(recipe,files));
}

import { fonts, geometry, materials, palettes, tones, type RecipeV2 } from './catalog';
import {normalizePresetSection} from './preset-sections';
import {libraryRules} from './rule-library';

import {designSteps,normalizeDesignStep} from './design-steps';
export const composeSections=[{id:'language',label:'搭建设计规范',icon:'◈',tabs:designSteps}] as const;
export type ComposeSection='language'|'foundations'|'appearance'|'expression'|'components'|'motion';
export type StudioMode = 'presets' | 'compose' | 'review' | 'resources';
export type StudioRoute = { mode: StudioMode; section: string; tab: string; rule?: string };
export type SavedPreset = { id: string; name: string; savedAt: string; recipe: RecipeV2 };
export type RecipeUpdate = (path: string, value: string | number | boolean) => void;
export const modes = [{ id: 'presets', label: '预设库', number: '01' }, { id: 'compose', label: '自由搭配', number: '02' }, { id: 'review', label: '处方清单', number: '03' }] as const;
const legacyDesignStep=(section:string,tab?:string)=>{
 const aliases:Record<string,string>={environment:'scope',conventions:'layout',structure:'layout',geometry:'layout',typography:'type',surface:'edges',behavior:'states',rules:'scope',standards:'scope',palette:'color',materials:'surface',layout:'layout',fonts:'type',copy:'copy',icons:'type',rhythm:'motion',space:'motion',light:'motion',scroll:'motion',action:'states',input:'states',selection:'states',overlays:'states',feedback:'states',navigation:'states',continuous:'states',overlay:'states',data:'states',display:'states'};
 return aliases[tab??'']??({foundations:'scope',appearance:'color',expression:'type',components:'states',interaction:'states',motion:'motion'} as Record<string,string>)[section]??'scope';
};
export const composeRoute=(section:ComposeSection,tab?:string,rule?:string):StudioRoute=>{
 const step=section==='language'?normalizeDesignStep(tab):normalizeDesignStep(legacyDesignStep(section,tab));
 const alias:Record<string,string>={palette:'color',color:'color',fonts:'typography',materials:'surface',surface:'surface',edges:'surface',density:'density',selection:'commands',input:'commands',overlays:'commands',navigation:'commands',feedback:'feedback',states:'commands',rhythm:'rhythm',motion:'rhythm'};
 const id=rule??alias[tab??''];
 return {mode:'compose',section:'language',tab:step,...(libraryRules.some(item=>item.step===step&&item.id===id)?{rule:id}:{})};
};
export const homeRoute=()=>composeRoute('language','intent');
export const presetRoute = (section = '全部'): StudioRoute => {
 const group=normalizePresetSection(section);
 if (group === 'effects') {
   const categories: Record<string,string> = {materials:'materials', space:'materials', light:'light', motion:'motion', scroll:'motion'};
   return resourceRoute('visuals', categories[section] ?? '');
 }
 return {mode:'presets',section:group==='全部'?'applications':group,tab:''};
};
export const reviewRoute = (tab = 'summary'): StudioRoute => ({ mode: 'review', section: '', tab });
export const resourceRoute = (section = 'sources', tab=''): StudioRoute => ({ mode: 'resources', section, tab });
const resourceSections=['sources','selected','assets','types','libraries','icons','visuals','screenshots'];
const componentRoutes:Record<string,string>={action:'action',input:'input',overlay:'overlay',data:'data',display:'display',art:'art',system:'system'};
export function parseStudioRoute(hash: string): StudioRoute {
  const [, mode, rawSection, rawTab, rawRule] = hash.split('/');
  if(!mode)return homeRoute();
  if (mode === 'template') return presetRoute('网站预设');
  let section = '';
  try { section = decodeURIComponent(rawSection ?? ''); } catch { /* Use the default section. */ }
  if (mode === 'compose') {
    if(section==='language')return composeRoute('language',rawTab,rawRule);
    if(section==='interaction'&&rawTab==='selection')return resourceRoute('types','input');
    if(section==='components'&&rawTab&&componentRoutes[rawTab])return resourceRoute('types',componentRoutes[rawTab]);
    if(section==='expression'&&rawTab==='icons')return resourceRoute('icons');
    if(section==='motion'&&['space','light','scroll'].includes(rawTab))return resourceRoute('visuals',rawTab==='space'?'materials':rawTab==='scroll'?'motion':'light');
    return composeRoute('language',legacyDesignStep(section,rawTab));
  }
  if (mode === 'review') return reviewRoute(rawSection === 'export' ? 'export' : 'summary');
  if (mode === 'resources' && section === 'examples') return presetRoute('网站预设');
  if (mode === 'presets' && section === '网站参考') return presetRoute('网站预设');
  if (mode === 'resources') {
    if (section === 'selected') return resourceRoute('sources','selected');
    if (section === 'screenshots' || section === 'sources' && ['frameworks','projects','licenses','screenshots'].includes(rawTab ?? '')) return resourceRoute('sources');
    return resourceRoute(resourceSections.includes(section)?section:'sources',rawTab??'');
  }
  return presetRoute(section);
}
export function studioHash(route: StudioRoute) {
  if(route.mode==='resources'&&route.tab)return '#/resources/'+route.section+'/'+route.tab;
  return '#/' + route.mode + '/' + (route.mode === 'review' ? route.tab : encodeURIComponent(route.section)) + (route.mode === 'compose' ? '/' + route.tab + (route.rule ? '/' + route.rule : '') : '');
}
// Each destination owns its detail pages, including older bookmarked routes.
export function directoryDestination(route: StudioRoute) {
  if (route.mode === 'compose') return normalizeDesignStep(route.tab);
  if (route.mode !== 'resources') return route.mode;
  if (route.section === 'visuals') return 'effects';
  return ['assets', 'types', 'libraries', 'icons'].includes(route.section) ? 'catalog' : 'sources';
}
export function routeTitle(route: StudioRoute) {
  const destination = directoryDestination(route);
  if (destination === 'presets') return '设计预设';
  if (destination === 'catalog') return '组件与图标';
  if (destination === 'sources') return '参考来源';
  if (destination === 'review') return '当前处方';
  return designSteps.find(step => step.id === destination)!.label;
}
export function recipeRows(recipe: RecipeV2) {
  const label = (items: readonly { id: string; label: string }[], id: string) => items.find(i => i.id === id)?.label ?? id;
  return [
    { label: '配色', value: label(palettes, recipe.visual.palette), route: composeRoute('appearance', 'palette') },
    { label: '材质', value: label(materials, recipe.visual.material), route: composeRoute('appearance', 'materials') },
    { label: '圆角', value: label(geometry, recipe.visual.geometry), route: composeRoute('foundations', 'conventions') },
    { label: '比例与疏密', value: recipe.visual.aspectRatio + ' · ' + ({ compact: '紧凑', balanced: '适中', relaxed: '宽松' } as Record<string, string>)[recipe.visual.density], route: composeRoute('appearance', 'layout') },
    { label: '字体', value: label(fonts, recipe.foundations.fontFamily), route: composeRoute('expression', 'fonts') },
    { label: '文案', value: label(tones, recipe.content.toneId), route: composeRoute('expression', 'copy') },
    { label: '图标', value: ({ weight: '选中填充', signal: '粗线条', character: '双色' } as Record<string, string>)[recipe.visual.iconLanguage], route: resourceRoute('icons') },
    { label: '动态', value: ({ precise: '利落', spring: '弹性', fluid: '柔顺', spatial: '空间', scroll: '随滚动展开' } as Record<string, string>)[recipe.motion.profile] ?? recipe.motion.profile, route: composeRoute('motion', 'rhythm') },
  ];
}

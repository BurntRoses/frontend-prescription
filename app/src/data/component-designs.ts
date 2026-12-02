import { atlasItems, atlasItemFor, familyLabels, type AtlasItem, type Family } from './atlas';
import { opticalCatalog,glassVariants,spatialVariants } from './material-controls';
import { specimenAdapter } from './specimen-adapters';
import {componentPoolKey} from './component-role';
import {scrollVariants} from './scroll-presets';

export const componentLabels: Partial<Record<Family, string>> = { button:'按钮', input:'文本框', number:'数字框', select:'下拉选择', combobox:'搜索选择', checkbox:'复选框', radio:'单选框', switch:'开关', slider:'滑块', tags:'标签', navigation:'导航', dialog:'对话框', toast:'操作反馈', alert:'通知', card:'卡片', spatial:'空间材质' };
export const componentLabel = (family: Family) => componentLabels[family] ?? familyLabels[family];

export function designGroup(item: AtlasItem) {
  const materialRoles:Record<string,string>={'rdev-glass/refraction-engine':'液态玻璃','drei/meshtransmissionmaterial':'三维材质','paper-shaders/paper-texture':'纸面','paper-shaders/liquid-metal':'金属','paper-shaders/god-rays':'光束','paper-shaders/mesh-gradient':'色场','paper-shaders/grain-gradient':'颗粒色场','paper-shaders/warp':'扭曲流场','paper-shaders/metaballs':'液滴'};
  if(materialRoles[item.id])return materialRoles[item.id];
  if(item.family==='chart'&&item.source==='recharts')return ({AreaChart:'面积图',BarChart:'柱状图',LineChart:'折线图',PieChart:'环形图'} as Record<string,string>)[item.name]??'图表';
  if (item.family === 'button') {
    if (/unstyled/i.test(item.name)) return '文字按钮';
    if (['magic','animata','aceternity','motion-primitives'].includes(item.source)) return /theme|toggle/i.test(item.name)?'主题切换':'动态按钮';
    if (/close/i.test(item.name)) return '关闭按钮';
    if (/icon/i.test(item.name)) return '图标按钮';
    if (/float|fab|speed dial/i.test(item.name)) return '悬浮按钮';
    if (/toggle/i.test(item.name)) return '切换按钮';
    if (/copy|clipboard/i.test(item.name)) return '复制按钮';
    if (/group/i.test(item.name)) return '按钮组';
    return '标准按钮';
  }
  if (item.family === 'input' && /json/i.test(item.name)) return '结构化文本';
  if (item.family === 'input' && /search/i.test(item.name)) return '搜索框';
  if (item.family === 'input' && /editable/i.test(item.name)) return '行内编辑';
  if (item.family === 'input' && /textarea/i.test(item.name)) return '多行文本';
  if (item.family === 'input' && /mentions/i.test(item.name)) return '成员提及';
  if (item.family === 'input') return '单行文本';
  if (item.family === 'accordion') return /spoiler/i.test(item.name)?'文本展开':/disclosure|collaps/i.test(item.name)?'独立折叠':'手风琴';
  if (item.family === 'chart') {
    for(const [label,pattern] of [['柱状图',/bar|composed/i],['折线图',/line/i],['环形与饼图',/pie|arc/i],['雷达图',/radar/i],['径向图',/radial/i],['散点图',/scatter/i],['矩形树图',/tree/i],['漏斗图',/funnel/i]] as const)if(pattern.test(item.name))return label;
    return '面积图';
  }
  if (item.family === 'slider' && /range/i.test(item.name)) return '范围滑块';
  if (item.family === 'progress' && /ring|circular|circle/i.test(item.name)) return '环形进度';
  return componentLabel(item.family);
}

// The directory contains designs that have an actual renderer. Internal API
// entries and aliases remain in the source index, outside the design picker.
const sourceRank = ['shadcn','radix-themes','daisyui','mantine','antd','mui','radix','react-aria','baseui','headlessui','ark','fluid'];
const ranked = [...atlasItems].sort((a,b) => {
  const rank = (source: string) => sourceRank.includes(source) ? sourceRank.indexOf(source) : 50;
  return rank(a.source)-rank(b.source);
});
const seen = new Set<string>();
export const componentDesigns = ranked.filter(item => {
  const adapter = specimenAdapter(item);
  if (!adapter) return false;
  const key = `${item.family}:${adapter.signature}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

export function designsFor(families?: readonly string[], source = 'all') {
  const candidates = source === 'all' ? componentDesigns : atlasItems.filter(item => item.source === source && specimenAdapter(item));
  const keys = new Set<string>();
  return candidates.filter(item => {
    if (families && !families.includes(item.family)) return false;
    const key = `${item.family}:${specimenAdapter(item)!.signature}`;
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
}

function createComponentOptions(item: AtlasItem) {
  // Only expose states actually wired by the runtime adapter.
  const disabledNames: Record<string, readonly string[]> = {
    'radix-themes':['Button','IconButton','Checkbox','Switch','Slider','RadioGroup','TextField','TextArea','Select'],
    daisyui:['Button','Checkbox','Toggle','Radio','Range','Input','Textarea'],
    shadcn:['Button','Input','Textarea','Checkbox','Switch','Select','Radio Group','Slider'],
    mantine:['Button','UnstyledButton','CloseButton','ActionIcon','TextInput','Input','Textarea','JsonInput','NumberInput','PasswordInput','PinInput','Checkbox','Chip','Radio','Switch','Slider','RangeSlider','Rating','Select','Autocomplete','MultiSelect','TagsInput','SegmentedControl'],
    antd:['Button','Input','InputNumber','Mentions','AutoComplete','Select','Cascader','TreeSelect','Checkbox','Radio','Switch','Slider','Rate'],
    mui:['Button','Text Field','Autocomplete','Checkbox','Radio Group','Rating','Select','Slider','Switch'],
    baseui:['Button','Checkbox','Switch','Input','Field','Slider','Number Field'],
    headlessui:['Button','Checkbox','Switch','Input'],
    ark:['Checkbox','Switch','Slider','Rating Group'],
    'react-aria':['Button','Checkbox','CheckboxGroup','Switch','TextField','Slider','Select'],
    fluid:['Button','Input','Textarea','Select','Checkbox','Switch','Slider','Rating'],
  };
  const errorNames: Record<string, readonly string[]> = {shadcn:['Input','Textarea','Select'],mantine:['TextInput','Input','Textarea','JsonInput','NumberInput','PasswordInput','PinInput','Select','Autocomplete','MultiSelect','TagsInput'],antd:['Input','InputNumber','Mentions','AutoComplete','Select','Cascader','TreeSelect'],mui:['Text Field','Autocomplete','Select'],baseui:['Input','Field'],'react-aria':['TextField']};
  const system=item.name==='System'&&['radix-themes','daisyui'].includes(item.source);
  const themedButton=item.name==='Button'&&['radix-themes','daisyui'].includes(item.source);
  const shader=item.source==='paper-shaders';
  const special=item.source==='rdev-glass'?'glass':item.id==='drei/meshtransmissionmaterial'?'spatial':item.id==='motion/scroll-animation'?'scroll':'';
  const inputVariants=item.source==='mui'&&['Text Field','Autocomplete','Select'].includes(item.name);
  const themedField=item.source==='radix-themes'&&['TextField','TextArea','Select'].includes(item.name);
  const mantineField=item.source==='mantine'&&['TextInput','Input','Textarea','JsonInput','NumberInput','PasswordInput','Select','Autocomplete','MultiSelect','TagsInput'].includes(item.name);
  const antField=item.source==='antd'&&['Input','InputNumber','Mentions','AutoComplete','Select','Cascader','TreeSelect'].includes(item.name);
  const variants=system||themedButton||shader||!!special||inputVariants||themedField||mantineField||antField||item.name==='Button'&&['mantine','antd','mui','fluid','shadcn'].includes(item.source)||item.source==='mantine'&&item.name==='ActionIcon';
  const variantOptions=system?(item.source==='radix-themes'?[{id:'sage',label:'青灰'},{id:'iris',label:'鸢尾'},{id:'sand',label:'暖砂'},{id:'night',label:'夜色'}]:[{id:'corporate',label:'商务'},{id:'retro',label:'复古'},{id:'nord',label:'北欧'},{id:'business',label:'深色'}]):shader?opticalCatalog[item.name].variants:special==='glass'?glassVariants:special==='spatial'?spatialVariants:special==='scroll'?scrollVariants:themedField?[{id:'surface',label:'表面'},{id:'classic',label:'经典'},{id:'soft',label:'柔色'},...(item.name==='Select'?[{id:'ghost',label:'透明'}]:[])]:mantineField?[{id:'default',label:'线框'},{id:'filled',label:'填充'},{id:'unstyled',label:'无边'}]:antField?[{id:'outlined',label:'线框'},{id:'filled',label:'填充'},{id:'underlined',label:'底线'},{id:'borderless',label:'无边'}]:inputVariants?[{id:'outline',label:'线框'},{id:'filled',label:'填充'},{id:'standard',label:'底线'}]:[{id:'filled',label:'实心'},...(['mui','fluid'].includes(item.source)?[]:[{id:'light',label:'柔色'}]),{id:'outline',label:'线框'},{id:'subtle',label:'文字'}];
  return {themable:['shadcn','mantine','antd','mui','fluid'].includes(item.source),defaultVariant:system?(item.source==='radix-themes'?'sage':'corporate'):shader?opticalCatalog[item.name].variants[0].id:special==='glass'?'system':special==='spatial'?'glass':special==='scroll'?'reveal':themedField?'surface':mantineField?'default':antField?'outlined':inputVariants?'outline':'filled',disabled:!!disabledNames[item.source]?.includes(item.name),error:!!errorNames[item.source]?.includes(item.name),variants,variantOptions};
}

// Catalog entries are immutable; selection and theme changes reuse the same capabilities.
const optionCache = new WeakMap<AtlasItem, ReturnType<typeof createComponentOptions>>();
export function componentOptions(item: AtlasItem) {
  let options = optionCache.get(item);
  if (!options) { options = createComponentOptions(item); optionCache.set(item, options); }
  return options;
}

export function saveComponent(recipe: import('./catalog').RecipeV2, item: AtlasItem, variant: string, state: string, theme: 'original'|'project' = 'original',parameters:Record<string,string|number|boolean>={}) {
  const adapter=specimenAdapter(item);if(!adapter)return recipe;
  const value = {id:item.id,source:item.source,name:item.name,family:item.family,variant,state,theme,parameters,implementation:adapter.kind,url:item.url,license:item.license};
  return {...recipe,sources:[...new Set([...recipe.sources,item.source])],components:[...(recipe.components??[]).filter(component=>{
    const previous=atlasItemFor(component.id);
    return previous?componentPoolKey(previous)!==componentPoolKey(item):component.id!==item.id;
  }),value]};
}

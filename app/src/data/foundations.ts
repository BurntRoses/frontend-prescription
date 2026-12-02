import {paletteFor} from './palette-system';
import {controlSizeVariables,controlTokens} from './control-tokens';
import designContract from './design-contract.json';
import type { CSSProperties } from 'react';
import { fonts, palettes, type RecipeV2 } from './catalog';
import upstream from './vendor/foundation-tokens.json';
import sources from './vendor/foundation-sources.json';
import {gridDefaults,gridProfiles,mediaRatios,gridReferences,gridVariables,gridCss,resolveGrid,snapSpacing} from './grid-system';

export const foundationTopics = [
  {id:'environment',label:'使用设备',scene:'directory'},
  {id:'layout',label:'页面布局',scene:'layout'}, {id:'spacing',label:'间距方案',scene:'form'},
  {id:'type',label:'文字排版',scene:'reading'}, {id:'color',label:'文字对比',scene:'form'},
  {id:'boundary',label:'区域分隔',scene:'directory'}, {id:'controls',label:'按钮与选择',scene:'form'},
  {id:'feedback',label:'操作反馈',scene:'form'}, {id:'access',label:'减少动态',scene:'form'},
] as const;
export type FoundationTopic=typeof foundationTopics[number]['id'];
export type FoundationScene='layout'|'process'|'form'|'directory'|'reading';
export const foundationScenes=[{id:'layout',label:'版式校对'},{id:'process',label:'构建过程'},{id:'form',label:'表单'},{id:'directory',label:'目录'},{id:'reading',label:'阅读'}] as const;
/** Published scales; role assignments and the editorial composition are local presets. */
export const spacingSystems = [
  {id:'carbon',label:'标准间距',name:'Carbon 间距尺度',source:'carbon-spacing',
   levels:{compact:[12,16,32],balanced:[16,24,48],relaxed:[24,32,64]},
   adopted:'采用 Carbon 12 / 16 / 24 / 32 / 48 / 64px 令牌；组内、组间和章节映射由本项目确定。'},
  {id:'spectrum',label:'成倍递增',name:'Adobe Spectrum 布局间距',source:'spectrum-spacing',
   levels:{compact:[8,16,32],balanced:[12,24,48],relaxed:[16,32,64]},
   adopted:'采用 Spectrum spacing-100 至 spacing-800 的布局间距；疏密选择沿尺度换档，组件内部按原库规则处理。'},
  {id:'govuk',label:'随宽度调整',name:'GOV.UK 响应式间距',source:'govuk-spacing',
   levels:{compact:[5,15,40],balanced:[10,20,50],relaxed:[15,30,60]},
   narrow:{compact:[5,15,25],balanced:[10,15,30],relaxed:[15,20,40]},
   adopted:'采用 GOV.UK 响应间距表，640px 起切换宽屏值；用可用容器代替视口作为本地适配。'},
  {id:'editorial',label:'大段留白',name:'编辑构图节拍',source:'editorial-spacing',
   levels:{compact:[8,24,48],balanced:[12,32,64],relaxed:[16,48,96]},
   adopted:'本地编辑构图组合，使用 Carbon 尺度；以明显的组间和章节留白组织专题与展览页面。'},
] as const;
export type SpacingSystemId=typeof spacingSystems[number]['id'];
export const spacingReferences=[
 {id:'carbon-spacing',name:'Carbon 间距',url:'https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview',kind:'token-adaptation',checked:'2026-11-07'},
 {id:'spectrum-spacing',name:'Adobe Spectrum 布局间距',url:'https://spectrum.adobe.com/foundations/layout-and-structure/spacing/layout-spacing',kind:'parameter-adaptation',checked:'2026-11-07'},
 {id:'govuk-spacing',name:'GOV.UK 间距',url:'https://design-system.service.gov.uk/styles/spacing/',kind:'parameter-adaptation',checked:'2026-11-07'},
 {id:'editorial-spacing',name:'编辑构图研究',url:'https://design-system.w3.org/styles/vertical-spacing.html',kind:'local-composition',checked:'2026-11-07'},
];
export function resolveSpacing(recipe:RecipeV2,containerWidth=1200){
 const profile=spacingSystems.find(system=>system.id===recipe.foundations.spacingSystem)??spacingSystems[0];
 const density=recipe.visual.density==='compact'?'compact':recipe.visual.density==='relaxed'?'relaxed':'balanced';
 const width=Number.isFinite(containerWidth)?Math.max(0,containerWidth):1200;
 const values='narrow' in profile&&width<640?profile.narrow[density]:profile.levels[density];
 // An explicit 4/8px choice adapts the original scale; auto preserves source values.
 const unit=recipe.foundations.verticalRhythm==='4'?4:recipe.foundations.verticalRhythm==='8'?8:0;
 const [inside,group,section]=values.map(value=>unit?snapSpacing(value,recipe.foundations):value);
 return {inside,group,section,system:profile.id,label:profile.label,name:profile.name,density,
   responsive:profile.id==='govuk',range:profile.id==='govuk'&&width<640?'narrow':'wide',unit,
   source:profile.source,adopted:profile.adopted};
}
export function spacingSpecification(recipe:RecipeV2){
 const spacing=resolveSpacing(recipe);
 return {schema:'frontend-spacing/v1',selection:{system:spacing.system,density:spacing.density,rounding:recipe.foundations.verticalRhythm??'auto'},
  adopted:spacing.adopted,resolved:{narrow:resolveSpacing(recipe,390),wide:spacing},
  rules:['组内间距小于组间间距，组间间距小于章节间距。','布局间距由父级统一绘制，组件内部间距遵循所选组件实现。','间距表达内容关系，不额外追加分组外框。','文字保持自然高度，间距取整不锁定文本基线。'],
  references:spacingReferences.filter(source=>source.id===spacing.source)};
}
export function spacingVariables(recipe:RecipeV2,width=1200){
 const spacing=resolveSpacing(recipe,width);
 return Object.fromEntries((['inside','group','section'] as const).map(role=>['--f-'+role,spacing[role]+'px']));
}
/** Same 640px boundary as the runtime; nested previews may use a named container. */
export function spacingCss(recipe:RecipeV2){
 const declarations=(width:number)=>Object.entries(spacingVariables(recipe,width)).map(([key,value])=>key+':'+value+';').join('');
 return '.prescription-spacing-host{container:prescription-spacing / inline-size;}\n.prescription-spacing{'+declarations(390)+'}\n'+
 '@container prescription-spacing (min-width:640px){.prescription-spacing{'+declarations(1200)+'}}\n';
}
export const foundationDefaults={...gridDefaults,contentWidth:'auto',lineHeight:'standard',lineLength:'standard',textScript:'cjk',spacingSystem:'carbon',boundary:'space',controlSize:'auto',focusStyle:'surface',colorMode:'palette',numericStyle:'tabular',titleWrap:'balance',targetDevice:'desktop',orientation:'landscape',inputMode:'pointer',buttonShape:'rounded',navigationStyle:'soft',disabledStyle:'muted'};
export const foundationSources=sources;
export const foundationReferences=[
 ...gridReferences,
 {name:'Apple 材质',url:'https://developer.apple.com/design/human-interface-guidelines/materials',use:'玻璃导航层与内容层分离；regular 与 clear 按背景选用'},
 {name:'Apple 输入方式',url:'https://developer.apple.com/design/human-interface-guidelines/pointing-devices',use:'指针、触屏与键盘分别设计反馈与热区'},
 {name:'Apple 按钮',url:'https://developer.apple.com/design/human-interface-guidelines/buttons',use:'形状、层级与内容自适应'},
 {name:'Apple 布局',url:'https://developer.apple.com/design/human-interface-guidelines/layout',use:'按可用空间调整导航、方向和内容结构'},
 {name:'Carbon 间距与网格',url:'https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview',use:'间距分级与布局节奏'},
 {name:'Adobe Spectrum 间距总览',url:'https://spectrum.adobe.com/foundations/layout-and-structure/spacing/spacing-overview',use:'用邻近关系表达归属、边界与结构；区分布局间距和组件间距'},
 {name:'Adobe Spectrum 布局间距',url:'https://spectrum.adobe.com/foundations/layout-and-structure/spacing/layout-spacing',use:'几何级差与语义间距令牌；较小值表达紧密关系，较大值表达独立区域'},
 {name:'GOV.UK 间距',url:'https://design-system.service.gov.uk/styles/spacing/',use:'响应式与静态间距尺度；按屏幕宽度调整章节节奏'},
 {name:'W3C Design System 垂直间距',url:'https://design-system.w3.org/styles/vertical-spacing.html',use:'相邻块级内容共享 Stack 垂直间距'},
 {name:'Radix Themes 文字层级',url:'https://www.radix-ui.com/themes/docs/theme/typography',use:'12–60 像素字阶'},
 {name:'Open Props',url:'https://open-props.style/',use:'非线性缓动'},
 {name:'WCAG 2.2 文字对比',url:'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',use:'AA：常规文字4.5:1；大文字3:1'},
 {name:'WCAG 2.2 点击区',url:'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html',use:'AA：24 CSS像素或符合间距及其他例外条件'},
 {name:'WCAG 2.2 焦点外观',url:'https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance',use:'AAA参考；本项目提供可见键盘焦点'},
 {name:'WAI 单选交互',url:'https://www.w3.org/WAI/ARIA/apg/patterns/radio/',use:'参数单选的键盘行为'},
 {name:'WAI 展开分组',url:'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/',use:'设置分组的标题与展开行为'},
 {name:'Radix 单选组件',url:'https://www.radix-ui.com/primitives/docs/components/radio-group',use:'RadioGroup运行原语'},
 {name:'Apple 触控与对齐',url:'https://developer.apple.com/design/tips/',use:'按设备选择目标尺寸，控件靠近所操作内容'},
 {name:'CSS 标题换行',url:'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap',use:'短标题平衡换行'},
 {name:'CSS 数字字形',url:'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric',use:'变化数值采用等宽数字'},
];

export const foundationOptions={
  targetDevice:[{id:'desktop',label:'电脑'},{id:'tablet',label:'平板'},{id:'phone',label:'手机'}],
  orientation:[{id:'landscape',label:'横屏'},{id:'portrait',label:'竖屏'}],
  inputMode:[{id:'pointer',label:'鼠标键盘'},{id:'touch',label:'触屏'},{id:'hybrid',label:'混合输入'}],
  buttonShape:[{id:'rounded',label:'随圆角'},{id:'capsule',label:'胶囊'},{id:'square',label:'直角'}],
  navigationStyle:[{id:'soft',label:'浅色底'},{id:'icon',label:'图标变化'},{id:'solid',label:'实色底'}],
  disabledStyle:[{id:'muted',label:'灰色'},{id:'faded',label:'半透明'}],
  mediaRatio:mediaRatios,
  gridSystem:gridProfiles.map(profile=>({id:profile.id,label:profile.label})),
  gridGutter:[{id:'auto',label:'随网格'},{id:'16',label:'16'},{id:'24',label:'24'},{id:'32',label:'32'}],
  pageMargin:[{id:'auto',label:'随网格'},{id:'16',label:'16'},{id:'24',label:'24'},{id:'40',label:'40'}],
  verticalRhythm:[{id:'auto',label:'保留原值'},{id:'4',label:'4 像素'},{id:'8',label:'8 像素'},{id:'free',label:'自由'}],
  spacingSystem:spacingSystems.map(system=>({id:system.id,label:system.label})),
  columnRatio:[{id:'two-one',label:'2 : 1'},{id:'three-two',label:'3 : 2'},{id:'golden',label:'黄金比'}],
  grid:[{id:'12',label:'等列排列'},{id:'8',label:'主次分栏'},{id:'editorial',label:'纵向目录'}],
  alignment:[{id:'baseline',label:'居左'},{id:'center',label:'居中'}],
  contentWidth:[{id:'auto',label:'随网格'},{id:'narrow',label:'窄栏'},{id:'standard',label:'标准'},{id:'wide',label:'宽栏'}],
  density:[{id:'compact',label:'紧凑'},{id:'balanced',label:'标准'},{id:'relaxed',label:'宽松'}],
  typeScale:[{id:'major',label:'功能界面'},{id:'minor',label:'内容阅读'},{id:'fluid',label:'展示标题'}],
  lineHeight:[{id:'compact',label:'紧凑'},{id:'standard',label:'标准'},{id:'reading',label:'舒展'}],
  textScript:[{id:'cjk',label:'中文'},{id:'latin',label:'西文'}],
  lineLength:[{id:'short',label:'短行'},{id:'standard',label:'标准'},{id:'long',label:'长行'}],
  contrast:[{id:'aa',label:'标准'},{id:'aaa',label:'高对比'},{id:'soft',label:'柔和背景'}],
  boundary:[{id:'space',label:'留白'},{id:'line',label:'分隔线'},{id:'surface',label:'底色'},{id:'shadow',label:'柔和投影'}],
  geometry:[{id:'sharp',label:'小圆角'},{id:'balanced',label:'标准圆角'},{id:'soft',label:'大圆角'}],
  controlSize:[{id:'auto',label:'随密度与输入'},{id:'compact',label:'紧凑 32px'},{id:'standard',label:'标准 40px'},{id:'touch',label:'触控 44px'},{id:'large',label:'宽裕 48px'}],
  status:[{id:'full',label:'图标与文字'},{id:'quiet',label:'文字变化'},{id:'signal',label:'强调结果'}],
  focusStyle:[{id:'surface',label:'背景变化'},{id:'text',label:'文字变化'}],
  accessibility:[{id:'ready',label:'跟随系统'},{id:'strict',label:'减少动态'}],
  colorMode:[{id:'palette',label:'原配色'},{id:'light',label:'浅色'},{id:'dark',label:'深色'},{id:'system',label:'跟随系统'}],
  numericStyle:[{id:'tabular',label:'等宽数字'},{id:'proportional',label:'随字形宽度'}],
  titleWrap:[{id:'balance',label:'平衡换行'},{id:'wrap',label:'自然换行'}],
} as const;

export function foundationSelections(recipe:RecipeV2) {
 const f={...foundationDefaults,...recipe.foundations};
 const label=(key:keyof typeof foundationOptions,value:string)=>foundationOptions[key].find(option=>option.id===value)?.label??value;
 const values:Record<FoundationTopic,string>={
  environment:[label('targetDevice',f.targetDevice),label('orientation',f.orientation),label('inputMode',f.inputMode)].join(' · '),
  layout:[label('gridSystem',f.gridSystem),label('grid',f.grid),label('alignment',f.alignment),label('contentWidth',f.contentWidth)].join(' · '),
  spacing:[label('spacingSystem',f.spacingSystem),label('density',recipe.visual.density),label('verticalRhythm',f.verticalRhythm)].join(' · '),
  type:[fonts.find(font=>font.id===f.fontFamily)?.label??'系统字体',label('typeScale',f.typeScale),label('lineHeight',f.lineHeight)].join(' · '),
  color:[palettes.find(palette=>palette.id===recipe.visual.palette)?.label??'配色',label('contrast',f.contrast)].join(' · '),
  boundary:[label('boundary',f.boundary),label('geometry',recipe.visual.geometry)].join(' · '),
  controls:[label('buttonShape',f.buttonShape),label('controlSize',f.controlSize),label('navigationStyle',f.navigationStyle)].join(' · '),
  feedback:label('status',f.status),
  access:[label('focusStyle',f.focusStyle),label('accessibility',f.accessibility)].join(' · '),
 };
 return foundationTopics.map(topic=>({id:topic.id,label:topic.label,value:values[topic.id]}));
}
export const foundationPolicies=designContract.map(({id,title,rule})=>({id,label:title,rule}));
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const linear=Array.from({length:256},(_,byte)=>{const v=byte/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
const lightness=([r,g,b]:number[])=>linear[r]*.2126+linear[g]*.7152+linear[b]*.0722;
const luminance=(hex:string)=>lightness(rgb(hex));
const lightRatio=(a:number,b:number)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
export const contrastRatio=(a:string,b:string)=>lightRatio(luminance(a),luminance(b));
const hexColor=(channels:number[])=>'#'+channels.map(v=>v.toString(16).padStart(2,'0')).join('');
const rgbMix=(a:number[],b:number[],amount:number)=>a.map((v,i)=>Math.round(v+(b[i]-v)*amount));
const mix=(a:string,b:string,amount:number)=>hexColor(rgbMix(rgb(a),rgb(b),amount));
type LightRange=[number,number];
const contrastBands=(background:number,minimum:number):LightRange[]=>[[0,(background+.05)/minimum-.05],[(background+.05)*minimum-.05,1]];
const intersectBands=(a:LightRange[],b:LightRange[])=>a.flatMap(([a0,a1])=>b.flatMap(([b0,b1])=>{const low=Math.max(a0,b0),high=Math.min(a1,b1);return low<=high?[[low,high] as LightRange]:[];}));
/** Search both neutral directions and keep the shortest adjustment, including on 8-bit plateaus. */
function closestReadable(preferred:string,backgrounds:number[],minimum:number,onColor=false){
 const rgbStart=rgb(preferred),start=lightness(rgbStart);
 const ranges=backgrounds.reduce((bands,background)=>intersectBands(bands,contrastBands(background,minimum)),[[0,1]] as LightRange[]);
 const candidates=onColor?intersectBands(ranges,[[0,1.05/minimum-.05],[.05*minimum-.05,1]]):ranges;
 let result:string|undefined,distance=Infinity;
 const meets=(value:number)=>backgrounds.every(background=>lightRatio(value,background)>=minimum)&&(!onColor||Math.max(lightRatio(value,0),lightRatio(value,1))>=minimum);
 if(meets(start))return preferred;
 for(const [min,max]of candidates){
  const dark=start>max,neutral=dark?[0,0,0]:[255,255,255];
  let left=0,right=1;
  for(let i=0;i<16;i++){
   const mid=(left+right)/2,tone=lightness(rgbMix(rgbStart,neutral,mid));
   if(dark?tone<=max:tone>=min)right=mid;else left=mid;
  }
  const color=rgbMix(rgbStart,neutral,right),tone=lightness(color);
  if(tone>=min&&tone<=max&&meets(tone)&&right<distance){result=hexColor(color);distance=right;}
 }
 return result;
}
export function readableColor(preferred:string,background:string,minimum=4.5){
 const light=luminance(background);
 return closestReadable(preferred,[light],minimum)??(lightRatio(0,light)>=lightRatio(1,light)?'#000000':'#ffffff');
}
export function resolveFoundation(recipe:RecipeV2,systemMode:'light'|'dark'='light',containerWidth=1200) {
 const f={...foundationDefaults,...recipe.foundations};
 const palette=paletteFor(recipe);
 const mode=f.colorMode==='system'?systemMode:f.colorMode;
 const nativeDark=luminance(palette.colors[1])<.18;
 const dark=mode==='dark'||mode==='palette'&&nativeDark;
 const background=dark?(nativeDark?palette.colors[1]:mix('#121817',palette.colors[0],.12)):nativeDark?'#f4f5f1':palette.colors[1],minimum=f.contrast==='aaa'?7:4.5;
 const preferredInk=dark&&!nativeDark?'#e9eeea':!dark&&nativeDark?'#24312b':palette.colors[0];
 const baseInk=readableColor(preferredInk,background,minimum);
 const tintedPartition=f.boundary==='surface';
 const surfaceWeight=tintedPartition?.09:f.contrast==='soft'?.055:.025;
 const surface=f.materialLayers==='unified'&&!tintedPartition?background:palette.surface&&(dark===nativeDark)?palette.surface:mix(background,baseInk,surfaceWeight);
 const pageLight=luminance(background),surfaceLight=luminance(surface);
 const onSurfaces=(color:string,ratio:number)=>closestReadable(color,[pageLight,surfaceLight],ratio)??readableColor(color,background,ratio);
 const accentOn=(color:string,lights:number[])=>closestReadable(color,lights,minimum,true);
 const ink=onSurfaces(baseInk,minimum);
 const accent=accentOn(palette.colors[2],[pageLight,surfaceLight])??accentOn(palette.colors[2],[pageLight])??baseInk;
 const onAccent=readableColor('#ffffff',accent,minimum);
 const muted=onSurfaces(mix(ink,background,.38),minimum);
 const line=onSurfaces(mix(ink,background,.8),3);
 const surfaceInk=readableColor(ink,surface,minimum),surfaceMuted=readableColor(mix(surfaceInk,surface,.38),surface,minimum),surfaceAccent=accentOn(palette.colors[2],[surfaceLight])??surfaceInk,surfaceOnAccent=readableColor('#ffffff',surfaceAccent,minimum),surfaceLine=readableColor(mix(surfaceInk,surface,.8),surface,3);
 const radix=upstream.radixFontSizes;
 const scale=f.typeScale==='fluid'?{title:radix['font-size-9'],heading:radix['font-size-7'],body:radix['font-size-3']}:f.typeScale==='minor'?{title:radix['font-size-8'],heading:radix['font-size-6'],body:radix['font-size-3']}:{title:radix['font-size-7'],heading:radix['font-size-5'],body:radix['font-size-2']};
 const rhythm=resolveSpacing(recipe,containerWidth);
 const gridSystem=resolveGrid(f,containerWidth);
 const touch=f.inputMode!=='pointer';
 const resolvedControl=controlTokens(recipe),radius=resolvedControl.containerRadius;
 return {environment:{device:f.targetDevice,orientation:f.orientation,input:f.inputMode,touch},mode:dark?'dark' as const:'light' as const,font:fonts.find(font=>font.id===f.fontFamily)?.css??fonts[0].css,colors:{background,surface,ink,muted,accent,onAccent,line,surfaceInk,surfaceMuted,surfaceAccent,surfaceOnAccent,surfaceLine,success:onSurfaces('#27714d',minimum),danger:onSurfaces('#b33e32',minimum)},type:{...scale,label:14,numeric:f.numericStyle==='proportional'?'proportional-nums':'tabular-nums',wrap:f.titleWrap==='wrap'?'wrap':'balance',lineHeight:({compact:1.45,standard:1.65,reading:1.9} as Record<string,number>)[f.lineHeight]??1.65,script:f.textScript==='latin'?'latin':'cjk',measureUnit:f.textScript==='latin'?'ch':'ic',measure:(f.textScript==='latin'?{short:45,standard:66,long:80}:{short:22,standard:32,long:40})[f.lineLength as 'short'|'standard'|'long']??(f.textScript==='latin'?66:32)},spacing:rhythm,layout:{maxWidth:gridSystem.maxWidth,grid:f.grid,alignment:f.alignment,mediaRatio:gridSystem.mediaRatio,inset:gridSystem.margin,system:gridSystem},shape:{radius,inset:8,outerRadius:radius+8,boundary:f.boundary},control:{...resolvedControl,navigation:f.navigationStyle==='underline'?'icon':f.navigationStyle,disabled:f.disabledStyle},feedback:f.status,focus:f.focusStyle==='text'?'text':'surface',contrastMinimum:minimum,reducedMotion:recipe.motion.reducedMotion||f.accessibility==='strict',motion:{duration:recipe.motion.reducedMotion||f.accessibility==='strict'?0:180,ease:upstream.easing['ease-out-3']}};
}
export function foundationVariables(recipe:RecipeV2,systemMode:'light'|'dark'='light',containerWidth=1200):Record<string,string> {
 const t=resolveFoundation(recipe,systemMode,containerWidth),vars:Record<string,string>={...gridVariables(recipe.foundations,containerWidth),...controlSizeVariables(t.control,"--f-")};
 for(const [name,value]of Object.entries(t.colors))vars['--f-'+name.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())]=value;
 Object.assign(vars,{'--f-font':t.font,'--f-title':t.type.title+'px','--f-heading':t.type.heading+'px','--f-body':t.type.body+'px','--f-label':t.type.label+'px','--f-leading':String(t.type.lineHeight),'--f-measure':t.type.measure+t.type.measureUnit,'--f-inside':t.spacing.inside+'px','--f-group':t.spacing.group+'px','--f-section':t.spacing.section+'px','--f-width':t.layout.maxWidth+'px','--f-page-inset':t.layout.inset+'px','--f-radius':t.shape.radius+'px','--f-outer-radius':t.shape.outerRadius+'px','--f-control':t.control.height+'px','--f-icon':t.control.icon+'px','--f-duration':t.motion.duration+'ms','--f-ease':t.motion.ease});
 Object.assign(vars,{'--f-button-radius':t.control.radius+'px','--f-hit-area':t.control.hitArea+'px','--f-numeric':t.type.numeric,'--f-title-wrap':t.type.wrap,'--f-color-scheme':t.mode});
 // Relative text sizes follow browser text scaling; geometry stays in CSS pixels.
 for(const [key,value]of Object.entries({title:t.type.title,heading:t.type.heading,body:t.type.body,label:t.type.label}))vars['--f-'+key]=value/16+'rem';
 return vars;
}
export const foundationStyle=(recipe:RecipeV2,mode?:'light'|'dark',width?:number)=>foundationVariables(recipe,mode,width) as CSSProperties;
export function foundationCss(recipe:RecipeV2){const block=(mode:'light'|'dark')=>':root {\n'+Object.entries(foundationVariables(recipe,mode)).map(([key,value])=>'  '+key+': '+value+';').join('\n')+'\n}\n';return '/* 前端处方：基础规范。来源与许可证见 foundation.sources.json。 */\n'+block('light')+(recipe.foundations.colorMode==='system'?'@media (prefers-color-scheme: dark) {\n'+block('dark')+'}\n':'')+'@media(max-width:639.98px){:root{'+Object.entries(spacingVariables(recipe,390)).map(([key,value])=>key+':'+value+';').join('')+'}}\n'+spacingCss(recipe)+gridCss(recipe.foundations);}
export function foundationMetrics(recipe:RecipeV2){const t=resolveFoundation(recipe);return [{label:'正文对比',value:contrastRatio(t.colors.ink,t.colors.background),minimum:t.contrastMinimum,unit:':1'},{label:'次级文字',value:contrastRatio(t.colors.surfaceMuted,t.colors.surface),minimum:t.contrastMinimum,unit:':1'},{label:'按钮文字',value:contrastRatio(t.colors.onAccent,t.colors.accent),minimum:t.contrastMinimum,unit:':1'},{label:'控件边线',value:contrastRatio(t.colors.line,t.colors.background),minimum:3,unit:':1'},{label:'操作高度',value:t.control.height,minimum:24,unit:' 像素'}];}

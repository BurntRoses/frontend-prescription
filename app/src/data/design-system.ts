import {normalizeEffect,effectScopes,effectOptions,effectParameters,effectCombinations,effectCatalog} from './effect-presets';
import {buttonMotionInstructions,buttonMotionSpec,buttonPressLabels} from './button-motion';
import {paletteFor,selectedPalettes} from './palette-system';
import {foundationPasses,foundationPassIds,normalizeFoundationPasses} from './foundation-process';
import {controlSizeVariables} from './control-tokens';
import type {RecipeV2} from './catalog';
import {normalizeDesignBrief,directionFor,designSteps,stepDecisions,organizationForGrid} from './design-brief';
import {resolveFoundation,foundationDefaults,spacingSpecification} from './foundations';
import {copyTones} from './copy-library';
import designContract from './design-contract.json';
import notices from './package-metadata.json';
import {selectedDesignPrinciples,principleSources} from './design-principles';
import foundationSources from './vendor/foundation-sources.json';

import type {EffectId,EffectConfig,SurfaceScope} from './effect-types';
export type {EffectId,EffectConfig,SurfaceScope} from './effect-types';
/** Existing recipe axes remain the sole owners of color, type, shape, density and timing. */
export type DesignLanguage=NonNullable<RecipeV2['designLanguage']>;
const families=['按钮','输入','选择','导航','卡片','浮层','反馈'];
export const effectDefinitions=effectCatalog;
const bounded=(value:unknown,fallback:number,min=0,max=100)=>typeof value==='number'&&Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback;
const enumValue=<const T extends string>(v:unknown,values:readonly T[],fallback:T):T=>values.includes(v as T)?v as T:fallback;
/** Legacy instance data migrates only explicit style intent, never demo values or library identities. */
export function migrateDesignLanguage(recipe:RecipeV2):DesignLanguage{
 const previous=recipe.designLanguage;
 const button=recipe.components?.find(c=>c.parameters?.buttonSystem)?.parameters;
 const legacyGlass=recipe.systemPresetId==='liquid-glass-system';
 return {
  version:1,
  edges:{shadow:enumValue(previous?.edges?.shadow??({contact:'soft',raised:'lifted',none:'none'} as Record<string,string>)[String(button?.button_shadow)],['none','soft','lifted'],'soft'),highlight:enumValue(previous?.edges?.highlight??({edge:'edge',pointer:'directional',none:'none'} as Record<string,string>)[String(button?.button_light)],['none','edge','directional'],'none')},
  interaction:{selection:enumValue(previous?.interaction?.selection,['tint','fill','mark'],'tint'),hover:enumValue(previous?.interaction?.hover,['surface','light'],'surface'),press:enumValue(previous?.interaction?.press,['inset','compress'],'inset'),release:enumValue(previous?.interaction?.release,['smooth','spring'],'spring'),feedback:enumValue(previous?.interaction?.feedback,['inline','toast'],'inline')},
  effects:Object.fromEntries((Object.keys(effectDefinitions) as EffectId[]).map(id=>[id,normalizeEffect(id,{...previous?.effects?.[id],enabled:previous?.effects?.[id]?.enabled??(id==='liquidGlass'&&legacyGlass)})])),
  locks:[...new Set((previous?.locks??[]).filter(path=>/^(foundations|visual|motion|content|designLanguage|designBrief)\./.test(path)&&!path.startsWith('content.overrides')&&!path.startsWith('content.drafts')))],
 };
}
export function designValue(recipe:RecipeV2,path:string):unknown{return path.split('.').reduce<unknown>((value,key)=>value&&typeof value==='object'?(value as Record<string,unknown>)[key]:undefined,recipe);}
/** A single immutable path writer supports effects and existing axes without copying untouched branches. */
export function setDesignValue(recipe:RecipeV2,path:string,value:unknown):RecipeV2{
 if(Object.is(designValue(recipe,path),value))return recipe;
 const assign=(object:Record<string,unknown>|undefined,keys:string[]):Record<string,unknown>=>{const [key,...tail]=keys;return {...object,[key]:tail.length?assign(object?.[key] as Record<string,unknown>|undefined,tail):value};};
 const base=path.startsWith('designLanguage.')&&!recipe.designLanguage?{...recipe,designLanguage:migrateDesignLanguage(recipe)}:recipe;
 return {...assign(base as unknown as Record<string,unknown>,path.split('.')),overrides:[...new Set([...(recipe.overrides??[]),path])]} as RecipeV2;
}
export function toggleDesignLock(recipe:RecipeV2,path:string):RecipeV2{
 const language=migrateDesignLanguage(recipe),locks=language.locks??[];
 return {...recipe,designLanguage:{...language,locks:locks.includes(path)?locks.filter(key=>key!==path):[...locks,path]}};
}
export function toggleEffectScope(recipe:RecipeV2,id:EffectId,scope:SurfaceScope):RecipeV2{
 const config=migrateDesignLanguage(recipe).effects![id]!,selected=config.scopes!;
 const options=effectDefinitions[id].scopes,hasScope=selected.includes(scope);
 if(!options.includes(scope)||hasScope&&selected.length===1)return recipe;
 const scopes=options.filter(option=>option===scope?!hasScope:selected.includes(option));
 return setDesignValue(recipe,`designLanguage.effects.${id}.scopes`,scopes);
}
type EffectCombination=typeof effectCombinations[number];
type EffectSettings=NonNullable<DesignLanguage['effects']>;
const effectIds=Object.keys(effectDefinitions) as EffectId[];
function sameEffect(id:EffectId,current:EffectConfig,expected:EffectConfig){
 if(!expected.enabled)return !current.enabled;
 return current.enabled&&current.variant===expected.variant&&
  current.scopes!.length===expected.scopes!.length&&current.scopes!.every(scope=>expected.scopes!.includes(scope))&&
  effectParameters(id,expected).every(({key})=>Object.is(current[key],expected[key]))&&
  (id!=='spatial'||current.shape===expected.shape&&current.environment===expected.environment);
}
function matchesCombination(effects:EffectSettings,combination:EffectCombination){
 return effectIds.every(id=>sameEffect(id,effects[id]!,normalizeEffect(id,combination.effects[id])));
}
/** A starting preset replaces the active effect stack and retains inactive settings. */
export function applyEffectCombination(recipe:RecipeV2,id:string):RecipeV2{
 const combination=effectCombinations.find(item=>item.id===id);if(!combination)return recipe;
 const effects=migrateDesignLanguage(recipe).effects!;
 let next=recipe;
 for(const effect of effectIds){
  const current=effects[effect]!,expected=normalizeEffect(effect,combination.effects[effect]);
  if(sameEffect(effect,current,expected))continue;
  const path=`designLanguage.effects.${effect}`;
  next=expected.enabled?setDesignValue(next,path,expected):setDesignValue(next,path+'.enabled',false);
 }
 return next;
}
export function activeEffectCombination(effects:EffectSettings){
 return effectCombinations.find(combination=>matchesCombination(effects,combination))?.id;
}
export function effectCombinationMatches(recipe:RecipeV2,id:string){
 return activeEffectCombination(migrateDesignLanguage(recipe).effects!)===id;
}
export function resolveDesignSystem(recipe:RecipeV2,systemMode:'light'|'dark'='light',width=1200){
 const foundation=resolveFoundation(recipe,systemMode,width),language=migrateDesignLanguage(recipe);
 const edges=language.edges!,interaction=language.interaction!;
 const effects=(Object.keys(effectDefinitions) as EffectId[]).flatMap(id=>{
  const config=language.effects?.[id];if(!config?.enabled)return [];
  const definition=effectDefinitions[id],installed=notices.find(n=>n.name===definition.packageName);
  return [{id,name:definition.name,amount:config.amount??40,variant:config.variant!,shape:config.shape??'ring',speed:config.speed??30,scale:config.scale??50,frost:config.frost,thickness:config.thickness,dispersion:config.dispersion,roughness:config.roughness,ior:config.ior,environment:config.environment,duration:config.duration,stagger:config.stagger,scopes:config.scopes??[...definition.targets],source:{id:definition.source,url:definition.url,license:definition.license,version:installed?.version??(id==='liquidGlass'?'fb0e2dd45c1c76f2385dabffbb448c1099cd19cc':'local'),adoption:definition.use}}];
 });
 const motion={profile:recipe.motion.profile,spring:bounded(recipe.motion.spring,62),scrollMode:recipe.motion.scrollMode,reduced:foundation.reducedMotion,duration:foundation.reducedMotion?0:recipe.motion.profile==='precise'?140:recipe.motion.profile==='fluid'?320:220,ease:recipe.motion.profile==='precise'?'cubic-bezier(.2,.8,.2,1)':recipe.motion.profile==='spring'?`cubic-bezier(.2,${1+bounded(recipe.motion.spring,62)/200},.35,1)`:'cubic-bezier(.16,1,.3,1)'};
 const button=buttonMotionSpec(interaction.press!,interaction.release!,motion.spring);
 const tone=copyTones.find(t=>t.id===recipe.content.toneId)??copyTones[0];
 const chosenBase={...recipe,foundations:{...foundationDefaults,actionHierarchy:'accent',materialLayers:'separate',...recipe.foundations},designBrief:normalizeDesignBrief(recipe.designBrief),designLanguage:language};
 const construction=designSteps.map((step,index)=>({id:step.id,label:step.label,dependsOn:designSteps.slice(0,index).map(previous=>previous.id),decisions:stepDecisions[step.id].flatMap(decision=>{const selected=decision.choices.find(choice=>Object.entries(choice.values).every(([path,value])=>Object.is(designValue(chosenBase as unknown as RecipeV2,path),value)));return selected?[{id:decision.id,label:decision.label,choice:selected.id,name:selected.label,rule:selected.rule}]:[];})}));
 const locks=(language.locks??[]).map(path=>({path,value:designValue({...recipe,designLanguage:language},path)}));
 return {schema:'frontend-design-system/v1' as const,construction,intent:{...normalizeDesignBrief(recipe.designBrief),label:directionFor(recipe).label,rule:directionFor(recipe).rule},scope:foundation.environment,families,tokens:foundation,colorSchemes:selectedPalettes(recipe).map(id=>{const palette=paletteFor(recipe,id);return {id,label:palette.label,active:id===recipe.visual.palette,ink:palette.colors[0],background:palette.colors[1],accent:palette.colors[2],surface:palette.surface};}),
  basics:{startingPoint:'system-native',selected:normalizeFoundationPasses(recipe.designBrief?.foundationRules),active:foundationPassIds},
  rules:{icons:{language:recipe.visual.iconLanguage,weight:recipe.visual.iconLanguage==='signal'?'bold' as const:recipe.visual.iconLanguage==='character'?'duotone' as const:'regular' as const,state:recipe.visual.iconLanguage==='weight'?'fill':'geometry'},layout:{organization:organizationForGrid(foundation.layout.system.id),grid:foundation.layout.system,spacing:foundation.spacing,density:recipe.visual.density},type:{family:foundation.font,...foundation.type},color:{...foundation.colors,hierarchy:enumValue(recipe.foundations.actionHierarchy,['accent','neutral','soft'],'accent')},surface:{material:recipe.visual.material,geometry:recipe.visual.geometry,layers:enumValue(recipe.foundations.materialLayers,['separate','unified'],'separate')},edges:{boundary:enumValue(recipe.foundations.boundary,['space','line','surface'],'space'),...edges},interaction:{...interaction,disabled:enumValue(foundation.control.disabled,['muted','desaturated'],'muted'),focus:foundation.focus},motion:{...motion,button},copy:{toneId:tone.id,name:tone.label,principles:[...tone.principles],avoid:tone.avoid}},effects,locks,
  valuePolicy:{default:'reference',locked:'exact',color:normalizeDesignBrief(recipe.designBrief).colorPolicy,content:'target-project',relations:['标题大于正文，正文大于辅助标签','组内间距 < 组间间距 < 章节间距','内外圆角依据嵌套内距连续过渡','同一边界由组件自身绘制一次']},
  principles:selectedDesignPrinciples(recipe).map(({id,title,rule,references})=>({id,title,rule,references})),
  mandatory:designContract.map(({id,title,when,rule,acceptance,version})=>({id,title,when,rule,acceptance,version})),
  sources:[...foundationSources.map(source=>({id:source.name,url:typeof source.repository==='string'?source.repository:source.repository.url.replace(/^git\+/,''),version:source.version,license:source.license,adoption:'共享字阶、间距与缓动令牌'})),...principleSources.filter(source=>selectedDesignPrinciples(recipe).some(rule=>rule.references.some(ref=>ref.source===source.id))).map(source=>({id:source.id,url:source.repository,version:source.commit,license:source.license,adoption:'已选设计原则'})),{id:'radix',url:'https://github.com/radix-ui/primitives',version:notices.find(n=>n.name==='@radix-ui/react-dialog')?.version??'installed',license:'MIT',adoption:'开关、复选框、选择、对话框与焦点行为'},{id:'phosphor',url:'https://github.com/phosphor-icons/react',version:notices.find(n=>n.name==='@phosphor-icons/react')?.version??'installed',license:'MIT',adoption:'统一图标字重与状态'},{id:'motion',url:'https://github.com/motiondivision/motion',version:notices.find(n=>n.name==='motion')?.version??'installed',license:'MIT',adoption:'弹簧、布局与可中断转场'},...effects.map(effect=>effect.source)],
 };
}
export type DesignSystemSpec=ReturnType<typeof resolveDesignSystem>;
export function designSystemVariables(spec:DesignSystemSpec):Record<string,string>{
 const {tokens:t,rules:r}=spec;
 const materialFill:Record<string,string>={
  matte:'none',
  paper:'repeating-linear-gradient(0deg,transparent 0 2px,color-mix(in srgb,var(--ds-ink) 3%,transparent) 2px 3px),repeating-linear-gradient(90deg,transparent 0 3px,color-mix(in srgb,var(--ds-ink) 2%,transparent) 3px 4px)',
  glass:'linear-gradient(130deg,#ffffff24,transparent 55%)',
  metal:'linear-gradient(115deg,transparent 10%,#ffffff60 32%,transparent 48%,#0000000a 65%,transparent 80%),repeating-linear-gradient(0deg,transparent 0 2px,#ffffff16 2px 3px)',
  ink:'radial-gradient(ellipse at 25% 0%,#ffffff42,transparent 55%),linear-gradient(160deg,transparent 50%,#00000012)',
 };
 const vars:Record<string,string>={...controlSizeVariables(t.control,"--ds-"),'--ds-material-fill':materialFill[r.surface.material]??materialFill.matte};
 for(const [key,value]of Object.entries(t.colors))vars['--ds-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())]=value;
 return {...vars,'--ds-font':t.font,'--ds-radius':t.shape.radius+'px','--ds-outer-radius':t.shape.outerRadius+'px','--ds-button-radius':t.control.radius+'px','--ds-control':t.control.height+'px','--ds-hit':t.control.hitArea+'px','--ds-title':t.type.title+'px','--ds-heading':t.type.heading+'px','--ds-body':t.type.body+'px','--ds-leading':String(t.type.lineHeight),'--ds-measure':t.type.measure+t.type.measureUnit,'--ds-inside':t.spacing.inside+'px','--ds-group':t.spacing.group+'px','--ds-section':t.spacing.section+'px','--ds-page-inset':t.layout.inset+'px','--ds-width':t.layout.maxWidth+'px','--ds-columns':String(t.layout.system.columns),'--ds-card-span':String(t.layout.system.cardSpan),'--ds-board-span':String(Math.max(1,Math.floor(t.layout.system.columns/2))),'--ds-main-track':t.layout.system.requestedRatio+'fr','--ds-main-span':String(t.layout.system.main),'--ds-aside-span':String(t.layout.system.aside),'--ds-grid-gutter':t.layout.system.gutter+'px','--ds-media-ratio':t.layout.mediaRatio==='auto'?'16 / 7':t.layout.mediaRatio,'--ds-duration':r.motion.duration+'ms','--ds-ease':r.motion.ease,'--ds-shadow':r.edges.shadow==='none'?'none':r.edges.shadow==='lifted'?'0 16px 40px color-mix(in srgb,var(--ds-ink) 14%,transparent)':'0 4px 16px color-mix(in srgb,var(--ds-ink) 7%,transparent)'};
}
/** The main document describes relationships; computed tokens are reference implementation values. */
export function designSystemDocument(recipe:RecipeV2){
 const spec=resolveDesignSystem(recipe),{rules:r,tokens:t}=spec;
 const labels=(value:string,options:Record<string,string>)=>options[value]??value;
 const layout = stepDecisions.structure[0].choices.find(choice => choice.id === r.layout.organization)!;
 const spacing = spacingSpecification(recipe);
 const narrowSpacing = spacing.resolved.narrow;
 return [
 '# 前端设计方案','',
 '## 设计方向','',spec.intent.label+'。'+spec.intent.rule,
 `设备：${labels(t.environment.device,{desktop:'桌面',phone:'手机',both:'多端'})}；方向：${labels(t.environment.orientation,{adaptive:'随屏幕',portrait:'竖屏',landscape:'横屏'})}；输入：${labels(t.environment.input,{pointer:'鼠标与键盘',touch:'触屏',hybrid:'混合输入'})}。`,
 '', '## 基础实施','',
 '从系统默认组件开始，依次规范对齐、间距、文字、对比、控件与反馈。',
 ...foundationPasses.filter(pass=>normalizeFoundationPasses(recipe.designBrief?.foundationRules).includes(pass.id)).map(pass=>'- '+pass.label+'：'+pass.rule),
 '', '## 页面组织','',
 `页面版式采用${layout.label}。${layout.rule}`,
 `内容密度为${labels(r.layout.density,{compact:'紧凑',balanced:'均衡',relaxed:'舒展'})}。版心${labels(recipe.foundations.contentWidth??'auto',{auto:'随版式',narrow:'采用窄栏',standard:'采用标准宽度',wide:'采用宽栏'})}，最大宽度 ${t.layout.maxWidth} px。采用${r.layout.grid.label}对齐。`,
 `间距采用${r.layout.spacing.name}。组内 ${r.layout.spacing.inside} px，组间 ${r.layout.spacing.group} px，章节 ${r.layout.spacing.section} px。` + (r.layout.spacing.responsive ? `容器窄于 640 px 时分别使用 ${narrowSpacing.inside}、${narrowSpacing.group} 和 ${narrowSpacing.section} px。` : ''),
 '相关内容共用起点与基线。按目标项目的内容安排区块数量、顺序和页面长度。',
 '图形按自身容器确定比例、取景与留白。横图、竖图和近方形分别编排；完整主体、投影与运动范围共同缩放。三维相机按长宽比取景，像素分辨率与显示尺寸独立。',
 '', '## 视觉语言','',
 `字体方向：${t.font}。${labels(recipe.foundations.typeScale,{major:'界面字阶紧凑，标题、分组、正文和标签依次区分',minor:'正文字阶优先服务连续阅读，章节以字号、字重和间距区分',fluid:'展示标题随容器放大，正文与操作保留独立的可读尺度'})}。`,
 spec.intent.colorPolicy==='project'?'色彩沿用目标项目的品牌色。根据背景、表面、文字、强调和状态角色重新取值，保持所选强调关系与对比。参考色卡用于观察效果。':'采用参考色卡的颜色角色与冷暖关系，按目标品牌、内容和对比要求调整取值。',
 `强调关系：${labels(r.color.hierarchy,{accent:'强调色集中于主要动作和当前选中',neutral:'中性色承担结构，强调色用于少量定位',soft:'低饱和表面表达层次，文字保持清晰'})}。成功、警告和错误使用独立语义。`,
 ...(spec.intent.colorPolicy==='reference'?spec.colorSchemes.map(scheme=>`- ${scheme.label}${scheme.active?'（当前预览）':''}：背景 ${scheme.background}；文字 ${scheme.ink}；强调 ${scheme.accent}${scheme.surface?'；表面 '+scheme.surface:''}。`):[]),
 '', '## 组件生成规则','',
 `轮廓：${labels(recipe.visual.geometry,{sharp:'低圆角、清晰轮廓',balanced:'连续圆角和均衡重量',soft:'柔和轮廓和连续过渡'})}。容器、控件、浮层共用尺度层级；内外圆角依据嵌套内距衔接。控件尺寸按输入方式和内容确定。`,
 `基础表面：${labels(r.surface.material,{matte:'哑光',paper:'纸面',glass:'半透明',metal:'金属',ink:'釉面'})}；分区：${labels(r.edges.boundary,{space:'留白',line:'细线',surface:'底色'})}；投影：${labels(r.edges.shadow!,{none:'无投影',soft:'轻投影',lifted:'悬浮投影'})}。同一边界由组件自身绘制一次。`,
 `图标：${labels(recipe.visual.iconLanguage,{weight:'同一图标系统内以线面切换表达状态',signal:'使用同组粗线条图标，笔画粗细一致',character:'使用双色图标，用明暗区分主次笔画'})}。`,
 '按钮用动词说明操作。主要动作保留文字，可以配图标。仅用图标的操作须有可访问名称，悬停或键盘聚焦时可查其含义。收藏等开关暴露选中状态。图标在同组保持一致尺寸与笔画，状态反馈时按钮占位和命中范围保持稳定。',
 '按钮、输入、选择、导航、卡片和浮层共用尺度与交互规则，按目标项目的业务任务组合。',
 '按钮与字段采用基准档，页签、选项与图标操作采用次一级；同类同级等高。文字自然撑开宽度，长文可换行，窄栏按内容重排。密度调整共用尺度；展示卡片按样张比例确定高度。禁止为填满布局放大控件。',
 '可见轮廓与点击区域分别定义。触屏点击区至少 44px，鼠标键盘采用紧凑尺度；复选标记和开关保持自身尺寸，标签提供完整点击区。',
 '', '## 交互节奏','',
 `选中：${labels(r.interaction.selection!,{tint:'浅色表面与图标',fill:'实色表面',mark:'图标与文字'})}；按下：${buttonPressLabels[r.motion.button.mode]}；反馈：${r.interaction.feedback==='toast'?'短时通知':'操作内部'}。`,
 '悬停面向指针，触屏主要操作直接可见。键盘焦点用内部表面、文字或图标表示；保留导航、焦点返回与状态语义。',
 '加载、成功、错误、禁用和空状态按真实结果表达。操作反馈保持位置稳定，表单校验靠近字段。',
 buttonMotionInstructions(r.motion.button),
 `运动：${labels(r.motion.profile,{precise:'利落',spring:'弹性',fluid:'柔顺',spatial:'空间',scroll:'滚动叙事'})}；动画绑定真实状态，采用非线性缓动或弹簧，可中断、反向和连续衔接。减少动态${r.motion.reduced?'已启用':'跟随系统'}。`,
 '', '## 效果叠加','',
 ...(spec.effects.length?spec.effects.map(effect=>{
  const config={...effect,enabled:true};
  const parameters=effectParameters(effect.id,config).map(parameter=>parameter.label+' '+String(config[parameter.key]??parameter.value)+(parameter.unit??''));
  return `- ${effect.name}：${effectOptions[effect.id].variants.find(item=>item.id===effect.variant)?.label??effect.variant}；应用于${effect.scopes.map(scope=>effectScopes[scope]).join('、')}。参考参数：${parameters.join('；')}${effect.id==='spatial'?'；形体 '+({ring:'圆环',knot:'环结',pebble:'卵石'}[effect.shape])+'；灯光 '+({studio:'柔光',warm:'暖光',contrast:'明暗'}[effect.environment??'studio']):''}。${effect.source.adoption}。`;
 }):['当前方案采用基础表面。']),
 '', '## 文案规则','',
 ...r.copy.principles.map(rule=>'- '+rule),
 '- 按目标项目的事实、对象和动作撰写标题、按钮、空状态与结果反馈。',
 `- 禁用表达：${r.copy.avoid}。`,
 '', '## 实施顺序','',
 '1. 读取目标项目的内容、任务、品牌与使用环境。',
 '2. 依次建立布局、字阶、颜色角色、轮廓与组件状态的共享令牌。',
 '3. 按业务任务选择成熟行为原语，生成目标项目需要的组件与页面。',
 '4. 逐层叠加所选表面、光影和动态，保持前面的关系。',
 '5. 检查长短内容、密度变化、输入方式与真实操作，完成项目所需状态。',
 '', '## 参考取值','',
 '以下值用于样张与初始令牌。具体项目按内容、容器和设备调整，锁定项精确执行。',
 `- 标题 / 章节 / 正文：${t.type.title} / ${t.type.heading} / ${t.type.body}px；行高 ${t.type.lineHeight}。`,
 `- 容器 / 控件圆角：${t.shape.radius} / ${t.control.radius}px。`,
 `- 按钮 / 字段：${t.control.height} / ${t.control.field}px；页签 / 选项 / 图标操作：${t.control.tab} / ${t.control.choice} / ${t.control.iconButton}px；标记 ${t.control.mark}px；最小点击区 ${t.control.hitMinimum}px。`,
 ...(spec.intent.colorPolicy==='reference'?[`- 背景 ${t.colors.background}；内容 ${t.colors.ink}；强调 ${t.colors.accent}；强调上文字 ${t.colors.onAccent}。`]:[]),
 `- 动画时长 ${r.motion.duration}ms；回弹 ${r.motion.spring}/100。`,
 ...(spec.locks.length?['','## 锁定项','',...spec.locks.map(lock=>`- ${lock.path} = ${JSON.stringify(lock.value)}`)]:[]),
 ...(spec.principles.length?['','## 已选原则','',...spec.principles.map(rule=>'- '+rule.title+'：'+rule.rule)]:[]),
 '', '## 质量约束','',...spec.mandatory.map(rule=>'- '+rule.id+' '+rule.title+'。适用条件　'+rule.when+' '+rule.rule+' 验收　'+rule.acceptance),
 '', '## 来源与许可','',...spec.sources.map(source=>`- ${source.id} · ${source.version} · ${source.license} · ${source.url}；${source.adoption}`),...spacing.references.map(reference=>`- ${reference.name} · ${reference.url}`),'',
 ].join('\n');
}

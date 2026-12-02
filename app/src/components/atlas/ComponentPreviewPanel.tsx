import {alternativesFor,componentLanguage,componentPoolKey,componentRole} from '../../data/component-pools';
import {useAssetFlow} from './useAssetFlow';
import {InteractionEffectControls} from './InteractionEffectControls';
import './effect-preview-heading.css';
import {EffectSourceLink} from '../design-system/EffectSourceLink';
import {useComponentDraft} from './useComponentDraft';
import {useReducedPreference} from './useReducedPreference';
import {componentStates,resolveComponentState} from './component-state';
import {buttonItemId} from './buttons/model';
import {workbenchButtonParameters} from './buttons/project';
import {Disclosure} from '../studio/Disclosure';
import {isGlassScene} from '../../data/glass-settings';
import {IconButton,ParameterRow,SwitchControl} from '../studio/ControlPrimitives';
import { MaterialControls } from '../materials/MaterialControls';
import { lazy,Suspense,useId,useReducer,useRef, type Dispatch, type SetStateAction } from 'react';
import { ArrowCounterClockwise,DownloadSimple,SlidersHorizontal,ArrowsOutSimple,X } from '@phosphor-icons/react';
import {motion,AnimatePresence} from 'motion/react';
import { atlasItemFor, specimenTokens, designFor, type AtlasItem } from '../../data/atlas';
import {applyVisualPreset, visualPresets, type VisualPreset} from '../../data/visual-presets';
import { saveComponent } from '../../data/component-designs';
import type { RecipeV2 } from '../../data/catalog';
import { ActionButton } from '../StudioControls';
import { ChoiceGroup } from '../studio/ChoiceGroup';
import { SpecimenRenderer } from './SpecimenRenderer';
import { designName } from '../../data/design-names';
import {useComponentWorkspace} from './ComponentWorkspaceContext';
import {iconSource} from './icons/model';
import {resetTableDemo} from './tables/model';
const ChartControls=lazy(()=>import('./charts/ChartControls').then(module=>({default:module.ChartControls})));
const TableControls=lazy(()=>import('./tables/TableControls').then(module=>({default:module.TableControls})));
const ScrollControls=lazy(()=>import('./scroll/ScrollControls').then(module=>({default:module.ScrollControls})));
const OpticalControls=lazy(()=>import('../materials/OpticalControls').then(module=>({default:module.OpticalControls})));
const IconControls=lazy(()=>import('./icons/IconControls').then(module=>({default:module.IconControls})));

function effectForVariant(componentId: string, variant: string) {
  return visualPresets.find(preset => preset.componentId === componentId && preset.variant === variant);
}

function EffectHeading({preset, recipe}: {preset: VisualPreset; recipe: RecipeV2}) {
  const reducedPreference = useReducedPreference();
  const reduced = reducedPreference || recipe.motion.reducedMotion || recipe.foundations.accessibility === 'strict';
  const accessibleHints: Record<string, string> = {
    'micro-magnetic': '轻点书签以切换收藏。', 'micro-blur-fade': '已减少动态，直接显示标题和正文。',
    'scroll-narrative': '已减少动态，可滚动浏览各节。',
  };
  const detail = reduced ? accessibleHints[preset.id] ?? accessibleHints[preset.group] ?? preset.detail : preset.detail;
  return <div className="component-effect-title"><div className="effect-title-line"><strong>{preset.name}</strong>
    <EffectSourceLink id={preset.source.id} repository={preset.source.repository} originalName={preset.source.originalName}/></div>
    <p className="effect-interaction-hint">{detail}</p></div>;
}

type StageProps = {
  item: AtlasItem;
  recipe: RecipeV2;
  variant: string;
  state: string;
  useProjectTheme: boolean;
  parameters: Record<string, string | number | boolean>;
  reset?: number;
};

function ComponentStage({item, recipe, variant, state, useProjectTheme, parameters, reset = 0}: StageProps) {
  const buttonSystem = item.id === 'shadcn/button' && !!parameters.buttonSystem;
  return <div className="component-preview-stage" data-family={item.family} data-variant={variant} data-system={item.source === 'rdev-glass' && isGlassScene(variant)}>
    <div className="component-live-specimen" style={specimenTokens(item.source, recipe, useProjectTheme || buttonSystem)}>
      <SpecimenRenderer key={item.id + ':' + reset} item={item} variant={variant} parameters={parameters}
        reduced={recipe.motion.reducedMotion || recipe.foundations.accessibility === 'strict'}
        disabled={state === 'disabled'} invalid={state === 'error'} design={useProjectTheme ? designFor(recipe) : undefined}/>
    </div>
  </div>;
}

function stageLayout(item: AtlasItem, kind: string) {
  return {
    'data-immersive': ['glass','spatial','optical','scroll','collection','icons'].includes(kind) || item.name === 'System',
    'data-scroll': kind === 'scroll', 'data-icons': kind === 'icons',
    'data-table': item.family === 'table' && ['mantine','antd','mui'].includes(item.source),
    'data-chart': item.family === 'chart' && item.source === 'recharts',
  };
}

/** Compare the stored recipe for the same purpose, even when a different library supplied the previous control. */
export function AppliedEffectPreview({recipe, mode = 'effect'}: {recipe: RecipeV2; mode?: 'effect' | 'component'}) {
  const {activeId, selection, variant} = useComponentWorkspace();
  const active = activeId ? atlasItemFor(activeId) : undefined;
  const label = mode === 'effect' ? '修改前的效果' : '修改前的组件';
  const exact = recipe.components?.find(component => component.id === activeId);
  const workbenchButton = mode === 'component' && activeId === buttonItemId && !!selection?.parameters.buttonSystem;
  const saved = exact ?? (mode === 'component' && active ? recipe.components?.find(component => {
    const previous = atlasItemFor(component.id);
    return previous && componentPoolKey(previous) === componentPoolKey(active);
  }) : undefined);
  const item = workbenchButton ? active : saved && atlasItemFor(saved.id);
  const preset = mode === 'effect' && saved ? effectForVariant(saved.id, saved.variant) : undefined;
  if (!item || (mode === 'effect' && !preset)) {
    const name = mode === 'effect' && activeId ? (effectForVariant(activeId, selection?.variant ?? variant ?? '') ?? visualPresets.find(entry => entry.componentId === activeId))?.name : active && componentRole(active);
    const message = name ? `修改前未选用「${name}」` : mode === 'effect' ? '选择要对照的效果' : '选择要对照的组件';
    return <section className="component-preview-panel" aria-label={label} data-presentation="stage"><div className="component-preview-empty" role="status">{message}</div></section>;
  }
  const {current, kind, runtimeParameters} = resolveComponentState(recipe, item);
  const button = workbenchButton || !!runtimeParameters.buttonSystem;
  return <section className="component-preview-panel" aria-label={label} data-presentation="stage" {...stageLayout(item, kind)}>
    <header className="component-preview-heading">{preset ? <EffectHeading preset={preset} recipe={recipe}/> :
      <div><strong>{button ? '按钮预览' : componentRole(item)}</strong>{!button && <small className="component-preview-source">{componentLanguage(item.source)}</small>}</div>}</header>
    <ComponentStage item={item} recipe={recipe} variant={button ? 'filled' : current.variant} state={workbenchButton ? 'default' : current.state}
      useProjectTheme={workbenchButton || current.prescription} parameters={workbenchButton ? workbenchButtonParameters(recipe) : runtimeParameters}/>
  </section>;
}

export function ComponentPreviewPanel({recipe,setRecipe,collapsed,presentation='combined',onInspect,parametersOpen=false,onParametersOpenChange,effectTrial=false}:{recipe:RecipeV2;effectTrial?:boolean;setRecipe:Dispatch<SetStateAction<RecipeV2>>;collapsed:boolean;presentation?:'combined'|'controls'|'stage';onInspect?:()=>void;parametersOpen?:boolean;onParametersOpenChange?:(open:boolean)=>void}) {
 const workspace=useComponentWorkspace();
 const [effectReset,restartEffect]=useReducer(count=>count+1,0);
 const parameterId=useId(),parameterTrigger=useRef<HTMLButtonElement>(null);
 const closeParameters=()=>{onParametersOpenChange?.(false);parameterTrigger.current?.focus();};
 const {activeId}=workspace;
 const item=activeId ? atlasItemFor(activeId) : undefined;
 const model=useComponentDraft(recipe,setRecipe,item,effectTrial),[assetFlow]=useAssetFlow();
 if(!item||!model)return <section className="component-preview-panel" data-collapsed={collapsed} inert={collapsed} aria-hidden={collapsed}><div className="component-preview-empty">{effectTrial?'选择一个效果查看预览':'选择一个设计'}</div></section>;
 const {capabilities,saved,current,settingKey,kind,runtimeParameters,change,selectVariant,selectAlternative,setIncluded}=model;
 const alternatives=alternativesFor(item);
 const managed=!effectTrial&&assetFlow.view==='editor'&&assetFlow.poolId===componentPoolKey(item);
 const standalone=presentation==='stage'&&!onInspect;
 const buttonSystem=item.id==='shadcn/button'&&!!runtimeParameters.buttonSystem;
 const placement=kind==='glass'?[{id:'navigation',label:'导航控件'},{id:'overlay',label:'浮层'}]:kind==='optical'?[{id:'background',label:'背景'},{id:'container',label:'容器'},{id:'decoration',label:'装饰'}]:null;
 const effect = (effectTrial || kind === 'optical' || kind === 'scroll') ? effectForVariant(item.id, current.variant) : undefined;
 const chooseVariant=(value:string)=>{
  if(effectTrial){
   const next=effectForVariant(item.id,value);
   if(!next||value===current.variant&&saved?.variant===value)return;
   setRecipe(previous=>applyVisualPreset(previous,next));
   workspace.inspect(item.id,false,value);
  }else{
   selectVariant(value);
  }
 };
 const layout=stageLayout(item,kind);
 const chart=layout['data-chart'],table=layout['data-table'];
 const states=componentStates(item);
 return <section className="component-preview-panel" aria-label="组件预览" data-presentation={presentation} data-parameters-open={parametersOpen&&!buttonSystem&&!managed} {...layout} data-collapsed={collapsed} inert={collapsed} aria-hidden={collapsed}>
  <header className="component-preview-heading">{effect ? <EffectHeading preset={effect} recipe={recipe}/> : <div><strong>{table?'数据表格':chart?'图表':buttonSystem?'按钮预览':managed||standalone?componentRole(item):designName(item)}</strong>{!buttonSystem&&<small className="component-preview-source">{componentLanguage(item.source)}</small>}</div>}<div className="component-preview-actions">{presentation==='stage'&&onInspect&&!buttonSystem&&!managed&&<button ref={parameterTrigger} type="button" className="component-parameters-trigger" aria-expanded={parametersOpen} aria-controls={parametersOpen?parameterId:undefined} onClick={()=>onParametersOpenChange?.(!parametersOpen)}><SlidersHorizontal size={16}/><span>参数</span></button>}{(buttonSystem||managed||standalone)&&<ActionButton quiet title={buttonSystem?'导出按钮组件源码':undefined} aria-label={buttonSystem?'导出按钮体系':'导出'+componentRole(item)} onAction={async()=>{const {exportComponentProject}=await import('../../data/component-export');return exportComponentProject(saveComponent({...recipe,website:undefined,components:[]},item,current.variant,current.state,current.prescription?'project':'original',runtimeParameters));}} success="已导出"><DownloadSimple size={17}/>{buttonSystem&&'导出'}</ActionButton>}<IconButton className="component-reset" label="重置组件演示" title="重置演示" onClick={()=>{if(effectTrial)restartEffect();else if(table)resetTableDemo(item.source);else if(chart){void import('./charts/model').then(async({resetChartDemo})=>{const {chartKind}=await import('./charts/data');resetChartDemo(chartKind(item.name));});}else change({reset:current.reset+1});}}><ArrowCounterClockwise/></IconButton></div></header>
  {presentation!=='controls'&&<ComponentStage item={item} recipe={recipe} variant={current.variant} state={current.state} useProjectTheme={current.prescription} parameters={runtimeParameters} reset={effectTrial?effectReset:current.reset}/>}
  <AnimatePresence key={item.id+':'+presentation+':'+collapsed+':'+managed} initial={false}>{!managed&&!buttonSystem&&(presentation!=='stage'||parametersOpen)&&<motion.div key="settings" id={presentation==='stage'?parameterId:undefined} className="component-settings" role={presentation==='stage'?'region':undefined} aria-label={presentation==='stage'?'组件参数':undefined} initial={presentation==='stage'?{y:'100%',opacity:.9}:false} animate={{y:0,opacity:1}} exit={presentation==='stage'?{y:'100%',opacity:.9}:undefined} transition={{type:'spring',stiffness:420,damping:38}} onKeyDown={event=>{if(event.key==='Escape'&&presentation==='stage'){event.stopPropagation();closeParameters();}}}>
   {presentation==='stage'&&<div className="component-drawer-heading"><strong>组件参数</strong><div><IconButton label="放大参数" title="放大参数" onClick={onInspect}><ArrowsOutSimple/></IconButton><IconButton label="关闭参数" title="关闭参数" onClick={closeParameters}><X/></IconButton></div></div>}
   {!effectTrial&&alternatives.length>1&&<ParameterRow label="设计系列"><ChoiceGroup label="组件设计系列" value={item.id} onChange={id=>{const target=atlasItemFor(id);if(target)selectAlternative(target);}} options={alternatives.map(candidate=>({id:candidate.id,label:componentLanguage(candidate.source)}))}/></ParameterRow>}
   {placement&&<ParameterRow label="应用位置"><ChoiceGroup label="材质应用位置" value={String(current.parameters.placement??placement[0].id)} onChange={placement=>change({parameters:{...current.parameters,placement}})} options={placement}/></ParameterRow>}
   {kind==='glass'?<Disclosure className="component-secondary-settings glass-system-settings" title="体系设置"><ParameterRow label="预览"><ChoiceGroup label="组件外观" value={current.variant} onChange={selectVariant} options={capabilities.variantOptions}/></ParameterRow><MaterialControls kind={kind} name={item.name} variant={current.variant} parameters={current.parameters} onChange={parameters=>change({parameters})}/></Disclosure>:<>
   {capabilities.variants&&<ParameterRow label="外观"><ChoiceGroup label="组件外观" value={current.variant} onChange={chooseVariant} options={capabilities.variantOptions}/></ParameterRow>}
   {chart&&<Disclosure className="component-secondary-settings chart-layout-settings" open={current.controlsOpen??false} onOpenChange={controlsOpen=>change({controlsOpen})} title="图表样式"><Suspense fallback={null}><ChartControls key={settingKey} kind={({AreaChart:'area',BarChart:'bar',LineChart:'line',PieChart:'pie'} as const)[item.name as 'AreaChart']??'area'} parameters={current.parameters} onChange={parameters=>change({parameters})}/></Suspense></Disclosure>}
   {table&&<Disclosure className="component-secondary-settings table-layout-settings" open={current.controlsOpen??false} onOpenChange={controlsOpen=>change({controlsOpen})} title="表格布局"><Suspense fallback={null}><TableControls key={settingKey} parameters={current.parameters} onChange={parameters=>change({parameters})}/></Suspense></Disclosure>}
   {effect?.group==='micro-interactions'&&<InteractionEffectControls name={item.name} parameters={current.parameters} onChange={parameters=>change({parameters})}/>}
   {kind==='scroll'&&<Suspense fallback={null}><ScrollControls key={settingKey} variant={current.variant} parameters={current.parameters} onChange={parameters=>change({parameters})}/></Suspense>}
   {kind==='spatial'&&<MaterialControls kind={kind} name={item.name} variant={current.variant} parameters={current.parameters} onChange={parameters=>change({parameters})}/>}
   {kind==='optical'&&<Suspense fallback={null}><OpticalControls key={settingKey} name={item.name} variant={current.variant} parameters={current.parameters} onChange={parameters=>change({parameters})}/></Suspense>}
   {kind==='icons'&&<Disclosure className="component-secondary-settings" open={current.controlsOpen??false} onOpenChange={controlsOpen=>change({controlsOpen})} title="图标样式"><Suspense fallback={null}><IconControls key={settingKey} source={iconSource(item.source)} parameters={runtimeParameters} onChange={parameters=>change({parameters})}/></Suspense></Disclosure>}
   </>}
   {(states.length>1||capabilities.themable)&&<Disclosure className="component-secondary-settings" title="状态与主题">   {states.length>1&&<ParameterRow label="状态"><ChoiceGroup label="组件状态" value={current.state} onChange={value=>change({state:value})} options={states}/></ParameterRow>}
   {capabilities.themable&&<ParameterRow label="设计基准"><ChoiceGroup label="组件主题" value={current.prescription?'project':'original'} onChange={value=>change({prescription:value==='project'})} options={[{id:'project',label:'项目规范'},{id:'original',label:'原库规范'}]}/></ParameterRow>}
</Disclosure>}
   <div className="component-commit">{(item.name==='System'||kind==='glass'&&isGlassScene(current.variant)||kind==='spatial'||kind==='optical'||kind==='scroll'||kind==='icons'||table||chart)&&<ActionButton quiet aria-label={table?'导出当前表格':chart?'导出当前图表':'导出当前体系'} onAction={async()=>{const {exportComponentProject}=await import('../../data/component-export');return exportComponentProject(saveComponent({...recipe,website:undefined,components:[]},item,current.variant,current.state,current.prescription?'project':'original',runtimeParameters));}} success="已导出"><DownloadSimple size={18}/></ActionButton>}{!effectTrial&&<SwitchControl label="选用组件" aria-label={'选用'+designName(item)} checked={!!saved} onChange={setIncluded}/>}</div>
  </motion.div>}</AnimatePresence>
 </section>;
}

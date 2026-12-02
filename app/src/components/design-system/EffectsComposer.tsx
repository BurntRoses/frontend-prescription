import '../../styles/effects-composer.css';
import {useId,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Slider from '@radix-ui/react-slider';
import {ArrowsInSimple,ArrowsOutSimple,CaretUp,Check,SlidersHorizontal} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {migrateDesignLanguage,setDesignValue,toggleEffectScope,applyEffectCombination,activeEffectCombination} from '../../data/design-system';
import {effectCatalog,effectScopes,effectCombinations,effectParameters,normalizeEffectParameter,previewEffectVariant,type EffectCandidate,type EffectParameter} from '../../data/effect-presets';
import {combinationScenes,effectPreview,type EffectScene} from '../../data/effect-preview';
import type {EffectConfig,EffectId} from '../../data/effect-types';
import {spatialShapes,spatialEnvironments} from '../../data/spatial-presets';
import {SwitchControl,IconButton} from '../studio/ControlPrimitives';
import {usePreviewValue} from '../preview/PreviewState';
import {useReducedPreference} from '../atlas/useReducedPreference';
import {RuleChoices} from './RuleControls';

type EditorProps={recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>};
const ids = ['grain','lightField','spatial','reveal'] as const;
const combinations=effectCombinations.filter(item=>!item.effects.liquidGlass);

function EffectParameterControl({parameter,value,onChange}:{parameter:EffectParameter;value:number;onChange:(value:number)=>void}){
 const {label,min,max,step,unit}=parameter;
 const [draft,setDraft]=useState<string|null>(null),start=useRef(value);
 const commit=(input:HTMLInputElement)=>{
  if(draft===null)return;
  const next=input.value!==''&&Number.isFinite(input.valueAsNumber)?normalizeEffectParameter(parameter,input.valueAsNumber):value;
  if(next!==value)onChange(next);
  start.current=next;setDraft(null);
 };
 return <div className="effect-parameter"><span>{label}</span><Slider.Root min={min} max={max} step={step} value={[value]} onValueChange={values=>{setDraft(null);onChange(normalizeEffectParameter(parameter,values[0]));}}><Slider.Track><Slider.Range/></Slider.Track><Slider.Thumb aria-label={label}/></Slider.Root><span className="effect-number"><input type="number" aria-label={label+'数值'} min={min} max={max} step={step} value={draft??value}
  onFocus={()=>{start.current=value;}}
  onChange={event=>{
   const input=event.currentTarget;setDraft(input.value);
   if(input.value!==''&&input.valueAsNumber>=min&&input.valueAsNumber<=max){
    const next=normalizeEffectParameter(parameter,input.valueAsNumber);if(next!==value)onChange(next);
   }
  }}
  onBlur={event=>commit(event.currentTarget)}
  onKeyDown={event=>{
   if(event.key==='Enter'){event.preventDefault();commit(event.currentTarget);}
   if(event.key==='Escape'&&draft!==null){event.preventDefault();event.stopPropagation();if(start.current!==value)onChange(start.current);setDraft(null);}
  }}/>{unit&&<span>{unit}</span>}</span></div>;
}
export function EffectsComposer({recipe,setRecipe}:EditorProps){
 const language=migrateDesignLanguage(recipe),effects=language.effects!;
 const [active,setActive]=usePreviewValue<EffectId>('system.effectEditor',ids[0]);
 const [candidate,setCandidate]=usePreviewValue<EffectCandidate|null>('system.effectCandidate',null);
 const [parametersOpen,setParametersOpen]=useState(false),[expanded,setExpanded]=useState(false);
 const drawerId=useId(),drawerTrigger=useRef<HTMLButtonElement>(null),expandTrigger=useRef<HTMLButtonElement>(null);
 const id=ids.find(item=>item===active)??ids[0],currentConfig=effects[id]!,definition=effectCatalog[id],base=`designLanguage.effects.${id}`;
 const browsing=candidate?.family===id;
 const config=browsing?{...previewEffectVariant(id,currentConfig,candidate.variant),enabled:false}:currentConfig;
 const edit=(change:(value:RecipeV2)=>RecipeV2)=>{
  setCandidate(null);
  setRecipe(current=>{
   const previous=migrateDesignLanguage(current).effects![id]!;
   const next=browsing?setDesignValue(current,base,{...previewEffectVariant(id,previous,candidate.variant),enabled:true}):current;
   return change(next);
  });
 };
 const selectedPreset=activeEffectCombination(effects);
 const [,setReplay]=usePreviewValue('system.effectReplay',0);
 const [,setEffectView]=usePreviewValue('system.effectView','comparison');
 const [,setScene]=usePreviewValue<EffectScene>('system.effectScene','reading');
 const prefersReduced=useReducedPreference(),reduced=recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict'||prefersReduced;
 const update=(key:keyof EffectConfig,value:unknown)=>edit(current=>{
  const next=setDesignValue(current,base+'.'+key,value);
  return key==='enabled'||next===current?next:setDesignValue(next,base+'.enabled',true);
 });
 const settings=<div className="effect-editor-settings">
  <div className="effect-setting"><h3>应用范围</h3><div className="effect-targets" role="group" aria-label={definition.name+'应用范围'}>{definition.scopes.length===1?<span className="effect-target-value">{effectScopes[definition.scopes[0]]}</span>:definition.scopes.map(scope=>{
   const selected = config.scopes?.includes(scope) ?? false;
   const last = selected && config.scopes?.length === 1;
   return <button type="button" key={scope} aria-pressed={selected} disabled={last} title={last ? '至少保留一个应用范围' : undefined}
     onClick={() => edit(current => {
       const next = toggleEffectScope(current, id, scope);
       return next === current ? next : setDesignValue(next, base + '.enabled', true);
     })}>
     {effectScopes[scope]}<Check size={13} weight="bold" aria-hidden="true"/>
   </button>;
  })}</div></div>
  {id==='spatial'&&<><div className="effect-setting"><h3>形体</h3><RuleChoices label="物体形状" value={config.shape??'ring'} options={spatialShapes} onChange={value=>update('shape',value)}/></div><div className="effect-setting"><h3>灯光</h3><RuleChoices label="材质灯光" value={config.environment??'studio'} options={spatialEnvironments} onChange={value=>update('environment',value)}/></div></>}
  <div className="effect-parameters">{effectParameters(id,config).map(parameter=><EffectParameterControl key={id+':'+parameter.key} parameter={parameter} value={config[parameter.key]??parameter.value} onChange={value=>update(parameter.key,value)}/>)}</div>
 </div>;
 return <div className="effects-composer" data-reduced={reduced}>
  <section className="effect-editor" aria-label={definition.name+'设置'}>
   <header className="effect-editor-heading">
    <h2>{definition.variants.find(variant=>variant.id===config.variant)?.label}</h2>
    <SwitchControl label="用于页面" aria-label={'启用'+definition.name} checked={config.enabled}
      onChange={enabled => {update('enabled', enabled); if (enabled) setScene(effectPreview[id].scene);}}/>
   </header>
   <section className="effect-drawer" aria-label={definition.name+'参数'} data-open={parametersOpen} onKeyDown={event=>{if(event.key==='Escape'&&parametersOpen&&!expanded){event.stopPropagation();setParametersOpen(false);drawerTrigger.current?.focus();}}}>
    <header className="effect-drawer-bar">
     <button ref={drawerTrigger} type="button" className="effect-drawer-toggle" aria-expanded={parametersOpen} aria-controls={drawerId} onClick={()=>setParametersOpen(open=>!open)}><SlidersHorizontal size={17} aria-hidden="true"/>范围与参数<CaretUp size={13} aria-hidden="true"/></button>
     {parametersOpen&&<IconButton ref={expandTrigger} label="放大参数" aria-haspopup="dialog" onClick={()=>setExpanded(true)}><ArrowsOutSimple size={17}/></IconButton>}
    </header>
    <div className="effect-drawer-body" id={drawerId} inert={!parametersOpen||expanded}>{!expanded&&settings}</div>
    <Dialog.Root open={expanded} onOpenChange={setExpanded}>
     <Dialog.Portal container={drawerTrigger.current?.closest<HTMLElement>('.studio-app')??undefined}>
      <Dialog.Overlay className="effect-drawer-scrim"/>
      <Dialog.Content className="effects-composer effect-drawer-expanded" aria-describedby={undefined} onCloseAutoFocus={event=>{event.preventDefault();expandTrigger.current?.focus();}}>
       <header><Dialog.Title>{definition.name}参数</Dialog.Title><Dialog.Close asChild><IconButton label="缩小参数"><ArrowsInSimple size={17}/></IconButton></Dialog.Close></header>
       {settings}
      </Dialog.Content>
     </Dialog.Portal>
    </Dialog.Root>
   </section>
  </section>
  <div className="effect-preset-select"><label htmlFor={drawerId+'-preset'}>组合效果</label><select id={drawerId+'-preset'} value={selectedPreset??''} onChange={event=>{
   const item=combinations.find(candidate=>candidate.id===event.target.value);if(!item)return;
   const layers=Object.keys(item.effects) as EffectId[],scene=combinationScenes[item.id];
   setCandidate(null);setRecipe(current=>applyEffectCombination(current,item.id));setScene(scene);setEffectView('application');
   if(layers.length&&(!layers.includes(id)||effectPreview[id].scene!==scene))setActive(layers.find(layer=>effectPreview[layer].scene===scene)??layers[0]);
   if(layers.includes('reveal'))setReplay(value=>value+1);
  }}><option value="" disabled>自定义</option>{combinations.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
 </div>;
}

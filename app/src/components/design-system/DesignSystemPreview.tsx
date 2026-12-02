import {selectedPalettes,paletteFor} from '../../data/palette-system';
import {Activity,memo,lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {DeviceRotate,ArrowCounterClockwise,Check,Eye} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import type {EffectScene} from '../../data/effect-preview';
import type {EffectId} from '../../data/effect-types';
import {migrateDesignLanguage,resolveDesignSystem,setDesignValue} from '../../data/design-system';
import {effectCatalog,previewEffectVariant,type EffectCandidate} from '../../data/effect-presets';
import {designSteps, directionFor, type DesignBrief} from '../../data/design-brief';
import {foundationPasses} from '../../data/foundation-process';
import {contrastRatio} from '../../data/foundations';
import type {FoundationProgress} from '../../hooks/useFoundationProcess';
import type {ConstructionStage} from '../../data/design-progression';
import {usePreviewValue} from '../preview/PreviewState';
import {useReducedPreference} from '../atlas/useReducedPreference';
import {PreviewViewport} from '../preview/PreviewViewport';
import {PreviewDeviceControls,desktopAndPhone} from '../preview/PreviewDeviceControls';
import {SegmentedControl} from '../studio/SegmentedControl';
import {IconButton} from '../studio/ControlPrimitives';
import {PreviewInputControl,usePreviewInput} from '../preview/PreviewInputControl';
import {previewRecipe} from '../../data/preview-environment';
import {SystemCanvas} from './SystemCanvas';
import {EffectComparison} from './EffectSpecimen';
import {planFrameworkIds} from '../../data/resource-plan-state';
const BehaviorExamples=lazy(()=>import('./BehaviorExamples'));
import css from '../../styles/design-system-preview.css?inline';
import glassCss from '../../styles/glass-lab.css?inline';
import ruleSampleCss from '../../styles/rule-samples.css?inline';
import focusPolicyCss from '../../styles/focus-policy.css?inline';
export const DesignSystemPreview=memo(function DesignSystemPreview({recipe,stage='complete',collapsed=false}:{recipe:RecipeV2;stage?:string;collapsed?:boolean}){
 const specimen=stage.startsWith('rule:')?stage.slice(5):undefined;
 const [inspectedDirection]=usePreviewValue<DesignBrief['emphasis'] | null>('system.inspectFoundations',null);
 const currentEffects=stage==='effects-current';
 const step:ConstructionStage=currentEffects?'effects':designSteps.some(item=>item.id===stage)?stage as ConstructionStage:'complete';
 const directionPage = step==='intent' || specimen==='direction';
 const inspecting = directionPage && inspectedDirection===directionFor(recipe).id;
 const constructionStage:ConstructionStage = inspecting ? 'intent' : step==='voice' || step==='effects' ? step : 'complete';
 const reduced=useReducedPreference()||recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict';
 const [effectsBypassed,setEffectsBypassed]=useState(false);
 const [effectReplay,setEffectReplay]=usePreviewValue('system.effectReplay',0);
 const [collectionScene,setCollectionScene]=usePreviewValue<EffectScene>('system.presetCollectionScene','exhibition');
 const [effectScene,setEffectScene]=usePreviewValue<EffectScene>('system.effectScene','reading');
 const [palettePreview,setPalettePreview]=useState<string|null>(null);
 const schemes=selectedPalettes(recipe);
 useEffect(()=>setPalettePreview(null),[recipe.visual.palette]);
 const retainedPreview=palettePreview!==null&&schemes.includes(palettePreview);
 useEffect(()=>{if(palettePreview!==null&&!retainedPreview)setPalettePreview(null);},[palettePreview,retainedPreview]);
 const visibleRecipe=retainedPreview&&palettePreview!==recipe.visual.palette?{...recipe,visual:{...recipe.visual,palette:palettePreview}}:recipe;
 const [copyScenario]=usePreviewValue('system.copyScenario','copy-project');
 const [replay]=usePreviewValue('system.foundationReplay',0);
 const [progress,setProgress]=useState<FoundationProgress|null>(null);
 const [deviceChoice,setDeviceChoice]=usePreviewValue<'desktop'|'phone'|'auto'>('system.device','auto');
 const host=useRef<HTMLElement>(null),[narrow,setNarrow]=useState(true);
 useEffect(()=>{if(!host.current)return;const observer=new ResizeObserver(([entry])=>setNarrow(entry.contentRect.width<600));observer.observe(host.current);return()=>observer.disconnect();},[]);
 const targetDevice = recipe.foundations.targetDevice;
 const defaultDevice = directionPage && (targetDevice==='desktop' || targetDevice==='phone') ? targetDevice
   : narrow && (window.matchMedia('(pointer:coarse)').matches || (!specimen || directionPage) && !['effects','voice'].includes(step)) ? 'phone' : 'desktop';
 const device=deviceChoice==='auto'?defaultDevice:deviceChoice;
 const setDevice=(device:'desktop'|'phone')=>setDeviceChoice(device);
 const [orientationChoice,setOrientation]=usePreviewValue('system.orientation','auto');
 const projectOrientation=useRef(recipe.foundations.orientation);
 useEffect(()=>{if(projectOrientation.current!==recipe.foundations.orientation){projectOrientation.current=recipe.foundations.orientation;setOrientation(recipe.foundations.orientation??'adaptive');}},[recipe.foundations.orientation,setOrientation]);
 const orientation=orientationChoice==='auto'||orientationChoice==='adaptive'?(device==='phone'?'portrait':'landscape'):orientationChoice;
 const [frames,setFrames]=usePreviewValue('system.frames',{desktop:false,phone:false});
 const [input,setInput]=usePreviewInput('system');
 const [body,setBody]=useState<HTMLElement|null>(null);
 const effectStep=constructionStage==='effects'||specimen==='effects';
 const [effectFrames,setEffectFrames]=usePreviewValue('system.effectFrames',{desktop:false,phone:true});
 const [ruleFrames,setRuleFrames]=usePreviewValue('system.ruleFrames',{desktop:false,phone:false});
 const visibleFrames=specimen?ruleFrames:effectStep?effectFrames:frames;
 const updateFrames=specimen?setRuleFrames:effectStep?setEffectFrames:setFrames;
 const [effectView,setEffectView]=usePreviewValue('system.effectView','comparison');
 const [selectedEffect]=usePreviewValue<EffectId>('system.effectEditor','grain');
 const effectId=Object.hasOwn(effectCatalog,selectedEffect)?selectedEffect:'grain';
 const effectColors=useMemo(()=>effectStep?resolveDesignSystem(recipe).tokens.colors:null,[effectStep,recipe]);
 const [candidate]=usePreviewValue<EffectCandidate|null>('system.effectCandidate',null);
 const storedEffect=effectStep?migrateDesignLanguage(recipe).effects![effectId]!:null;
 const browsing=!!storedEffect&&!currentEffects&&candidate?.family===effectId;
 const displayedEffect=browsing?{...previewEffectVariant(effectId,storedEffect,candidate.variant),enabled:false}:storedEffect;
 const stageRecipe=browsing&&displayedEffect?setDesignValue(visibleRecipe,`designLanguage.effects.${effectId}`,{...displayedEffect,enabled:true}):visibleRecipe;
 const comparison=effectStep&&effectView==='comparison';
 const previewControls=<div className="preview-tools">
  <PreviewInputControl value={input} onChange={setInput}/>
  <PreviewDeviceControls devices={desktopAndPhone} device={device} onDeviceChange={setDevice} framed={visibleFrames[device]} onToggleFrame={()=>updateFrames(current=>({...current,[device]:!current[device]}))}/>
  <IconButton label={orientation==='portrait'?'切换横屏':'切换竖屏'} onClick={()=>setOrientation(orientation==='portrait'?'landscape':'portrait')}><DeviceRotate size={19}/></IconButton>
 </div>;
 return <section ref={host} className="scene-preview-panel system-preview-panel" data-effect-workbench={effectStep} data-rule-preview={!!specimen} data-collapsed={collapsed} inert={collapsed} aria-hidden={collapsed} aria-label="设计规范预览">
  <header className="preview-toolbar">
   {constructionStage==='intent'&&<span className="foundation-preview-progress" role="status" aria-live="polite">{progress?.running?(foundationPasses.find(pass=>pass.id===progress.current)?.label??'应用中')+' · '+progress.rules.length+'/'+progress.total:progress?.rules.length?'基础校对 · '+progress.rules.length+'/'+foundationPasses.length:'原始控件'}</span>}
   {effectStep&&<SegmentedControl className="fx-view-switch" label="效果预览方式" value={effectView} onChange={setEffectView} options={[
    {id:'application',label:'页面应用',content:'页面应用'},
    {id:'comparison',label:'效果对照',content:'效果对照'},
   ]}/>}
   {!comparison&&<>
    {effectStep&&<div className="effect-preview-tools"><IconButton label="对比基础表面" aria-pressed={effectsBypassed} onClick={()=>setEffectsBypassed(value=>!value)}><Eye size={17}/></IconButton><IconButton label="重播进入效果" disabled={reduced||effectsBypassed||!recipe.designLanguage?.effects?.reveal?.enabled} onClick={()=>setEffectReplay(value=>value+1)}><ArrowCounterClockwise size={17}/></IconButton></div>}
    {schemes.length>1&&constructionStage!=='intent'&&<div className="preview-palette-choices" role="group" aria-label="预览配色对比">{schemes.map(id=>{
      const palette=paletteFor(recipe,id),accent=palette.colors[2];
      const selected=visibleRecipe.visual.palette===id;
      const iconColor=contrastRatio(accent,'#000000')>contrastRatio(accent,'#ffffff')?'#000':'#fff';
      return <button key={id} type="button" aria-label={'对比配色：'+palette.label} title={palette.label} aria-pressed={selected} onClick={()=>setPalettePreview(id)}>
        <span className="preview-palette-chip" aria-hidden="true" style={{background:palette.colors[1]}}><i style={{background:accent,color:iconColor}}><Check size={12} weight="bold"/></i></span>
      </button>;
    })}</div>}
    {previewControls}
   </>}
  </header>
  {comparison&&effectColors&&displayedEffect&&(currentEffects&&!displayedEffect.enabled?<div className="component-preview-empty" role="status">当前处方尚未选用「{effectCatalog[effectId].name}」</div>:<EffectComparison key={effectId} id={effectId} config={displayedEffect} colors={effectColors} reduced={reduced} replay={effectReplay} onReplay={()=>setEffectReplay(value=>value+1)}/>)}
  {(!comparison||body)&&<Activity mode={comparison?'hidden':'visible'}>
   <PreviewViewport fluid={!!specimen||!effectStep} compactDesktop={effectStep} device={device} orientation={orientation} framed={visibleFrames[device]} title="共享设计规范交互预览" onBody={setBody}/>
   {body&&createPortal(<><style>{css+'\n'+glassCss+'\n'+focusPolicyCss+'\n'+ruleSampleCss}</style><SystemCanvas recipe={previewRecipe(stageRecipe,device,orientation,input==='project'?undefined:input)} stage={constructionStage==='effects'?'complete':constructionStage} specimen={specimen??(effectStep?'effects':undefined)} replay={replay} effectsBypassed={effectStep&&effectsBypassed} effectReplay={effectReplay} effectScene={specimen==='collection'?collectionScene:effectScene} onEffectSceneChange={specimen==='collection'?setCollectionScene:setEffectScene} copyScenario={copyScenario} onFoundationProgress={setProgress} view="grammar">{planFrameworkIds(recipe.resourcePlan).some(id=>id==='media-sequence'||id==='anchored-panel')&&<Suspense fallback={null}><BehaviorExamples recipe={recipe}/></Suspense>}</SystemCanvas></>,body)}
  </Activity>}
 </section>;
});

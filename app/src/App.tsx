import type {SpacingSystemId} from './data/foundations';
import {setDesignValue} from './data/design-system';
import {normalizeDesignStep} from './data/design-steps';
import {ruleFor} from './data/rule-library';
import {applyWorkbenchPreset,workbenchPresets,type WorkbenchPreset} from './data/workbench-presets';
import {workspaceAttributes} from './data/workspace-attributes';
import {PreviewDeck} from './components/preview/PreviewDeck';
import {PreviewStateContext} from './components/preview/PreviewState';
import {createPreviewState} from './data/preview-state';
import {useDetachedPreview} from './hooks/useDetachedPreview';
import {applyRecipeDelta,type PreviewAction,type PreviewKind} from './data/preview-window';
import {useFoundationWorkspace} from './components/foundations/FoundationWorkspace';
import {applyArtDirection} from './data/art-directions';
import {applyCombinationPreset} from './data/combination-presets';
import { Activity, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { type StyleEntry } from './data/registry';
import { applyStyleRecipe, defaultRecipe, normalizeRecipe } from './data/recipe';
import { composeRoute, directoryDestination, presetRoute, routeTitle, type SavedPreset, type StudioRoute } from './data/studio';
import { useStudioNavigation } from './hooks/useStudioNavigation';
import { useSplitWorkspace } from './hooks/useSplitWorkspace';
import {WorkbenchDirectory} from './components/studio/WorkbenchDirectory';
import {WorkspaceViews} from './components/studio/WorkspaceViews';
import {useWorkspaceScroll} from './hooks/useWorkspaceScroll';
import {ArrowsInSimple,ArrowUUpLeft,Check,Columns} from '@phosphor-icons/react';
import {IconButton} from './components/studio/ControlPrimitives';
import { studioMotion } from './data/studio-motion';
import { FoundationWorkspaceProvider } from './components/foundations/FoundationWorkspace';
import { useRecipeWorkspace } from './hooks/useRecipeWorkspace';
import { useComponentSelection } from './hooks/useComponentSelection';
import { WorkspaceToolbar } from './components/studio/WorkspaceToolbar';
import {SegmentedControl} from './components/studio/SegmentedControl';
import './styles/rule-workbench.css';

const ExportView=lazy(()=>import('./components/resources/ExportView'));
const ResourcesWorkspace=lazy(()=>import('./components/resources/ResourcesWorkspace'));
const ComponentPreviewPanel=lazy(()=>import('./components/atlas/ComponentPreviewPanel').then(module=>({default:module.ComponentPreviewPanel})));
import { ComponentWorkspaceProvider } from './components/atlas/ComponentWorkspaceContext';
const DesignBuilder=lazy(()=>import('./components/design-system/DesignBuilder').then(module=>({default:module.DesignBuilder})));
const VisualEffectsWorkspace=lazy(()=>import('./components/design-system/VisualEffectsWorkspace').then(module=>({default:module.VisualEffectsWorkspace})));
const AssetCatalog=lazy(()=>import('./components/atlas/AssetCatalog').then(module=>({default:module.AssetCatalog})));
import { PresetLibrary } from './components/studio/PresetLibrary';
const RecipeSummary=lazy(()=>import('./components/studio/RecipeSummary').then(module=>({default:module.RecipeSummary})));
const SavePresetDialog=lazy(()=>import('./components/studio/RecipeSummary').then(module=>({default:module.SavePresetDialog})));
export function App(){
 return <FoundationWorkspaceProvider><AppWorkspace/></FoundationWorkspaceProvider>;
}
function AppWorkspace() {
 const {route,navigate:navigateRoute}=useStudioNavigation();
 const sectionKey=directoryDestination(route);
 const {recipe,setRecipe,edit,editSection,before,cancel,replaceRecipe,saved,setSaved,preserve,setPreserve}=useRecipeWorkspace(sectionKey);
 const [comparedSection,setComparedSection]=useState<string|null>(null);
 const comparing=!!before&&comparedSection===sectionKey;
 const [restoreVersion,setRestoreVersion]=useState(0);
 const lastField=useRef<HTMLElement|null>(null);
 useEffect(()=>{setComparedSection(null);lastField.current=null;},[sectionKey]);
 const changeRecipe=useCallback<typeof edit>(update=>{
  const field=document.activeElement;
  if(field instanceof HTMLElement&&field.closest('.registry-main,.component-settings'))lastField.current=field;
  setComparedSection(null);
  edit(update);
 },[edit]);
 const step=route.mode==='compose'?normalizeDesignStep(route.tab):null;
 const [inspection,setInspection]=useState<{route:StudioRoute;rule:string}|null>(null);
 const inspectRule=(id:string)=>setInspection(current=>current?.route===route&&current.rule===id?current:{route,rule:id});
 const inlineRule=step&&step!=='intent'&&step!=='effects'?ruleFor(step,inspection?.route===route?inspection.rule:route.rule):null;
 const assetCatalog=route.mode==='resources'&&['assets','types','libraries','icons'].includes(route.section);
 const effectPage=step==='effects'||(route.mode==='resources'&&route.section==='visuals');
 const [effectMode,setEffectMode]=useState<'standard'|'source'>('standard');
 const visualAssets=effectPage&&effectMode==='source';
 const referencePage=route.mode==='resources'&&!assetCatalog&&!effectPage;
 const presets=route.mode==='presets';
 const presetScene=workbenchPresets.find(preset=>preset.id===recipe.compositionId)?.id??'original';
 const [presetCompare,setPresetCompare]=useState(false);
 const presetSpecimen=presets&&route.section==='combinations'&&presetScene!=='original'?(presetCompare?'organization':presetScene):null;
 const [saveOpen,setSaveOpen]=useState(false);
 const [inspecting,setInspecting]=useState(false);
 const [parametersOpen,setParametersOpen]=useState(false);
 useEffect(()=>{setInspecting(false);setParametersOpen(false);},[route.mode,route.section]);
 const [copyVersion]=useState<'draft'|'original'>('draft');
 const reducedMotion=recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict';
 const editorShare=route.mode==='compose'?(route.tab==='effects'?.47:.46):route.mode==='presets'?.52:assetCatalog?.54:undefined;
 const split=useSplitWorkspace(reducedMotion,editorShare);
 const foundation=useFoundationWorkspace();
 const [previewStore]=useState(createPreviewState);
 const componentSelection=useComponentSelection(route,split.revealPreview);
 const {choice:activeChoice,previewTab,inspect:inspectComponent,noteVariant,clear:clearSpecimen,workspace:componentWorkspace}=componentSelection;
 useEffect(()=>{if(recipe.systemPresetId){const selected=recipe.components?.find(component=>component.id==='rdev-glass/refraction-engine');if(selected)inspectComponent(selected.id,false,selected.variant,selected.parameters);}},[recipe.systemPresetId]);
 const navigate=useCallback((next:StudioRoute)=>{
  split.revealEditor();
  setInspecting(false);
  navigateRoute(next);
 },[navigateRoute,split.revealEditor]);
 const [appearance,setAppearance]=useState<'light'|'dark'>('light');
 const assetPreview=assetCatalog||presets&&!presetSpecimen&&previewTab==='specimen'&&!!activeChoice.id;
 const comparisonComponent=comparing&&(visualAssets||assetPreview);
 const previewKind:PreviewKind=comparisonComponent?'applied-effect':visualAssets?'effect':assetPreview?'component':presets&&!presetSpecimen?'project':'system';
 const specimen=inlineRule?.id??presetSpecimen;
 const systemStage=effectPage?(comparing?'effects-current':'effects'):specimen?'rule:'+specimen:step??'complete';
 const previewSection=comparisonComponent?(visualAssets?'before-effect':'before-component'):previewKind==='system'?systemStage:previewTab;
 const previewedRecipe=comparing?before:recipe;
 const previewSnapshot=useMemo(()=>({recipe:previewedRecipe,kind:previewKind,section:previewSection,appearance,copyVersion,component:activeChoice,foundation:foundation.draft}),[previewedRecipe,previewKind,previewSection,appearance,copyVersion,activeChoice,foundation.draft]);
 const remoteAction=(action:PreviewAction)=>{
  if(action.type==='recipe'){setComparedSection(null);setRecipe(value=>applyRecipeDelta(value,action.delta));}
  if(action.type==='state')previewStore.setState(value=>Object.is(value[action.key],action.value)?value:{...value,[action.key]:action.value});
  if(action.type==='inspect')inspectComponent(action.id,false,action.variant,action.parameters);
  if(action.type==='variant')noteVariant(action.variant);
  if(action.type==='exit')componentSelection.exit();
  if(action.type==='foundation'){
   if(action.action==='guides')foundation.toggleGuides();
   if(action.action==='follow')foundation.toggleFollow();
   if(action.action==='topic')foundation.selectTopic(action.value as typeof foundation.draft.topic);
   if(action.action==='scene')foundation.selectScene(action.value as typeof foundation.draft.scene);
  }
 };
 const detached=useDetachedPreview(previewSnapshot,remoteAction,previewStore);
 const toggleAppearance=useCallback(()=>setAppearance(value=>value==='light'?'dark':'light'),[]);
 const contentRef=useRef<HTMLElement>(null);
 useWorkspaceScroll(contentRef,[route.mode,route.section,route.tab].join('/'),inspecting);
 const originalPreset=()=>{clearSpecimen();setPresetCompare(false);split.revealPreview();};
 const applyStyle=(entry:StyleEntry)=>{originalPreset();changeRecipe(r=>applyStyleRecipe(preserve?r:{...r,overrides:[]},entry));};
 const applySaved=(preset:SavedPreset)=>{
  originalPreset();
  const value=normalizeRecipe(preset.recipe);
  changeRecipe(value);
  const system=value.systemPresetId&&value.components?.find(component=>component.id==='rdev-glass/refraction-engine');
  if(system)inspectComponent(system.id,true,system.variant,system.parameters);
 };
 const tryWorkbench=(preset:WorkbenchPreset)=>{
  clearSpecimen();
  setPresetCompare(false);
  changeRecipe(current=>applyWorkbenchPreset(current,preset,preserve));
  if(!split.singlePane)split.revealPreview();
 };
 const trySpacing=(id:SpacingSystemId)=>{
  editSection('structure',current=>setDesignValue(current,'foundations.spacingSystem',id));
  navigate(composeRoute('language','structure','density'));
 };
 const resyncPreview=()=>{
  previewStore.setState(current=>({...current,'component.settings':{},'component.variants':{},'system.effectCandidate':null}));
  setComparedSection(null);
  setPresetCompare(false);
  setRestoreVersion(version=>version+1);
 };
 const replaceCurrent:typeof setRecipe=update=>{
  replaceRecipe(typeof update==='function'?update(recipe):update);
  componentSelection.exit();
  setParametersOpen(false);
  setInspecting(false);
  resyncPreview();
 };
 const cancelSection=()=>{
  if(!before)return;
  cancel();
  setComparedSection(null);
  if(assetCatalog||effectPage||presets){
   if(assetCatalog&&activeChoice.id){
    const previous=before.components?.find(item=>item.id===activeChoice.id);
    componentSelection.exit();
    inspectComponent(activeChoice.id,false,previous?.variant);
   }
   resyncPreview();
  }
  const field=lastField.current;
  requestAnimationFrame(()=>{
   const target=field?.isConnected&&!field.closest('[inert],[hidden]')?field:(document.querySelector<HTMLElement>('.workspace-layout-control [aria-pressed="true"]') ?? document.querySelector<HTMLElement>('.brand-lockup'));
   target?.focus({preventScroll:true});
  });
 };
 const footerInPreview=!referencePage&&split.collapsed==='editor';
 const editFooter=before?<footer className="rule-editor-footer" aria-label="本栏修改">
  {referencePage?<span role="status"><Check size={16} aria-hidden="true"/>已应用</span>:
   <SegmentedControl label="预览对照" value={comparing?'before':'current'} onChange={value=>{
    setComparedSection(value==='before'?sectionKey:null);
    if(split.collapsed==='preview')split.setLayout('preview');
   }} options={[{id:'before',label:'修改前'},{id:'current',label:'当前'}]}/>}
  <button type="button" className="rule-discard" onClick={cancelSection}><ArrowUUpLeft size={16} aria-hidden="true"/>取消本栏修改</button>
 </footer>:null;
 const pageContent=(()=>{
  if(presets)return <PresetLibrary workbenchId={presetScene} onTryWorkbench={tryWorkbench} onSectionChange={id=>navigate(presetRoute(id))} category={route.section} recipe={recipe} appliedRecipe={recipe} saved={saved} onApply={applyStyle} onSelectArt={id=>{originalPreset();changeRecipe(r=>applyArtDirection(r,id,preserve));}} onSelectCombination={id=>{originalPreset();changeRecipe(r=>applyCombinationPreset(r,id,preserve));}} onSelectWebsite={website=>{originalPreset();changeRecipe(r=>({...r,systemPresetId:undefined,artDirection:undefined,compositionId:undefined,website,sources:[...new Set([...r.sources,website.presetId])]}));}} onUseSaved={applySaved} onRemoveSaved={id=>setSaved(items=>items.filter(p=>p.id!==id))} preserve={preserve} setPreserve={setPreserve}/>;
  if(effectPage)return <VisualEffectsWorkspace route={route} recipe={recipe} restoreVersion={restoreVersion} setRecipe={changeRecipe} onPreviewModeChange={setEffectMode}/>;
  if(route.mode==='compose')return <DesignBuilder route={route} recipe={recipe} setRecipe={changeRecipe} onInspect={inspectRule}/>;
  if(route.mode==='review')return <div className="current-prescription"><ExportView recipe={recipe} setRecipe={replaceCurrent}/><RecipeSummary recipe={recipe} navigate={navigate} onSave={()=>setSaveOpen(true)}/></div>;
  if(assetCatalog)return <AssetCatalog key={route.section} route={route} navigate={navigate} appliedRecipe={recipe} recipe={recipe} setRecipe={changeRecipe}/>;
  return <ResourcesWorkspace recipe={recipe} setRecipe={changeRecipe} route={route} navigate={navigate} onTrySpacing={trySpacing}/>;
 })();
 return <PreviewStateContext.Provider value={previewStore}><ComponentWorkspaceProvider value={{...componentWorkspace,showPreviewPane:split.showPreviewPane}}><MotionConfig reducedMotion={reducedMotion?'always':'user'} transition={studioMotion.transition}><div className={'app-root registry-app studio-app appearance-'+appearance} data-mode={route.mode} data-reference-page={referencePage} data-page={route.section} {...workspaceAttributes(recipe)}>
  <WorkspaceToolbar showLayout={!referencePage} route={route} navigate={navigate} layout={split.layout} singlePane={split.singlePane} setLayout={split.setLayout} detached={detached} appearance={appearance} onThemeChange={toggleAppearance} onResetRecipe={()=>replaceCurrent(defaultRecipe())}/>
  <div ref={split.root} className="split-workspace" data-focus={split.focus} data-dragging={split.dragging} data-collapsed={referencePage?'preview':split.collapsed} data-single={split.singlePane}>
   <motion.section className="editor-pane" aria-label="处方编辑区" data-collapsed={!referencePage&&split.collapsed==='editor'} inert={!referencePage&&split.collapsed==='editor'} aria-hidden={!referencePage&&split.collapsed==='editor'} style={{width:split.editorWidth}}>
    <aside className="workbench-directory rule-directory" hidden={split.singlePane}>{!split.singlePane&&<WorkbenchDirectory route={route} navigate={navigate}/>}</aside>
    <div className="workbench-editor">
     {(route.mode!=='compose'||effectPage||inspecting)&&<header className="workbench-editor-heading" data-directory-title={!inspecting&&route.mode!=='review'}><h1>{inspecting?'组件参数':routeTitle(route)}</h1>{inspecting&&<IconButton label="缩小参数" onClick={()=>{setInspecting(false);setParametersOpen(true);}}><ArrowsInSimple/></IconButton>}</header>}
     <main ref={contentRef} className="registry-main">
      <Activity mode={inspecting?'hidden':'visible'}><div className="registry-content" data-route={[route.mode,route.section,route.tab].join(':')}>{route.mode==='resources'&&<WorkspaceViews route={route} navigate={navigate}/>}<Suspense fallback={<div className="preview-pending" role="status">正在载入</div>}>{pageContent}</Suspense></div></Activity>
      {inspecting&&<Suspense fallback={null}><ComponentPreviewPanel effectTrial={visualAssets} recipe={recipe} setRecipe={changeRecipe} collapsed={false} presentation="controls"/></Suspense>}
     </main>
     {!footerInPreview&&editFooter}
    </div>
   </motion.section>
   <div className="workspace-separator" inert={split.collapsed!=='none'} {...split.separatorProps}><i/></div>
   <div className="inline-preview-slot">
    {presetSpecimen&&split.collapsed!=='preview'&&<div className="rule-preview-bar">
     <button className="preview-compare-toggle" type="button" aria-pressed={presetCompare} onClick={()=>setPresetCompare(value=>!value)}>{presetCompare?<Check size={16} weight="bold" aria-hidden="true"/>:<Columns size={16} aria-hidden="true"/>}同内容对照</button>
    </div>}
    {!referencePage&&<PreviewDeck kind={previewKind} recipe={previewedRecipe} setRecipe={changeRecipe} section={previewSection} copyVersion={copyVersion} collapsed={split.collapsed==='preview'} presentation="stage" parametersOpen={parametersOpen&&!inspecting} onParametersOpenChange={open=>{setInspecting(false);setParametersOpen(open);}} onInspect={()=>{split.revealEditor();setParametersOpen(false);setInspecting(true);}}/>}
    {footerInPreview&&editFooter}
   </div>
   {split.dragging&&<div className="workspace-drag-shield"/>}
  </div>
  {saveOpen&&<Suspense fallback={null}><SavePresetDialog recipe={recipe} onSave={preset=>{setSaved(items=>[preset,...items]);navigate(presetRoute('我的预设'));}} onClose={()=>setSaveOpen(false)}/></Suspense>}
 </div></MotionConfig></ComponentWorkspaceProvider></PreviewStateContext.Provider>;
}

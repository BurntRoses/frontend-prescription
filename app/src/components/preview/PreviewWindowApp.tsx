import {workspaceAttributes} from '../../data/workspace-attributes';
import {useCallback,useEffect,useMemo,useRef,useState,useSyncExternalStore,type Dispatch,type SetStateAction} from 'react';
import {MotionConfig} from 'motion/react';
import {X} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {acceptsPreviewOrigin,applyRecipeDelta,hasRecipeDelta,previewOrigin,previewProtocol,recipeDelta,type RecipeDelta,type PreviewAction,type PreviewSnapshot} from '../../data/preview-window';
import {FoundationWorkspaceContext,type FoundationDraft} from '../foundations/FoundationWorkspace';
import {foundationTopics} from '../../data/foundations';
import {ComponentWorkspaceProvider} from '../atlas/ComponentWorkspaceContext';
import {PreviewStateContext} from './PreviewState';
import {createPreviewState,mergeComponentPreviewState} from '../../data/preview-state';
import {PreviewDeck} from './PreviewDeck';
import {previewWindowLabels,type PreviewWindowDevice} from '../../hooks/useDetachedPreview';

const viewportKeys={system:'system.device',project:'project.device',foundations:'foundation.device',appearance:'appearance.device'} as const;

const projectDevice=(recipe:RecipeV2,device:PreviewWindowDevice):RecipeV2=>device==='current'?recipe:{...recipe,foundations:{...recipe.foundations,targetDevice:device,orientation:device==='phone'?'portrait':'landscape'}};

export function PreviewWindowApp({token}:{token:string}){
 const [snapshot,setSnapshot]=useState<PreviewSnapshot|null>(null),[closed,setClosed]=useState(false);
 const [previewStore]=useState(createPreviewState),seeded=useRef(false);
 const [device,setDevice]=useState<PreviewWindowDevice>('current'),[draft,setDraft]=useState<FoundationDraft|null>(null);
 const [optimistic,setOptimistic]=useState<RecipeV2|null>(null),currentRecipe=useRef<RecipeV2|null>(null);
 const editor=useRef({device:'current' as PreviewWindowDevice,edits:[] as {id:number;delta:RecipeDelta}[],serial:0});
 const send=useCallback((type:string,extra:Record<string,unknown>={})=>window.opener?.postMessage({protocol:previewProtocol,token,type,...extra},previewOrigin()),[token]);
 const action=useCallback((action:PreviewAction)=>send('action',{action}),[send]);
 useEffect(()=>{const receive=(event:MessageEvent)=>{
  const m=event.data;if(event.source!==window.opener||!acceptsPreviewOrigin(event.origin)||m?.protocol!==previewProtocol||m.token!==token)return;
  if(m.type==='snapshot'){
   const next=m.snapshot as PreviewSnapshot;
   editor.current.edits=editor.current.edits.filter(edit=>edit.id>(m.appliedEdit??0));
   const merged=editor.current.edits.reduce((recipe,edit)=>applyRecipeDelta(recipe,edit.delta),next.recipe);
   currentRecipe.current=merged;setOptimistic(merged);
   if(!seeded.current){
    const selected=m.device as PreviewWindowDevice;editor.current.device=selected;setDevice(selected);const phone=selected==='phone';
    previewStore.setState({...next.state,...(selected==='current'?{}:{'system.effectView':'application','system.device':selected,'system.orientation':'auto','system.input':phone?'touch':'pointer','project.device':selected,'foundation.device':selected,'appearance.device':selected,'foundation.orientation':phone?'portrait':'landscape','project.input':phone?'touch':'pointer','foundation.input':phone?'touch':'pointer','appearance.input':phone?'touch':'pointer'})});
    setDraft(next.foundation);seeded.current=true;
   }else{
    previewStore.setState(current=>mergeComponentPreviewState(current,next.state));
    setDraft(current=>current&&current.follow&&next.foundation.topic!==current.topic?{...current,topic:next.foundation.topic,revision:next.foundation.revision,scene:next.foundation.topic?foundationTopics.find(topic=>topic.id===next.foundation.topic)!.scene:current.scene}:current);
   }
   setSnapshot(next);setClosed(false);
  }
  if(m.type==='owner-closed')setClosed(true);
 };window.addEventListener('message',receive);send('ready');return()=>window.removeEventListener('message',receive);},[token,send,previewStore]);
 // The device menu can change independently in each viewer after the popup opens.
 const viewportKey=snapshot&&Object.hasOwn(viewportKeys,snapshot.kind)?viewportKeys[snapshot.kind as keyof typeof viewportKeys]:undefined;
 const subscribeViewport=useCallback((notify:()=>void)=>viewportKey?previewStore.subscribeKey(viewportKey,notify):()=>{},[previewStore,viewportKey]);
 const readViewport=useCallback(()=>{
  const selected=viewportKey?previewStore.getSnapshot()[viewportKey]:undefined;
  return selected==='desktop'||selected==='phone'||selected==='tablet'?selected:device;
 },[previewStore,viewportKey,device]);
 const shownDevice=useSyncExternalStore(subscribeViewport,readViewport,readViewport);
 const ready=!!snapshot;
 const title=previewWindowLabels[shownDevice];
 useEffect(()=>{
  if(!ready)return;
  document.title='前端处方 · '+title;
  send('viewport',{device:shownDevice});
 },[ready,title,shownDevice,send]);
 const recipe=useMemo(()=>optimistic?projectDevice(optimistic,device):null,[optimistic,device]);
 const setRecipe:Dispatch<SetStateAction<RecipeV2>>=useCallback(next=>{
  const raw=currentRecipe.current;if(!raw)return;
  const displayed=projectDevice(raw,editor.current.device),value=typeof next==='function'?next(displayed):next;
  const delta=recipeDelta(displayed,value);if(!hasRecipeDelta(delta))return;
  const editId=++editor.current.serial;editor.current.edits.push({id:editId,delta});
  const merged=applyRecipeDelta(raw,delta);currentRecipe.current=merged;setOptimistic(merged);
  action({type:'recipe',delta,editId});
 },[action]);
 const foundation=useMemo(()=>draft?{draft,selectTopic:(topic:FoundationDraft['topic'])=>setDraft(current=>current?{...current,topic,revision:current.revision+1,scene:topic&&current.follow?foundationTopics.find(item=>item.id===topic)!.scene:current.scene}:current),selectScene:(scene:FoundationDraft['scene'])=>setDraft(current=>current?{...current,scene,follow:false}:current),toggleGuides:()=>setDraft(current=>current?{...current,guides:!current.guides}:current),toggleFollow:()=>setDraft(current=>current?{...current,follow:!current.follow}:current)}:null,[draft]);
 if(!snapshot||!recipe||!foundation||closed)return <main className="preview-window-loading"><strong>{closed?'工作台已关闭':'正在打开预览'}</strong>{closed&&<button type="button" onClick={()=>window.close()}>关闭窗口</button>}</main>;
 const reduced=recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict';
 const component={activeId:snapshot.component.id,variant:snapshot.component.variant,selection:snapshot.component.selection,inspect:(id:string,_reveal?:boolean,variant?:string,parameters?:Record<string,string|number|boolean>)=>action({type:'inspect',id,variant,parameters}),noteVariant:()=>{},exit:()=>action({type:'exit'})};
 return <MotionConfig reducedMotion={reduced?'always':'user'}><FoundationWorkspaceContext.Provider value={foundation}><ComponentWorkspaceProvider value={component}><PreviewStateContext.Provider value={previewStore}><div className={'app-root registry-app studio-app preview-window-root appearance-'+snapshot.appearance} data-preview-device={shownDevice} {...workspaceAttributes(recipe)}>
  <header className="preview-window-chrome"><span>{title}</span><button type="button" onClick={()=>send('close')}><X size={18}/>关闭窗口</button></header>
  <PreviewDeck kind={snapshot.kind} recipe={recipe} setRecipe={setRecipe} section={snapshot.section} copyVersion={snapshot.copyVersion} presentation="stage"/>
 </div></PreviewStateContext.Provider></ComponentWorkspaceProvider></FoundationWorkspaceContext.Provider></MotionConfig>;
}

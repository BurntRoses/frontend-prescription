import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {acceptsPreviewOrigin,previewOrigin,previewProtocol,type PreviewAction,type PreviewSnapshot} from '../data/preview-window';
import {sharedPreviewKeys, type PreviewStateStore} from '../data/preview-state';
export const previewWindowLabels={current:'独立预览',desktop:'电脑预览',phone:'手机预览',tablet:'平板预览'} as const;
export type PreviewWindowDevice='current'|'desktop'|'phone';
export type PreviewWindowEntry={id:string;device:PreviewWindowDevice;status:'opening'|'ready';label:string};
type Session=PreviewWindowEntry&{window:Window};

/** Recipe snapshots are shared; viewport and interaction state stay in each window. */
export function useDetachedPreview(snapshot:Omit<PreviewSnapshot,'state'>,onAction:(action:PreviewAction)=>void,previewStore:PreviewStateStore){
 const sessions=useRef(new Map<string,Session>()),latest=useRef(snapshot),actions=useRef(onAction);
 latest.current=snapshot;actions.current=onAction;
 const [windows,setWindows]=useState<PreviewWindowEntry[]>([]),[blockedDevice,setBlockedDevice]=useState<PreviewWindowDevice|null>(null);
 const [appliedEdits,setAppliedEdits]=useState<Record<string,number>>({}),applied=useRef(appliedEdits);applied.current=appliedEdits;
 const publish=useCallback(()=>setWindows([...sessions.current.values()].map(({window:_,...entry})=>entry)),[]);
 const send=useCallback((session:Session)=>{if(!session.window.closed)session.window.postMessage({protocol:previewProtocol,token:session.id,type:'snapshot',snapshot:{...latest.current,state:previewStore.getSnapshot()},device:session.device,appliedEdit:applied.current[session.id]??0},previewOrigin());},[previewStore]);
 useEffect(()=>{sessions.current.forEach(send);},[snapshot,appliedEdits,send]);
 useEffect(()=>{
  let previous=previewStore.getSnapshot();
  return previewStore.subscribe(()=>{
   const next=previewStore.getSnapshot();
   const changed=sharedPreviewKeys.some(key=>!Object.is(next[key],previous[key]));
   previous=next;
   if(changed)sessions.current.forEach(send);
  });
 },[previewStore,send]);
 useEffect(()=>{
  const receive=(event:MessageEvent)=>{const message=event.data,session=sessions.current.get(message?.token);if(!session||event.source!==session.window||!acceptsPreviewOrigin(event.origin)||message.protocol!==previewProtocol)return;
   if(message.type==='ready'){session.status='ready';publish();send(session);}
   if(message.type==='viewport'&&Object.hasOwn(previewWindowLabels,message.device)){
    const label=previewWindowLabels[message.device as keyof typeof previewWindowLabels];
    if(session.label!==label){session.label=label;publish();}
   }
   if(message.type==='action'){const action=message.action as PreviewAction;actions.current(action);if(action.type==='recipe')setAppliedEdits(current=>({...current,[session.id]:action.editId}));}
   if(message.type==='merge'||message.type==='close'){session.window.close();sessions.current.delete(session.id);publish();}
  };
  const ownerClosed=()=>sessions.current.forEach(session=>session.window.postMessage({protocol:previewProtocol,token:session.id,type:'owner-closed'},previewOrigin()));
  window.addEventListener('message',receive);window.addEventListener('pagehide',ownerClosed);
  return()=>{window.removeEventListener('message',receive);window.removeEventListener('pagehide',ownerClosed);};
 },[send,publish]);
 useEffect(()=>{if(!windows.length)return;const timer=window.setInterval(()=>{let changed=false;sessions.current.forEach((session,id)=>{if(session.window.closed){sessions.current.delete(id);changed=true;}});if(changed)publish();},500);return()=>clearInterval(timer);},[windows.length,publish]);
 const open=useCallback((device:PreviewWindowDevice='current')=>{
  const id=crypto.randomUUID(),url=new URL(location.href);url.searchParams.set('previewWindow',id);url.hash='/viewer';
  const popup=window.open(url.href,'prescription-'+id,'popup,width='+(device==='phone'?520:1440)+',height=940,resizable=yes,scrollbars=yes');
  if(!popup){setBlockedDevice(device);return false;}
  const label=previewWindowLabels[device];
  sessions.current.set(id,{id,device,label,status:'opening',window:popup});setBlockedDevice(null);publish();return true;
 },[publish]);
 const blocked=blockedDevice!==null;
 const retry=useCallback(()=>open(blockedDevice??'current'),[open,blockedDevice]);
 const close=useCallback((id:string)=>{sessions.current.get(id)?.window.close();sessions.current.delete(id);publish();},[publish]);
 const merge=useCallback(()=>{sessions.current.forEach(session=>session.window.close());sessions.current.clear();publish();},[publish]);
 const focus=useCallback((id?:string)=>{const entry=id?sessions.current.get(id):[...sessions.current.values()].at(-1);entry?.window.focus();},[]);
 return useMemo(()=>({windows,blocked,status:blocked?'blocked':windows.length?'detached':'inline',detached:windows.length>0,open,retry,close,merge,focus}),[windows,blocked,open,retry,close,merge,focus]);
}

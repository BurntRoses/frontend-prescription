import {useSyncExternalStore} from 'react';
import type {ChartKind} from './data';
import {chartResetEvent,chartStorageKey,normalizeChartDraft,readChartDraft,type ChartDraft} from './model';
type Update=ChartDraft|((draft:ChartDraft)=>ChartDraft);
function createStore(kind:ChartKind){
 let value=readChartDraft(kind),dirty=false,timer:ReturnType<typeof setTimeout>|undefined;
 const listeners=new Set<()=>void>(),notify=()=>listeners.forEach(listener=>listener());
 const flush=()=>{clearTimeout(timer);timer=undefined;if(!dirty)return;try{localStorage.setItem(chartStorageKey(kind),JSON.stringify(value));dirty=false;}catch{}};
 const sync=()=>{if(dirty)return;const next=readChartDraft(kind);if(JSON.stringify(value)!==JSON.stringify(next)){value=next;notify();}};
 const update=(next:Update)=>{const draft=typeof next==='function'?next(value):next;if(draft===value)return;value=draft;dirty=true;clearTimeout(timer);timer=setTimeout(flush,120);notify();};
 // Receive remote edits even while React Activity disconnects the views.
 window.addEventListener('storage',event=>{if(event.key===chartStorageKey(kind)||event.key===null)sync();});
 window.addEventListener(chartResetEvent,event=>{if((event as CustomEvent).detail===kind)update(normalizeChartDraft(null,kind));});
 window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();});
 return {getSnapshot:()=>value,update,subscribe:(listener:()=>void)=>{sync();listeners.add(listener);return()=>{listeners.delete(listener);};}};
}
const stores=new Map<ChartKind,ReturnType<typeof createStore>>();
export function useChartDraft(kind:ChartKind){
 let store=stores.get(kind);if(!store){store=createStore(kind);stores.set(kind,store);}
 return [useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot),store.update] as const;
}

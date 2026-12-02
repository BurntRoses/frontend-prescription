import {useSyncExternalStore} from 'react';
import {normalizeTableDraft,readTableDraft,tableResetEvent,tableStorageKey,type TableConfig,type TableDraft,type TableRow} from './model';
type Update<T extends TableRow>=TableDraft<T>|((draft:TableDraft<T>)=>TableDraft<T>);
/** A table has one draft per document; reconnecting a hidden view never writes stale state. */
function createTableStore<T extends TableRow>(config:TableConfig<T>){
 let value=readTableDraft(config),dirty=false,timer:ReturnType<typeof setTimeout>|undefined;
 const listeners=new Set<()=>void>();
 const notify=()=>listeners.forEach(listener=>listener());
 const flush=()=>{clearTimeout(timer);timer=undefined;if(!dirty)return;try{localStorage.setItem(tableStorageKey(config.id),JSON.stringify(value));dirty=false;}catch{/* The live draft remains available. */}};
 const sync=()=>{if(dirty)return;const next=readTableDraft(config);if(JSON.stringify(value)!==JSON.stringify(next)){value=next;notify();}};
 const setDraft=(update:Update<T>)=>{const next=typeof update==='function'?update(value):update;if(Object.is(next,value))return;value=next;dirty=true;clearTimeout(timer);timer=setTimeout(flush,120);notify();};
 window.addEventListener('storage',event=>{if(event.key===tableStorageKey(config.id)||event.key===null)sync();});
 window.addEventListener(tableResetEvent,event=>{if((event as CustomEvent<string>).detail===config.id)setDraft(normalizeTableDraft(null,config));});
 window.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();});
 return {getSnapshot:()=>value,setDraft,subscribe:(listener:()=>void)=>{sync();listeners.add(listener);return()=>{listeners.delete(listener);};}};
}
const stores=new Map<string,unknown>();
export function useTableDraft<T extends TableRow>(config:TableConfig<T>){
 let store=stores.get(config.id) as ReturnType<typeof createTableStore<T>>|undefined;
 if(!store){store=createTableStore(config);stores.set(config.id,store);}
 const draft=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot);
 return [draft,store.setDraft] as const;
}

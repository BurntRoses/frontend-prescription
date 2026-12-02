import {createContext,useCallback,useContext,useState,useSyncExternalStore,type Dispatch,type SetStateAction} from 'react';
import type {PreviewStateStore} from '../../data/preview-state';
export const PreviewStateContext=createContext<PreviewStateStore|null>(null);
const noSubscription=()=>()=>{};
/** View parameters belong to the workspace, independent of which window renders them. */
export function usePreviewValue<T,>(key:string,initial:T|(()=>T)){
 const shared=useContext(PreviewStateContext),[local,setLocal]=useState(initial);
 const subscribe=useCallback((listener:()=>void)=>shared?shared.subscribeKey(key,listener):noSubscription(),[shared,key]);
 const getSnapshot=useCallback(()=>{const state=shared?.getSnapshot();return state&&key in state?state[key] as T:local;},[shared,key,local]);
 const value=useSyncExternalStore(subscribe,getSnapshot,getSnapshot);
 const set:Dispatch<SetStateAction<T>>=useCallback(next=>{
  if(!shared){setLocal(next);return;}
  shared.setState(current=>{const old=key in current?current[key] as T:local;const value=typeof next==='function'?(next as (previous:T)=>T)(old):next;return Object.is(old,value)?current:{...current,[key]:value};});
 },[shared,key,local]);
 return [value,set] as const;
}

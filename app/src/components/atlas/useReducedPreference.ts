import {useSyncExternalStore} from 'react';
const query='(prefers-reduced-motion: reduce)';
let media:MediaQueryList|undefined;
const listeners=new Set<()=>void>();
const getMedia=()=>media??=window.matchMedia(query);
const notify=()=>listeners.forEach(listener=>listener());
const subscribe=(listener:()=>void)=>{
 if(!listeners.size)getMedia().addEventListener('change',notify);
 listeners.add(listener);
 return()=>{listeners.delete(listener);if(!listeners.size)getMedia().removeEventListener('change',notify);};
};
export function useReducedPreference(){return useSyncExternalStore(subscribe,()=>getMedia().matches,()=>false);}

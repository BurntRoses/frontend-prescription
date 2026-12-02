import {useSyncExternalStore} from 'react';
const query='(prefers-color-scheme: dark)';
const subscribe=(notify:()=>void)=>{
 const media=window.matchMedia(query);media.addEventListener('change',notify);
 return()=>media.removeEventListener('change',notify);
};
const snapshot=()=>'matchMedia' in globalThis&&matchMedia(query).matches?'dark' as const:'light' as const;
export function useSystemColorMode(){return useSyncExternalStore(subscribe,snapshot,()=> 'light' as const);}

import {useCallback,useState,type RefObject} from 'react';

/** Resolve after mounting so overlays inherit their control's theme and size tokens. */
export function useControlPortal(trigger?:RefObject<HTMLButtonElement|null>){
 const [container,setContainer]=useState<HTMLElement|null>(null);
 const attachTrigger=useCallback((node:HTMLButtonElement|null)=>{
  if(trigger)trigger.current=node;
  if(node)setContainer(node.closest<HTMLElement>('.native-specimen, .design-system-canvas')
   ??node.closest<HTMLElement>('[role="dialog"]')
   ??node.closest<HTMLElement>('.app-root')??node.ownerDocument.body);
 },[trigger]);
 return {container,attachTrigger};
}

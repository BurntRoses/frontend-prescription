import {createRoot} from 'react-dom/client';
import {Activity,type ReactNode} from 'react';
import type {SpecimenProps} from '../types';
import '../../../data/focus-policy';

declare global {interface Window {__SYSTEM_FRAME_TOKEN__?:string}}

/** Execute libraries in the same document as their focus, pointer and portal targets. */
export function mountSystemRuntime(render:(value:SpecimenProps,container:HTMLElement)=>ReactNode){
 const container=document.getElementById('sample')!;
 const root=createRoot(container);
 let value:SpecimenProps|undefined,visible=true;
 const update=()=>{if(value)root.render(<Activity mode={visible?'visible':'hidden'}>{render(value,container)}</Activity>);};
 const receive=(event:MessageEvent)=>{
  if(event.source!==parent||event.origin!==window.origin||event.data?.token!==window.__SYSTEM_FRAME_TOKEN__)return;
  if(event.data.type==='system:update'){value=event.data.value;update();}
  if(event.data.type==='system:visibility'&&visible!==event.data.visible){visible=event.data.visible;update();}
 };
 window.addEventListener('message',receive);
 window.addEventListener('pagehide',()=>{window.removeEventListener('message',receive);root.unmount();},{once:true});
}

import {useLayoutEffect,useRef,type RefObject} from 'react';

/** Restore a directory when returning from parameters or another category. */
export function useWorkspaceScroll(ref:RefObject<HTMLElement|null>,identity:string,inspecting:boolean){
 const positions=useRef(new Map<string,number>());
 useLayoutEffect(()=>{
  const node=ref.current;if(!node)return;if(inspecting){node.scrollTop=0;return;}
  const top=positions.current.get(identity)??0;
  const returning=positions.current.has(identity);
  const record=()=>positions.current.set(identity,node.scrollTop);
  node.addEventListener('scroll',record,{passive:true});
  node.dataset.restoreScroll=returning?'true':'false';
  if(!returning){node.scrollTop=0;return()=>node.removeEventListener('scroll',record);}
  let frame=0,stopped=false;
  const restore=()=>{frame=0;if(!stopped)node.scrollTop=top;};
  const schedule=()=>{if(!frame&&!stopped)frame=requestAnimationFrame(restore);};
  const observer=new ResizeObserver(schedule);observer.observe(node.firstElementChild??node);
  const mutation=new MutationObserver(schedule);mutation.observe(node,{childList:true,subtree:true});
  const stop=()=>{delete node.dataset.restoreScroll;stopped=true;observer.disconnect();mutation.disconnect();cancelAnimationFrame(frame);};
  node.addEventListener('wheel',stop,{passive:true});node.addEventListener('pointerdown',stop,{passive:true});node.addEventListener('keydown',stop);restore();
  return()=>{stop();node.removeEventListener('scroll',record);node.removeEventListener('wheel',stop);node.removeEventListener('pointerdown',stop);node.removeEventListener('keydown',stop);};
 },[ref,identity,inspecting]);
}

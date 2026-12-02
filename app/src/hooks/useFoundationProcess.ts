import {useEffect,useRef,useState} from 'react';
import {normalizeFoundationPasses,type FoundationPass} from '../data/foundation-process';

export type FoundationProgress={rules:FoundationPass[];running:boolean;current:FoundationPass|null;total:number};
/** One cancellable sequence applies the current target; rapid edits start from the visible result. */
export function useFoundationProcess(target:FoundationPass[],replay:number,reduced:boolean){
 const signature=target.join('|');
 const [state,setState]=useState<FoundationProgress>(()=>({rules:target,running:false,current:null,total:target.length}));
 const visible=useRef(state.rules),lastReplay=useRef(replay);
 useEffect(()=>{
  const desired=normalizeFoundationPasses(signature.split('|'));
  const restart=lastReplay.current!==replay;lastReplay.current=replay;
  let applied=restart?[]:visible.current.filter(id=>desired.includes(id));
  const queue=desired.filter(id=>!applied.includes(id)),timers:ReturnType<typeof setTimeout>[]=[];
  const publish=(running:boolean,current:FoundationPass|null)=>{visible.current=applied;setState({rules:applied,running,current,total:desired.length});};
  if(reduced){applied=desired;publish(false,null);return;}
  publish(queue.length>0,null);
  queue.forEach((id,index)=>timers.push(setTimeout(()=>{applied=desired.filter(pass=>pass===id||applied.includes(pass));publish(true,id);},160+index*340)));
  if(queue.length)timers.push(setTimeout(()=>publish(false,null),160+queue.length*340));
  return()=>timers.forEach(clearTimeout);
 },[signature,replay,reduced]);
 return state;
}

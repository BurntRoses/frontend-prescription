import {useEffect,useRef,useState,type RefObject} from 'react';
import * as Popover from '@radix-ui/react-popover';
import {CaretDown,Check} from '@phosphor-icons/react';
import {useControlPortal} from './useControlPortal';

export type SectionLink={id:string;label:string};
/** Section navigation scrolls the catalogue, leaving the workspace chrome fixed. */
export function scrollSectionIntoView(target:HTMLElement|null|undefined,behavior:ScrollBehavior='instant'){
 const scroller=target?.closest<HTMLElement>('.registry-main');if(!target||!scroller)return;
 const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
 scroller.scrollTo({top:scroller.scrollTop+target.getBoundingClientRect().top-scroller.getBoundingClientRect().top-margin,behavior});
}
/** Keep a requested anchor aligned while initial widths, fonts and lazy sections settle. */
export function useSectionAnchor(root:RefObject<HTMLElement|null>,selector:string,identity:string){
 const first=useRef(true);
 useEffect(()=>{
  const node=root.current,scroller=node?.closest<HTMLElement>('.registry-main');if(!node||!scroller||!selector||scroller.dataset.restoreScroll==='true')return;
  let frame=0,cancelled=false,positioned=false;
  const initial=first.current;first.current=false;
  const align=()=>{frame=0;if(cancelled||node.getBoundingClientRect().width<20)return;const target=node.querySelector<HTMLElement>(selector);if(!target)return;scrollSectionIntoView(target,!positioned&&!initial&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant');positioned=true;};
  const schedule=()=>{if(!frame&&!cancelled)frame=requestAnimationFrame(align);};
  const resize=new ResizeObserver(schedule);resize.observe(node);resize.observe(scroller);
  const mutations=new MutationObserver(schedule);mutations.observe(node,{childList:true,subtree:true});
  const stop=()=>{if(cancelled)return;cancelled=true;cancelAnimationFrame(frame);resize.disconnect();mutations.disconnect();scroller.scrollTo({top:scroller.scrollTop,behavior:'instant'});};
  scroller.addEventListener('wheel',stop,{passive:true});scroller.addEventListener('pointermove',stop,{passive:true});scroller.addEventListener('pointerdown',stop,{passive:true});scroller.addEventListener('keydown',stop);schedule();
  return()=>{stop();scroller.removeEventListener('wheel',stop);scroller.removeEventListener('pointermove',stop);scroller.removeEventListener('pointerdown',stop);scroller.removeEventListener('keydown',stop);};
 },[root,selector,identity]);
}
/** The same sections stay on the page; the compact menu only changes the scroll position. */
export function SectionIndex({label,items,value,onChange}:{label:string;items:readonly SectionLink[];value:string;onChange:(id:string)=>void}){
 const [open,setOpen]=useState(false),nav=useRef<HTMLElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const {container,attachTrigger}=useControlPortal(trigger);
 const current=items.find(item=>item.id===value)??items[0];
 useEffect(()=>{const button=nav.current?.querySelector<HTMLElement>('[aria-current="location"]');if(button&&nav.current)nav.current.scrollTo({left:Math.max(0,nav.current.scrollLeft+button.getBoundingClientRect().left-nav.current.getBoundingClientRect().left-12),behavior:'auto'});},[value]);
 return <div className="section-index-control"><nav ref={nav} className="composition-index" aria-label={label}>{items.map(item=><button type="button" key={item.id} aria-current={item.id===value?'location':undefined} onClick={()=>onChange(item.id)}>{item.label}</button>)}</nav><Popover.Root open={open} onOpenChange={setOpen}><Popover.Trigger ref={attachTrigger} className="section-index-trigger" aria-label={label} title={current?.label}><span>{current?.label}</span><CaretDown size={15}/></Popover.Trigger><Popover.Portal container={container}><Popover.Content className="editor-group-menu section-index-menu" align="end" sideOffset={12} aria-label={label} onCloseAutoFocus={event=>{event.preventDefault();trigger.current?.focus({preventScroll:true});}}>{items.map(item=><Popover.Close className="editor-group-option" key={item.id} aria-current={item.id===value?'location':undefined} onClick={()=>onChange(item.id)}><strong>{item.label}</strong>{item.id===value&&<Check size={16}/>}</Popover.Close>)}</Popover.Content></Popover.Portal></Popover.Root></div>;
}

export function useSectionLocation(root:RefObject<HTMLElement|null>,heading:RefObject<HTMLElement|null>,section:string,initial:string,selector='[data-composition-part]'){
 const [active,setActive]=useState(initial);
 useEffect(()=>{
  const node=root.current,scroller=node?.closest<HTMLElement>('.registry-main');if(!node||!scroller)return;
  let scheduled=0,targets=Array.from(node.querySelectorAll<HTMLElement>(selector));
  const measure=()=>{scheduled=0;const origin=scroller.getBoundingClientRect().top,offset=parseFloat(getComputedStyle(node).getPropertyValue('--composition-anchor-offset'))||0;const limit=Math.max((heading.current?.getBoundingClientRect().bottom??origin)+40,origin+offset+2);const visible=targets.map(target=>({target,rect:target.getBoundingClientRect()})).filter(entry=>entry.rect.height>0);let current:HTMLElement|undefined=visible[0]?.target;const scrollable=scroller.scrollHeight-scroller.clientHeight>2;const atEnd=scrollable&&scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<=2;if(atEnd)current=visible.at(-1)?.target;else for(const {target,rect} of visible){if(rect.top<=limit)current=target;else break;}const value=current?.dataset.foundationPhase??current?.dataset.compositionPart??current?.dataset.directorySection??current?.dataset.presetSection;if(value)setActive(value);};
  const schedule=()=>{if(!scheduled)scheduled=requestAnimationFrame(measure);};
  setActive(initial);schedule();scroller.addEventListener('scroll',schedule,{passive:true});const observer=new ResizeObserver(schedule);observer.observe(node);observer.observe(scroller);if(heading.current)observer.observe(heading.current);const mutations=new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(child=>child.nodeType===1&&((child as Element).matches(selector)||(child as Element).querySelector(selector))))){targets=Array.from(node.querySelectorAll<HTMLElement>(selector));schedule();}});mutations.observe(node,{childList:true,subtree:true});
  return()=>{cancelAnimationFrame(scheduled);observer.disconnect();mutations.disconnect();scroller.removeEventListener('scroll',schedule);};
 },[section,initial,root,heading,selector]);
 return active;
}

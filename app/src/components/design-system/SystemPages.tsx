import {useContext,useState,useEffect,useLayoutEffect,useRef,type ReactNode} from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import {ArrowLeft,ArrowRight,Check} from '@phosphor-icons/react';
import {SystemContext,Surface} from './SystemEffects';

/** Panels stay mounted, so navigation preserves inputs, focus semantics and local state. */
export function SystemPages({label,brand,pages,resetKey,selection,paginate=true}:{label:string;paginate?:boolean;resetKey?:string;brand?:ReactNode;pages:{id:string;label:string;content:ReactNode}[];selection?:{value:string;onChange:(id:string)=>void}}){
 const [local,setCurrent]=useState(pages[0].id),[direction,setDirection]=useState(1);
 const [pointerTab,setPointerTab]=useState<string|null>(null);
 const current=selection?.value??local;
 const activePanel=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{if(selection&&activePanel.current)activePanel.current.scrollTop=0;},[current]);
 const first=pages[0].id;
 useEffect(()=>{setCurrent(first);},[resetKey,first]);
 const {spec}=useContext(SystemContext)!;
 const index=pages.findIndex(page=>page.id===current);
 const change=(id:string)=>{setDirection(pages.findIndex(page=>page.id===id)>index?1:-1);if(selection)selection.onChange(id);else setCurrent(id);};
 return <Tabs.Root className="ds-pages" value={current} onValueChange={change} data-reduced={spec.rules.motion.reduced} data-page-direction={direction}>
  <Surface scope="navigation" className="ds-pages-navigation">{brand&&<strong>{brand}</strong>}<Tabs.List aria-label={label+'页面'} onKeyDownCapture={event=>{
   setPointerTab(null);
   if(event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();event.stopPropagation();
   const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]'));
   const from=buttons.findIndex(button=>button.contains(event.target as Node));
   const next=event.key==='Home'?0:event.key==='End'?pages.length-1:(Math.max(0,from)+(event.key==='ArrowRight'?1:-1)+pages.length)%pages.length;
   buttons[next]?.focus();change(pages[next].id);
  }}>{pages.map(page=><Tabs.Trigger key={page.id} value={page.id} data-pointer-focus={pointerTab===page.id||undefined}
   // Radix moves focus on mousedown. A fresh iframe can report keyboard focus for this pointer gesture.
   onPointerDown={event=>{if(event.button===0&&!event.ctrlKey)setPointerTab(page.id);}}
   onBlur={()=>setPointerTab(previous=>previous===page.id?null:previous)}>
   {spec.rules.interaction.selection==='mark'&&<Check className="ds-scene-choice-mark" size={13} weight="bold" aria-hidden="true"/>}{page.label}
  </Tabs.Trigger>)}</Tabs.List></Surface>
  <div className="ds-page-window">{pages.map(page=><Tabs.Content key={page.id} ref={page.id===current?activePanel:undefined} value={page.id} forceMount hidden={page.id!==current} className="ds-page-panel" tabIndex={0}>{page.content}</Tabs.Content>)}</div>
  {paginate&&<nav className="ds-page-pagination" aria-label={label+'分页'}><button type="button" aria-label="上一页" disabled={index===0} onClick={()=>change(pages[index-1].id)}><ArrowLeft size={18}/></button><span aria-live="polite" aria-atomic="true">{index+1}<span> / {pages.length}</span></span><button type="button" aria-label="下一页" disabled={index===pages.length-1} onClick={()=>change(pages[index+1].id)}><ArrowRight size={18}/></button></nav>}
 </Tabs.Root>;
}

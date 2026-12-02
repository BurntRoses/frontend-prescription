import {useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {Collapsible} from 'radix-ui';
import {motion} from 'motion/react';
import {CaretDown} from '@phosphor-icons/react';
import {studioMotion} from '../../data/studio-motion';
import {usePressFeedback} from './usePressFeedback';
import {useWorkbenchMotion} from './useWorkbenchMotion';

/** Persistent contents retain drafts; closed controls leave the keyboard order. */
export function Disclosure({title,children,className='',bodyClassName='',open:controlled,defaultOpen=false,onOpenChange}:{
 title:ReactNode;children:ReactNode;className?:string;bodyClassName?:string;
 open?:boolean;defaultOpen?:boolean;onOpenChange?:(open:boolean)=>void;
}){
 const [local,setLocal]=useState(defaultOpen);
 const open=controlled??local,reduced=useWorkbenchMotion();
 const trigger=useRef<HTMLButtonElement>(null),body=useRef<HTMLDivElement>(null);
 usePressFeedback(trigger,reduced);
 useLayoutEffect(()=>{
  if(!open&&body.current?.contains(body.current.ownerDocument.activeElement))trigger.current?.focus();
 },[open]);
 return <Collapsible.Root className={'ui-disclosure '+className} open={open} onOpenChange={next=>{if(controlled===undefined)setLocal(next);onOpenChange?.(next);}}>
  <Collapsible.Trigger asChild><button ref={trigger} type="button" className="ui-disclosure-trigger"><span>{title}</span><motion.span className="ui-disclosure-caret" aria-hidden="true" initial={false} animate={{rotate:open?180:0}} transition={reduced?{duration:0}:studioMotion.disclosure}><CaretDown size={17}/></motion.span></button></Collapsible.Trigger>
  <Collapsible.Content forceMount asChild><motion.div ref={body} className="ui-disclosure-viewport" initial={false} animate={{height:open?'auto':0,opacity:open?1:0}} transition={reduced?{duration:0}:studioMotion.disclosure} inert={!open} aria-hidden={!open}><div className={'ui-disclosure-body '+bodyClassName}>{children}</div></motion.div></Collapsible.Content>
 </Collapsible.Root>;
}

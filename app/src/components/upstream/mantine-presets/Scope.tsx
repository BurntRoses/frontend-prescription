import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { MantineProvider, Modal, Select, MultiSelect, Popover, Menu, Tooltip, type MantineColorsTuple, type ModalProps } from '@mantine/core';
import { usePreset } from '../../presets/PresetPrimitives';
import { resolveFoundation } from '../../../data/foundations';
import mantineCss from '@mantine/core/styles.css?inline';
import shellCss from './Shell.module.css?inline';
import classes from './Shell.module.css';

export function MantineScope({ children }: { children: ReactNode }) {
  const scope = useId().replace(/:/g, '');
  const { recipe, portal, systemMode } = usePreset();
  const manual = new Set(recipe?.overrides ?? []);
  const tokens = recipe ? resolveFoundation(recipe,systemMode) : undefined;
  const palette = ['visual.palette','foundations.colorMode','foundations.contrast'].some(axis=>manual.has(axis)) && tokens ? tokens.colors : undefined;
  const blend = (from: string, to: string, amount: number) => '#'+[1,3,5].map(index => Math.round(parseInt(from.slice(index,index+2),16)*(1-amount)+parseInt(to.slice(index,index+2),16)*amount).toString(16).padStart(2,'0')).join('');
  const ramp = (from: string, to: string) => Array.from({length:10},(_,index)=>blend(from,to,index/9)) as unknown as MantineColorsTuple;
  const cssVariables: Record<string,string> = palette ? {'--mantine-color-body':palette.background,'--mantine-color-text':palette.ink,'--mantine-color-dimmed':palette.muted} : {};
  return <MantineProvider forceColorScheme={palette?tokens!.mode:'light'} getRootElement={()=>portal?.ownerDocument.documentElement} cssVariablesSelector={'[data-mantine-preset="' + scope + '"]'} deduplicateCssVariables={false} cssVariablesResolver={()=>({variables:cssVariables,light:{},dark:{}})} theme={{
    fontFamily:manual.has('foundations.fontFamily')&&tokens?tokens.font:'-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
    fontSizes:manual.has('foundations.typeScale')&&tokens?{xs:tokens.type.label+'px',sm:tokens.type.body+'px',md:tokens.type.body+'px',lg:tokens.type.heading+'px',xl:tokens.type.title+'px'}:{xs:'0.875rem',sm:'0.9375rem',md:'1rem'},
    ...(['visual.density','foundations.spacingSystem'].some(axis=>manual.has(axis))&&tokens?{spacing:{xs:tokens.spacing.inside/2+'px',sm:tokens.spacing.inside+'px',md:tokens.spacing.group+'px',lg:tokens.spacing.group*1.5+'px',xl:tokens.spacing.section+'px'}}:{}),
    primaryColor:'blue', defaultRadius:manual.has('visual.geometry')&&tokens?tokens.shape.radius:'md',
    ...(palette?{white:palette.surface,black:palette.ink,colors:{gray:ramp(palette.background,palette.ink),blue:ramp(palette.background,palette.accent)}}:{}),
    components:{
      Modal:Modal.extend({defaultProps:{withinPortal:false}}),
      Select:Select.extend({defaultProps:{comboboxProps:{withinPortal:false}}}),
      MultiSelect:MultiSelect.extend({defaultProps:{comboboxProps:{withinPortal:false}}}),
      Popover:Popover.extend({defaultProps:{withinPortal:false}}),
      Menu:Menu.extend({defaultProps:{withinPortal:false}}),
      Tooltip:Tooltip.extend({defaultProps:{withinPortal:false}}),
    },
  }}><div className={'native-specimen '+classes.scope} data-mantine-preset={scope} data-mantine-color-scheme={palette?tokens!.mode:'light'} data-reduced-motion={recipe?.motion.reducedMotion||undefined} style={palette?{background:palette.background,color:palette.ink}:undefined}><style>{mantineCss+'\n'+shellCss}</style>{children}</div></MantineProvider>;
}

export function useStoredModel<T>(key:string,initial:T){
  const [value,setValue]=useState<T>(()=>{try{return JSON.parse(localStorage.getItem(key)??'null')??initial;}catch{return initial;}});
  const [error,setError]=useState('');
  const save=(next:T)=>{
    try{localStorage.setItem(key,JSON.stringify(next));setValue(next);setError('');return true;}
    catch{setError('保存失败，请重试');return false;}
  };
  return [value,save,error] as const;
}

export function useActionFeedback(){
  const [done,setDone]=useState(false),timer=useRef(0);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  const complete=()=>{setDone(true);window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>setDone(false),1800);};
  return [done,complete] as const;
}

// Mantine's focus hook uses the host document. Keep the native modal UI and scope
// keyboard handling, scroll locking and focus restoration to its owner document.
export function FrameModal({opened,onClose,...props}:ModalProps){
  const root=useRef<HTMLDivElement>(null),close=useRef(onClose);
  close.current=onClose;
  useEffect(()=>{
    const node=root.current;
    if(!opened||!node)return;
    const doc=node.ownerDocument,previous=doc.activeElement as HTMLElement|null;
    const overflow=doc.documentElement.style.overflow;
    doc.documentElement.style.overflow='hidden';
    const dialog=()=>node.querySelector<HTMLElement>('[role="dialog"]');
    const targets=()=>Array.from(dialog()?.querySelectorAll<HTMLElement>('button,input,textarea,select,a[href],[tabindex]')??[]).filter(element=>element.tabIndex>=0&&!element.hasAttribute('disabled')&&element.getClientRects().length>0);
    const focus=()=>{const content=dialog();(content?.querySelector<HTMLElement>('[data-autofocus]')??targets()[0]??content)?.focus({preventScroll:true});};
    const timer=window.setTimeout(focus,0);
    const keyDown=(event:KeyboardEvent)=>{
      if(event.defaultPrevented)return;
      if(event.key==='Escape'&&!event.isComposing){event.preventDefault();close.current();return;}
      if(event.key!=='Tab')return;
      const controls=targets(),active=doc.activeElement,index=controls.findIndex(element=>element===active);
      if(!controls.length){event.preventDefault();dialog()?.focus();return;}
      if(event.shiftKey&&(index<=0)){event.preventDefault();controls.at(-1)?.focus();}
      else if(!event.shiftKey&&(index===-1||index===controls.length-1)){event.preventDefault();controls[0].focus();}
    };
    doc.addEventListener('keydown',keyDown);
    return()=>{window.clearTimeout(timer);doc.removeEventListener('keydown',keyDown);doc.documentElement.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true});};
  },[opened]);
  return <div ref={root}><Modal {...props} opened={opened} onClose={onClose} withinPortal={false} trapFocus={false} returnFocus={false} closeOnEscape={false} lockScroll={false}/></div>;
}

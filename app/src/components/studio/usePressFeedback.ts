import {useEffect,useRef,type RefObject} from 'react';
import {createSpring,SPRINGS,type Spring} from '../materials/glass/liquid-spring';

/** The workbench and glass controls use the same upstream press/release physics. */
export function usePressFeedback<T extends HTMLElement>(ref:RefObject<T|null>,reduced=false,disabled=false,onPressure?:(value:number)=>void){
 const spring=useRef<Spring|null>(null);
 const update=useRef(onPressure);update.current=onPressure;
 useEffect(()=>{
  const node=ref.current;if(!node)return;
  const view=node.ownerDocument.defaultView;
  if(!view)return;
  const effect=createSpring(0,SPRINGS.press,value=>{node.style.setProperty('--control-pressure',String(value));update.current?.(value);});
  spring.current=effect;
  const down=(event:PointerEvent)=>{if(disabled||event.button!==0||!event.isPrimary)return;node.dataset.pressing='true';effect.tune(SPRINGS.press);effect.set(1,reduced);};
  const release=()=>{if(!node.hasAttribute('data-pressing'))return;delete node.dataset.pressing;effect.tune(SPRINGS.release);effect.set(0,reduced);};
  const keyDown=(event:KeyboardEvent)=>{if(!disabled&&!event.repeat&&[' ','Enter'].includes(event.key)){node.dataset.pressing='true';effect.tune(SPRINGS.press);effect.set(1,reduced);}};
  const keyUp=(event:KeyboardEvent)=>{if([' ','Enter','Escape'].includes(event.key))release();};
  node.addEventListener('pointerdown',down);node.addEventListener('pointerleave',release);node.addEventListener('keydown',keyDown);node.addEventListener('keyup',keyUp);node.addEventListener('focusout',release);
  view.addEventListener('pointerup',release);view.addEventListener('pointercancel',release);view.addEventListener('blur',release);
  return()=>{effect.stop();update.current?.(0);spring.current=null;delete node.dataset.pressing;node.style.removeProperty('--control-pressure');node.removeEventListener('pointerdown',down);node.removeEventListener('pointerleave',release);node.removeEventListener('keydown',keyDown);node.removeEventListener('keyup',keyUp);node.removeEventListener('focusout',release);view.removeEventListener('pointerup',release);view.removeEventListener('pointercancel',release);view.removeEventListener('blur',release);};
 },[ref,reduced,disabled]);
 return spring;
}

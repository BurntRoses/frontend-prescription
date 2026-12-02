import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {motion} from 'motion/react';
import type {DesignSystemSpec,SurfaceScope} from '../../data/design-system';
import {GlassSurface} from '../materials/glass/GlassSurface';

import {glassEffectSettings,revealSettings} from '../../data/effect-runtime';
import {GrainTexture} from './GrainTexture';
export const SystemContext=createContext<{spec:DesignSystemSpec;root:HTMLElement|null;announce?:(message:string)=>void;effectReplay?:number}|null>(null);
type SampleRect={x:number;y:number;width:number;height:number;stageWidth:number;stageHeight:number};
export const GlassBackdropContext=createContext<{root:HTMLElement|null;render:(rect:SampleRect)=>ReactNode}|null>(null);
export function GlassScene({width,height,crop,colors}:{width:number;height:number;crop?:{x:number;y:number;width:number;height:number};colors:{background:string;surface:string;accent:string;ink:string}}){
 const viewBox=crop?`${crop.x} ${crop.y} ${crop.width} ${crop.height}`:`0 0 ${width} ${height}`;
 return <svg width="100%" height="100%" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true"><rect width={width} height={height} fill={colors.background}/><path d={`M ${-width*.2} ${height*.06} C ${width*.85} ${-height*.2}, ${width*.12} ${height*.6}, ${width*1.2} ${height*.38}`} fill="none" stroke={colors.accent} strokeWidth={Math.min(110,width*.24)} opacity=".17"/><path d={`M ${-width*.2} ${height*.12} C ${width*.7} ${-height*.05}, ${width*.1} ${height*.68}, ${width*1.2} ${height*.44}`} fill="none" stroke={colors.ink} strokeWidth="1.5" opacity=".15"/><path d={`M ${-width*.2} ${height*.17} C ${width*.7} 0, ${width*.1} ${height*.73}, ${width*1.2} ${height*.49}`} fill="none" stroke={colors.ink} strokeWidth="1" opacity=".12"/></svg>;
}
/** The component owns its boundary. The optical layer samples the shared scene at that boundary. */
export function SurfaceOptics({scope}:{scope:SurfaceScope}){
 const context=useContext(SystemContext),local=useContext(GlassBackdropContext),anchor=useRef<HTMLSpanElement>(null);
 const glass=context?.spec.effects.find(effect=>effect.id==='liquidGlass'&&effect.scopes.includes(scope));
 const sampleRoot=local?.root??context?.root;
 const [rect,setRect]=useState({x:0,y:0,width:0,height:0,stageWidth:1200,stageHeight:900});
 useEffect(()=>{
  if(!glass||!anchor.current||!sampleRoot)return;
  const node=anchor.current.parentElement!,root=sampleRoot,win=node.ownerDocument.defaultView;
  if(!win)return;
  let frame=0;
  const measure=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const bounds=node.getBoundingClientRect(),base=root.getBoundingClientRect();const next={x:bounds.left-base.left,y:bounds.top-base.top,width:Math.round(bounds.width),height:Math.round(bounds.height),stageWidth:root.clientWidth,stageHeight:local?.root?root.clientHeight:root.scrollHeight};setRect(current=>Object.keys(next).every(key=>next[key as keyof typeof next]===current[key as keyof typeof next])?current:next);});};
  const observer=new ResizeObserver(measure);observer.observe(node);observer.observe(root);measure();
  win.addEventListener('resize',measure);
  win.addEventListener('scroll',measure,true);
  return()=>{observer.disconnect();win.removeEventListener('resize',measure);win.removeEventListener('scroll',measure,true);cancelAnimationFrame(frame);};
 },[!!glass,sampleRoot,!!local?.root,context?.spec.rules.layout.organization]);
 if(!glass||!context)return null;
 const radius=scope==='control'?context.spec.tokens.control.radius:context.spec.tokens.shape.outerRadius;
 return <span ref={anchor} className="ds-optics" aria-hidden="true">{rect.width>0&&<GlassSurface {...rect} radius={radius} {...glassEffectSettings({...glass,enabled:true})} tint={0} background="contours" appearance={context.spec.tokens.mode} reduced={context.spec.rules.motion.reduced} backdrop={local?.root?local.render(rect):<GlassScene width={rect.stageWidth} height={rect.stageHeight} colors={context.spec.tokens.colors} crop={rect}/>}>{null}</GlassSurface>}</span>;
}
export function Surface({children,scope='container',className='',revealIndex}:{children:ReactNode;scope?:SurfaceScope;className?:string;revealIndex?:number}){
 const ref=useRef<HTMLDivElement>(null);
 const context=useContext(SystemContext),glass=context?.spec.effects.some(effect=>effect.id==='liquidGlass'&&effect.scopes.includes(scope));
 const reveal=context?.spec.effects.find(effect=>effect.id==='reveal'&&effect.scopes.includes(scope)),reduced=context?.spec.rules.motion.reduced;
 const [inView,setInView]=useState(false),[replaying,setReplaying]=useState(false),[focused,setFocused]=useState(false);
 const observeEntrance=!!reveal&&!reduced&&!inView;
 useEffect(()=>{
  const node=ref.current,win=node?.ownerDocument.defaultView;
  if(!observeEntrance||!node||!win)return;
  // Preview nodes live in an iframe while Motion runs in the workbench window.
  const observer=new win.IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){observer.disconnect();setInView(true);}
  });
  observer.observe(node);return()=>observer.disconnect();
 },[observeEntrance]);
 const replay=context?.effectReplay,lastReplay=useRef(replay);
 useEffect(()=>{
  const changed=lastReplay.current!==replay;lastReplay.current=replay;
  if(!changed||!reveal||reduced||!inView||ref.current?.matches(':focus-within'))return;
  setReplaying(true);const timer=setTimeout(()=>setReplaying(false),48);
  return()=>{clearTimeout(timer);setReplaying(false);};
 },[replay]);
 const visible=!reveal||reduced||focused||inView&&!replaying;
 const grain=context?.spec.effects.find(effect=>effect.id==='grain'&&effect.scopes.includes(scope));
 const order=revealIndex??(ref.current?.parentElement?Array.from(ref.current.parentElement.children).indexOf(ref.current):0);
 const animation=reveal?revealSettings({...reveal,enabled:true},!!reduced,order):null;

 return <motion.div ref={ref} layout="position" initial={false} onFocusCapture={()=>{setFocused(true);setReplaying(false);}} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false);}} animate={visible?{opacity:1,y:0,scale:1}:animation?.from} transition={{layout:{duration:reduced?0:.38,ease:[.16,1,.3,1]},...(visible&&!focused?animation?.transition??{duration:0}:{duration:0})}} className={'ds-surface '+className} data-glass={glass} data-scope={scope}><SurfaceOptics scope={scope}/>{grain&&<GrainTexture effect={{...grain,enabled:true}}/>}<div className="ds-surface-content">{children}</div></motion.div>;
}

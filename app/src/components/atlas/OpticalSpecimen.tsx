import {useEffect,useLayoutEffect,useMemo,useReducer,useRef,useState,type ComponentType} from 'react';
import {useMotionValue,useSpring} from 'motion/react';
import {GodRays,LiquidMetal,MeshGradient,GrainGradient,Warp,Metaballs,PaperTexture} from '@paper-design/shaders-react';
import {resolveOpticalParameters} from '../../data/optical-presets';
import type {SpecimenProps} from './types';
import css from '../../styles/optical-lab.css?inline';
import {observeVisibility} from './observers';
import {useReducedPreference} from './useReducedPreference';
const shaders={'God Rays':GodRays,'Liquid Metal':LiquidMetal,'Mesh Gradient':MeshGradient,'Grain Gradient':GrainGradient,Warp,Metaballs,'Paper Texture':PaperTexture};
type ShaderElement=HTMLDivElement&{paperShaderMount?:{getCurrentFrame:()=>number;setUniforms:(values:Record<string,number>)=>void}};
type Timeline={frame:number};
const spring={stiffness:160,damping:26,mass:.5,restDelta:.0001,restSpeed:.001};

/** One mounted shader keeps its own playhead across Activity teardown. */
function OpticalSurface({name,variant,parameters={},reduced=false,timeline}:SpecimenProps&{timeline:Timeline}){
 const root=useRef<HTMLDivElement>(null),mount=useRef<ShaderElement>(null),[,resume]=useReducer((value:number)=>value+1,0);
 const [visible,setVisible]=useState(true),[documentVisible,setDocumentVisible]=useState(true);
 const systemReduced=useReducedPreference(),reduce=reduced||systemReduced;
 const resolved=useMemo(()=>resolveOpticalParameters(name,variant??'default',parameters),[name,variant,parameters]);
 const x=useMotionValue(0),y=useMotionValue(0),springX=useSpring(x,spring),springY=useSpring(y,spring);
 const baseX=Number(resolved.uniforms.offsetX)||0,baseY=Number(resolved.uniforms.offsetY)||0;
 const following=resolved.followPointer&&!reduce&&visible&&documentVisible;
 useEffect(()=>()=>{springX.stop();springY.stop();},[springX,springY]);
 useLayoutEffect(()=>{
  // Activity preserves refs and state while it disconnects the upstream effects.
  // Render the captured frame before the next asynchronous Paper mount finishes.
  resume();const element=mount.current;
  return()=>{timeline.frame=element?.paperShaderMount?.getCurrentFrame()??timeline.frame;};
 },[timeline]);
 useEffect(()=>{if(root.current)return observeVisibility(root.current,entry=>setVisible(entry.isIntersecting),'0px');},[]);
 useEffect(()=>{const doc=root.current?.ownerDocument;if(!doc)return;const sync=()=>setDocumentVisible(!doc.hidden);sync();doc.addEventListener('visibilitychange',sync);return()=>doc.removeEventListener('visibilitychange',sync);},[]);
 useEffect(()=>{
  const apply=()=>mount.current?.paperShaderMount?.setUniforms({u_offsetX:baseX+(following?springX.get():0),u_offsetY:baseY+(following?springY.get():0)});
  const stopX=springX.on('change',apply),stopY=springY.on('change',apply);
  if(!following){x.jump(0);y.jump(0);springX.jump(0);springY.jump(0);}
  return()=>{stopX();stopY();};
 },[baseX,baseY,following,x,y,springX,springY]);
 const Component=(shaders[name as keyof typeof shaders]??GodRays) as ComponentType<Record<string,unknown>>;
 const liveSpeed=reduce||!visible||!documentVisible||!resolved.running?0:resolved.speed;
 return <div ref={root} className="optical-library-sample optical-lab" data-shader={name} data-running={liveSpeed!==0} data-reduced={reduce} onPointerMove={event=>{
  if(!following||event.pointerType==='touch')return;
  const bounds=event.currentTarget.getBoundingClientRect();
  x.set(((event.clientX-bounds.left)/bounds.width-.5)*resolved.pointerStrength);
  y.set(((event.clientY-bounds.top)/bounds.height-.5)*resolved.pointerStrength);
 }} onPointerLeave={()=>{x.set(0);y.set(0);}}>
  <style>{css}</style><Component ref={mount} {...resolved.uniforms} offsetX={baseX+(following?springX.get():0)} offsetY={baseY+(following?springY.get():0)} speed={liveSpeed} frame={timeline.frame} maxPixelCount={resolved.quality.pixels} minPixelRatio={resolved.quality.ratio} style={{width:'100%',height:'100%'}}/>
  {name==='Paper Texture'&&<div className="paper-type-sample" aria-hidden="true"><span>物质与形式</span><strong>纸的<br/>另一面</strong><i>01 — 纤维 / 光影 / 折痕</i></div>}
 </div>;
}

/** Published shaders and preset values; pointer springs update uniforms outside React. */
export default function OpticalSpecimen(props:SpecimenProps){
 const timelines=useRef(new Map<string,Timeline>()),key=props.name+':'+(props.variant??'default');
 let timeline=timelines.current.get(key);
 if(!timeline){timeline={frame:0};timelines.current.set(key,timeline);}
 return <OpticalSurface key={key} {...props} timeline={timeline}/>;
}

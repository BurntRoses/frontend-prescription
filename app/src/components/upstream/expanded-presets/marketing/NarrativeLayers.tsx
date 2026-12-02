import {useEffect,useRef,useState,type ReactNode} from 'react';
import {motion} from 'motion/react';
import {GodRays,godRaysPresets} from '@paper-design/shaders-react';
import {usePreset} from '../../../presets/PresetPrimitives';
import {useReducedPreference} from '../../../atlas/useReducedPreference';
import {observeVisibility} from '../../../atlas/observers';
export function NarrativeSection({children}:{children:ReactNode}){
 const {recipe}=usePreset(),systemReduced=useReducedPreference();
 const reduced=recipe.motion.reducedMotion||systemReduced;
 return <motion.div initial={reduced?false:{opacity:0,y:28}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={reduced?{duration:0}:recipe.motion.profile==='precise'?{duration:.45,ease:[.22,1,.36,1]}:{type:'spring',stiffness:170,damping:25}}>{children}</motion.div>;
}
export function NarrativeLight(){
 const root=useRef<HTMLDivElement>(null),[visible,setVisible]=useState(false),[documentVisible,setDocumentVisible]=useState(true);
 useEffect(()=>{const node=root.current;if(!node)return;const stop=observeVisibility(node,entry=>setVisible(entry.isIntersecting),'0px'),doc=node.ownerDocument,sync=()=>setDocumentVisible(!doc.hidden);sync();doc.addEventListener('visibilitychange',sync);return()=>{stop();doc.removeEventListener('visibilitychange',sync);};},[]);
 const {recipe}=usePreset(),systemReduced=useReducedPreference(),selection=recipe.components?.find(component=>component.id==='paper-shaders/god-rays');
 if(!selection)return null;
 const preset=godRaysPresets.find(preset=>preset.name.toLowerCase()===selection.variant.toLowerCase())??godRaysPresets[0];
 const parameters={...preset.params,...Object.fromEntries(Object.entries(selection.parameters??{}).filter(([key])=>key in preset.params))};
 const running=visible&&documentVisible&&!recipe.motion.reducedMotion&&!systemReduced;
 return <div ref={root} aria-hidden="true" data-narrative-light data-running={running} style={{position:'absolute',inset:0,pointerEvents:'none',opacity:.22,mixBlendMode:'multiply'}}><GodRays {...parameters} speed={running?.35:0} minPixelRatio={1} maxPixelCount={1000000} style={{width:'100%',height:'100%'}}/></div>;
}

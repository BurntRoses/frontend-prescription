import {Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {SpatialStudio,type StudioView} from './spatial/SpatialStudio';
import {resolveSpatialParameters,spatialCamera,type SpatialParameters,type SpatialVariant} from '../../data/spatial-presets';
import css from '../../styles/spatial-lab.css?inline';
export type {SpatialParameters,SpatialVariant} from '../../data/spatial-presets';
export type SpatialSpecimenProps={variant?:string;reduced?:boolean;parameters?:SpatialParameters;occupancy?:number;transparentBackground?:boolean;neutral?:boolean;comparison?:boolean};

/** Published Drei materials and controls; the studio composition is local. */
export default function SpatialSpecimen({variant='glass',reduced=false,parameters={},occupancy=.8,transparentBackground=false,neutral=false,comparison=false}:SpatialSpecimenProps){
 const material:SpatialVariant=variant==='chrome'||variant==='ceramic'?variant:'glass';
 const options=resolveSpatialParameters(material,parameters),root=useRef<HTMLDivElement>(null);
 const view=useRef<StudioView>({camera:[...spatialCamera.position],phase:0,lastInteraction:0,reset:0});
 const camera=useMemo(()=>({...spatialCamera,position:view.current.camera}),[]);
 const [visible,setVisible]=useState(false),[documentVisible,setDocumentVisible]=useState(true),[systemReduced,setSystemReduced]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{
  const node=root.current;if(!node)return;const doc=node.ownerDocument;
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));observer.observe(node);
  const visibility=()=>setDocumentVisible(doc.visibilityState!=='hidden');visibility();doc.addEventListener('visibilitychange',visibility);
  const preference=doc.defaultView!.matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setSystemReduced(preference.matches);update();preference.addEventListener('change',update);
  return()=>{observer.disconnect();doc.removeEventListener('visibilitychange',visibility);preference.removeEventListener('change',update);};
 },[]);
 const reduce=reduced||systemReduced,playing=options.running&&options.speed>0&&!reduce&&visible&&documentVisible;
 return <div ref={root} className="native-specimen spatial-library-sample" data-material={material} data-shape={options.shape} data-environment={options.environment} data-running={playing} data-reduced={reduce} style={transparentBackground?{background:'transparent'}:undefined}>
  <style>{css}</style>
  {!failed&&visible?<Canvas resize={{offsetSize:true}} dpr={[1,1.75]} frameloop={playing?'always':'demand'} camera={camera} gl={{antialias:true,alpha:true,powerPreference:'low-power'}} fallback={<div role="status">三维预览暂不可用</div>}>
   <Suspense fallback={null}><SpatialStudio material={material} options={options} playing={playing} reduced={reduce} occupancy={occupancy} transparentBackground={transparentBackground} neutral={neutral} comparison={comparison} view={view.current} onContextLost={()=>setFailed(true)}/></Suspense>
  </Canvas>:failed?<button type="button" className="spatial-reload" onClick={()=>setFailed(false)}>重新载入三维预览</button>:null}
 </div>;
}

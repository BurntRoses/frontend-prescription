import {useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {motion} from 'motion/react';
import {GlassSurface} from './GlassSurface';
import {useGlassBackdrop} from './useGlassBackdrop';
import {useGlassEnvironment} from './useGlassEnvironment';
import {glassTokens,resolveGlassParameters,type GlassParameters} from '../../../data/glass-settings';
import baseCss from '../../../styles/glass-lab.css?inline';
import systemCss from '../../../styles/glass-system.css?inline';

type Frame={width:number;height:number;compact:boolean;reduced:boolean;hit:number;layer:(key:string,content:ReactNode,x:number,y:number,width:number,height:number,radius?:number,material?:'regular'|'clear')=>ReactNode};
/** Shared optics, preferences and actual-background sampling for local scene compositions. */
export function GlassScene({parameters,reduced=false,className='',background,sampleKey,children}:{parameters?:GlassParameters;reduced?:boolean;className?:string;background:ReactNode;sampleKey?:string;children:(frame:Frame)=>ReactNode}){
 const root=useRef<HTMLDivElement>(null),scene=useRef<HTMLDivElement>(null),[size,setSize]=useState({width:0,height:0});
 const env=useGlassEnvironment(parameters,reduced),settings=resolveGlassParameters(parameters);
 useLayoutEffect(()=>{const node=root.current;if(!node)return;setSize({width:node.clientWidth,height:node.clientHeight});const observer=new ResizeObserver(([entry])=>{const {width,height}=entry.contentRect;setSize(current=>current.width===width&&current.height===height?current:{width,height});});observer.observe(node);return()=>observer.disconnect();},[]);
 const sample=useGlassBackdrop(scene,[size.width,size.height,sampleKey,env.appearance]);
 const layer:Frame['layer']=(key,content,x,y,width,height,radius=height/2,material=env.material)=><motion.div key={key} layout className={'lgs-lens lgs-scene-'+key} style={{left:x,top:y,width,height,borderRadius:radius}} transition={env.reduced?{duration:0}:glassTokens.spring}><GlassSurface {...settings} x={x} y={y} width={width} height={height} radius={radius} stageWidth={size.width} stageHeight={size.height} background="contours" material={material} appearance={env.adaptive?sample?.toneAt(x,y,width,height)??env.appearance:env.appearance} solid={env.solid} reduced={env.reduced} backdrop={sample&&<image href={sample.href} x={-x} y={-y} width={sample.width} height={sample.height}/>}>{content}</GlassSurface></motion.div>;
 return <div ref={root} className={'native-specimen glass-native-specimen liquid-glass-system lgs-scene '+className} data-device={String(parameters?.targetDevice??'desktop')} data-orientation={parameters?.orientation??'landscape'} data-compact={size.width<680} data-appearance={env.appearance} data-input={env.inputMode} data-reduced={env.reduced} data-solid={env.solid}><style>{baseCss+systemCss}</style><div ref={scene} className="lgs-scene-backdrop">{background}</div>{size.width>0&&children({...size,compact:size.width<680,reduced:env.reduced,hit:env.inputMode==='pointer'?44:48,layer})}</div>;
}

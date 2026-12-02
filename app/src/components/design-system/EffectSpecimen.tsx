import '../../styles/effect-comparison.css';
import '../../styles/glass-lab.css';
import {Suspense,useEffect,useRef,useState} from 'react';
import {motion} from 'motion/react';
import {ArrowUpRight,Pause,Play} from '@phosphor-icons/react';
import {collectionWorks} from '../../data/effect-collection';
import {effectCatalog} from '../../data/effect-presets';
import {effectPreview} from '../../data/effect-preview';
import {glassEffectSettings,revealSettings,type EffectColors} from '../../data/effect-runtime';
import type {EffectConfig,EffectId} from '../../data/effect-types';
import {GlassSurface} from '../materials/glass/GlassSurface';
import {GrainTexture} from './GrainTexture';
import {EffectSourceLink} from './EffectSourceLink';
import {systemBackdropLayers} from './SystemBackdropLayers';

const baselineNames: Record<EffectId, string> = {
 liquidGlass:'平面透明', grain:'平滑纸面', lightField:'纯色背景', spatial:'哑光表面', reveal:'同时出现',
};
function GlassStudy({config,baseline,reduced}:{config:EffectConfig;baseline:boolean;reduced:boolean}){
 const root=useRef<HTMLDivElement>(null),[size,setSize]=useState({width:280,height:290});
 useEffect(()=>{
  const node=root.current;if(!node)return;
  const observer=new ResizeObserver(([entry])=>{
   const width=Math.round(entry.contentRect.width),height=Math.round(entry.contentRect.height);
   if(width&&height)setSize(previous=>previous.width===width&&previous.height===height?previous:{width,height});
  });
  observer.observe(node);return()=>observer.disconnect();
 },[]);
 const width=Math.round(size.width*.72),height=Math.round(size.height*.23),x=Math.round((size.width-width)/2),y=Math.round(size.height*.56);
 const backdrop=(crop=false)=><svg width="100%" height="100%" viewBox={crop?`${x} ${y} ${width} ${height}`:`0 0 ${size.width} ${size.height}`} aria-hidden="true">
  <rect width={size.width} height={size.height} fill="#282724"/>
  <image href={collectionWorks[0].image} width={size.width} height={size.height} preserveAspectRatio="xMidYMid meet"/>
  <path d={`M0 ${size.height*.73}L${size.width} ${size.height*.6}M0 ${size.height*.77}L${size.width} ${size.height*.64}`} stroke="#f3e6ca" strokeOpacity=".7" strokeWidth="1.5"/>
 </svg>;
 const caption=<span className="fx-glass-label">查看作品 <ArrowUpRight size={17}/></span>;
 return <div ref={root} className="fx-glass-study">{backdrop()}
  <div className="fx-glass-insert" style={{left:x,top:y,width,height,borderRadius:height/2}}>
   {baseline?<span className="fx-glass-flat">{caption}</span>:<GlassSurface x={x} y={y} width={width} height={height} stageWidth={size.width} stageHeight={size.height} radius={height/2} {...glassEffectSettings(config)} tint={0} background="contours" appearance="dark" reduced={reduced} backdrop={backdrop(true)}>{caption}</GlassSurface>}
  </div>
 </div>;
}

function Specimen({id,config,baseline,reduced,replay,colors}:{id:EffectId;config:EffectConfig;baseline:boolean;reduced:boolean;replay:number;colors:EffectColors}){
 const Layer=systemBackdropLayers.find(entry=>entry.id===id)?.render;
 const animated=!baseline&&replay>0&&!reduced;
 const screen=collectionWorks[2];
 return <div className="fx-specimen" data-effect={id} data-baseline={baseline} style={id==='lightField'?{background:colors.background}:undefined}>
  {id==='liquidGlass'&&<GlassStudy config={config} baseline={baseline} reduced={reduced}/>}
  {id==='grain'&&<div className="fx-paper">
   {!baseline&&<GrainTexture effect={config}/>}
   <div className="fx-paper-heading"><span>馆藏 {screen.number}</span><strong>{screen.shortTitle}</strong><span>{screen.period} · {screen.material}</span></div>
   <img src={screen.image} alt={screen.title}/>
  </div>}
  {id==='lightField'&&<>
   {!baseline&&Layer&&<Suspense fallback={null}><Layer {...config} amount={config.amount??40} material="matte" colors={colors} reduced={reduced}/></Suspense>}
   <div className="fx-light-content" style={{color:colors.ink}}><span>中国器物</span><strong>{screen.shortTitle}</strong><small>{screen.period} · {screen.material}</small></div>
  </>}
  {id==='spatial'&&Layer&&<Suspense fallback={null}><Layer {...config} amount={config.amount??40} material="matte" colors={colors} reduced={reduced} neutral={baseline}/></Suspense>}
  {id==='reveal'&&<div className="fx-reveal-list" key={replay}>
   {collectionWorks.map((work,index)=>{
    const animation=revealSettings(config,reduced,index);
    return <motion.div key={work.id} initial={animated?animation.from:false} animate={animation.to} transition={animated?animation.transition:{duration:0}}>
     <img src={work.image} alt=""/><strong>{work.shortTitle}</strong>
    </motion.div>;
   })}
  </div>}
 </div>;
}

export function EffectComparison({id,config,colors,reduced,replay,onReplay}:{id:EffectId;config:EffectConfig;colors:EffectColors;reduced:boolean;replay:number;onReplay:()=>void}){
 const definition=effectCatalog[id],variant=definition.variants.find(item=>item.id===config.variant)??definition.variants[0];
 const detail=effectPreview[id].variants[variant.id];
 return <div className="fx-comparison" data-effect={id}>
  <header className="fx-comparison-heading"><div><div className="fx-name-source"><h2>{variant.label}</h2><EffectSourceLink id={definition.source} repository={definition.url} originalName={id==='grain'?'W3C Filter Effects · feTurbulence':undefined}/></div><p>{detail}{id==='spatial'?'，拖动可旋转':''}</p></div>
   {id==='reveal'&&<button type="button" disabled={reduced} onClick={onReplay}>{reduced?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}{reduced?'已减少动态':'重播进入'}</button>}
  </header>
  <div className="fx-comparison-plates">
   {[true,false].map(baseline=><figure key={String(baseline)} className="fx-plate" data-baseline={baseline}>
    <figcaption><span>{baseline?'原样':config.enabled?'效果':'预览'}</span><strong>{baseline?baselineNames[id]:variant.label}</strong></figcaption>
    <Specimen id={id} config={config} colors={colors} baseline={baseline} reduced={reduced} replay={replay}/>
   </figure>)}
  </div>
  {id==='reveal'&&!reduced&&<footer className="fx-comparison-foot"><span>时长 {config.duration} ms · 间隔 {config.stagger} ms</span></footer>}
 </div>;
}

import {useEffect,useId,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import {motion,LayoutGroup} from 'motion/react';
import {Check,Plus,Minus,ArrowsOutCardinal,Sun,MusicNote,Pause,Play,House,Images,SlidersHorizontal,Moon} from '@phosphor-icons/react';
import {LiquidGlassSystem} from './LiquidGlassSystem';
import {GlassComponents} from './glass/GlassComponents';
import {GlassGallery} from './glass/GlassGallery';
import {GlassFocus} from './glass/GlassFocus';
import {useGlassEnvironment} from './glass/useGlassEnvironment';
import {GlassSurface} from './glass/GlassSurface';
import {SceneArtwork,type GlassBackground} from './glass/SceneArtwork';
import {resolveGlassParameters,type GlassParameters} from '../../data/glass-settings';
import css from '../../styles/glass-lab.css?inline';
export type GlassSpecimenProps={variant?:string;reduced?:boolean;parameters?:GlassParameters};

type Model={selection:string;duration:string;light:boolean;quiet:boolean;count:number;playing:boolean};
const defaults:Model={selection:'home',duration:'regular',light:true,quiet:false,count:3,playing:false};
export default function GlassSpecimen({variant='system',reduced=false,parameters}:GlassSpecimenProps){
 if(variant==='system')return <LiquidGlassSystem reduced={reduced} parameters={parameters}/>;
 if(variant==='gallery')return <GlassGallery reduced={reduced} parameters={parameters}/>;
 if(variant==='focus')return <GlassFocus reduced={reduced} parameters={parameters}/>;
 if(variant==='components')return <GlassComponents reduced={reduced} parameters={parameters}/>;
 return <GlassComponentSpecimen variant={variant} reduced={reduced} parameters={parameters}/>;
}
function GlassComponentSpecimen({variant='panel',reduced=false,parameters}:GlassSpecimenProps){
 const settings=resolveGlassParameters(parameters);
 const environment=useGlassEnvironment(parameters,reduced),reduce=environment.reduced,selectionId=useId(),coarse=environment.inputMode!=='pointer';
 const stage=useRef<HTMLDivElement>(null),drag=useRef<{x:number;y:number;pointer:number;origin:{x:number;y:number}}|null>(null);
 const [size,setSize]=useState({width:640,height:500}),[position,setPosition]=useState({x:.52,y:.53}),[dragging,setDragging]=useState(false);
 const [model,setModel]=useState<Model>(()=>{try{const old=JSON.parse(localStorage.getItem('prescription-glass-interaction')??'{}');return {...defaults,...old,selection:['home','photos','music','settings'].includes(old.selection)?old.selection:'home',duration:['short','regular','long'].includes(old.duration??old.selection)?old.duration??old.selection:'regular'};}catch{return defaults;}});
 const [saveFeedback,setSaveFeedback]=useState({state:'idle',until:0});
 useEffect(()=>{
  if(!stage.current)return;
  const observer=new ResizeObserver(([entry])=>setSize({width:entry.contentRect.width,height:entry.contentRect.height}));observer.observe(stage.current);
  const stop=()=>{drag.current=null;setDragging(false);};
  const cancel=(event:KeyboardEvent)=>{if(event.key==='Escape'&&drag.current){setPosition(drag.current.origin);stop();}};
  window.addEventListener('blur',stop);window.addEventListener('keydown',cancel);
  return()=>{observer.disconnect();window.removeEventListener('blur',stop);window.removeEventListener('keydown',cancel);};
 },[]);
 useEffect(()=>{
  if(saveFeedback.state==='idle')return;
  const timer=window.setTimeout(()=>setSaveFeedback({state:'idle',until:0}),Math.max(0,saveFeedback.until-Date.now()));
  return()=>window.clearTimeout(timer);
 },[saveFeedback]);
 const width=Math.min(variant==='panel'?326:variant==='dock'?372:336,size.width-40),height=variant==='panel'?(coarse?302:270):variant==='dock'?94:(coarse?244:204),radius=variant==='panel'?34:variant==='dock'?40:36;
 const x=Math.max(16,Math.min(size.width-width-16,position.x*size.width-width/2));const y=Math.max(30,Math.min(size.height-height-28,position.y*size.height-height/2));
 const save=()=>{try{localStorage.setItem('prescription-glass-interaction',JSON.stringify(model));setSaveFeedback({state:'saved',until:Date.now()+1600});}catch{setSaveFeedback({state:'error',until:Date.now()+2400});}};
 const move=(event:PointerEvent<HTMLElement>)=>{if(!drag.current||event.pointerId!==drag.current.pointer)return;const rect=stage.current!.getBoundingClientRect(),scale=size.width/rect.width;setPosition({x:(event.clientX*scale-drag.current.x+width/2)/size.width,y:(event.clientY*scale-drag.current.y+height/2)/size.height});};
 const end=()=>{drag.current=null;setDragging(false);};
 const handle=<button type="button" className="glass-native-grab" aria-label="移动玻璃" onPointerDown={event=>{if(event.button!==0||!event.isPrimary)return;const rect=stage.current!.getBoundingClientRect(),scale=size.width/rect.width;drag.current={x:event.clientX*scale-x,y:event.clientY*scale-y,pointer:event.pointerId,origin:position};setDragging(true);event.currentTarget.setPointerCapture(event.pointerId);}} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();setPosition(value=>({x:Math.max(.2,Math.min(.8,value.x+(event.key==='ArrowLeft'?-.04:event.key==='ArrowRight'?.04:0))),y:Math.max(.25,Math.min(.75,value.y+(event.key==='ArrowUp'?-.04:event.key==='ArrowDown'?.04:0)))}));}}><ArrowsOutCardinal size={18}/></button>;
 return <div className="native-specimen glass-native-specimen" data-reduced={reduce} data-input={environment.inputMode} data-variant={variant}><style>{css}</style><div ref={stage} className="glass-native-stage" data-background={settings.background}>
  <SceneArtwork width={size.width} height={size.height} background={settings.background as GlassBackground}/>
  {variant==='dock'&&<div className="glass-active-app" aria-live="polite"><span>{({home:'桌面',photos:'相册',music:'音乐',settings:'设置'} as Record<string,string>)[model.selection]}</span>{model.selection==='music'&&<button type="button" aria-label={model.playing?'暂停律动':'播放律动'} onClick={()=>setModel(value=>({...value,playing:!value.playing}))}>{model.playing?<Pause size={19}/>:<Play size={19}/>}</button>}<div className="glass-app-wave" data-playing={model.selection==='music'&&model.playing&&!reduce}>{[18,28,12,36,24,40,18,30,14,24,34,18].map((height,index)=><i key={index} style={{height,'--bar-index':index} as CSSProperties}/>)}</div></div>}
  <div className="glass-native-floating" data-dragging={dragging} style={{left:x,top:y,width,height}}>
   <GlassSurface {...settings} material={environment.material} appearance={environment.appearance} solid={environment.solid} reduced={reduce} x={x} y={y} width={width} height={height} stageWidth={size.width} stageHeight={size.height} radius={radius} background={settings.background as GlassBackground}>
    {variant==='dock'?<div className="glass-native-dock"><nav aria-label="玻璃导航">{[{id:'home',label:'桌面',Icon:House},{id:'photos',label:'相册',Icon:Images},{id:'music',label:'音乐',Icon:MusicNote},{id:'settings',label:'设置',Icon:SlidersHorizontal}].map(({id,label,Icon})=><motion.button key={id} type="button" aria-label={label} aria-pressed={model.selection===id} whileTap={reduce?undefined:{scale:.9}} onClick={()=>setModel(value=>({...value,selection:id}))}><Icon size={26} weight={model.selection===id?'fill':'regular'}/><span className="glass-dock-dot"/></motion.button>)}</nav>{handle}</div>:variant==='control'?<div className="glass-native-control"><header><span>专注时段</span>{handle}</header><LayoutGroup id={selectionId}><div className="glass-native-segments" role="group" aria-label="时段选择">{[{id:'short',label:'短时'},{id:'regular',label:'标准'},{id:'long',label:'长时'}].map(item=><button type="button" key={item.id} aria-pressed={model.duration===item.id} onClick={()=>setModel(value=>({...value,duration:item.id}))}>{model.duration===item.id&&<motion.span className="glass-native-segment-current" layoutId="duration" transition={reduce?{duration:0}:{type:'spring',stiffness:440,damping:32}}/>}{item.label}</button>)}</div></LayoutGroup><div className="glass-native-stepper"><motion.button type="button" aria-label="减少轮数" disabled={model.count===1} whileTap={reduce?undefined:{scale:.9}} onClick={()=>setModel(value=>({...value,count:Math.max(1,value.count-1)}))}><Minus size={18}/></motion.button><span><b aria-live="polite">{model.count}</b>轮</span><motion.button type="button" aria-label="增加轮数" disabled={model.count===8} whileTap={reduce?undefined:{scale:.9}} onClick={()=>setModel(value=>({...value,count:Math.min(8,value.count+1)}))}><Plus size={18}/></motion.button></div></div>:<div className="glass-native-panel"><header><span>专注设置</span>{handle}</header><div className="glass-native-switch-row"><span><Sun size={22}/>环境光</span><button type="button" role="switch" aria-label="环境光" aria-checked={model.light} className="glass-native-switch" onClick={()=>setModel(value=>({...value,light:!value.light}))}><span className="glass-native-switch-track"><motion.i animate={{x:model.light?20:0}} transition={reduce?{duration:0}:{type:'spring',stiffness:540,damping:32}}/></span></button></div><div className="glass-native-switch-row"><span><Moon size={22}/>勿扰模式</span><button type="button" role="switch" aria-label="勿扰模式" aria-checked={model.quiet} className="glass-native-switch" onClick={()=>setModel(value=>({...value,quiet:!value.quiet}))}><span className="glass-native-switch-track"><motion.i animate={{x:model.quiet?20:0}} transition={reduce?{duration:0}:{type:'spring',stiffness:540,damping:32}}/></span></button></div><motion.button type="button" className="glass-native-save" whileTap={reduce?undefined:{scale:.97}} onClick={save}>{saveFeedback.state==='saved'?<><Check size={18}/>已保存</>:saveFeedback.state==='error'?'重试保存':'保存设置'}</motion.button></div>}
   </GlassSurface>
  </div>
 </div></div>;
}

import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Check,SlidersHorizontal,Mountains,MagnifyingGlass} from '@phosphor-icons/react';
import {GlassButton,GlassLayer,GlassNavigation,GlassSearchField,GlassSegmented,GlassSlider,GlassSwitch} from './GlassPrimitives';
import {useGlassEnvironment} from './useGlassEnvironment';
import {useGlassBackdrop} from './useGlassBackdrop';
import {landmarks} from './landmarks';
import {resolveGlassParameters,type GlassParameters} from '../../../data/glass-settings';
import baseCss from '../../../styles/glass-lab.css?inline';
import systemCss from '../../../styles/glass-system.css?inline';

const defaults={period:'weekend',notifications:true,offline:false,volume:64};
function read():typeof defaults{try{return {...defaults,...JSON.parse(localStorage.getItem('prescription-glass-controls')??'{}')};}catch{return defaults;}}
export function GlassComponents({parameters,reduced=false}:{parameters?:GlassParameters;reduced?:boolean}){
 const root=useRef<HTMLDivElement>(null),scene=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [size,setSize]=useState({width:900,height:650}),[model,setModel]=useState(read),[tab,setTab]=useState('trip'),[search,setSearch]=useState(false),[query,setQuery]=useState(''),[status,setStatus]=useState<'idle'|'saving'|'saved'>('idle');
 const env=useGlassEnvironment(parameters,reduced),settings=resolveGlassParameters(parameters);
 useEffect(()=>{const node=root.current;if(!node)return;const observer=new ResizeObserver(([entry])=>{const {width,height}=entry.contentRect;setSize(current=>current.width===width&&current.height===height?current:{width,height});});observer.observe(node);return()=>{observer.disconnect();clearTimeout(timer.current);};},[]);
 const backdrop=useGlassBackdrop(scene,[size.width,size.height,env.appearance]);
 const compact=size.width<680,w=Math.min(340,size.width-40),x=compact?(size.width-w)/2:size.width-w-40,y=compact?148:140;
 const layer=(key:string,children:ReactNode,lx:number,ly:number,width:number,height:number,radius:number)=><GlassLayer key={key} className={"lgs-"+key} {...settings} x={lx} y={ly} width={width} height={height} radius={radius} stageWidth={size.width} stageHeight={size.height} background="contours" material={env.material} appearance={env.adaptive?backdrop?.toneAt(lx,ly,width,height)??env.appearance:env.appearance} solid={env.solid} reduced={env.reduced} backdrop={<image href={backdrop?.href??landmarks[0].image} x={-lx} y={-ly} width={backdrop?.width??size.width} height={backdrop?.height??size.height} preserveAspectRatio="xMidYMid slice"/>}>{children}</GlassLayer>;
 const save=()=>{
  if(status==='saving')return;setStatus('saving');clearTimeout(timer.current);
  timer.current=setTimeout(()=>{try{localStorage.setItem('prescription-glass-controls',JSON.stringify(model));setStatus('saved');timer.current=setTimeout(()=>setStatus('idle'),1600);}catch{setStatus('idle');}},360);
 };
 return <div ref={root} className="native-specimen glass-native-specimen liquid-glass-system lgs-components" data-device={String(parameters?.targetDevice??'desktop')} data-orientation={parameters?.orientation??'landscape'} data-compact={compact} data-appearance={env.appearance} data-input={env.inputMode} data-reduced={env.reduced} data-solid={env.solid}>
  <style>{baseCss+systemCss}</style>
  <div ref={scene} className="lgs-components-backdrop"><img className="lgs-components-wallpaper lgs-photo" src={landmarks[0].image} alt="" draggable={false}/><div className="lgs-components-title"><h1>山河</h1>{!compact&&<p>周末行程</p>}</div></div>
  {layer('navigation',<GlassNavigation label="组件示例导航" reduced={env.reduced} value={tab} onChange={setTab} items={[{id:'trip',label:'行程',icon:<Mountains size={21}/>},{id:'display',label:'偏好',icon:<SlidersHorizontal size={21}/>}]}/>,20,20,248,env.inputMode==='pointer'?52:56,28)}
  {layer('search',search?<GlassSearchField autoFocus aria-label="搜索目的地" placeholder="搜索目的地" value={query} onChange={event=>setQuery(event.target.value)} onClear={()=>{setSearch(false);setQuery('');}}/>:<GlassButton icon aria-label="搜索目的地" onClick={()=>setSearch(true)}><MagnifyingGlass size={22}/></GlassButton>,size.width-(search?Math.min(300,size.width-40):48)-20,compact?84:20,search?Math.min(300,size.width-40):48,48,24)}
  {layer('controls',<div className="lgs-control-stack"><h2>{query?'目的地':tab==='trip'?'行程设置':'显示偏好'}</h2>{query?<div className="lgs-destination-list">{landmarks.filter(place=>place.name.includes(query)||place.location.includes(query)).map(place=><GlassButton key={place.id} onClick={()=>setQuery('')}>{place.name}</GlassButton>)}</div>:<>
   <GlassSegmented label="行程时长" items={[{id:'day',label:'一日'},{id:'weekend',label:'周末'},{id:'week',label:'一周'}]} value={model.period} onChange={period=>setModel(current=>({...current,period}))}/>
   <GlassSwitch label={tab==='trip'?'行程提醒':'环境声音'} checked={model.notifications} onChange={notifications=>setModel(current=>({...current,notifications}))}/>
   <GlassSwitch label={tab==='trip'?'离线地图':'自动亮度'} checked={model.offline} onChange={offline=>setModel(current=>({...current,offline}))}/>
   <GlassSlider image={landmarks[0].image} label={tab==='trip'?'提醒音量':'画面亮度'} value={model.volume} onChange={volume=>setModel(current=>({...current,volume}))}/>
   <div className="lgs-control-actions"><GlassButton disabled>同步中</GlassButton><GlassButton primary aria-live="polite" busy={status==='saving'} onClick={save}>{status==='saved'?<><Check size={18}/>已保存</>:status==='saving'?'保存中':'保存'}</GlassButton></div>
  </>}</div>,x,y,w,410,28)}
 </div>;
}

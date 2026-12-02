import {useEffect,useRef,useState,type ReactNode,type CSSProperties} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {AnimatePresence,motion} from 'motion/react';
import {Mountains,Heart,MagnifyingGlass,X,Check,ArrowLeft,Plus,Folder,Info,DownloadSimple,Trash} from '@phosphor-icons/react';
import {GlassSurface} from './glass/GlassSurface';
import {GlassButton,GlassNavigation,GlassSearchField} from './glass/GlassPrimitives';
import {useGlassEnvironment} from './glass/useGlassEnvironment';
import {useGlassBackdrop} from './glass/useGlassBackdrop';
import {landmarks,landmarkContinents,type Landmark} from './glass/landmarks';
import {glassTokens,resolveGlassParameters,type GlassParameters} from '../../data/glass-settings';
import baseCss from '../../styles/glass-lab.css?inline';
import systemCss from '../../styles/glass-system.css?inline';

// Web port of Apple's Landmarks views; original SwiftUI files and license are
// archived in vendor/optics/apple-landmarks. Media is independently licensed.
type Collection={id:string;name:string;items:number[]};
type Model={favorites:number[];collections:Collection[];notes:Record<string,string>};
const storageKey='prescription-landmarks-v2';
const initial:Model={favorites:[],collections:[],notes:{}};
function readModel():Model{
 try{
  const value=JSON.parse(localStorage.getItem(storageKey)??'{}');
  const valid=(ids:unknown)=>Array.isArray(ids)?[...new Set<number>(ids.filter((id:unknown)=>landmarks.some(place=>place.id===id)))]:[];
  return {favorites:valid(value.favorites),collections:Array.isArray(value.collections)?value.collections.filter((c:Collection)=>c&&typeof c.id==='string'&&typeof c.name==='string').map((c:Collection)=>({...c,name:c.name.slice(0,40),items:valid(c.items)})):[],notes:Object.fromEntries(Object.entries(value.notes??{}).filter(([id,note])=>landmarks.some(place=>String(place.id)===id)&&typeof note==='string')) as Record<string,string>};
 }catch{return initial;}
}
const spring=glassTokens.spring;

export function LiquidGlassSystem({parameters,reduced=false}:{parameters?:GlassParameters;reduced?:boolean}){
 const settings=resolveGlassParameters(parameters),environment=useGlassEnvironment(parameters,reduced);
 const root=useRef<HTMLDivElement>(null),scroll=useRef<HTMLDivElement>(null),searchField=useRef<HTMLInputElement>(null),sheetTrigger=useRef<HTMLElement|null>(null);
 const [size,setSize]=useState({width:900,height:660}),[model,setModel]=useState<Model>(readModel);
 const [nav,setNav]=useState<'landmarks'|'collections'>('landmarks'),[collection,setCollection]=useState('favorites');
 const [query,setQuery]=useState(''),[searching,setSearching]=useState(false),[activeId,setActiveId]=useState<number|null>(null);
 const [sheet,setSheet]=useState<'info'|'collect'|'create'|null>(null),[name,setName]=useState(''),[scrolled,setScrolled]=useState(false);
 const [feedback,setFeedback]=useState(''),[saveError,setSaveError]=useState(false);
 const {reduced:reduce,solid,appearance,inputMode:input}=environment;
 const compact=size.width<680,hit=input==='pointer'?46:52,navHeight=hit+8,active=landmarks.find(place=>place.id===activeId);
 const transition=reduce?{duration:0}:spring;
 useEffect(()=>{
  const node=root.current;if(!node)return;
  const observer=new ResizeObserver(([entry])=>setSize(previous=>{const {width,height}=entry.contentRect;return width===previous.width&&height===previous.height?previous:{width,height};}));
  observer.observe(node);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{if(!feedback)return;const timer=setTimeout(()=>setFeedback(''),1800);return()=>clearTimeout(timer);},[feedback]);
 useEffect(()=>{if(searching)searchField.current?.focus({preventScroll:true});},[searching]);
 const update=(change:(current:Model)=>Model)=>setModel(current=>{
  const next=change(current);try{localStorage.setItem(storageKey,JSON.stringify(next));setSaveError(false);}catch{setSaveError(true);}return next;
 });
 const favorite=(id:number)=>update(current=>({...current,favorites:current.favorites.includes(id)?current.favorites.filter(value=>value!==id):[...current.favorites,id]}));
 const showSheet=(value:'info'|'collect'|'create')=>{sheetTrigger.current=root.current?.ownerDocument.activeElement as HTMLElement|null;setSheet(value);};
 const resetScroll=()=>{scroll.current?.scrollTo({top:0});setScrolled(false);};
 const open=(place:Landmark)=>{setActiveId(place.id);setSearching(false);setQuery('');resetScroll();};
 const navigate=(value:'landmarks'|'collections')=>{setNav(value);setActiveId(null);setQuery('');setSearching(false);setSheet(null);resetScroll();};
 const back=()=>{setActiveId(null);setSheet(null);resetScroll();};
 const selectedCollection=model.collections.find(item=>item.id===collection);
 const collectionIds=collection==='favorites'?model.favorites:selectedCollection?.items??[];
 const filtered=landmarks.filter(place=>(nav==='landmarks'||collectionIds.includes(place.id))&&`${place.name} ${place.location} ${place.continent}`.includes(query.trim()));
 const featured=landmarks[0];
 const backdrop=useGlassBackdrop(scroll,[size.width,size.height,activeId,nav,collection,query,model.favorites,model.collections,appearance]);
 const lens=(key:string,children:ReactNode,x:number,y:number,width:number,height:number,radius:number,material:'regular'|'clear'=scrolled?'regular':environment.material,light=environment.adaptive?backdrop?.toneAt(x,y+(scroll.current?.scrollTop??0),width,height)??appearance:appearance)=>(
  <motion.div key={key} layout className={'lgs-lens lgs-'+key} style={{left:x,top:y,width,height,borderRadius:radius}} transition={transition}>
   <GlassSurface {...settings} reduced={reduce} x={x} y={y} width={width} height={height} stageWidth={size.width} stageHeight={size.height} radius={radius} background="contours" material={material} appearance={light} solid={solid} backdrop={backdrop&&<image href={backdrop.href} x={-x} y={-y} width={backdrop.width} height={backdrop.height} style={{transform:'translateY(calc(-1 * var(--lgs-scroll-top, 0px)))'}}/>}>{children}</GlassSurface>
  </motion.div>
 );
 const photo=(place:Landmark,className='')=><img className={'lgs-photo '+className} src={place.image} alt={place.name} draggable={false}/>;
 const card=(place:Landmark)=><article key={place.id} className="lgs-landmark-card"><button type="button" className="lgs-art" onClick={()=>open(place)} aria-label={'查看'+place.name}>{photo(place)}<span className="lgs-card-title">{place.name}</span></button><button type="button" className="lgs-favorite" aria-label={(model.favorites.includes(place.id)?'取消收藏':'收藏')+place.name} aria-pressed={model.favorites.includes(place.id)} onClick={()=>favorite(place.id)}><Heart weight={model.favorites.includes(place.id)?'fill':'regular'} size={20}/></button></article>;
 const navItems=<GlassNavigation label="景点导航" value={nav} onChange={id=>navigate(id as 'landmarks'|'collections')} reduced={reduce} items={[{id:'landmarks',label:'景点',icon:<Mountains size={22} weight={nav==='landmarks'?'fill':'regular'}/>},{id:'collections',label:'收藏集',icon:<Folder size={22} weight={nav==='collections'?'fill':'regular'}/>}]} />;
 const exportPlace=()=>{
  if(!active)return;
  const {image:_image,...data}=active;
  const url=URL.createObjectURL(new Blob([JSON.stringify({...data,note:model.notes[active.id]??'',favorite:model.favorites.includes(active.id)},null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download=active.name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setFeedback('export');
 };
 const createCollection=()=>{
  const title=name.trim();if(!title)return;
  const id=crypto.randomUUID();update(current=>({...current,collections:[...current.collections,{id,name:title,items:active?[active.id]:[]}]}));setCollection(id);setName('');setSheet(null);setFeedback('collect');
 };
 const toolbarWidth=searching?Math.min(compact?size.width-32:360,size.width-(compact?32:234)):hit;
 return <Dialog.Root open={!!sheet} onOpenChange={value=>{if(!value)setSheet(null);}}>
  <div ref={root} className="native-specimen glass-native-specimen liquid-glass-system" style={{'--lgs-height':size.height+'px'} as CSSProperties} data-device={String(parameters?.targetDevice??'desktop')} data-appearance={appearance} data-input={input} data-compact={compact} data-reduced={reduce} data-solid={solid} data-scrolled={scrolled} data-orientation={parameters?.orientation??'landscape'}>
   <style>{baseCss+systemCss}</style>
   <div ref={scroll} className="lgs-scroll" onScroll={event=>{root.current?.style.setProperty('--lgs-scroll-top',event.currentTarget.scrollTop+'px');const next=event.currentTarget.scrollTop>16;setScrolled(previous=>previous===next?previous:next);}}>
    {active?<>
     <div className="lgs-detail-photo">{photo(active)}</div>
     <main className="lgs-detail-copy"><h1>{active.name}</h1><p className="lgs-location">{active.location}</p>{active.description.map(text=><p key={text}>{text}</p>)}<div className="lgs-facts"><div><span>海拔</span><strong>{active.elevation}</strong></div><div><span>地区</span><strong>{active.continent}</strong></div></div><label className="lgs-note">旅行笔记<textarea aria-label="旅行笔记" placeholder="添加笔记" value={model.notes[active.id]??''} onChange={event=>{const value=event.target.value;update(current=>({...current,notes:{...current.notes,[active.id]:value}}));}}/></label></main>
    </>:<>
     {nav==='landmarks'&&!query?<header className="lgs-hero">{photo(featured)}<div className="lgs-hero-title"><h1>{featured.name}</h1><button type="button" onClick={()=>open(featured)}>查看景点</button></div></header>:<header className="lgs-list-heading"><h1>{query?'搜索结果':selectedCollection?.name??'我的收藏'}</h1></header>}
     <main className="lgs-content">
      {nav==='collections'&&<div className="lgs-collection-tabs" role="group" aria-label="选择收藏集"><button type="button" aria-pressed={collection==='favorites'} onClick={()=>setCollection('favorites')}><Heart size={17}/>我的收藏</button>{model.collections.map(item=><button type="button" key={item.id} aria-pressed={collection===item.id} onClick={()=>setCollection(item.id)}>{item.name}</button>)}<button type="button" aria-label="新建收藏集" onClick={()=>{setName('');showSheet('create');}}><Plus size={19}/></button>{selectedCollection&&<button type="button" aria-label={'删除收藏集'+selectedCollection.name} onClick={()=>{update(current=>({...current,collections:current.collections.filter(item=>item.id!==collection)}));setCollection('favorites');}}><Trash size={18}/></button>}</div>}
      {(query||nav==='collections')?<div className="lgs-result-grid">{filtered.map(card)}</div>:landmarkContinents.map(continent=><section className="lgs-continent" key={continent}><h2>{continent}</h2><div className="lgs-horizontal-list">{landmarks.filter(place=>place.continent===continent).map(card)}</div></section>)}
      {!filtered.length&&<div className="lgs-empty"><Mountains size={36}/><h2>{query?'未找到景点':'暂无景点'}</h2><button type="button" onClick={()=>navigate('landmarks')}>浏览景点</button></div>}
     </main>
    </>}
   </div>
   <div className="lgs-scroll-edge" aria-hidden="true"><i/><i/><i/></div>
   {!compact&&lens('sidebar',<><span className="lgs-app-name">山河</span>{navItems}</>,18,18,180,182,28)}
   {active? <>
    {lens('back',<button type="button" className="lgs-icon" aria-label="返回景点" onClick={back}><ArrowLeft size={23}/></button>,compact?16:216,18,hit,hit,hit/2,scrolled?'regular':environment.material)}
    {lens('actions',<div className="lgs-detail-actions"><motion.button type="button" className="lgs-icon" aria-label={(model.favorites.includes(active.id)?'取消收藏':'收藏')+active.name} aria-pressed={model.favorites.includes(active.id)} whileTap={reduce?undefined:{scale:.85}} onClick={()=>favorite(active.id)}><Heart size={23} weight={model.favorites.includes(active.id)?'fill':'regular'}/></motion.button><button type="button" className="lgs-icon" aria-label="加入收藏集" onClick={()=>showSheet('collect')}>{feedback==='collect'?<Check size={22}/>:<Plus size={23}/>}</button><button type="button" className="lgs-icon" aria-label={feedback==='export'?'已导出景点':'导出景点'} onClick={exportPlace}>{feedback==='export'?<Check size={22}/>:<DownloadSimple size={23}/>}</button><button type="button" className="lgs-icon" aria-label="景点信息" onClick={()=>showSheet('info')}><Info size={23}/></button></div>,size.width-4*hit-24,18,4*hit+8,hit,hit/2,scrolled?'regular':environment.material)}
   </>:lens('search',searching?<GlassSearchField ref={searchField} aria-label="搜索景点" placeholder="搜索景点" value={query} onChange={event=>{setQuery(event.target.value);resetScroll();}} onKeyDown={event=>{if(event.key==='Escape'){setSearching(false);setQuery('');}}} onClear={()=>{setSearching(false);setQuery('');}}/>:<GlassButton icon aria-label="搜索景点" onClick={()=>setSearching(true)}><MagnifyingGlass size={22}/></GlassButton>,size.width-toolbarWidth-16,18,toolbarWidth,hit,hit/2)}
   {compact&&!active&&lens('bottom',navItems,(size.width-Math.min(272,size.width-32))/2,size.height-navHeight-18,Math.min(272,size.width-32),navHeight,navHeight/2)}
   {saveError&&<div className="lgs-notice" role="alert">保存失败<button type="button" onClick={()=>update(current=>({...current}))}>重试</button></div>}
   <Dialog.Portal container={root.current}><AnimatePresence>{sheet&&<><Dialog.Overlay forceMount asChild><motion.div className="lgs-sheet-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?0:.18}}/></Dialog.Overlay><Dialog.Content forceMount asChild aria-describedby={undefined} onCloseAutoFocus={event=>{event.preventDefault();if(sheetTrigger.current?.isConnected)sheetTrigger.current.focus({preventScroll:true});}}><motion.section className="lgs-sheet" initial={reduce?false:{opacity:0,y:24,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12}} transition={transition}><header><Dialog.Title>{sheet==='info'?'景点信息':sheet==='create'?'新建收藏集':'加入收藏集'}</Dialog.Title><Dialog.Close className="lgs-icon" aria-label="关闭面板"><X size={21}/></Dialog.Close></header>
    {sheet==='info'&&active?<dl><div><dt>名称</dt><dd>{active.name}</dd></div><div><dt>位置</dt><dd>{active.location}</dd></div><div><dt>海拔</dt><dd>{active.elevation}</dd></div><div><dt>坐标</dt><dd>{active.latitude.toFixed(3)}°, {active.longitude.toFixed(3)}°</dd></div></dl>:<>
     {sheet==='collect'&&active&&<div className="lgs-collection-list">{model.collections.map(item=><button type="button" key={item.id} aria-pressed={item.items.includes(active.id)} onClick={()=>{update(current=>({...current,collections:current.collections.map(c=>c.id===item.id?{...c,items:c.items.includes(active.id)?c.items.filter(id=>id!==active.id):[...c.items,active.id]}:c)}));setFeedback('collect');}}><Folder size={21}/><span>{item.name}</span>{item.items.includes(active.id)&&<Check size={20}/>}</button>)}</div>}
     <form className="lgs-create-form" onSubmit={event=>{event.preventDefault();createCollection();}}><input aria-label="收藏集名称" placeholder="收藏集名称" maxLength={40} value={name} onChange={event=>setName(event.target.value)}/><GlassButton type="submit" primary disabled={!name.trim()}>创建</GlassButton></form>
    </>}
   </motion.section></Dialog.Content></>}</AnimatePresence></Dialog.Portal>
  </div>
 </Dialog.Root>;
}

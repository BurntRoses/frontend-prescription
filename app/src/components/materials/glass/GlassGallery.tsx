import {useState} from 'react';
import {ArrowLeft,ArrowRight,Heart,Info,ArrowsOutSimple,ArrowsInSimple,Check} from '@phosphor-icons/react';
import {GlassScene} from './GlassScene';
import {GlassButton,GlassNavigation} from './GlassPrimitives';
import {landmarks} from './landmarks';
import {useStoredDraft} from '../../../hooks/useStoredDraft';
import type {GlassParameters} from '../../../data/glass-settings';

export function GlassGallery({parameters,reduced=false}:{parameters?:GlassParameters;reduced?:boolean}){
 const [draft,setDraft]=useStoredDraft('localStorage','prescription-glass-gallery',{active:1016,favorites:[1015,1004]});
 const [filter,setFilter]=useState('all'),[fit,setFit]=useState(false),[info,setInfo]=useState(false);
 const photos=landmarks.filter(place=>filter==='all'||draft.favorites.includes(place.id));
 const active=photos.find(place=>place.id===draft.active)??photos[0],index=photos.findIndex(place=>place.id===active?.id);
 const move=(direction:number)=>{if(!photos.length)return;setDraft(current=>({...current,active:photos[(index+direction+photos.length)%photos.length].id}));};
 const favorite=()=>{if(active)setDraft(current=>({...current,favorites:current.favorites.includes(active.id)?current.favorites.filter(id=>id!==active.id):[...current.favorites,active.id]}));};
 return <GlassScene parameters={parameters} reduced={reduced} className={'lgs-gallery'+(info?' lgs-gallery-inspecting':'')} sampleKey={active?.id+':'+fit} background={active&&<img className="lgs-photo lgs-gallery-photo" src={active.image} alt={active.name} style={{objectFit:fit?'contain':'cover'}} draggable={false}/>}>
  {({width,height,compact,hit,layer,reduced:reduce})=><>
   {layer('gallery-nav',<GlassNavigation label="影像分类" reduced={reduce} value={filter} onChange={setFilter} items={[{id:'all',label:'全部影像'},{id:'favorites',label:'收藏'}]}/>,20,20,216,hit+8)}
   {active?<>
    <div className="lgs-gallery-caption"><h1>{active.name}</h1><span>{active.location}</span></div>
    <div className="lgs-filmstrip" role="group" aria-label="选择影像">{photos.map(place=><button type="button" key={place.id} aria-label={place.name} aria-pressed={place.id===active.id} onClick={()=>setDraft(current=>({...current,active:place.id}))}><img src={place.image} alt="" draggable={false}/>{place.id===active.id&&<Check size={14} weight="bold"/>}</button>)}</div>
    {layer('gallery-tools',<div className="lgs-gallery-tools"><GlassButton icon aria-label="上一张" disabled={photos.length<2} onClick={()=>move(-1)}><ArrowLeft size={21}/></GlassButton><span aria-live="polite">{index+1} / {photos.length}</span><GlassButton icon aria-label="下一张" disabled={photos.length<2} onClick={()=>move(1)}><ArrowRight size={21}/></GlassButton><i/><GlassButton icon aria-label={fit?'填满画面':'完整显示'} aria-pressed={fit} onClick={()=>setFit(!fit)}>{fit?<ArrowsOutSimple size={21}/>:<ArrowsInSimple size={21}/>}</GlassButton><GlassButton icon aria-label={draft.favorites.includes(active.id)?'取消收藏影像':'收藏影像'} aria-pressed={draft.favorites.includes(active.id)} onClick={favorite}><Heart size={21} weight={draft.favorites.includes(active.id)?'fill':'regular'}/></GlassButton><GlassButton icon aria-label="影像信息" aria-pressed={info} onClick={()=>setInfo(!info)}><Info size={21}/></GlassButton></div>,(width-Math.min(308,width-32))/2,height-hit-28,Math.min(308,width-32),hit+8)}
    {info&&layer('gallery-info',<dl className="lgs-gallery-info"><div><dt>地点</dt><dd>{active.name}</dd></div><div><dt>地区</dt><dd>{active.continent}</dd></div><div><dt>海拔</dt><dd>{active.elevation}</dd></div><div><dt>坐标</dt><dd>{active.latitude.toFixed(2)}°, {active.longitude.toFixed(2)}°</dd></div></dl>,width-(compact?252:272)-20,92,compact?252:272,220,26,'regular')}
   </>:<div className="lgs-gallery-empty"><Heart size={36}/><h1>暂无收藏</h1><GlassButton onClick={()=>setFilter('all')}>浏览影像</GlassButton></div>}
  </>}
 </GlassScene>;
}

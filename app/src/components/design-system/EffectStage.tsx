import {useContext,useEffect,useId,useRef,useState} from 'react';
import {ArrowUpRight,BookmarkSimple,Check,Minus,Plus} from '@phosphor-icons/react';
import {collectionWorks,type CollectionId,type CollectionWork} from '../../data/effect-collection';
import {effectScenes,type EffectScene} from '../../data/effect-preview';
import {useStoredJson} from '../../hooks/useStoredJson';
import {SystemPages} from './SystemPages';
import {SystemDialog} from './SystemPrimitives';
import {GlassBackdropContext,Surface,SystemContext} from './SystemEffects';
import {EffectMediaLayers} from './EffectMedia';
import {GrainTexture} from './GrainTexture';

const listKey='prescription.collection-study-list';
function loadList():CollectionId[]{
 try {
  const stored:unknown=JSON.parse(localStorage.getItem(listKey)??'[]');
  return Array.isArray(stored)?[...new Set(collectionWorks.filter(work=>stored.includes(work.id)).map(work=>work.id))]:[];
 }catch{return [];}
}

function WorkDetails({work}:{work:CollectionWork}){
 return <dl className="ds-collection-facts">
  <div><dt>年代</dt><dd>{work.period}</dd></div>
  <div><dt>材质</dt><dd>{work.material}</dd></div>
  <div><dt>尺寸</dt><dd>{work.dimensions}</dd></div>
  <div><dt>馆藏编号</dt><dd>{work.number}</dd></div>
 </dl>;
}

function WorkSource({work}:{work:CollectionWork}){
 return <a className="ds-collection-source" href={work.source} target="_blank" rel="noreferrer">大都会艺术博物馆 <ArrowUpRight size={15} aria-hidden="true"/></a>;
}

export function EffectStage({scene='exhibition',onSceneChange}:{scene?:EffectScene;onSceneChange?:(scene:EffectScene)=>void}){
 const [local,setLocal]=useState<EffectScene>(scene),active=onSceneChange?scene:local;
 const [selected,setSelected]=useState<CollectionId>('teapot'),[open,setOpen]=useState(false),[list,setList]=useState(loadList);
 const [guidePhoto,setGuidePhoto]=useState<HTMLElement|null>(null);
 const detailTrigger=useRef<HTMLButtonElement>(null);
 const workTitle=useId();
 const {spec}=useContext(SystemContext)!;
 const grain=spec.effects.find(effect=>effect.id==='grain'&&effect.scopes.includes('background'));
 const spatial=spec.effects.some(effect=>effect.id==='spatial'&&effect.scopes.some(scope=>scope==='visual'||scope==='background'));
 const work=collectionWorks.find(item=>item.id===selected)??collectionWorks[0],added=list.includes(work.id);
 useStoredJson('localStorage',listKey,list);
 useEffect(()=>{if(active!=='guide')setOpen(false);},[active]);
 const changeScene=(next:EffectScene)=>{setOpen(false);if(onSceneChange)onSceneChange(next);else setLocal(next);};
 const toggle=(id:CollectionId)=>setList(items=>items.includes(id)?items.filter(item=>item!==id):[...items,id]);
 const selector=(className:string,compact=false)=><div className={className} role="group" aria-label="选择作品">{collectionWorks.map(item=><button key={item.id} type="button" aria-label={compact?item.title:undefined} aria-pressed={item.id===selected} onClick={()=>setSelected(item.id)}><Check className="ds-scene-choice-mark" size={14} weight="bold" aria-hidden="true"/>{compact?item.shortTitle:item.title}</button>)}</div>;
 const addButton=<button className="ds-collection-action" type="button" aria-pressed={added} aria-label="加入作品清单" onClick={()=>toggle(work.id)}>{added?<Check size={16}/>:<BookmarkSimple size={16}/>}<span>{added?'已加入清单':'加入清单'}</span></button>;
 const pages=[
  {id:'exhibition',content:<article className="ds-effect-scene ds-collection" aria-labelledby={workTitle}>
   <header className="ds-effect-title"><h1 id={workTitle}>{work.title}</h1>{addButton}</header>
   {selector('ds-reading-index')}
   <div className="ds-collection-layout">
    <figure className="ds-collection-photo"><img src={work.image} alt={work.title}/></figure>
    <section className="ds-collection-meta"><WorkDetails work={work}/><WorkSource work={work}/></section>
   </div>
   {spatial&&<section className="ds-collection-material"><h2>可旋转的材质样块</h2><div><EffectMediaLayers onlySpatial/></div></section>}
  </article>},
  {id:'guide',content:<article className="ds-effect-scene ds-collection">
   <header className="ds-effect-title"><h1>观赏导览</h1></header>
   <figure ref={setGuidePhoto} className="ds-effect-hero ds-collection-guide">
    <img src={work.image} alt={work.title}/>
    <EffectMediaLayers spatial={false}/>
    <GlassBackdropContext.Provider value={{root:guidePhoto,render:rect=><svg width="100%" height="100%" viewBox={`${rect.x} ${rect.y} ${rect.width} ${rect.height}`} aria-hidden="true"><rect width={rect.stageWidth} height={rect.stageHeight} fill="#34312c"/><image href={work.image} width={rect.stageWidth} height={rect.stageHeight} preserveAspectRatio="xMidYMid meet"/></svg>}}>
     <Surface className="ds-effect-lens" scope="navigation">{selector('ds-collection-guide-index',true)}</Surface>
    </GlassBackdropContext.Provider>
   </figure>
   <div className="ds-collection-look"><div><h2>{work.title}</h2><p>{work.look}</p></div><button className="ds-collection-action" type="button" ref={detailTrigger} onClick={()=>setOpen(true)}>馆藏详情</button></div>
  </article>},
  {id:'reading',content:<article className="ds-effect-scene ds-effect-reading ds-collection">
   {grain&&<GrainTexture effect={{...grain,enabled:true}}/>}
   <header className="ds-effect-title"><h1>馆藏图录</h1></header>
   {selector('ds-reading-index')}
   <div className="ds-collection-layout">
    <figure className="ds-collection-photo"><img src={work.image} alt={work.title}/></figure>
    <div className="ds-collection-meta"><h2>{work.title}</h2><p>{work.look}</p><WorkDetails work={work}/><WorkSource work={work}/></div>
   </div>
  </article>},
  {id:'schedule',content:<section className="ds-effect-scene ds-collection ds-effect-schedule">
   <header className="ds-effect-title"><h1>作品清单</h1><span className="ds-guide-floor" role="status">{list.length} 件</span></header>
   <div className="ds-schedule-list">{collectionWorks.map((item,position)=>{
    const saved=list.includes(item.id);
    return <Surface key={item.id} className="ds-schedule-row ds-collection-row" revealIndex={position}>
     <img src={item.image} alt=""/>
     <div><h2>{item.title}</h2><p>{item.period} · {item.material}</p></div>
     <button type="button" aria-label={item.title+' · 清单'} aria-pressed={saved} onClick={()=>toggle(item.id)}>{saved?<Check aria-hidden="true"/>:<Plus aria-hidden="true"/>}<span>{saved?'已加入':'加入'}</span></button>
    </Surface>;
   })}</div>
   <section className="ds-collection-saved"><h2>已加入</h2>{list.length?<ul>{list.map(id=>{
    const item=collectionWorks.find(candidate=>candidate.id===id)!;
    return <li key={id}><button className="ds-collection-record" type="button" onClick={()=>{setSelected(id);changeScene('exhibition');}}>{item.title}<ArrowUpRight size={14}/></button><button className="ds-collection-remove" type="button" aria-label={'从清单移除'+item.title} onClick={()=>toggle(id)}><Minus size={16}/></button></li>;
   })}</ul>:<p>还没有作品。选择上方任一件作品加入。</p>}</section>
  </section>},
 ];
 return <div className="ds-effect-stage" data-scene={active}>
  <SystemPages label="馆藏样本" brand="中国器物" paginate={false} selection={{value:active,onChange:value=>{const next=effectScenes.find(item=>item.id===value)?.id;if(next)changeScene(next);}}} pages={effectScenes.map(item=>({...item,content:item.id===active?pages.find(page=>page.id===item.id)?.content:null}))}/>
  <SystemDialog open={active==='guide'&&open} title={work.title} onClose={()=>setOpen(false)} trigger={detailTrigger}><WorkDetails work={work}/><WorkSource work={work}/></SystemDialog>
 </div>;
}

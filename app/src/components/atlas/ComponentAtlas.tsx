import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {CaretLeft,CaretRight,Check,FunnelSimple} from '@phosphor-icons/react';
import {CatalogStatus,catalogStatusText} from './CatalogStatus';
import type {AtlasItem} from '../../data/atlas';
import {libraries,type RecipeV2} from '../../data/catalog';
import {componentOptions,componentLabel,designGroup,designsFor} from '../../data/component-designs';
import {componentPools,componentRole,type ComponentPool} from '../../data/component-pools';
import {designName} from '../../data/design-names';
import {StudioSearch} from '../studio/StudioSearch';
import {IconButton} from '../studio/ControlPrimitives';
import {usePreviewValue} from '../preview/PreviewState';
import {ButtonWorkbench} from './buttons/ButtonWorkbench';
import {buttonItemId,readButtonConfig} from './buttons/model';
import {buttonFlowTitle,buttonSearchText} from './buttons/flow';
import {useButtonFlow} from './buttons/useButtonFlow';
import {ButtonSwatch} from './buttons/DesignedButton';
import {workbenchButtonParameters} from './buttons/project';
import {ComponentPoolGrid} from './ComponentPoolGrid';
import {frequentUses} from './catalog-types';
import {AssetWorkbench} from './AssetWorkbench';
import {useAssetFlow} from './useAssetFlow';
import {assetFlowSteps,componentForPool} from './asset-flow';
import {ComponentThumbnail} from './ComponentThumbnail';
import {useComponentDirectory,useComponentWorkspace} from './ComponentWorkspaceContext';
import './catalog-pages.css';

export type DirectoryCollection={id:string;label:string;families?:readonly string[];ids?:readonly string[]};
type Props={recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>;initialSource?:string;scopeFamilies?:readonly string[];scopeIds?:readonly string[];collections?:readonly DirectoryCollection[];initialCollection?:string;embedded?:boolean;variantGallery?:boolean;flat?:boolean;autoSelect?:boolean};
const roleOrder=['标准按钮','文字按钮','图标按钮','关闭按钮','复制按钮','悬浮按钮','按钮组','切换按钮','动态按钮','主题切换'];
const pageSize=6;
const rank=(order:readonly string[],value:string)=>{const index=order.indexOf(value);return index<0?order.length:index;};
const individual=(item:AtlasItem):ComponentPool=>({id:item.id,label:designName(item),items:[item]});
const normalize=(text:string)=>text.trim().toLocaleLowerCase();

export const ComponentAtlas=memo(function ComponentAtlas({recipe,setRecipe,scopeFamilies,scopeIds,initialSource='all',collections,initialCollection,embedded=false,variantGallery=false,flat=false,autoSelect=true}:Props){
  const {activeId,inspect}=useComponentDirectory(),{variant:activeVariant,showPreviewPane}=useComponentWorkspace();
  const root=useRef<HTMLDivElement>(null),focusOnOpen=useRef(false),previousEditor=useRef<string|null>(null);
  const scrollTop=useRef(0);
  const [buttonFlow,setButtonFlow]=useButtonFlow(),[assetFlow,setAssetFlow]=useAssetFlow();
  const [choices]=usePreviewValue<Record<string,string>>('component.poolChoices',{});
  const [query,setQuery]=useState(''),[onlySelected,setOnlySelected]=useState(false);
  const [position,setPosition]=useState<{key:string;activeId:string|null;page:number}|null>(null);
  const sourceCatalog=initialSource!=='all';
  const collection=collections?.find(group=>group.id===initialCollection);
  const available=useMemo(()=>{
    const entries=designsFor(scopeFamilies,initialSource).filter(item=>(!scopeIds||scopeIds.includes(item.id))&&(!collection?.ids||collection.ids.includes(item.id))&&(!collection?.families||collection.families.includes(item.family)));
    const order=collection?.families??scopeFamilies??[];
    return entries.sort((a,b)=>rank(order,a.family)-rank(order,b.family)||rank(roleOrder,designGroup(a))-rank(roleOrder,designGroup(b)));
  },[scopeFamilies,scopeIds,initialSource,collection]);
  const buttonDirectory=initialCollection==='action'&&available.some(item=>item.id===buttonItemId);
  const buttonParameters=useMemo(()=>buttonDirectory?workbenchButtonParameters(recipe):undefined,[recipe,buttonDirectory]);
  const pools=useMemo(()=>{
    if(sourceCatalog)return available.map(individual);
    const style=buttonDirectory&&available.find(item=>item.id===buttonItemId);
    const tasks=componentPools(style?available.filter(item=>item!==style):available);
    const labels=new Set<string>(),duplicates=new Set<string>();
    for(const pool of tasks){if(labels.has(pool.label))duplicates.add(pool.label);labels.add(pool.label);}
    const order=frequentUses[initialCollection??'']??[];
    const first=order.flatMap(label=>tasks.find(pool=>pool.label===label)??[]);
    const arranged=[...first,...tasks.filter(pool=>!first.includes(pool))].map(pool=>{
      // Distinct implementations of a table or a menu retain their own recognizable specimen names.
      return duplicates.has(pool.label)?{...pool,label:designName(pool.items[0])}:pool;
    });
    return style?[individual(style),...arranged]:arranged;
  },[available,sourceCatalog,buttonDirectory,initialCollection]);
  const savedIds=useMemo(()=>new Set(recipe.components?.filter(item=>!buttonDirectory||item.id!==buttonItemId||item.parameters?.buttonSystem).map(item=>item.id)),[recipe.components,buttonDirectory]);
  const term=normalize(query);
  const results=useMemo(()=>pools.flatMap(pool=>{
    const items=pool.items.filter(item=>{
      if(onlySelected&&!savedIds.has(item.id))return false;
      if(!term)return true;
      const label=buttonDirectory&&item.id===buttonItemId?buttonSearchText:pool.label;
      return normalize([label,designName(item),componentRole(item),item.name,item.source,designGroup(item),componentLabel(item.family),collection?.label].join(' ')).includes(term);
    });
    return items.length?[items.length===pool.items.length?pool:{...pool,items}]:[];
  }),[pools,term,onlySelected,savedIds,buttonDirectory,collection]);
  const totalPages=Math.ceil(results.length/pageSize),filterKey=JSON.stringify([initialSource,initialCollection,term,onlySelected]);
  const activePage=Math.max(0,Math.floor(results.findIndex(pool=>pool.items.some(item=>item.id===activeId))/pageSize));
  // New source links reveal the requested component. Ordinary paging keeps its position while the preview stays open.
  const page=position?.key===filterKey&&position.activeId===activeId?Math.min(position.page,Math.max(0,totalPages-1)):activePage;
  const pagePools=useMemo(()=>results.slice(page*pageSize,(page+1)*pageSize),[results,page]);
  const setPage=(value:number)=>setPosition({key:filterKey,activeId,page:value});
  const setSearch=(text:string)=>{setQuery(text);setPosition({key:JSON.stringify([initialSource,initialCollection,normalize(text),onlySelected]),activeId,page:0});};
  const toggleSelected=()=>{setOnlySelected(!onlySelected);setPosition({key:JSON.stringify([initialSource,initialCollection,term,!onlySelected]),activeId,page:0});};
  const assetPool=pools.find(pool=>pool.id===assetFlow.poolId);
  const assetItem=assetPool&&componentForPool(assetPool,recipe,activeId,choices[assetPool.id]).item;
  const directoryPool=pools.find(pool=>pool.items.some(item=>item.id===activeId))??pools[0];
  const directoryItem=directoryPool&&componentForPool(directoryPool,recipe,activeId,choices[directoryPool.id]).item;
  const buttonEditor=buttonDirectory&&buttonFlow.view==='editor';
  const assetEditor=!!collection&&!buttonEditor&&assetFlow.view==='editor'&&assetFlow.collection===collection.id&&!!assetItem&&!!assetPool&&assetFlowSteps(assetPool,assetItem).length>0;
  const editor=buttonEditor?buttonItemId:assetEditor?assetPool!.id:null;
  useEffect(()=>{
    if(!autoSelect||!available.length)return;
    if(buttonEditor){if(activeId!==buttonItemId)inspect(buttonItemId,false,'filled');return;}
    if(assetEditor){if(activeId!==assetItem!.id)inspect(assetItem!.id,false);return;}
    const inside=available.some(item=>item.id===activeId);
    if(buttonParameters&&(!inside||activeId===buttonItemId)){inspect(buttonItemId,false,'filled',buttonParameters);return;}
    if(directoryItem&&activeId!==directoryItem.id)inspect(directoryItem.id,false);
  },[available,autoSelect,activeId,inspect,buttonEditor,assetEditor,assetItem?.id,directoryItem?.id,buttonParameters]);
  useLayoutEffect(()=>{
    const scroller=root.current?.closest<HTMLElement>('.registry-main');
    if(editor&&focusOnOpen.current){
      if(scroller)scroller.scrollTop=0;
      const tab=root.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
      (tab??root.current?.querySelector<HTMLButtonElement>('.asset-flow-directory'))?.focus({preventScroll:true});
      focusOnOpen.current=false;
    }else if(!editor&&previousEditor.current){
      if(scroller)scroller.scrollTop=scrollTop.current;
      const selector=previousEditor.current===buttonItemId?'.button-flow-entry':'[data-pool="'+CSS.escape(previousEditor.current)+'"] .component-thumbnail-hit';
      root.current?.querySelector<HTMLButtonElement>(selector)?.focus({preventScroll:true});
    }
    previousEditor.current=editor;
  },[editor]);
  function rememberDirectory(){scrollTop.current=root.current?.closest<HTMLElement>('.registry-main')?.scrollTop??0;focusOnOpen.current=true;}
  function openButton(){
    rememberDirectory();inspect(buttonItemId,true,'filled',buttonParameters);
    setButtonFlow(previous=>({...previous,view:'editor'}));setAssetFlow(previous=>({...previous,view:'catalog'}));
  }
  function select(item:AtlasItem,pool:ComponentPool,trigger:HTMLButtonElement){
    inspect(item.id,true);
    const settingsPool=pools.find(entry=>entry.id===pool.id)??pool;
    if(!collection||!assetFlowSteps(settingsPool,item).length){showPreviewPane?.(trigger);return;}
    rememberDirectory();setButtonFlow(previous=>({...previous,view:'catalog'}));
    setAssetFlow(previous=>({...previous,view:'editor',poolId:pool.id,collection:collection.id}));
  }
  if(!available.length)return <p role="status">这个分类暂无可预览的组件</p>;
  if(buttonEditor)return <div ref={root} className="component-directory directory-continuous button-flow-shell" data-directory-section="action"><ButtonWorkbench recipe={recipe} setRecipe={setRecipe} flow={buttonFlow} onStep={step=>setButtonFlow(previous=>({...previous,step}))} onExit={()=>setButtonFlow(previous=>({...previous,view:'catalog'}))}/></div>;
  if(assetEditor)return <div ref={root} className="component-directory directory-continuous asset-flow-shell" data-directory-section={collection!.id}><AssetWorkbench recipe={recipe} setRecipe={setRecipe} item={assetItem!} pool={assetPool!} step={assetFlow.steps[assetPool!.id]} onStep={step=>setAssetFlow(previous=>({...previous,steps:{...previous.steps,[assetPool!.id]:step}}))} onExit={()=>setAssetFlow(previous=>({...previous,view:'catalog'}))}/></div>;
  if(flat||variantGallery)return <div ref={root} className="component-directory directory-continuous" data-embedded={embedded} data-flat><div className="component-design-grid">{available.flatMap(item=>{
    const options=componentOptions(item),variants=variantGallery&&options.variants&&item.source!=='rdev-glass'?options.variantOptions:[{id:options.defaultVariant,label:designName(item)}];
    return variants.map(variant=>{
      const selected=activeId===item.id&&(!variantGallery||(activeVariant??options.defaultVariant)===variant.id);
      const included=recipe.components?.some(component=>component.id===item.id&&(!variantGallery||component.variant===variant.id))??false;
      const name=variantGallery&&variants.length>1?designName(item)+' · '+variant.label:designName(item);
      const source=!sourceCatalog&&libraries.find(library=>library.id===item.source)?.name;
      return <article className="component-design catalog-state-card" key={item.id+':'+variant.id} data-design-id={item.id} data-variant={variant.id} data-included={included} data-previewing={selected}>
        <div className="component-design-action" aria-hidden="true" data-active={selected}><span className="sample-name">{name}</span>{source&&<small className="asset-source-label">{source}</small>}<CatalogStatus included={included} previewing={selected}/></div>
        <div className="component-thumbnail-target"><ComponentThumbnail item={item} variant={variant.id} compact/><button type="button" className="component-thumbnail-hit" aria-label={'预览'+name} aria-description={catalogStatusText(included,selected)} aria-current={selected?'true':undefined} onClick={event=>{inspect(item.id,true,variantGallery?variant.id:undefined,variantGallery?{}:undefined);showPreviewPane?.(event.currentTarget);}}/></div>
      </article>;
    });
  })}</div></div>;
  const buttonIncluded=savedIds.has(buttonItemId);
  const styleEntry=buttonParameters&&<button type="button" className="button-flow-entry catalog-state-card" data-design-id={buttonItemId} aria-label={buttonFlowTitle} aria-description={catalogStatusText(buttonIncluded,activeId===buttonItemId)} aria-current={activeId===buttonItemId?'true':undefined} data-included={buttonIncluded} data-previewing={activeId===buttonItemId} onClick={openButton}><span>{buttonFlowTitle}</span><CatalogStatus included={buttonIncluded} previewing={activeId===buttonItemId}/><span className="button-flow-entry-visual" aria-hidden="true"><ButtonSwatch config={readButtonConfig(buttonParameters)}/></span></button>;
  return <div ref={root} className="component-directory directory-continuous paged-component-directory" data-embedded={embedded}>
    <div className="component-directory-tools"><StudioSearch className="component-search" label="搜索组件设计" placeholder={sourceCatalog?'在当前库搜索组件':'搜索组件或用途'} value={query} onChange={setSearch}/><button type="button" className="component-selected-filter" aria-label="仅显示已选组件" aria-pressed={onlySelected} onClick={toggleSelected}>{onlySelected?<Check size={14} weight="bold" aria-hidden="true"/>:<FunnelSimple size={14} aria-hidden="true"/>}已选<span>{available.filter(item=>savedIds.has(item.id)).length}</span></button></div>
    {results.length>0?<>
      <nav className="component-catalog-paging" aria-label="组件目录分页">
        <span aria-live="polite">{sourceCatalog?'组件':'用途'} {page*pageSize+1}–{Math.min((page+1)*pageSize,results.length)} / {results.length}</span>
        {totalPages>1&&<div><IconButton label="组件上一页" disabled={page===0} onClick={()=>setPage(page-1)}><CaretLeft size={16} aria-hidden="true"/></IconButton><IconButton label="组件下一页" disabled={page+1>=totalPages} onClick={()=>setPage(page+1)}><CaretRight size={16} aria-hidden="true"/></IconButton></div>}
      </nav>
      <ComponentPoolGrid pools={pagePools} recipe={recipe} sourceCatalog={sourceCatalog} buttonStyle={styleEntry} onSelect={select}/>
    </>:<div className="component-directory-empty" role="status">{term?'没有匹配的组件':'尚未选择组件'}<button type="button" onClick={()=>{setQuery('');setOnlySelected(false);setPosition(null);}}>查看全部</button></div>}
  </div>;
});

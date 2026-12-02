import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CaretLeft, CaretRight, Check, FileCode, FunnelSimple, Plus, SlidersHorizontal } from '@phosphor-icons/react';
import type { RecipeV2 } from '../../data/catalog';
import type { SpacingSystemId } from '../../data/foundations';
import { directorySources, filesFor, optionsFor, referencesFor, sourceListDetail, sourceMatches, sourcePurposes, type DirectorySource, type SourceFile, type SourceFilter, type SourceOption } from '../../data/source-directory';
import { planFrameworkIds, frameworkMeta, togglePlanFramework } from '../../data/resource-plan-state';
import { resourceRoute, type StudioRoute } from '../../data/studio';
import { useComponentWorkspace } from '../atlas/ComponentWorkspaceContext';
import { CatalogStatus, catalogStatusText } from '../atlas/CatalogStatus';
import { SelectControl } from '../StudioControls';
import { StudioSearch } from '../studio/StudioSearch';
import { SegmentedControl } from '../studio/SegmentedControl';
import { toggleReferenceSource } from '../../data/reference-sources';
import type { ReadableSource } from './SourceReader';
import '../../styles/source-directory.css';

const SourcePlan = lazy(() => import('./SourcePlan'));
const SourceReader = lazy(() => import('./SourceReader'));
const SourceDialog = lazy(() => import('./SourceReader').then(module=>({default:module.SourceDialog})));
const projectPageSize = 5;
const optionPageSize = 4;
const filterOptions=[{id:'all',label:'全部来源'},{id:'in-workbench',label:'有工作台用法'},{id:'reference',label:'可选参考'},...sourcePurposes];
type Pane='uses'|'code'|'references';
type EditorProps = {recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>};
type Props = EditorProps & {route:StudioRoute;navigate:(route:StudioRoute)=>void;onTrySpacing:(id:SpacingSystemId)=>void};
type DetailPosition={id:string;pane:Pane;page:number};
type Browse={query:string;purpose:SourceFilter;page:number;selected:boolean;detail?:DetailPosition};
const clean:Browse={query:'',purpose:'all',page:0,selected:false};
function readPosition():Browse|undefined {
  const value=history.state?.sourceDirectory;
  return value&&typeof value.query==='string'&&filterOptions.some(option=>option.id===value.purpose)&&Number.isInteger(value.page)?value:undefined;
}

function Pages({label,page,items,size,change}:{label:string;page:number;items:number;size:number;change:(page:number)=>void}) {
  const total=Math.ceil(items/size);
  if(total<2)return null;
  return <nav className="source-pagination" aria-label={label}>
    <span aria-live="polite">第 {page+1} / {total} 页</span>
    <button type="button" aria-label={label+'上一页'} disabled={page===0} onClick={()=>change(page-1)}><CaretLeft aria-hidden="true"/></button>
    <button type="button" aria-label={label+'下一页'} disabled={page+1>=total} onClick={()=>change(page+1)}><CaretRight aria-hidden="true"/></button>
  </nav>;
}

function SourceDetails({source,browse,remember,navigate,onTrySpacing,recipe,setRecipe,returnToList,toggleSource}:EditorProps & {
  source:DirectorySource;browse:Browse;remember:(position:DetailPosition)=>void;navigate:Props['navigate'];onTrySpacing:Props['onTrySpacing'];returnToList:()=>void;toggleSource:()=>void;
}) {
  const workspace=useComponentWorkspace();
  const [reader,setReader]=useState<ReadableSource|null>(null);
  const trigger=useRef<HTMLElement|null>(null);
  const saved=(recipe.referenceIds??recipe.sources).includes(source.id);
  const selectedFrameworks=planFrameworkIds(recipe.resourcePlan);
  const frameworks=frameworkMeta.filter(item=>source.frameworks.includes(item.id));
  const {query,purpose}=browse;
  const matchingOptions=optionsFor(source,purpose,query);
  const matchingFiles=filesFor(source,purpose,query);
  const matchingDocs=referencesFor(source,query);
  // A search can match the project description alone. Keep its uses accessible in that case.
  const contentMatch=matchingOptions.length+matchingFiles.length+matchingDocs.length>0;
  const options=contentMatch?matchingOptions:optionsFor(source,purpose,'');
  const files=contentMatch?matchingFiles:filesFor(source,purpose,'');
  const docs=matchingDocs.length?matchingDocs:referencesFor(source);
  const tabs:{id:Pane;label:string;count:number}[]= [
    {id:'uses',label:'工作台用法',count:options.length},{id:'code',label:'源码',count:files.length},{id:'references',label:'出处与许可',count:docs.length},
  ];
  const available=tabs.filter(tab=>tab.count);
  const position=browse.detail?.id===source.id?browse.detail:undefined;
  const active=available.find(tab=>tab.id===position?.pane)??available[0];
  const current=Math.max(0,Math.min(position?.pane===active?.id?position?.page??0:0,Math.ceil((active?.count??0)/optionPageSize)-1));
  const start=current*optionPageSize;
  function show(subject:ReadableSource,button:HTMLElement){trigger.current=button;setReader(subject);}
  function open(item:SourceOption,button:HTMLButtonElement){
    const target=item.target;
    if(target.kind==='component'){
      navigate(resourceRoute('libraries',target.library??source.id));workspace.inspect(target.id,true);workspace.showPreviewPane?.(button);
    } else if(target.kind==='route'){
      navigate(target.route);
      if(target.route.section==='icons'||target.route.section==='visuals')workspace.showPreviewPane?.(button);
    } else if(target.kind==='spacing'){
      onTrySpacing(target.id);
    } else show({...target,label:item.label},button);
  }
  function fileRow(file:SourceFile,primary:string,secondary:string){
    const contents=<><span><strong>{primary}</strong><small title={secondary}>{secondary}</small></span>{file.local?<FileCode aria-hidden="true"/>:<ArrowUpRight aria-hidden="true"/>}</>;
    return <li key={file.local??file.url}>{file.local?<button type="button" onClick={event=>show({kind:'file',file},event.currentTarget)}>{contents}</button>:<a href={file.url} target="_blank" rel="noreferrer">{contents}</a>}</li>;
  }
  return <article className="source-detail" aria-labelledby="source-detail-name" data-project={source.id}>
    <button className="source-back" type="button" onClick={returnToList}><ArrowLeft aria-hidden="true"/>返回来源</button>
    <div className="source-detail-heading"><div><div className="source-status">{source.status}</div><h2 id="source-detail-name" tabIndex={-1}>{source.name}</h2></div>
      <button type="button" className="source-save" aria-label={(saved?'移除来源 ':'加入参考 ')+source.name} aria-pressed={saved} onClick={toggleSource}>
        {saved?<Check aria-hidden="true"/>:<Plus aria-hidden="true"/>}{saved?'已加入':'加入参考'}
      </button>
    </div>
    <p className="source-description">{source.description}</p>
    <div className="source-evidence"><span>{source.license}</span>
      <a href={source.repository} target="_blank" rel="noreferrer">{source.repository.includes('github.com')?'项目仓库':'项目来源'}<ArrowUpRight aria-hidden="true"/></a>
      {source.website&&<a href={source.website} target="_blank" rel="noreferrer">官网<ArrowUpRight aria-hidden="true"/></a>}
    </div>
    {active&&<section className="source-implementations" aria-label="来源内容">
      <SegmentedControl className="source-sections" label="查看内容" value={active.id}
        options={available.map(tab=>({id:tab.id,label:tab.label,content:<>{tab.label}<span className="source-section-count">{tab.count}</span></>}))}
        onChange={pane=>remember({id:source.id,pane,page:0})}/>
      <ul>{active.id==='uses'?options.slice(start,start+optionPageSize).map(item=><li key={item.id}><button type="button" data-use-id={item.id} onClick={event=>open(item,event.currentTarget)}><span><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowRight aria-hidden="true"/></button></li>)
        :active.id==='code'?files.slice(start,start+optionPageSize).map(file=>fileRow(file,file.name??file.label.split('/').at(-1)!,file.label))
        :docs.slice(start,start+optionPageSize).map(({file,kind})=>fileRow(file,file.label,kind))}</ul>
      <Pages label={active.id==='uses'?'用法翻页':active.id==='code'?'源码翻页':'出处翻页'} page={current} size={optionPageSize} items={active.count} change={page=>remember({id:source.id,pane:active.id,page})}/>
    </section>}
    {!!frameworks.length&&<details className="source-disclosure"><summary>相关交互规范<span>{frameworks.length}</span></summary><ul className="source-frameworks">{frameworks.map(item=>{
      const selected=selectedFrameworks.includes(item.id);
      return <li key={item.id}><button type="button" aria-pressed={selected} onClick={()=>setRecipe(current=>togglePlanFramework(current,item.id))}>{item.label}{selected?<Check aria-hidden="true"/>:<Plus aria-hidden="true"/>}</button></li>;
    })}</ul></details>}
    {reader&&<Suspense fallback={<p role="status">正在打开</p>}><SourceReader source={source.name} subject={reader} trigger={trigger.current} close={()=>setReader(null)} recipe={recipe}/></Suspense>}
  </article>;
}

export default function ResourcesWorkspace({recipe,setRecipe,route,navigate,onTrySpacing}:Props) {
  const [browse,setBrowse]=useState<Browse>(()=>readPosition()??clean);
  const [planOpen,setPlanOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const planTrigger=useRef<HTMLButtonElement>(null);
  const returnId=useRef('');
  const linked=directorySources.find(source=>source.id===route.tab);
  const onlySelected=route.tab==='selected'||!!linked&&browse.selected;
  const {purpose,query}=browse;
  const referenceIds=recipe.referenceIds??recipe.sources;
  const matches=useMemo(()=>directorySources.filter(source=>(!onlySelected||referenceIds.includes(source.id))&&sourceMatches(source,purpose,query)),[onlySelected,purpose,query,referenceIds]);
  const linkedIndex=linked?matches.indexOf(linked):-1;
  const current=linkedIndex>=0?Math.floor(linkedIndex/projectPageSize):Math.min(browse.page,Math.max(0,Math.ceil(matches.length/projectPageSize)-1));
  const visible=matches.slice(current*projectPageSize,(current+1)*projectPageSize);
  const detail=(linked&&(!onlySelected||linkedIndex>=0)?linked:undefined)??visible[0];
  const narrowDetail=!!linked&&detail?.id===linked.id;
  const [detailVisible,setDetailVisible]=useState(false);
  useLayoutEffect(()=>{
    const panel=root.current?.querySelector<HTMLElement>('.source-detail');
    if(!panel){setDetailVisible(false);return;}
    const measure=()=>setDetailVisible(panel.getClientRects().length>0);
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(panel);
    return ()=>observer.disconnect();
  },[detail?.id,narrowDetail]);
  const listRoute=()=>resourceRoute('sources',onlySelected?'selected':'');
  const change=(patch:Partial<Browse>)=>setBrowse(value=>({...value,...patch}));
  useLayoutEffect(()=>{
    if(location.hash.split('/')[2]==='sources')history.replaceState({...history.state,sourceDirectory:browse},'');
  },[browse,route.tab]);
  useEffect(()=>{
    const restore=()=>{if(location.hash.startsWith('#/resources/sources')){const saved=readPosition();if(saved)setBrowse(saved);}};
    window.addEventListener('popstate',restore);return ()=>window.removeEventListener('popstate',restore);
  },[]);
  function filter(patch:Partial<Browse>){change({...patch,page:0,detail:undefined});if(linked)navigate(listRoute());}
  function scope(){change({selected:!onlySelected,page:0,detail:undefined});navigate(resourceRoute('sources',onlySelected?'':'selected'));}
  function leaveDetail(){change({page:current});navigate(listRoute());}
  function toggleSource(id:string){
    setRecipe(value=>toggleReferenceSource(value,id));
    if(onlySelected&&linked&&referenceIds.includes(id))leaveDetail();
  }
  useLayoutEffect(()=>{
    if(!root.current)return;
    if(narrowDetail){
      const list=root.current.querySelector<HTMLElement>('.source-results');
      if(list&&linked&&getComputedStyle(list).display==='none'){
        returnId.current=linked.id;
        root.current.querySelector<HTMLElement>('#source-detail-name')?.focus({preventScroll:true});
      }
    }else if(returnId.current){
      const item=root.current.querySelector<HTMLElement>(`[data-source-id="${CSS.escape(returnId.current)}"]`)
        ??root.current.querySelector<HTMLElement>('.source-results [data-source-id], .source-empty button');
      item?.focus({preventScroll:true});
      returnId.current='';
    }
  },[narrowDetail,linked?.id]);
  return <div className="source-directory" ref={root} data-detail={narrowDetail}>
    <div className="source-filters"><StudioSearch label="搜索参考来源" placeholder="搜索项目、组件或用途" value={query} onChange={next=>filter({query:next})}/>
      <SelectControl label="按用途或采用情况筛选" options={filterOptions} value={purpose} onChange={id=>filter({purpose:id as SourceFilter})}/>
      <button type="button" aria-pressed={onlySelected} className="source-selected" onClick={scope}>{onlySelected?<Check weight="bold" aria-hidden="true"/>:<FunnelSimple aria-hidden="true"/>}只看已加入</button>
    </div>
    <div className="source-columns"><section className="source-results" aria-label="项目列表"><header><h2>{onlySelected?'已加入的项目':'项目'}</h2><span aria-live="polite">{matches.length} 项</span></header>
      {visible.length?<><ul>{visible.map(source=>{
        const included=referenceIds.includes(source.id);
        const viewing=detailVisible&&detail?.id===source.id;
        return <li key={source.id}><button type="button" className="catalog-state-card" data-source-id={source.id} data-included={included} data-previewing={viewing}
          aria-current={viewing?'true':undefined} aria-description={catalogStatusText(included,viewing)}
          onClick={()=>{change({selected:onlySelected,detail:undefined});navigate(resourceRoute('sources',source.id));}}>
          <span><strong>{source.name}</strong><small title={source.description}>{sourceListDetail(source)}</small></span>
          <CatalogStatus included={included} previewing={viewing}/>
        </button></li>;
      })}</ul><Pages label="项目翻页" page={current} size={projectPageSize} items={matches.length} change={page=>{change({page,detail:undefined});if(linked)navigate(listRoute());}}/></>
      :<div className="source-empty" role="status"><p>{onlySelected&&!query&&purpose==='all'?'尚未加入项目':'没有匹配的来源'}</p><button type="button" onClick={()=>{setBrowse(clean);navigate(resourceRoute('sources'));}}>显示全部来源</button></div>}
      <button className="source-plan-trigger" ref={planTrigger} type="button" onClick={()=>setPlanOpen(true)}><SlidersHorizontal aria-hidden="true"/>实现参考方案{planFrameworkIds(recipe.resourcePlan).length>0&&<span>{planFrameworkIds(recipe.resourcePlan).length}</span>}</button>
    </section>
    {detail&&<SourceDetails key={detail.id} source={detail} browse={browse} remember={position=>change({detail:position})} recipe={recipe} setRecipe={setRecipe} navigate={navigate} onTrySpacing={onTrySpacing} returnToList={leaveDetail} toggleSource={()=>toggleSource(detail.id)}/>}
    </div>
    {planOpen&&<Suspense fallback={<p role="status">正在载入方案</p>}><SourceDialog title="实现参考方案" trigger={planTrigger.current} close={()=>setPlanOpen(false)}><div className="source-directory source-plan-dialog"><SourcePlan recipe={recipe} setRecipe={setRecipe}/></div></SourceDialog></Suspense>}
  </div>;
}

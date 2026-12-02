import type {Dispatch,SetStateAction} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {useEffect,useState} from 'react';
import {Check,Plus} from '@phosphor-icons/react';
import {resourceEntries,resourceCategories} from '../../data/registry';
import {SelectControl} from '../StudioControls';
import {StudioSearch} from '../studio/StudioSearch';
function Search({value,onChange,placeholder}:{value:string;onChange:(value:string)=>void;placeholder:string}){return <StudioSearch className="registry-search" value={value} onChange={onChange} label={placeholder}/>;}
export default function LibrariesView({recipe,setRecipe,onlySelected=false,onShowAll}:{recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>;onlySelected?:boolean;onShowAll:()=>void}) {
 const [category,setCategory]=useState('全部'),[query,setQuery]=useState(''),[adoption,setAdoption]=useState('all');
 useEffect(()=>{setCategory('全部');setQuery('');setAdoption('all');},[onlySelected]);
 const entries=resourceEntries.filter(resource=>(!onlySelected||recipe.sources.includes(resource.id))&&(category==='全部'||resource.category===category)&&(adoption==='all'||resource.integration===adoption)&&[resource.name,resource.role,resource.category].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 const groups=resourceCategories.slice(1).map(label=>({label,entries:entries.filter(resource=>resource.category===label)})).filter(group=>group.entries.length);
 const toggle=(id:string)=>setRecipe(current=>({...current,sources:current.sources.includes(id)?current.sources.filter(source=>source!==id):[...current.sources,id]}));
 const filtered=query||category!=='全部'||adoption!=='all';
 return <div className="resource-directory delivery-resources">
  <div className="delivery-resource-tools"><Search value={query} onChange={setQuery} placeholder="搜索资源"/><SelectControl label="资源类别" value={category} onChange={setCategory} options={resourceCategories.map(id=>({id,label:id==='全部'?'全部类别':id}))}/><SelectControl label="收录方式" value={adoption} onChange={setAdoption} options={[{id:'all',label:'全部方式'},{id:'runtime',label:'原库组件'},{id:'native-project',label:'网站模板'},{id:'source-archive',label:'源码收录'},{id:'adapted',label:'源码移植'},{id:'dependency',label:'运行依赖'},{id:'reference',label:'设计参考'}]}/></div>
  {onlySelected&&<div className="delivery-selected-sources"><span>已选 {entries.length}</span><button type="button" onClick={onShowAll}>全部资源</button></div>}
  {groups.map(group=><section className="delivery-resource-group" key={group.label}><h2>{group.label}<span>{group.entries.length}</span></h2><div>{group.entries.map(resource=><div className="delivery-resource-row" key={resource.id}><span title={resource.role}>{resource.name}</span><button type="button" aria-label={(recipe.sources.includes(resource.id)?'移除':'加入')+resource.name} aria-pressed={recipe.sources.includes(resource.id)} onClick={()=>toggle(resource.id)}>{recipe.sources.includes(resource.id)?<Check size={18}/>:<Plus size={18}/>}</button></div>)}</div></section>)}
  {!entries.length&&<div className="delivery-empty"><h2>{onlySelected&&!filtered?'还没有添加资源':'没有匹配的资源'}</h2>{filtered?<button type="button" onClick={()=>{setCategory('全部');setAdoption('all');setQuery('');}}>清空筛选</button>:onlySelected&&<button type="button" onClick={onShowAll}>浏览资源</button>}</div>}
 </div>;
}


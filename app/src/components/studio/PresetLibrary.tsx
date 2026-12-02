import {useEffect,useRef,useState} from 'react';
import {CaretLeft,CaretRight,MagnifyingGlass,X} from '@phosphor-icons/react';
import {applyArtDirection,artDirections,type ArtDirectionId} from '../../data/art-directions';
import {applyCombinationPreset,combinationPresets} from '../../data/combination-presets';
import {atlasItemFor} from '../../data/atlas';
import {collectionWorks} from '../../data/effect-collection';
import {pagePresetGroups,presetSections,normalizePresetSection} from '../../data/preset-sections';
import type {RecipeV2} from '../../data/catalog';
import {styleEntries,type StyleEntry} from '../../data/registry';
import {workbenchPresets,type WorkbenchPreset} from '../../data/workbench-presets';
import type {SavedPreset} from '../../data/studio';
import {applyStyleRecipe,normalizeRecipe} from '../../data/recipe';
import {hasRecipeDelta,recipeDelta} from '../../data/preview-window';
import {PresetChoice,PresetExportButton} from './PresetChoice';
import {exportProject} from '../../data/downloads';
import {websitePresets,type WebsiteSettings} from '../../data/website-presets';
import glassThumbnail from '../../assets/visual-presets/glass-system.jpg';
import {StyleSpecimen} from '../StyleSpecimen';
import {IconButton,SwitchControl} from './ControlPrimitives';
import {WebsitePresetThumbnail,WebsitePresetTile} from './WebsitePresets';
import {SectionIndex} from './SectionIndex';
import {StudioSearch} from './StudioSearch';
import '../../styles/preset-library.css';

const artThumbnails=import.meta.glob('../../assets/art/*.jpg',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
function ArtThumbnail({id}:{id:string}){return <span className="art-direction-thumbnail"><img src={artThumbnails['../../assets/art/'+id+'.jpg']} alt="" loading="lazy"/></span>;}
type Props={workbenchId?:string;onTryWorkbench:(preset:WorkbenchPreset)=>void;category:string;recipe:RecipeV2;appliedRecipe:RecipeV2;saved:SavedPreset[];onApply:(entry:StyleEntry)=>void;onUseSaved:(entry:SavedPreset,customize:boolean)=>void;onRemoveSaved:(id:string)=>void;preserve:boolean;setPreserve:(value:boolean)=>void;onSelectWebsite:(settings:WebsiteSettings)=>void;onSelectArt:(id:ArtDirectionId)=>void;onSelectCombination:(id:string)=>void;onSectionChange:(id:string)=>void};
export function PresetLibrary({workbenchId,onTryWorkbench,category,recipe,appliedRecipe,saved,onApply,onUseSaved,onRemoveSaved,preserve,setPreserve,onSelectWebsite,onSelectArt,onSelectCombination,onSectionChange}:Props){
 const search=useRef<HTMLInputElement>(null);
 const [query,setQuery]=useState(()=>sessionStorage.getItem('frontend-preset-search')??''),[searching,setSearching]=useState(!!query);
 useEffect(()=>{sessionStorage.setItem('frontend-preset-search',query);},[query]);
 useEffect(()=>{if(searching)search.current?.focus();},[searching]);
 const selectedSection=normalizePresetSection(category);
 const destination=selectedSection==='全部'?'applications':selectedSection;
 const term=query.trim().toLocaleLowerCase(),matches=(...text:string[])=>!term||text.join(' ').toLocaleLowerCase().includes(term);
 const [position,setPosition]=useState({category:destination,term,index:0});
 const cards:{key:string;section:string;render:()=>React.ReactNode}[]=[];
 const card=(section:string,id:string,text:string[],render:()=>React.ReactNode)=>{
   if((term||section===destination)&&matches(...text))cards.push({key:section+':'+id,section,render});
 };
 for(const entry of styleEntries){
   const group=pagePresetGroups.find(group=>group.templates.some(id=>id===entry.id));
   const selected=!recipe.systemPresetId&&!recipe.website&&!recipe.artDirection&&!recipe.compositionId&&recipe.visual.styleId===entry.id;
   card('applications',entry.id,[entry.name,entry.english,entry.category,...entry.tags],()=><article className="style-tile">
     <PresetChoice name={entry.name} selected={selected} onSelect={()=>onApply(entry)} detail={`${group?.label??entry.category} · ${entry.english}`}>
       <StyleSpecimen entry={entry}/>
     </PresetChoice><PresetExportButton name={entry.name} onExport={()=>exportProject(applyStyleRecipe(preserve?appliedRecipe:{...appliedRecipe,overrides:[]},entry),'preset')}/>
   </article>);
 }
 for(const site of websitePresets){
   const variants=site.variants.filter(variant=>matches(site.name,site.project,site.category,...site.capabilities,variant.name));
   if(variants.length)card('websites',site.id,[site.name,site.project,site.category,...site.capabilities,...variants.map(item=>item.name)],()=><WebsitePresetTile preset={{...site,variants}} selected={recipe.website} onSelect={onSelectWebsite}/>);
 }
 for(const preset of combinationPresets){
   const base=styleEntries.find(entry=>entry.id===preset.baseId)!;
   const selected=recipe.compositionId===preset.id;
   const names=preset.components.map(item=>atlasItemFor(item.id)?.name??item.role);
   card('combinations',preset.id,[preset.name,...names,...preset.components.map(item=>item.role)],()=><article className="style-tile">
     <PresetChoice name={preset.name} selected={selected} onSelect={()=>onSelectCombination(preset.id)} detail={names.join(' · ')}>
       <StyleSpecimen entry={base}/>
     </PresetChoice><PresetExportButton name={preset.name} onExport={()=>exportProject(applyCombinationPreset(appliedRecipe,preset.id,preserve),'preset')}/>
   </article>);
 }
 for(const preset of workbenchPresets)card('combinations',preset.id,[preset.name,preset.use,preset.description],()=><article className="style-tile"><PresetChoice name={preset.name} selected={workbenchId===preset.id} onSelect={()=>onTryWorkbench(preset)} detail={preset.action}>
   <span className="preset-thumbnail catalogue-preset-thumbnail"><img src={collectionWorks[preset.id==='task'?0:preset.id==='reading'?2:1].image} alt="" loading="lazy"/></span>
 </PresetChoice></article>);
 for(const entry of artDirections){
   const selected=recipe.artDirection?.id===entry.id;
   card('art',entry.id,[entry.name,...entry.keywords],()=><article className="style-tile"><PresetChoice name={entry.name} selected={selected} onSelect={()=>onSelectArt(entry.id)} detail={entry.keywords.slice(0,3).join(' · ')}>
     <ArtThumbnail id={entry.id}/>
   </PresetChoice><PresetExportButton name={entry.name} onExport={()=>exportProject(applyArtDirection(appliedRecipe,entry.id,preserve),'preset')}/></article>);
 }
 for(const preset of saved){
   const r=preset.recipe,entry={...(styleEntries.find(item=>item.id===r.visual.styleId)??styleEntries[0]),palette:r.visual.palette,material:r.visual.material,font:r.foundations.fontFamily,geometry:r.visual.geometry,density:r.visual.density,motion:r.motion.profile};
   card('saved',preset.id,[preset.name],()=>{
     const matchesCurrent=!hasRecipeDelta(recipeDelta(recipe,normalizeRecipe(r)));
     return <article className="style-tile"><PresetChoice name={preset.name} selected={matchesCurrent} description={matchesCurrent?'与当前处方一致':undefined} onSelect={()=>onUseSaved(preset,false)}>
       {r.systemPresetId?<div className="style-specimen preset-thumbnail upstream-thumbnail"><img src={glassThumbnail} alt=""/></div>:r.artDirection?<ArtThumbnail id={r.artDirection.id}/>:r.website?<WebsitePresetThumbnail presetId={r.website.presetId} variantId={r.website.variantId}/>:<StyleSpecimen entry={entry}/>}
     </PresetChoice><button type="button" className="preset-saved-remove" aria-label={'删除预设'+preset.name} onClick={()=>{if(window.confirm(`从「我的预设」永久删除“${preset.name}”？`))onRemoveSaved(preset.id);}}><X size={17}/></button></article>;
   });
 }
 const perPage=4,pages=Math.ceil(cards.length/perPage);
 const page=position.category===destination&&position.term===term?Math.min(position.index,Math.max(0,pages-1)):0;
 const changePage=(index:number)=>setPosition({category:destination,term,index});
 return <div className="preset-library bounded-presets" data-isolated-section={destination}>
   <div className="preset-library-navigation"><SectionIndex label="预设分类" items={presetSections} value={destination} onChange={id=>{setQuery('');onSectionChange(id);}}/>
     <SwitchControl className="preserve-adjustments" label="保留调整" checked={preserve} onChange={setPreserve}/><IconButton className="preset-search-toggle" label={searching?'关闭搜索':'搜索预设'} aria-expanded={searching} onClick={()=>{setSearching(!searching);if(searching)setQuery('');}}>{searching?<X/>:<MagnifyingGlass/>}</IconButton>
   </div>
   {searching&&<StudioSearch className="preset-library-search" inputRef={search} label="搜索预设" value={query} onChange={setQuery} onEscape={()=>{setQuery('');setSearching(false);}}/>}
   <div className="preset-page-tools"><span role="status">{term?'搜索结果 · ':''}{cards.length} 项预设</span>{pages>1&&<nav aria-label="预设分页"><IconButton label="上一页预设" disabled={page===0} onClick={()=>changePage(page-1)}><CaretLeft/></IconButton><span>{page+1} / {pages}</span><IconButton label="下一页预设" disabled={page+1>=pages} onClick={()=>changePage(page+1)}><CaretRight/></IconButton></nav>}</div>
   <div className="bounded-preset-grid">{cards.slice(page*perPage,(page+1)*perPage).map(item=><div key={item.key} data-preset-section={item.section}>{item.render()}</div>)}</div>
   {!cards.length&&<div className="preset-library-empty">{term?<>没有匹配的预设<button type="button" onClick={()=>setQuery('')}>清空搜索</button></>:'暂无已保存的预设'}</div>}
 </div>;
}

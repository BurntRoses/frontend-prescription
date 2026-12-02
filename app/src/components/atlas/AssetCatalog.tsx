import {useEffect,useMemo,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {catalogFamilies,catalogTypes,legacySystemType} from './catalog-types';
import {libraries,type RecipeV2} from '../../data/catalog';
import {designsFor} from '../../data/component-designs';
import {visualPresets,visualPresetFor,visualPresetMatches,visualPresetSections} from '../../data/visual-presets';
import {resourceRoute,type StudioRoute} from '../../data/studio';
import {ComponentAtlas} from './ComponentAtlas';
import {CatalogStatus, catalogStatusText} from './CatalogStatus';
import {IconGlyph} from './icons/IconGlyph';
import {iconSources} from './icons/model';
import {useComponentDirectory,useComponentWorkspace} from './ComponentWorkspaceContext';
import {StudioSearch} from '../studio/StudioSearch';
import {VisualPresetLibrary} from '../studio/VisualPresetLibrary';
import {SegmentedControl} from '../studio/SegmentedControl';
import {SelectControl} from '../StudioControls';

type Props={
  route:StudioRoute;
  navigate:(route:StudioRoute)=>void;
  recipe:RecipeV2;
  appliedRecipe:RecipeV2;
  setRecipe:Dispatch<SetStateAction<RecipeV2>>;
};
const iconFamilies=['icons'];
const sourceChoices=libraries.flatMap(library=> {
  return designsFor(catalogFamilies,library.id).length?[{id:library.id,label:library.name}]:[];
});
const iconChoices=iconSources.flatMap(({id,label:style})=>{
  const item=designsFor(iconFamilies,id)[0];
  return item?[{id,label:libraries.find(library=>library.id===id)?.name??id,style,item}]:[];
});

export function AssetCatalog({route,navigate,recipe,appliedRecipe,setRecipe}:Props){
  const workspace=useComponentWorkspace();
  const defaultSource=sourceChoices.find(option=>option.id==='shadcn')??sourceChoices[0];
  const source=sourceChoices.find(option=>option.id===route.tab)??defaultSource;
  const typeGroups=route.tab==='system'&&!catalogTypes.some(group=>group.id==='system')?[...catalogTypes,legacySystemType]:catalogTypes;
  const group=typeGroups.find(option=>option.id===route.tab)??typeGroups.find(option=>option.id==='action')!;
  const collection=useMemo(()=>[group],[group]);
  const icons=route.section==='icons',bySource=route.section==='libraries';
  const icon=iconChoices.find(option=>option.id===route.tab)?.item??iconChoices[0]?.item;
  if(route.section==='visuals')return <VisualCatalog appliedRecipe={appliedRecipe} route={route} navigate={navigate} recipe={recipe} setRecipe={setRecipe}/>;
  if(icons)return <div className="asset-catalog">
    <div className="icon-source-tiles catalog-icon-sources" role="group" aria-label="图标库">{iconChoices.map(({id,label,style,item})=>{
      const previewing=item.id===workspace.activeId;
      const included=recipe.components?.some(component=>component.id===item.id)??false;
      return <button key={id} type="button" className="catalog-state-card" aria-label={'预览 '+label} aria-current={previewing?'true':undefined}
        aria-description={catalogStatusText(included,previewing)} data-included={included} data-previewing={previewing} onClick={event=>{
          navigate(resourceRoute('icons',id));workspace.inspect(item.id,true);workspace.showPreviewPane?.(event.currentTarget);
        }}>
        <strong>{label}</strong><CatalogStatus included={included} previewing={previewing}/>
        <span className="catalog-icon-style">{style}</span>
        <span className="catalog-icon-sample" aria-hidden="true">{['search','bell','bookmark'].map(glyph=><IconGlyph key={glyph} id={glyph} source={id} size={24} active={glyph==='bookmark'}/>)}</span>
      </button>;
    })}</div>
    {icon&&<IconPreviewSource id={icon.id}/>}
  </div>;
  if(bySource)return <div className="asset-catalog">
    <div className="asset-source-select"><SelectControl label="选择组件库" value={source.id} options={sourceChoices} onChange={id=>navigate(resourceRoute('libraries',id))}/></div>
    <ComponentAtlas key={source.id} recipe={recipe} setRecipe={setRecipe} scopeFamilies={catalogFamilies} initialSource={source.id}/>
  </div>;
  const pickType=(id:string)=>navigate(resourceRoute('types',id));
  return <div className="asset-catalog">
    <SegmentedControl className="asset-type-tabs" label="组件类型分类" options={typeGroups} value={group.id} onChange={pickType}/>
    <div className="asset-type-picker"><SelectControl label="组件类型分类" options={typeGroups} value={group.id} onChange={pickType}/></div>
    <ComponentAtlas key={group.id} recipe={recipe} setRecipe={setRecipe} scopeFamilies={group.families} collections={collection} initialCollection={group.id}/>
  </div>;
}

function VisualCatalog({route,navigate,recipe,appliedRecipe,setRecipe}:Props) {
  const [query,setQuery]=useState('');
  const {activeId,variant,inspect,exit}=useComponentWorkspace();
  const linkedPreset=visualPresetFor(route.tab);
  const section=linkedPreset?.section??visualPresetSections.find(option=>option.id===route.tab)?.id;
  const list=useRef<HTMLDivElement>(null);
  const lastLink=useRef<string|undefined>(undefined);
  const entries=useMemo(()=>visualPresets.filter(preset=>(!section||preset.section===section)&&visualPresetMatches(preset,query)),[section,query]);

  useEffect(()=>{
    if(!linkedPreset)lastLink.current=undefined;
    if(linkedPreset&&lastLink.current!==linkedPreset.id){
      const saved=recipe.components?.find(item=>item.id===linkedPreset.componentId&&item.variant===linkedPreset.variant);
      inspect(linkedPreset.componentId,false,linkedPreset.variant,saved?.parameters??linkedPreset.parameters);
      if(activeId===linkedPreset.componentId&&variant===linkedPreset.variant){
        lastLink.current=linkedPreset.id;
        list.current?.querySelector<HTMLElement>('[data-preset-id="'+CSS.escape(linkedPreset.id)+'"]')?.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if(!entries.length) {
      if(activeId)exit();
      return;
    }
    if(entries.some(preset=>preset.componentId===activeId&&preset.variant===variant))return;
    const saved=recipe.components?.find(component=>component.theme==='original'&&entries.some(preset=>preset.componentId===component.id&&preset.variant===component.variant));
    const next=(saved&&entries.find(preset=>preset.componentId===saved.id&&preset.variant===saved.variant))??entries[0];
    inspect(next.componentId,false,next.variant,saved?.parameters??next.parameters);
  },[entries,linkedPreset,activeId,variant,recipe.components,inspect,exit]);

  return <div className="asset-catalog" ref={list}>
    <SegmentedControl label="效果预设分类" options={[{id:'all',label:'全部'},...visualPresetSections]} value={section??'all'} onChange={id=>navigate(resourceRoute('visuals',id==='all'?'':id))}/>
    <StudioSearch label="搜索开源效果" value={query} onChange={setQuery}/>
    {entries.length?<VisualPresetLibrary appliedRecipe={appliedRecipe} entries={entries} recipe={recipe} setRecipe={setRecipe} section={section} onInspect={preset=>inspect(preset.componentId,false,preset.variant,preset.parameters)}/>
      :<p role="status">没有匹配的效果</p>}
  </div>;
}

function IconPreviewSource({id}:{id:string}){
  const {inspect}=useComponentDirectory();
  useEffect(()=>{inspect(id,false);},[id,inspect]);
  return null;
}

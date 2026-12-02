import {Fragment,useEffect,type ReactNode} from 'react';
import type {AtlasItem} from '../../data/atlas';
import type {RecipeV2} from '../../data/catalog';
import {componentPoolKey,componentRole,type ComponentPool} from '../../data/component-pools';
import {componentOptions} from '../../data/component-designs';
import {designName} from '../../data/design-names';
import {usePreviewValue} from '../preview/PreviewState';
import {CompactComparison,usesCompactComparison} from './CompactComparison';
import {ComponentThumbnail} from './ComponentThumbnail';
import {useComponentDirectory} from './ComponentWorkspaceContext';
import {buttonItemId} from './buttons/model';
import {CatalogStatus,catalogStatusText} from './CatalogStatus';
import {componentForPool} from './asset-flow';

type Props={
  pools:ComponentPool[]; recipe:RecipeV2; sourceCatalog:boolean; buttonStyle?:ReactNode;
  onSelect:(item:AtlasItem,pool:ComponentPool,trigger:HTMLButtonElement)=>void;
};

export function ComponentPoolGrid({pools,recipe,sourceCatalog,buttonStyle,onSelect}:Props){
  const workspace=useComponentDirectory();
  const [choices,setChoices]=usePreviewValue<Record<string,string>>('component.poolChoices',{});
  const [variants]=usePreviewValue<Record<string,string>>('component.variants',{});
  useEffect(()=>{
    const active=pools.flatMap(pool=>pool.items).find(item=>item.id===workspace.activeId);
    if(!active)return;
    const key=componentPoolKey(active);
    setChoices(values=>values[key]===active.id?values:{...values,[key]:active.id});
  },[workspace.activeId,pools,setChoices]);
  return <div className="component-pool-grid catalog-page-grid" data-by-source={sourceCatalog}>{pools.map(pool=>{
    if(pool.id===buttonItemId&&buttonStyle)return <Fragment key={pool.id}>{buttonStyle}</Fragment>;
    const {item,saved}=componentForPool(pool,recipe,workspace.activeId,choices[pool.id]);
    if(sourceCatalog&&usesCompactComparison(item))return <CompactComparison key={item.id} items={pool.items} recipe={recipe} inline/>;
    const active=item.id===workspace.activeId;
    const variant=saved?.variant??variants[item.id]??componentOptions(item).defaultVariant;
    const purpose=sourceCatalog?componentRole(item):pool.label;
    const label=/[\u3400-\u9fff]/.test(purpose)?purpose:designName(item);
    return <article className="component-design component-pool-card catalog-state-card" key={pool.id} data-pool={pool.id} data-design-id={item.id} data-family={item.family} data-included={!!saved} data-previewing={active}>
      <div className="component-design-action" data-active={active} aria-hidden="true"><span className="sample-name">{label}</span><CatalogStatus included={!!saved} previewing={active}/></div>
      <div className="component-thumbnail-target"><ComponentThumbnail item={item} variant={variant} state={saved?.state} recipe={recipe} prescription={saved?.theme==='project'} parameters={saved?.parameters} compact sample catalog fitContent={item.family==='button'}/><button type="button" className="component-thumbnail-hit" title={label} aria-label={(sourceCatalog?'预览':'配置')+label} aria-description={catalogStatusText(!!saved,active)} aria-current={active?'true':undefined} onClick={event=>onSelect(item,pool,event.currentTarget)}/></div>
    </article>;
  })}</div>;
}

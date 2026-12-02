import type {AtlasItem} from '../../data/atlas';
import type {ComponentPool} from '../../data/component-pools';
import type {RecipeV2} from '../../data/catalog';
import {componentOptions} from '../../data/component-designs';
import {componentStates} from './component-state';

export type AssetStep='style'|'appearance'|'settings'|'states';
export type AssetFlowState={view:'catalog'|'editor';collection:string;poolId:string;steps:Record<string,AssetStep>};
const stepIds:AssetStep[]=['style','appearance','settings','states'];
export function normalizeAssetFlow(value:unknown):AssetFlowState{
 const state=value&&typeof value==='object'?value as Partial<AssetFlowState>:{};
 const steps=state.steps&&typeof state.steps==='object'?Object.fromEntries(Object.entries(state.steps).filter(([,step])=>stepIds.includes(step))):{};
 return {view:state.view==='editor'?'editor':'catalog',collection:typeof state.collection==='string'?state.collection:'',poolId:typeof state.poolId==='string'?state.poolId:'',steps};
}
/** A purpose opens the implementation already in the prescription, including after reload or undo. */
export function componentForPool(pool:ComponentPool,recipe:RecipeV2,activeId:string|null,rememberedId?:string){
 const saved=recipe.components?.find(component=>pool.items.some(item=>item.id===component.id));
 const item=pool.items.find(item=>item.id===saved?.id)??pool.items.find(item=>item.id===activeId)
  ??pool.items.find(item=>item.id===rememberedId)??pool.items[0];
 return {item,saved};
}
export function assetSettingsKind(item:AtlasItem){
 if(item.family==='table'&&['mantine','antd','mui'].includes(item.source))return 'table';
 if(item.family==='chart'&&item.source==='recharts')return 'chart';
 return null;
}
/** Include only decisions actually supported by the selected implementation. */
export function assetFlowSteps(pool:ComponentPool,item:AtlasItem):{id:AssetStep;label:string}[]{
 const capabilities=componentOptions(item),settings=assetSettingsKind(item);
 return [...(pool.items.length>1?[{id:'style' as const,label:'风格'}]:[]),...(capabilities.variants?[{id:'appearance' as const,label:'外观'}]:[]),...(settings?[{id:'settings' as const,label:settings==='table'?'布局':'图形'}]:[]),...(componentStates(item).length>1||capabilities.themable?[{id:'states' as const,label:componentStates(item).length>1?'状态':'基准'}]:[])];
}
export function activeAssetStep(steps:readonly {id:AssetStep}[],preferred:AssetStep|undefined){return steps.find(step=>step.id===preferred)?.id??steps[0]?.id;}

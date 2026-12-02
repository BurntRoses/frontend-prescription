import {componentOptions} from '../../data/component-designs';
import {glassEnvironment} from '../../data/glass-settings';
import {specimenAdapter} from '../../data/specimen-adapters';
import type {AtlasItem} from '../../data/atlas';
import type {RecipeV2} from '../../data/catalog';
import type {ComponentSelection} from './ComponentWorkspaceContext';
import type {ComponentDraft} from './component-draft';
import {resolveButtonParameters,workbenchButtonParameters} from './buttons/project';
import {buttonItemId} from './buttons/model';
import {iconSource,readIconDraft} from './icons/model';

export type ComponentDraftStore=Record<string,ComponentDraft>;
export type ComponentStateInput={variant?:string;variants?:Record<string,string>;settings?:ComponentDraftStore;selection?:ComponentSelection;preferRecipe?:boolean};
export function componentRuntimeParameters(recipe:RecipeV2,item:AtlasItem,current:ComponentDraft){
 const kind=specimenAdapter(item)?.id;
 return current.parameters.buttonSystem?resolveButtonParameters(recipe,current.parameters):kind==='glass'?{...current.parameters,...glassEnvironment(recipe)}:kind==='icons'?{weight:readIconDraft(iconSource(item.source)).weight,...current.parameters}:current.parameters;
}
/** The editor, drawer and stage resolve the same draft without replacing demo state. */
export function resolveComponentState(recipe:RecipeV2,item:AtlasItem,input:ComponentStateInput={}){
 const capabilities=componentOptions(item),saved=recipe.components?.find(value=>value.id===item.id);
 const selection=input.selection?.id===item.id?input.selection:undefined;
 const requestedVariant=input.variant??(input.preferRecipe?saved?.variant:undefined)??input.variants?.[item.id]??saved?.variant??capabilities.defaultVariant;
 const variant=capabilities.variants&&!capabilities.variantOptions.some(option=>option.id===requestedVariant)?capabilities.defaultVariant:requestedVariant;
 const settingKey=item.id+':'+variant,stored=input.settings?.[settingKey];
 const savedVariant=saved&&(saved.variant===variant||saved.variant===requestedVariant)?saved:undefined;
 const inspected=selection?.variant===variant?selection:undefined;
 const initial:ComponentDraft={state:saved?.state??'default',variant,prescription:capabilities.themable&&(saved?saved.theme==='project':true),reset:0,parameters:savedVariant?.parameters??{}};
 const example:ComponentDraft|undefined=inspected?{state:'default',variant,prescription:false,reset:stored?.reset??0,parameters:{...inspected.parameters},selectionToken:inspected.token}:undefined;
 let current:ComponentDraft;
 if(input.preferRecipe){
  // The live UI reads applied values afresh on edits, undo and import. Only presentation state is cached.
  const design=item.id===buttonItemId&&inspected?.parameters.buttonSystem
   ? {...initial,state:'default',prescription:true,parameters:workbenchButtonParameters(recipe)}
   : savedVariant?initial:example??initial;
  current={...design,reset:stored?.reset??0,controlsOpen:stored?.controlsOpen};
 }else{
  // Explicit historical browsing can deliberately supply a draft or a newly inspected example.
  current=example&&stored?.selectionToken!==example.selectionToken?example:stored??initial;
 }
 const runtimeParameters=componentRuntimeParameters(recipe,item,current);
 const unchanged=!!saved&&saved.state===current.state&&saved.variant===current.variant&&(saved.theme??'original')===(current.prescription?'project':'original')&&JSON.stringify(saved.parameters??{})===JSON.stringify(runtimeParameters);
 return {capabilities,saved,variant,settingKey,current,runtimeParameters,unchanged,kind:specimenAdapter(item)?.id??''};
}
export function componentStates(item:AtlasItem){
 const capabilities=componentOptions(item);
 return [{id:'default',label:'默认'},...(capabilities.disabled?[{id:'disabled',label:'禁用'}]:[]),...(capabilities.error?[{id:'error',label:'错误'}]:[])];
}

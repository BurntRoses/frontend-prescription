import {type Dispatch,type SetStateAction} from 'react';
import {usePreviewValue} from '../preview/PreviewState';
import {useComponentWorkspace} from './ComponentWorkspaceContext';
import {saveComponent} from '../../data/component-designs';
import type {AtlasItem} from '../../data/atlas';
import type {RecipeV2} from '../../data/catalog';
import type {ComponentDraft} from './component-draft';
import {componentRuntimeParameters,resolveComponentState,type ComponentDraftStore} from './component-state';

export function useComponentDraft(recipe:RecipeV2,setRecipe:Dispatch<SetStateAction<RecipeV2>>,item:AtlasItem|undefined,effectTrial=false){
 const workspace=useComponentWorkspace();
 const [settings,setSettings]=usePreviewValue<ComponentDraftStore>('component.settings',{});
 const [variants,setVariants]=usePreviewValue<Record<string,string>>('component.variants',{});
 if(!item)return null;
 const focused=workspace.activeId===item.id;
 const selection=focused?workspace.selection:undefined;
 const saved=recipe.components?.find(component=>component.id===item.id);
 const variant=selection?.variant??(focused&&!saved?workspace.variant:undefined);
 const model=resolveComponentState(recipe,item,{variant,selection,settings,preferRecipe:true});
 const {current,settingKey}=model;
 const persist=(target:AtlasItem,draft:ComponentDraft)=>setRecipe(value=>saveComponent(value,target,draft.variant,draft.state,draft.prescription?'project':'original',componentRuntimeParameters(value,target,draft)));
 const change=(patch:Partial<ComponentDraft>)=>{
  const next={...current,...patch};
  if(!effectTrial)setSettings(values=>({...values,[settingKey]:next}));
  if(patch.parameters!==undefined||patch.variant!==undefined||patch.state!==undefined||patch.prescription!==undefined)persist(item,next);
 };
 const selectVariant=(variant:string)=>{
  const next=resolveComponentState(recipe,item,{variant,settings,preferRecipe:true}).current;
  setVariants(values=>({...values,[item.id]:variant}));
  persist(item,next);
  workspace.inspect(item.id,false,variant);
 };
 const selectAlternative=(target:AtlasItem)=>{
  const next=resolveComponentState(recipe,target,{settings,preferRecipe:true}).current;
  persist(target,next);workspace.inspect(target.id,false,next.variant);
 };
 const setIncluded=(include:boolean)=>{
  if(include){persist(item,current);return;}
  setRecipe(value=>({...value,systemPresetId:item.id==='rdev-glass/refraction-engine'?undefined:value.systemPresetId,components:value.components?.filter(component=>component.id!==item.id)}));
 };
 return {...model,settings,variants,change,selectVariant,selectAlternative,setIncluded};
}

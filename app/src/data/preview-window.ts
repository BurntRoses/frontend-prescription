import {normalizeResourcePlan,type ResourcePlan} from './resource-plan-state';
import type {RecipeV2} from './catalog';
import type {FoundationDraft} from '../components/foundations/FoundationWorkspace';
import type {ComponentSelection} from '../components/atlas/ComponentWorkspaceContext';
import type {PreviewState} from './preview-state';
export type PreviewKind='system'|'project'|'foundations'|'appearance'|'copy'|'component'|'effect'|'applied-effect';
export type PreviewSnapshot={recipe:RecipeV2;kind:PreviewKind;section:string;appearance:'light'|'dark';copyVersion:'draft'|'original';component:{id:string|null;variant?:string;selection?:ComponentSelection};foundation:FoundationDraft;state:PreviewState};
type SetDelta={add:string[];remove:string[]};
type PlanDelta={reset?:boolean;pattern?:{id:string|undefined};frameworks:SetDelta;omitted:SetDelta;branches:SetDelta;decisions:Record<string,string|undefined>};
type RecordValue=Record<string,unknown>;
type Edit={path:string[];value:unknown};
type Component=NonNullable<RecipeV2['components']>[number];
type ComponentDelta={removed:string[];added:Component[];changed:{id:string;edits:Edit[]}[]};
export type RecipeDelta={edits:Edit[];plan?:PlanDelta;components?:ComponentDelta;website?:{presetId:string;edits:Edit[]};sources?:SetDelta;referenceIds?:SetDelta;overrides?:SetDelta};
const object=(value:unknown):value is RecordValue=>!!value&&typeof value==='object'&&!Array.isArray(value);
const owns=(record:RecordValue|undefined,key:string)=>!!record&&Object.hasOwn(record,key);
const keys=(a?:RecordValue,b?:RecordValue)=>new Set([...Object.keys(a??{}),...Object.keys(b??{})]);
const safeKey=(key:string)=>!['__proto__','constructor','prototype'].includes(key);
const equal=(a:unknown,b:unknown):boolean=>Object.is(a,b)||(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((item,index)=>equal(item,b[index])))||(object(a)&&object(b)&&[...keys(a,b)].every(key=>equal(a[key],b[key])));
const setDelta=(a:string[],b:string[]):SetDelta|undefined=>{
 const old=new Set(a),next=new Set(b),add=[...next].filter(id=>!old.has(id)),remove=[...old].filter(id=>!next.has(id));
 return add.length||remove.length?{add,remove}:undefined;
};
const mergeSet=(values:string[],patch:SetDelta)=>{
 const removed=new Set(patch.remove);return [...new Set([...values.filter(id=>!removed.has(id)),...patch.add])];
};

/** Plain objects merge by field; lists remain atomic. */
function collectEdits(edits:Edit[],path:string[],before:unknown,after:unknown){
 if(Object.is(before,after))return;
 if(object(after)&&(before===undefined||object(before))){
  const old=object(before)?before:undefined;
  for(const key of keys(old,after))if(safeKey(key))collectEdits(edits,[...path,key],old?.[key],owns(after,key)?after[key]:undefined);
 }else if(!equal(before,after))edits.push({path,value:after});
}
type EditNode={children:Map<string,EditNode>;edit?:Edit};
function patchRecord<T extends object>(record:T,edits:Edit[]):T{
 if(!edits.length)return record;
 const tree:EditNode={children:new Map()};
 for(const edit of edits){
  if(!edit.path.length||!edit.path.every(safeKey))continue;
  let node=tree;
  for(const key of edit.path){
   let child=node.children.get(key);if(!child){child={children:new Map()};node.children.set(key,child);}node=child;
  }
  node.edit=edit;
 }
 const merge=(root:RecordValue,branch:EditNode)=>{
  const next={...root};
  for(const [key,node]of branch.children){
   if(node.edit){if(node.edit.value===undefined)delete next[key];else next[key]=node.edit.value;}
   else next[key]=merge(object(root[key])?root[key]:{},node);
  }
  return next;
 };
 return merge(record as RecordValue,tree) as T;
}
export function recipeDelta(before:RecipeV2,after:RecipeV2):RecipeDelta{
 const {components:old=[],sources:oldSources,referenceIds:oldReferences,overrides:oldOverrides,resourcePlan:oldPlan,website:oldSite,...a}=before;
 const {components:next=[],sources,referenceIds,overrides,resourcePlan,website:newSite,...b}=after;
 const edits:Edit[]=[];collectEdits(edits,[],a,b);
 let website:RecipeDelta['website'];
 if(oldSite&&newSite&&oldSite.presetId===newSite.presetId){
  const changes:Edit[]=[];collectEdits(changes,[],oldSite,newSite);
  if(changes.length)website={presetId:newSite.presetId,edits:changes};
 }else if(!equal(oldSite,newSite))edits.push({path:['website'],value:newSite});
 let components:ComponentDelta|undefined;
 if(old!==next){
  const previous=new Map(old.map(item=>[item.id,item])),selected=new Set(next.map(item=>item.id));
  const removed=old.filter(item=>!selected.has(item.id)).map(item=>item.id),added:Component[]=[],changed:ComponentDelta['changed']=[];
  for(const item of next){
   const original=previous.get(item.id);if(!original){added.push(item);continue;}
   const patch:Edit[]=[];collectEdits(patch,[],original,item);
   if(patch.length)changed.push({id:item.id,edits:patch});
  }
  if(removed.length||added.length||changed.length)components={removed,added,changed};
 }
 let plan:PlanDelta|undefined;
 if(!equal(oldPlan,resourcePlan)){
  const a=normalizeResourcePlan(oldPlan),b=normalizeResourcePlan(resourcePlan);
  const diff=(a:string[],b:string[])=>setDelta(a,b)??{add:[],remove:[]};
  plan={reset:!resourcePlan,...(a.patternId!==b.patternId?{pattern:{id:b.patternId}}:{}),frameworks:diff(a.frameworks,b.frameworks),omitted:diff(a.omitted,b.omitted),branches:diff(a.branches,b.branches),decisions:Object.fromEntries([...keys(a.decisions,b.decisions)].filter(key=>a.decisions[key]!==b.decisions[key]).map(key=>[key,b.decisions[key]]))};
 }
 return {edits,components,website,sources:setDelta(oldSources,sources),referenceIds:setDelta(oldReferences??oldSources,referenceIds??sources),overrides:setDelta(oldOverrides??[],overrides??[]),plan};
}
export const hasRecipeDelta=({edits,components,website,sources,referenceIds,overrides,plan}:RecipeDelta)=>!!(edits.length||components||website||sources||referenceIds||overrides||plan);
export function applyRecipeDelta(recipe:RecipeV2,delta:RecipeDelta):RecipeV2{
 if(!hasRecipeDelta(delta))return recipe;
 const next={...patchRecord(recipe,delta.edits)};
 if(delta.website&&next.website?.presetId===delta.website.presetId)next.website=patchRecord(next.website,delta.website.edits);
 if(delta.components){
  const {removed,added,changed}=delta.components;
  const deletions=new Set(removed),additions=new Map(added.map(item=>[item.id,item])),changes=new Map(changed.map(item=>[item.id,item.edits]));
  next.components=(next.components??[]).filter(item=>!deletions.has(item.id)).map(item=>{
   const added=additions.get(item.id);additions.delete(item.id);
   return added??patchRecord(item,changes.get(item.id)??[]);
  });
  next.components.push(...additions.values());
 }
 if(delta.referenceIds)next.referenceIds=mergeSet(next.referenceIds??next.sources,delta.referenceIds);
 if(delta.sources)next.sources=mergeSet(next.sources,delta.sources);
 if(delta.overrides)next.overrides=mergeSet(next.overrides??[],delta.overrides);
 if(delta.plan){
  if(delta.plan.reset)next.resourcePlan=undefined;
  else{
   const current=normalizeResourcePlan(next.resourcePlan),change=delta.plan;
   const plan:ResourcePlan={...current,patternId:change.pattern?change.pattern.id:current.patternId,frameworks:mergeSet(current.frameworks,change.frameworks),omitted:mergeSet(current.omitted,change.omitted),branches:mergeSet(current.branches,change.branches),decisions:{...current.decisions}};
   for(const [key,value]of Object.entries(change.decisions))if(value===undefined)delete plan.decisions[key];else plan.decisions[key]=value;
   next.resourcePlan=normalizeResourcePlan(plan);
  }
 }
 return next;
}
export type PreviewAction=
 |{type:'recipe';delta:RecipeDelta;editId:number}|{type:'state';key:string;value:unknown}
 |{type:'inspect';id:string;variant?:string;parameters?:Record<string,string|number|boolean>}
 |{type:'variant';variant:string}|{type:'exit'}
 |{type:'foundation';action:'topic'|'scene';value:string}|{type:'foundation';action:'guides'|'follow'};
export const previewProtocol='frontend-prescription-preview/v2';
export const previewOrigin=()=>location.protocol==='file:'?'*':location.origin;
// Chromium serializes a file document's message origin as "null", while location.origin can be "file://".
export const acceptsPreviewOrigin=(origin:string)=>location.protocol==='file:'?origin==='null':origin===location.origin;

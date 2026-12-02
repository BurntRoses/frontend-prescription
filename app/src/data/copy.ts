import {scenes,type RecipeV2} from './catalog';
import type {Scene} from './scenarios';
import {copyExamples,copyTones,copyToneId,copyReferences,copyWritingRules,type CopyText,type CopyToneId,type CopyExample} from './copy-library';
export {copyExamples,copyTones,copyToneId,copyReferences};
export const copyFields=[{key:'title',label:'标题'},{key:'value',label:'正文'},{key:'cta',label:'主按钮'},{key:'empty',label:'暂无内容'},{key:'error',label:'填写错误'},{key:'success',label:'操作完成'},{key:'loading',label:'处理中'},{key:'undo',label:'恢复按钮'},{key:'restored',label:'恢复完成'}] as const;
export const copyDraftKey=(recipe:RecipeV2)=>`${recipe.content.copySetId==='default'?'copy-project':recipe.content.copySetId}:${copyToneId(recipe.content.toneId)}`;
export function selectCopy(recipe:RecipeV2,patch:{toneId?:string;copySetId?:string}):RecipeV2{
 const drafts={...recipe.content.drafts,[copyDraftKey(recipe)]:{...recipe.content.overrides}};
 const next={...recipe,content:{...recipe.content,...patch,toneId:copyToneId(patch.toneId??recipe.content.toneId),drafts,overrides:undefined}};
 return {...next,content:{...next.content,overrides:drafts[copyDraftKey(next)]}};
}
export function sceneCopy(scene:Scene,recipe:RecipeV2):CopyText{
 const tone=copyToneId(recipe.content.toneId);
 const title=scene.mode==='story'||tone==='editorial'||tone==='campaign'?scene.headline:scene.name;
 // Scene tasks are authored with their real audience and operation. Do not make slogans by joining item names.
 return {title,value:scene.task+'。',cta:scene.interaction,empty:'暂无'+scene.name+'记录',error:'请输入'+scene.fields[0],success:'草稿已保存',loading:'正在保存',undo:'恢复草稿',restored:'草稿已恢复',...(recipe.content.copySetId===scene.id?recipe.content.overrides:{})};
}
export function copyContext(recipe:RecipeV2):CopyExample{
 const scene=scenes.find(s=>s.id===recipe.content.copySetId);
 if(scene)return {id:scene.id,label:scene.name,brand:scene.family,entity:'草稿',facts:[scene.task,scene.result],fields:[{id:'name',label:scene.fields[0],required:true}],base:sceneCopy(scene,{...recipe,content:{...recipe.content,overrides:undefined}}),voices:Object.fromEntries(copyTones.map(t=>[t.id,{title:scene.headline,value:scene.task+'。'}])) as CopyExample['voices']};
 return copyExamples.find(s=>s.id===recipe.content.copySetId)??copyExamples[0];
}
export function copySample(recipe:RecipeV2):CopyText{
 const context=copyContext(recipe),scene=scenes.find(s=>s.id===context.id);
 const base=scene?sceneCopy(scene,{...recipe,content:{...recipe.content,overrides:undefined}}):{...context.base,...context.voices[copyToneId(recipe.content.toneId)]};
 return {...base,...recipe.content.overrides};
}
export function copyForTone(recipe:RecipeV2,tone:CopyToneId){return copySample({...recipe,content:{...recipe.content,toneId:tone,overrides:undefined}});}
export function createCopyPrescription(recipe:RecipeV2,copy=copySample(recipe)){
 const example=copyContext(recipe),tone=copyTones.find(t=>t.id===copyToneId(recipe.content.toneId))!,original=copyForTone(recipe,tone.id);
 const overrides=Object.fromEntries(copyFields.filter(field=>copy[field.key]!==original[field.key]).map(field=>[field.key,copy[field.key]]));
 return {schema:'frontend-copy/v2',writingRules:copyWritingRules,tone:{id:tone.id,name:tone.label,rules:tone.principles,avoid:tone.avoid},context:{id:example.id,name:example.label,facts:example.facts,fields:example.fields},copy,overrides,references:copyReferences,authorship:'本项目重写；官网用于结构与措辞研究。'};
}
export const createCopyText=(copy:CopyText)=>copyFields.map(field=>field.label+'\n'+copy[field.key]).join('\n\n');

export function createCopyDocument(recipe:RecipeV2){const prescription=createCopyPrescription(recipe);return ['# 文案',`场景：${prescription.context.name}\n语气：${prescription.tone.name}`,'## 写作规则',prescription.writingRules.map(rule=>'- '+rule).join('\n'),'## 语气规则',prescription.tone.rules.map(rule=>'- '+rule).join('\n'),'## 场景示例',createCopyText(prescription.copy),'## 场景事实',prescription.context.facts.map(fact=>'- '+fact).join('\n'),'## 参考',prescription.references.map(reference=>`- [${reference.name}](${reference.url})：${reference.adopted}`).join('\n'),prescription.authorship].join('\n\n');}

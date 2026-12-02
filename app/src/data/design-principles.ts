import type {RecipeV2} from './catalog';
import sources from '../vendor/design-guides/sources.json';

type Value=string|number|boolean|undefined;
export type DesignPrinciple={id:string;title:string;problem:string;rule:string;patch:Record<string,Value>;references:{source:string;path:string;section:string}[]};
const slop=(section:string)=>({source:'anti-slop',path:'skills/antislop-ui/SKILL.md',section});
const huashu=(section:string)=>({source:'huashu-design',path:'references/typography.md',section});
export const designPrinciples:DesignPrinciple[]=[
 {id:'hierarchy',title:'文字层级',problem:'标题、标签与正文缺少主次。',rule:'按内容职责设定字阶；功能页保留紧凑层级，宣传页单独设置展示标题。',patch:{'foundations.typeScale':'major'},references:[huashu('1. 字号音阶'),slop('Generic AI Typography')]},
 {id:'proximity',title:'内容分组',problem:'字段、操作与章节间距相同，分组不清。',rule:'组内间距小于组间间距，章节留白最大；同级内容共用间距令牌。',patch:{'foundations.spacingSystem':'carbon','visual.density':'balanced'},references:[{source:'huashu-design',path:'references/critique-guide.md',section:'4. 间距不统一'}]},
 {id:'boundaries',title:'组件边界',problem:'容器与控件重复描边，选中后增加外框。',rule:'边界由组件自身绘制；分组使用留白或底色，选中使用表面、文字或图标。',patch:{'foundations.boundary':'space','foundations.focusStyle':'surface'},references:[slop('Bento Grid'),{source:'huashu-design',path:'references/critique-guide.md',section:'3. 细节执行'}]},
 {id:'primary-action',title:'主要操作',problem:'多个按钮同时使用强调色，主要操作不突出。',rule:'每个任务区保留一个主要操作，次要操作降低强调，危险操作独立放置。',patch:{'foundations.actionHierarchy':'single'},references:[{source:'huashu-design',path:'references/critique-guide.md',section:'4. 功能性'}]},
 {id:'reading',title:'中文阅读',problem:'正文行距过紧，行长与字号不匹配。',rule:'中文正文按行长设置行高，阅读栏独立限宽，字号随内容职责变化。',patch:{'foundations.textScript':'cjk','foundations.lineHeight':'standard','foundations.lineLength':'standard'},references:[huashu('2. 行长与行高')]},
 {id:'materials',title:'材质分层',problem:'背景、卡片与按钮同时模糊，内容层级不清。',rule:'内容层保持清楚，玻璃用于悬浮操作层；阴影表达高度，发光表达真实状态。',patch:{'foundations.materialLayers':'foreground','foundations.boundary':'space'},references:[slop('Excessive Glassmorphism'),slop('Overly Soft Shadows')]},
 {id:'copy',title:'文案表达',problem:'标题、正文与按钮重复口号，缺少具体内容。',rule:'标题交代主题，正文补充事实，按钮写动作；删除重复解释、假口语与防御性表述。',patch:{'content.toneId':'direct'},references:[{source:'anti-slop',path:'skills/antislop-copywriting/SKILL.md',section:'Empty AI Vocabulary'}]},
 {id:'feedback',title:'操作反馈',problem:'操作缺少进度和结果反馈，容易重复提交。',rule:'保存、复制和导出在原按钮中显示处理中与完成状态；失败时提供重试。',patch:{'foundations.status':'full'},references:[{source:'anti-slop',path:'skills/antislop-human/SKILL.md',section:'Missing UI States'}]},
 {id:'touch',title:'触控热区',problem:'图标热区过小，部分操作依赖悬停。',rule:'触屏热区至少44 CSS像素，操作直接可见；桌面按键鼠设计悬停和焦点。',patch:{'foundations.controlSize':'auto'},references:[{source:'anti-slop',path:'skills/antislop-human/SKILL.md',section:'Mouse-Only Patterns'},{source:'huashu-design',path:'references/modules/web.md',section:'硬规则'}]},
 {id:'motion',title:'状态动效',problem:'持续跳动和整页入场干扰阅读。',rule:'状态变化触发动效，转场可打断；系统减少动态时保留即时结果。',patch:{'motion.profile':'precise'},references:[slop('Endless Pulses and Loops'),{source:'huashu-design',path:'references/modules/web.md',section:'硬规则'}]},
];
export const principleSources=sources;
/** Application renderers implement these rules; archived sites retain their original runtime. */
export function principleImplementation(recipe:RecipeV2,id:string):'specification'|'native'|'adapter'{
 return recipe.website||recipe.artDirection?'specification':['copy','feedback'].includes(id)?'native':'adapter';
}
export function designPrincipleLabel(recipe:RecipeV2,id:string){
 const state=designPrincipleState(recipe,id);
 if(state==='off')return '应用';
 if(principleImplementation(recipe,id)==='specification')return '已选规范';
 return state==='modified'?'已自定义':'已应用';
}
function read(recipe:RecipeV2,path:string):Value{const [group,key]=path.split('.');return (recipe[group as keyof RecipeV2] as unknown as Record<string,Value>)[key];}
function write(recipe:RecipeV2,path:string,value:Value){const [group,key]=path.split('.');const fields={...(recipe[group as keyof RecipeV2] as Record<string,unknown>)};if(value===undefined)delete fields[key];else fields[key]=value;return {...recipe,[group]:fields};}
export function designPrincipleState(recipe:RecipeV2,id:string):'off'|'applied'|'modified'{
 const rule=designPrinciples.find(item=>item.id===id);
 if(!rule||!recipe.principles?.[id]?.enabled)return 'off';
 return Object.entries(rule.patch).every(([path,value])=>read(recipe,path)===value)?'applied':'modified';
}
export function setDesignPrinciple(recipe:RecipeV2,id:string,enabled:boolean,origin:'user'|'preset'='user'):RecipeV2{
 const rule=designPrinciples.find(item=>item.id===id);if(!rule)return recipe;
 const current=recipe.principles?.[id];if(!!current?.enabled===enabled)return recipe;
 let next=recipe;const before:Record<string,Value|null>={};
 for(const [path,value]of Object.entries(rule.patch)){
  const owners=designPrinciples.filter(other=>other.id!==id&&recipe.principles?.[other.id]?.enabled&&path in other.patch);
  if(enabled){
   before[path]=(owners.length?recipe.principles?.[owners[0].id]?.before?.[path]:read(recipe,path))??null;
   next=write(next,path,value);
  }else if(read(recipe,path)===value){
   next=write(next,path,owners.length?owners.at(-1)!.patch[path]:current?.before?.[path]??undefined);
  }
 }
 return {...next,principles:{...recipe.principles,[id]:{enabled,origin,...(enabled?{before}:{})}},sources:[...new Set([...recipe.sources,...(enabled?rule.references.map(ref=>ref.source):[])])]};
}
/** Parameters still matching the applied rule opt into the template's existing token adapters. */
export function principleParameterPaths(recipe:RecipeV2){return designPrinciples.filter(rule=>recipe.principles?.[rule.id]?.enabled).flatMap(rule=>Object.entries(rule.patch).filter(([path,value])=>read(recipe,path)===value).map(([path])=>path));}
export function selectedDesignPrinciples(recipe:RecipeV2){return designPrinciples.filter(rule=>recipe.principles?.[rule.id]?.enabled).map(({patch,...rule})=>({...rule,state:principleImplementation(recipe,rule.id)==='specification'?'specified':designPrincipleState(recipe,rule.id),implementation:principleImplementation(recipe,rule.id),parameters:Object.fromEntries(Object.keys(patch).map(path=>[path,read(recipe,path)??null])),recommended:patch}));}
export function principlesDocument(recipe:RecipeV2){const selected=selectedDesignPrinciples(recipe);return ['# 已选设计原则','',...selected.flatMap(rule=>['## '+rule.title,'',rule.rule,'','采用位置：'+(rule.implementation==='specification'?'规范样本与导出处方':rule.implementation==='native'?'模板原有交互':'模板参数适配')+'。','']),...principleSources.map(source=>source.id+' · '+source.license+' · '+source.repository+'/tree/'+source.commit)].join('\n');}

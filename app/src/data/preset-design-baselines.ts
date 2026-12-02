import type {RecipeV2} from './catalog';
import {designPrinciples,setDesignPrinciple} from './design-principles';
export type PresetDesignBaseline={id:string;name:string;principles:string[];layout:string;type:string;input:string;motion:string};
const profiles:Record<string,PresetDesignBaseline>={
 tool:{id:'tool',name:'任务型界面',principles:['hierarchy','proximity','boundaries','primary-action','feedback','touch','motion'],layout:'筛选靠近结果，行操作归属具体记录；表格保留横向阅读和列对齐。',type:'紧凑字阶、等宽数字与清楚的字段标签。',input:'桌面提供悬停、批量选择与键盘；触屏直接显示操作并扩大热区。',motion:'操作后局部更新，保留列表位置。'},
 form:{id:'form',name:'填写与确认',principles:['proximity','boundaries','primary-action','reading','feedback','touch','motion'],layout:'标签跟随字段，错误就地显示，主要操作位于当前步骤末尾。',type:'正文与字段清楚可读，帮助信息按需出现。',input:'触屏输入至少16px；控件热区独立于图标，中文组合输入保留。',motion:'校验不移动整页，步骤切换保留已填内容。'},
 editorial:{id:'editorial',name:'内容阅读',principles:['proximity','reading','copy','touch','motion'],layout:'封面、索引和正文分别组织，阅读栏独立限宽。',type:'中文行长与行高联动，标题和元信息分层。',input:'收藏和翻页直接可点；键盘按阅读顺序操作。',motion:'阅读保持稳定，展开与收藏提供短时反馈。'},
 product:{id:'product',name:'产品展示',principles:['primary-action','reading','copy','feedback','touch','motion'],layout:'首屏展示产品本身，各章节按任务组织，避免连续同构卡片。',type:'展示标题与功能正文使用各自尺度，窄屏自然重排。',input:'手机导航、功能切换和方案操作直接可达。',motion:'叙事有章节节奏，功能操作保留即时反馈。'},
};
const assignments:Record<string,string>={'upstream-tasks':'tool','upstream-dashboard':'tool','mantine-team':'tool','mantine-contact':'form','material-signin':'form','material-checkout':'form','material-editorial':'editorial','material-marketing':'product'};
export function presetDesignBaseline(id:string){return profiles[assignments[id]??'tool'];}
/** New defaults respect disabled principles and existing manual parameter choices. */
export function adoptPresetDesignBaseline(recipe:RecipeV2,id:string):RecipeV2{
 let next=recipe;
 const recommended=presetDesignBaseline(id).principles;
 for(const [principle,selection]of Object.entries(recipe.principles??{}))if(selection.origin==='preset'&&selection.enabled&&!recommended.includes(principle))next=setDesignPrinciple(next,principle,false,'preset');
 for(const principle of recommended){
  if(next.principles?.[principle]!==undefined&&next.principles[principle].origin!=='preset')continue;
  const before=next;
  next=setDesignPrinciple(next,principle,true,'preset');
  const rule=designPrinciples.find(item=>item.id===principle)!;
  for(const path of Object.keys(rule.patch))if(recipe.overrides?.includes(path)||recipe.designLanguage?.locks?.includes(path)){
   const [group,key]=path.split('.');const fields=before[group as keyof RecipeV2] as unknown as Record<string,unknown>;
   next={...next,[group]:{...(next[group as keyof RecipeV2] as object),[key]:fields[key]}};
  }
 }
 return next;
}

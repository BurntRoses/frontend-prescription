import {atlasItemFor} from './atlas';
import {componentOptions,saveComponent} from './component-designs';
import {applyStyleRecipe} from './recipe';
import {styleEntries} from './registry';
import type {RecipeV2} from './catalog';

/** Local resource bundles: one visual base, complementary capabilities, no duplicated skin. */
export const combinationPresets=[
 {id:'team-toolkit',name:'协作工具集',baseId:'upstream-tasks',components:[{id:'codemirror/editorview',role:'代码与配置编辑'},{id:'phosphor/regular',role:'统一语义图标'}],rules:['任务页面沿用 shadcn 与 TanStack 的原始结构。','编辑器补充配置编辑，图标映射项目令牌。','保持浅色中性表面、紧凑行距和即时操作反馈。']},
 {id:'editorial-toolkit',name:'编辑出版集',baseId:'material-editorial',components:[{id:'tiptap/editor-content',role:'文章编辑'},{id:'paper-shaders/paper-texture',role:'可选纸面肌理'}],rules:['期刊页面沿用 Material 的阅读和分类结构。','正文使用 Tiptap 编辑，纸面肌理只作内容外的可选表面。','正文保持自然高度，纹理不降低文字对比。']},
 {id:'product-toolkit',name:'产品叙事集',baseId:'material-marketing',components:[{id:'motion/scroll-animation',role:'分段滚动叙事'},{id:'paper-shaders/god-rays',role:'可选光场背景'}],rules:['宣传页沿用 Material 的产品、功能、定价与行动结构。','Motion 负责章节转场，Paper 负责独立光场层。','产品内容保持可读；非线性动态可中断并响应减少动态。']},
] as const;

export function applyCombinationPreset(recipe:RecipeV2,id:string,preserve=true):RecipeV2 {
 const preset=combinationPresets.find(item=>item.id===id);if(!preset)return recipe;
 const base=styleEntries.find(item=>item.id===preset.baseId)!;
 let result=applyStyleRecipe(preserve?recipe:{...recipe,overrides:[]},base);
 for(const resource of preset.components){
  const item=atlasItemFor(resource.id);if(!item)throw new Error('组合资源缺失：'+resource.id);
  result=saveComponent(result,item,componentOptions(item).defaultVariant,'default','project');
 }
 return {...result,compositionId:preset.id};
}

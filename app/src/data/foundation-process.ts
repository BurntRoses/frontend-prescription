import type {RecipeV2} from './catalog';

export const foundationPasses=[
 {id:'alignment',label:'网格对齐',rule:'标题、正文、字段与操作共用列轨和基线，主辅内容按任务分区。'},
 {id:'spacing',label:'间距层级',rule:'组内、组间与章节采用递增间距，内容与操作向内收缩。'},
 {id:'typography',label:'文字层级',rule:'标题、分组、正文与标签形成字阶，行长与行高适应阅读。'},
 {id:'contrast',label:'色彩对比',rule:'背景、内容、强调与状态各有颜色角色，文字保持清晰对比。'},
 {id:'controls',label:'控件尺度',rule:'按钮、字段、页签与图标共用尺寸层级，视觉轮廓与点击区分别定义。'},
 {id:'feedback',label:'操作反馈',rule:'悬停、按下、选中与结果分别表达，反馈留在原操作内。'},
] as const;
export type FoundationPass=typeof foundationPasses[number]['id'];
export const foundationPassIds=foundationPasses.map(pass=>pass.id);
export function normalizeFoundationPasses(value:unknown):FoundationPass[]{
 return foundationPassIds.filter(id=>Array.isArray(value)&&value.includes(id));
}
/** Later design layers add their own foundations without changing the saved starting choices. */
export function foundationPassesForStage(recipe:RecipeV2,stage:string):FoundationPass[]{
 const selected=normalizeFoundationPasses(recipe.designBrief?.foundationRules);
 const count=({intent:0,structure:2,visual:4,components:5,interaction:6,effects:6,voice:6,complete:6} as Record<string,number>)[stage]??6;
 return foundationPassIds.filter((id,index)=>index<count||selected.includes(id));
}

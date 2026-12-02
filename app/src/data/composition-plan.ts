import {atlasItemFor} from './atlas';
import type {RecipeV2} from './catalog';
import {componentPoolKey,componentRole} from './component-role';
import {designName} from './design-names';
import {specimenAdapter} from './specimen-adapters';
import {resolveButtonParameters} from '../components/atlas/buttons/project';
import {buttonSpecification,buttonStyleParameters} from '../components/atlas/buttons/model';
export function compositionPlan(recipe:RecipeV2){
 const entries=(recipe.components??[]).flatMap(value=>{
  const item=atlasItemFor(value.id);if(!item)return [];
  const kind=specimenAdapter(item)?.id;
  const layer=kind==='glass'?'controls':kind==='optical'?'surface':kind==='spatial'?'object':kind==='scroll'?'narrative':kind==='icons'?'icons':['table','chart','code','editor','nodes'].includes(item.family)?'data':'components';
  const parameters=value.parameters?.buttonSystem?buttonStyleParameters(resolveButtonParameters(recipe,value.parameters)):value.parameters??{};
  const placement=typeof parameters.placement==='string'?parameters.placement:kind==='glass'?'navigation':kind==='optical'?'background':kind==='spatial'?'object':kind==='scroll'?'section':'component';
  return [{id:item.id,pool:componentPoolKey(item),kind:parameters.buttonSystem?'style':'asset',name:parameters.buttonSystem?'按钮规范':designName(item),role:parameters.buttonSystem?'整套按钮的视觉、状态及反馈规则':componentRole(item),layer,placement,basis:value.theme==='project'||parameters.buttonSystem?'project':'native',variant:value.variant,state:value.state,parameters,source:item.source,license:item.license,...(parameters.buttonSystem?{buttonSystem:buttonSpecification(parameters)}:{})}];
 });
 return {schema:'frontend-composition/v1',sequence:['基础规范','配色与材质','文字与图标','组件与状态','动态与空间','处方与导出'],entries,rules:[
  '项目令牌集中管理字体、配色、尺寸、圆角与动态；组件保留明确记录的局部覆盖。',
  '风格规定视觉与交互语言；资产提供可复用实现；示例验证风格，不决定目标页面的动作、内容或组件清单。',
  '按目标任务选择资产并适配当前风格；同一风格覆盖所需组件及其全部状态。',
  '同一任务选择一套实现；不同数据流程和交互能力分别保留。',
  '表面肌理用于背景与容器；玻璃用于导航和浮层；光场、三维和滚动叙事按应用位置组合。',
  '材质负责表面，边线负责边界，阴影负责层级，光感负责高光；每个边界由组件自身绘制。',
  '悬停效果面向指针输入；触屏保留点击反馈；键盘焦点使用组件内部状态。',
  '各阶段修改保留其他选择；采用局部更新，预览、处方和源码导出共用配置。',
 ]};
}
export function compositionDocument(recipe:RecipeV2){
 const plan=compositionPlan(recipe);
 return ['# 组件组合','',plan.sequence.join(' → '),'',...plan.rules.map(rule=>'- '+rule),'',...plan.entries.flatMap(item=>['## '+item.name,'','- 任务：'+item.role,'- 应用位置：'+({background:'背景',container:'容器',decoration:'装饰',navigation:'导航控件',overlay:'浮层',section:'叙事段落',object:'三维对象',component:'内容组件'}[item.placement]??item.placement),'- 设计基准：'+(item.basis==='project'?'项目令牌':'原库规范'),'- 状态：'+item.state,'- 来源：'+item.source+' · '+item.license,'','```json',JSON.stringify(item.parameters,null,2),'```',''])].join('\n');
}

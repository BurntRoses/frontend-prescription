import type {RecipeV2} from './catalog';
import {selectedDesignPrinciples} from './design-principles';
export const livePresetAxes=[
 {id:'foundations.fontFamily',label:'字体'}, {id:'foundations.typeScale',label:'字阶'},
 {id:'foundations.lineHeight',label:'行高'}, {id:'foundations.numericStyle',label:'数字'},
 {id:'foundations.titleWrap',label:'标题换行'}, {id:'visual.palette',label:'配色'},
 {id:'foundations.colorMode',label:'明暗'}, {id:'foundations.contrast',label:'对比'},
 {id:'visual.geometry',label:'容器圆角'}, {id:'foundations.buttonShape',label:'按钮形状'},
 {id:'foundations.controlSize',label:'控件尺寸'}, {id:'foundations.inputMode',label:'输入热区'},
 {id:'visual.density',label:'疏密'}, {id:'foundations.spacingSystem',label:'间距'},
 {id:'foundations.disabledStyle',label:'禁用状态'}, {id:'foundations.focusStyle',label:'焦点反馈'},
 {id:'motion.profile',label:'动态节奏'}, {id:'motion.reducedMotion',label:'减少动态'},
] as const;
type Axis=typeof livePresetAxes[number]['id'];
const nativeAxes:Axis[]=livePresetAxes.filter(axis=>axis.id!=='motion.profile').map(axis=>axis.id);
/** Only registered renderers advertise page controls. Motion orchestration is composition-specific. */
const applicationAxes:Record<string,readonly Axis[]>={
 'upstream-tasks':nativeAxes,'upstream-dashboard':nativeAxes,
 'mantine-team':nativeAxes,'mantine-contact':nativeAxes,
 'material-signin':nativeAxes,'material-checkout':nativeAxes,
 'material-editorial':nativeAxes,'material-marketing':nativeAxes,
};
/** Original layouts retain their structure. Layout experiments belong to the foundation canvas. */
export function presetCapabilities(recipe:RecipeV2){
 const principles=selectedDesignPrinciples(recipe).map(({id,title,state,implementation})=>({id,title,state,implementation}));
 if(recipe.systemPresetId)return {kind:'design-system',principles,page:['玻璃材质','明暗','透明度','导航与控件','设备与输入','减少动态'],axes:[] as readonly Axis[],exportOnly:[],samples:['网格','配色','字体','内容比例']};
 if(recipe.website)return {kind:'website',principles,page:['站点名称','简介'],axes:[] as readonly Axis[],exportOnly:['域名'],samples:['布局','字体','配色','材质','组件','动效']};
 if(recipe.artDirection)return {kind:'art',principles,page:['布局','字体','配色','圆角','疏密','减少动态'],axes:[] as readonly Axis[],exportOnly:[],samples:['组件变体','光学材质']};
 const axes=[...(applicationAxes[recipe.visual.styleId??'upstream-tasks']??[]),...(recipe.compositionId==='product-toolkit'?['motion.profile' as const]:[])];
 return {kind:'application',principles,axes,page:livePresetAxes.filter(axis=>axes.includes(axis.id)).map(axis=>axis.label),exportOnly:[],samples:['网格与内容排列','图片比例','光学材质','独立组件变体',...(!axes.includes('motion.profile')?['动态节奏']:[])]};
}

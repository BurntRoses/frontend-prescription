import {buttonAxes,buttonDimensions,buttonPresets,buttonStyleAxes,type ButtonConfig,type ButtonStyleAxis} from './model';

export const buttonFlowSteps=[
 {id:'style',label:'风格',axes:[]},
 {id:'surface',label:'表面',axes:['emphasis','color','surface']},
 {id:'light',label:'光影',axes:['border','borderColor','shadow','light']},
 {id:'motion',label:'动态',axes:['motion','feedback']},
] as const satisfies readonly {id:string;label:string;axes:readonly ButtonStyleAxis[]}[];
export const buttonFlowTitle='按钮风格';
export const buttonSearchText=[
 buttonFlowTitle,'项目默认','自定义风格','按钮体系','用色','高光',
 ...buttonFlowSteps.map(step=>step.label),...buttonPresets.map(preset=>preset.label),
 ...buttonStyleAxes.flatMap(key=>[buttonAxes[key].label,...buttonAxes[key].options.map(([,label])=>label)]),
].join(' ');
export type ButtonFlowStep=typeof buttonFlowSteps[number]['id'];
export type ButtonFlowState={view:'editor'|'catalog';step:ButtonFlowStep};
export const defaultButtonFlow:ButtonFlowState={view:'catalog',step:'style'};
export function normalizeButtonFlow(value:unknown):ButtonFlowState{
 const state=value&&typeof value==='object'?value as Partial<ButtonFlowState>:{};
 return {view:state.view==='editor'?'editor':'catalog',step:buttonFlowSteps.some(step=>step.id===state.step)?state.step!:'style'};
}
/** Compare the rendered surface; movement and result feedback have their own step. */
export function buttonVisualSignature(config:ButtonConfig){
 const border=config.border==='auto'?(config.emphasis==='outline'?'fine':'none'):config.border;
 const {radius,height}=buttonDimensions(config);
 return JSON.stringify([config.emphasis,config.color,config.surface,border,border==='none'?'':config.borderColor,config.shadow,config.light,radius,height]);
}
export function buttonStyleStarts(base:ButtonConfig){
 const seen=new Set<string>();
 return [{id:'project',label:'项目默认',config:base},...buttonPresets.map(preset=>({...preset,config:{...base,...Object.fromEntries(buttonStyleAxes.map(key=>[key,preset.config[key]]))} as ButtonConfig}))].filter(item=>{
  const signature=buttonVisualSignature(item.config);if(seen.has(signature))return false;seen.add(signature);return true;
 });
}

import type {RecipeV2} from './catalog';
export const shapeRadii={sharp:4,balanced:8,soft:16};
/** Visual families share a scale. Hit targets remain independent of visible marks. */
export function controlScale({size='auto',density='balanced',input='pointer'}:{size?:string;density?:string;input?:string}={}){
 const touch=input!=='pointer';
 const automatic=({compact:32,balanced:36,relaxed:40} as Record<string,number>)[density]??36;
 const height=size==='auto'?automatic:({compact:32,standard:40,touch:44,large:48} as Record<string,number>)[size]??automatic;
 const hitMinimum=touch?44:24;
 const small=Math.max(28,height-4),mark=height>=44?20:18,switchHeight=height>=44?24:22;
 return {height,hitArea:Math.max(hitMinimum,height),hitMinimum,tab:small,choice:small,field:height,iconButton:small,mark,
  switchHeight,switchWidth:switchHeight+16,switchThumb:switchHeight-6,
  font:height>=44?16:14,icon:height>=44?20:16,padding:height>=44?16:height<=32?10:12,gap:touch?12:8};
}
export function controlTokens(recipe:RecipeV2){
 const f=recipe.foundations;
 const radius=shapeRadii[recipe.visual.geometry as keyof typeof shapeRadii]??8;
 return {...controlScale({size:f.controlSize,density:recipe.visual.density,input:f.inputMode}),
  radius:f.buttonShape==='capsule'?999:f.buttonShape==='square'?0:radius,containerRadius:radius};
}
export function controlSizeVariables(scale:ReturnType<typeof controlScale>,prefix:string):Record<string,string>{
 return Object.fromEntries(Object.entries({action:scale.height,tab:scale.tab,choice:scale.choice,field:scale.field,
  'icon-button':scale.iconButton,mark:scale.mark,'switch-height':scale.switchHeight,'switch-width':scale.switchWidth,'switch-thumb':scale.switchThumb,
  'control-font':scale.font,'control-icon':scale.icon,'control-padding':scale.padding,'control-gap':scale.gap,'hit-min':scale.hitMinimum})
  .map(([key,value])=>[prefix+key,value+'px']));
}

import type {EffectConfig} from './effect-types';
import type {MaterialParameters} from './material-controls';
import {opticalPreset} from './optical-presets';

export type EffectColors={background:string;surface:string;accent:string;ink?:string};
export const lightFieldVariants={
 rays:{name:'God Rays',preset:'linear'},scatter:{name:'God Rays',preset:'default'},
 mesh:{name:'Mesh Gradient',preset:'beach'},warp:{name:'Warp',preset:'live-ink'},
} as const;
/** Preserve the published shader composition; map only its documented uniforms. */
export function lightFieldSettings(effect:EffectConfig,colors:EffectColors,quality='balanced'){
 const selected=lightFieldVariants[effect.variant as keyof typeof lightFieldVariants]??lightFieldVariants.rays;
 const original=opticalPreset(selected.name,selected.preset)!.params;
 const roles=selected.name==='God Rays'?[colors.accent,colors.surface,colors.surface,colors.accent]:[colors.background,colors.accent,colors.surface,colors.background];
 const parameters:MaterialParameters={running:true,quality,followPointer:false,speed:(Number(original.speed)||.5)*(effect.speed??30)/30,scale:Number(original.scale??1)*(.5+(effect.scale??50)/100)};
 const originalColors=Array.isArray(original.colors)?original.colors:[];
 originalColors.forEach((color,index)=>{const alpha=color.length===9?color.slice(7):'';parameters['color'+index]=roles[index%roles.length]+alpha;});
 if('colorBack'in original)parameters.colorBack=colors.background;
 if('colorBloom'in original)parameters.colorBloom=colors.surface;
 return {...selected,parameters};
}
export function glassEffectSettings(effect:EffectConfig){
 const lens=effect.variant==='lens';
 return {strength:effect.amount??40,frost:effect.frost??(effect.variant==='soft'?5:.5),thickness:effect.thickness??(lens?28:18),thicknessMode:'relative' as const,dispersion:effect.dispersion??0};
}
export function revealSettings(effect:EffectConfig,reduced=false,index=0){
 const scale=effect.variant==='scale',fade=effect.variant==='fade';
 return {from:{opacity:0,y:!scale&&!fade?(effect.amount??40)*.3:0,scale:scale?1-(effect.amount??40)*.0015:1},to:{opacity:1,y:0,scale:1},transition:{duration:reduced?0:(effect.duration??360)/1000,delay:reduced?0:Math.min(index,5)*(effect.stagger??60)/1000,ease:[.16,1,.3,1] as const}};
}

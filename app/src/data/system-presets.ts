import {migrateDesignLanguage,setDesignValue} from './design-system';
import {atlasItemFor} from './atlas';
import {saveComponent} from './component-designs';
import {mergeUnlocked} from './recipe';
import {glassDesignSystem,glassDefaults} from './glass-settings';
import type {RecipeV2} from './catalog';
import type {VisualPreset} from './visual-presets';

/** A system owns rules, controls, states, layout and an executable project. */
export type SystemPreset=VisualPreset & {
  kind:'design-system';
  axes:Record<string,string>;
  system:typeof glassDesignSystem;
};
export const systemPresets:SystemPreset[]=[{
 id:'liquid-glass-system',name:'液态玻璃',kind:'design-system',
 section:'materials',group:'liquid-glass',groupLabel:'液态玻璃',
 use:'导航与浮层',detail:'切换导航与浮层，观察控件边缘的背景折射。',
 componentId:'rdev-glass/refraction-engine',variant:'system',
 parameters:{...glassDefaults,material:'regular',appearance:'auto'},
 axes:{'foundations.fontFamily':'system','visual.geometry':'soft','visual.density':'balanced','visual.material':'glass','motion.profile':'spring'},
 source:{id:'rdev-glass',kind:'upstream-sample-port',repository:glassDesignSystem.source.repository,version:glassDesignSystem.source.commit,license:glassDesignSystem.source.license,originalName:'Landmarks / Liquid Glass',paths:['src/components/materials/LiquidGlassSystem.tsx','src/components/materials/glass/GlassPrimitives.tsx','src/data/glass-settings.ts'],dependencies:[{repository:glassDesignSystem.sample.url,version:glassDesignSystem.sample.archive,license:glassDesignSystem.sample.license,adopted:'页面结构、导航与收藏流程'},{repository:glassDesignSystem.interactionSource.repository,version:glassDesignSystem.interactionSource.commit,license:'MIT',adopted:glassDesignSystem.interactionSource.adopted}]},
 system:glassDesignSystem,
}];
export function applySystemPreset(recipe:RecipeV2,preset:SystemPreset):RecipeV2{
 const item=atlasItemFor(preset.componentId);if(!item)return recipe;
 const next=mergeUnlocked(recipe,preset.axes);
 const withEffect=next.designLanguage?.locks?.includes('designLanguage.effects.liquidGlass.enabled')||next.overrides?.includes('designLanguage.effects.liquidGlass.enabled')?next:setDesignValue({...next,designLanguage:migrateDesignLanguage(next)},'designLanguage.effects.liquidGlass.enabled',true);
 return saveComponent({...withEffect,systemPresetId:preset.id,website:undefined,artDirection:undefined,compositionId:undefined},item,preset.variant,'default','original',preset.parameters);
}

import {controlTokens} from '../../../data/control-tokens';
import type {RecipeV2} from '../../../data/catalog';
import {paletteFor} from '../../../data/palette-system';
import {buttonItemId,buttonAxes,buttonSpecification,buttonParameters,buttonStyleParameters,buttonStyleAxes,readButtonConfig,defaultButtonConfig,type ButtonConfig,type ButtonAxis} from './model';
export const projectButtonAxes:ButtonAxis[]=['radius','size','color','surface','motion'];
export function projectButtonConfig(recipe:RecipeV2):ButtonConfig{
 const f=recipe.foundations,tokens=controlTokens(recipe);
 const touch=f.inputMode&&f.inputMode!=='pointer';
 return {...defaultButtonConfig,
  radius:f.buttonShape==='capsule'?'pill':f.buttonShape==='square'?'sharp':recipe.visual.geometry==='soft'?'soft':'small',
  size:f.controlSize==='compact'?'compact':f.controlSize==='large'||f.controlSize==='touch'||touch?'large':'regular',
  radiusPx:tokens.radius,heightPx:tokens.height,
  color:'accent',surface:recipe.visual.material==='metal'?'satin':recipe.visual.material==='ink'?'gloss':'flat',
  motion:recipe.motion.profile==='spring'?'spring':recipe.motion.profile==='spatial'?'lift':'precise',
  accent:paletteFor(recipe).colors[2],
  inputMode:f.inputMode??'pointer',
 };
}
export function projectButtonParameters(recipe:RecipeV2){return {...buttonParameters(projectButtonConfig(recipe)),button_inherit:projectButtonAxes.join(',')};}
export function resolveButtonParameters(recipe:RecipeV2,parameters:Record<string,string|number|boolean>){
 if(!parameters.buttonSystem)return parameters;
 const config=readButtonConfig(parameters),base=projectButtonConfig(recipe);
 const linked=typeof parameters.button_inherit==='string'?parameters.button_inherit.split(','):[];
 for(const axis of projectButtonAxes)if(linked.includes(axis))Object.assign(config,{[axis]:base[axis]});
 delete config.radiusPx;delete config.heightPx;
 if(linked.includes('radius'))config.radiusPx=base.radiusPx;
 if(linked.includes('size'))config.heightPx=base.heightPx;
 config.accent=base.accent;config.inputMode=recipe.foundations.inputMode??'pointer';
 const result={...parameters,...buttonParameters(config)};
 if(!linked.includes('radius'))delete result.button_radiusPx;
 if(!linked.includes('size'))delete result.button_heightPx;
 return result;
}
/** Only the chosen style travels in a general handoff. Fields specific to the demonstration stay in the workbench. */
export function appliedButtonStyle(recipe:RecipeV2){
 const saved=recipe.components?.find(item=>item.id===buttonItemId&&item.parameters?.buttonSystem);
 return saved?.parameters?buttonStyleParameters(resolveButtonParameters(recipe,saved.parameters)):undefined;
}

/** The button workbench previews one action, with its appearance resolved from the supplied recipe. */
export function workbenchButtonParameters(recipe:RecipeV2){
 const style=appliedButtonStyle(recipe)??projectButtonParameters(recipe);
 return resolveButtonParameters(recipe,{...style,button_shape:'auto',button_role:'action',button_content:'leading'});
}

export function buttonStyleDocument(recipe:RecipeV2){
 const parameters=appliedButtonStyle(recipe);
 if(!parameters)return '';
 const spec=buttonSpecification(parameters);
 return ['', '## 按钮风格', '', ...buttonStyleAxes.map(key=>`- ${buttonAxes[key].label}　${spec.axes[key].label}`),
  `- 尺寸　${spec.resolved.height}px 高，圆角 ${spec.resolved.radius}px。`,
  ...spec.rules.map(rule=>`- ${rule}`), ''].join('\n');
}

export function patchButtonParameters(recipe:RecipeV2,parameters:Record<string,string|number|boolean>,patch:Partial<ButtonConfig>,preset=false){
 const current=resolveButtonParameters(recipe,parameters);
 const linked=preset?projectButtonAxes.filter(axis=>!buttonStyleAxes.includes(axis as typeof buttonStyleAxes[number])):String(current.button_inherit??'').split(',').filter(axis=>!Object.hasOwn(patch,axis));
 return resolveButtonParameters(recipe,{...current,...buttonParameters({...readButtonConfig(current),...patch,accent:projectButtonConfig(recipe).accent}),button_inherit:linked.filter(Boolean).join(',')});
}
/** Remove demonstration-only choices from shared prescriptions and source exports. */
export function recipeWithButtonStyles(recipe:RecipeV2):RecipeV2{
 return {...recipe,components:recipe.components?.map(item=>item.parameters?.buttonSystem?{...item,parameters:buttonStyleParameters(resolveButtonParameters(recipe,item.parameters))}:item)};
}

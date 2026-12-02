import type {RecipeV2} from '../../data/catalog';
import {atlasItemFor,designFor,specimenTokens} from '../../data/atlas';
import {designName} from '../../data/design-names';
import {combinationPresets} from '../../data/combination-presets';
import {SpecimenRenderer} from '../atlas/SpecimenRenderer';

export default function CombinationResources({recipe}:{recipe:RecipeV2}){
 const composition=combinationPresets.find(preset=>preset.id===recipe.compositionId);
 return <main style={{padding:24,display:'grid',gap:32,font:'15px/1.6 system-ui',color:'#29302d'}}>{recipe.components?.map(component=>{
  const item=atlasItemFor(component.id);if(!item)return null;
  const role=composition?.components.find(resource=>resource.id===item.id)?.role;
  return <section key={component.id} style={{minWidth:0,...specimenTokens(item.source,recipe,true)}}><h2 style={{fontSize:18,margin:'0 0 16px'}}>{role??designName(item)}</h2><SpecimenRenderer item={item} variant={component.variant} parameters={component.parameters} reduced={recipe.motion.reducedMotion} design={designFor(recipe)}/></section>;
 })}</main>;
}

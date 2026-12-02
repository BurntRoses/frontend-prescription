import type {CSSProperties} from 'react';
import {controlScale,controlSizeVariables} from './control-tokens';
import type {RecipeV2} from './catalog';

/** Both rendering windows read the same recipe tokens. */
export function workspaceAttributes(recipe:RecipeV2){
 return {
  style:controlSizeVariables(controlScale({density:'compact'}),'--wb-') as CSSProperties,
  'data-material':recipe.visual.material,
  'data-density':recipe.visual.density,
  'data-geometry':recipe.visual.geometry,
  'data-font':recipe.foundations.fontFamily,
  'data-motion':recipe.motion.profile,
  'data-reduced':recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict',
  'data-palette':recipe.visual.palette,
  'data-contrast':recipe.foundations.contrast,
  'data-status':recipe.foundations.status,
 };
}

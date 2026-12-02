import type {ReactNode} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {SystemCanvas} from './SystemCanvas';

const ruleScenes = new Set([
 'rebound', 'organization', 'density', 'typography', 'color', 'rhythm', 'reading',
 'commands', 'task', 'shape', 'surface', 'feedback', 'voice', 'effects', 'direction',
]);

/** The HTML sample and the exported project open the same scene for a shared URL. */
export function SharedSample({recipe, children}: {recipe: RecipeV2; children?: ReactNode}) {
 const scene = new URLSearchParams(location.search).get('scene') ?? '';
 const specimen = ruleScenes.has(scene) ? scene : undefined;
 const collection = scene === 'collection';
 const view = scene === 'workspace' || scene === 'form' || scene === 'components'
  ? scene : children && !specimen && !collection ? 'components' : 'grammar';
 return <SystemCanvas recipe={recipe} view={view} specimen={specimen} stage={collection ? 'effects' : 'complete'}>
  {view === 'components' ? children : undefined}
 </SystemCanvas>;
}

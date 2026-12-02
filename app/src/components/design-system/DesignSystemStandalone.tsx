import {lazy,Suspense} from 'react';
import {normalizeResourcePlan,planFrameworkIds} from '../../data/resource-plan-state';
const BehaviorExamples=lazy(()=>import('./BehaviorExamples'));
import {SharedSample} from './SharedSample';
import {normalizeRecipe} from '../../data/recipe';
import '../../styles/design-system-preview.css';
import '../../styles/glass-lab.css';
import '../../styles/focus-policy.css';
import '../../styles/rule-samples.css';
export default function DesignSystemStandalone(){
 const boot=window as Window & {__FRONTEND_RECIPE__?:unknown;__FRONTEND_REFERENCE_SELECTION__?:unknown};
 const recipe=normalizeRecipe(boot.__FRONTEND_RECIPE__);
 const resourcePlan=normalizeResourcePlan(boot.__FRONTEND_REFERENCE_SELECTION__??recipe.resourcePlan);
 const behavior=planFrameworkIds(resourcePlan).some(id=>id==='media-sequence'||id==='anchored-panel');
 return <SharedSample recipe={recipe}>
  {behavior&&<Suspense fallback={null}><BehaviorExamples recipe={{...recipe,resourcePlan}}/></Suspense>}
 </SharedSample>;
}

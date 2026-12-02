import type {RecipeV2} from './catalog';
import {composeRoute,reviewRoute,type StudioRoute} from './studio';

import {designSteps,stepSignature} from './design-steps';
export const designStages=designSteps.map(step=>({...step,route:composeRoute('language',step.id)}));
export type DesignStage=typeof designSteps[number]['id'];
export const nextDesignRoute=(id:DesignStage):StudioRoute=>designStages[designStages.findIndex(stage=>stage.id===id)+1]?.route??reviewRoute();
export const designSignature=stepSignature;
export const foundationPhases=[
 {id:'environment',label:'使用设备',topics:['environment']},
 {id:'conventions',label:'形态与控件',topics:['controls']},
 {id:'structure',label:'页面布局',topics:['layout','spacing']},
 {id:'typography',label:'文字排版',topics:['type']},
 {id:'surface',label:'分区与颜色',topics:['color','boundary']},
 {id:'behavior',label:'操作反馈',topics:['feedback','access']},
] as const;
import {designSystemDocument} from './design-system';
import {buttonStyleDocument} from '../components/atlas/buttons/project';
import {visualEffectsDocument} from './visual-presets';
import {artDirectionSpecification} from './art-directions';
/** Legacy asset exports retain their own specifications, independently of the main prescription. */
export function designSpecification(recipe:RecipeV2){
 const art=artDirectionSpecification(recipe);
 return designSystemDocument(recipe)+buttonStyleDocument(recipe)+visualEffectsDocument(recipe)+(art?'\n## 艺术方向：'+art.name+'\n\n'+(['layout','type','shape','surface','motion','interaction'] as const).map(key=>'- '+art[key]).join('\n')+'\n\n'+art.references.map(reference=>reference.name+' '+reference.url).join('\n'):'');
}

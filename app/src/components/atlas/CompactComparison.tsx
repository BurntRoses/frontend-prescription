import {Activity,memo,useEffect,useRef,useState} from 'react';
import {observeVisibility} from './observers';
import {CatalogStatus,catalogStatusText} from './CatalogStatus';
import {resolveComponentState} from './component-state';
import type {AtlasItem} from '../../data/atlas';
import {designFor,specimenTokens} from '../../data/atlas';
import type {RecipeV2} from '../../data/catalog';
import {designName} from '../../data/design-names';
import {componentRole} from '../../data/component-pools';
import {SpecimenRenderer} from './SpecimenRenderer';
import {useComponentDirectory,useComponentWorkspace} from './ComponentWorkspaceContext';
const compactFamilies=new Set(['button','checkbox','switch','slider','rating','radio','badge','avatar']);
export const usesCompactComparison=(item:AtlasItem)=>compactFamilies.has(item.family);
/** Controls share one comparison footprint; source state and appearance remain local. */
export function CompactComparison({items,recipe,inline=false}:{items:AtlasItem[];recipe:RecipeV2;inline?:boolean}){
 const workspace=useComponentDirectory(),{showPreviewPane}=useComponentWorkspace();
 const reduced=recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict';
 const cells=items.map(item=><ComparisonCell key={item.id} item={item} recipe={recipe} reduced={reduced} active={workspace.activeId===item.id} inspect={workspace.inspect} showPreviewPane={showPreviewPane}/>);
 return inline?<>{cells}</>:<div className="component-comparison-array" role="group" aria-label="同类交互对比">{cells}</div>;
}
const ComparisonCell=memo(function ComparisonCell({item,recipe,reduced,active,inspect,showPreviewPane}:{item:AtlasItem;recipe:RecipeV2;reduced:boolean;active:boolean;inspect:(id:string,reveal:boolean)=>void;showPreviewPane?:(trigger:HTMLButtonElement)=>void}){
 const root=useRef<HTMLElement>(null),[mounted,setMounted]=useState(false),[visible,setVisible]=useState(false);
 useEffect(()=>{if(!root.current)return;return observeVisibility(root.current,entry=>{setVisible(entry.isIntersecting);if(entry.isIntersecting)setMounted(true);});},[]);
 const {saved,current,runtimeParameters}=resolveComponentState(recipe,item);
 const project=saved?.theme==='project';
 const purpose=componentRole(item),label=/[\u3400-\u9fff]/.test(purpose)?purpose:designName(item);
 const onActivate=()=>inspect(item.id,true);
 return <article ref={root} className="component-comparison-cell catalog-state-card" data-design-id={item.id} data-family={item.family} data-included={!!saved} data-previewing={active}>
  <button type="button" className="comparison-caption" aria-label={'预览'+label} title={label} aria-description={catalogStatusText(!!saved,active)} aria-current={active?'true':undefined} onClick={event=>{onActivate();showPreviewPane?.(event.currentTarget);}}><span className="sample-name">{label}</span><CatalogStatus included={!!saved} previewing={active}/></button>
  <div className="component-comparison-sample" style={specimenTokens(item.source,recipe,project)} onClickCapture={onActivate}>{mounted&&<Activity mode={visible?'visible':'hidden'}><SpecimenRenderer item={item} variant={current.variant} parameters={{...runtimeParameters,comparison:true}} reduced={reduced} design={project?designFor(recipe):undefined} disabled={current.state==='disabled'} invalid={current.state==='error'}/></Activity>}</div>
 </article>;
});

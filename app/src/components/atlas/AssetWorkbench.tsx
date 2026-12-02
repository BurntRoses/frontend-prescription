import {lazy,Suspense,type Dispatch,type SetStateAction,type ReactNode} from 'react';
import type {AtlasItem} from '../../data/atlas';
import type {RecipeV2} from '../../data/catalog';
import type {ComponentPool} from '../../data/component-pools';
import {componentLanguage} from '../../data/component-pools';
import {designName} from '../../data/design-names';
import {useComponentDraft} from './useComponentDraft';
import {componentStates,resolveComponentState} from './component-state';
import {AssetChoiceGrid} from './AssetChoiceGrid';
import {AssetFlowFrame} from './AssetFlowFrame';
import {ComponentThumbnail} from './ComponentThumbnail';
import {activeAssetStep,assetFlowSteps,assetSettingsKind,type AssetStep} from './asset-flow';
const TableControls=lazy(()=>import('./tables/TableControls').then(module=>({default:module.TableControls})));
const ChartControls=lazy(()=>import('./charts/ChartControls').then(module=>({default:module.ChartControls})));

type Props={recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>;item:AtlasItem;pool:ComponentPool;step?:AssetStep;onStep:(step:AssetStep)=>void;onExit:()=>void};
export function AssetWorkbench({recipe,setRecipe,item,pool,step:preferred,onStep,onExit}:Props){
 const model=useComponentDraft(recipe,setRecipe,item)!;
 const {capabilities,current,variant,runtimeParameters}=model;
 const label=/[\u3400-\u9fff]/.test(pool.label)?pool.label:designName(item);
 const steps=assetFlowSteps(pool,item),step=activeAssetStep(steps,preferred);
 if(!step)return null;
 const sample=(patch:{item?:AtlasItem;variant?:string;state?:string;prescription?:boolean}={})=><ComponentThumbnail item={patch.item??item} variant={patch.variant??variant} state={patch.state??current.state} parameters={runtimeParameters} recipe={recipe} prescription={patch.prescription??current.prescription} compact sample/>;
 const row=(label:string,content:ReactNode)=><div className="asset-axis-row"><h4>{label}</h4>{content}</div>;
 return <AssetFlowFrame label={label+'配置'} title={label} steps={steps} step={step} onStep={onStep} onExit={onExit} included={!!model.saved} onInclude={model.setIncluded}>
  {step==='style'&&<AssetChoiceGrid label={label+'风格'} value={model.saved?item.id:null} preview={item.id} onChange={id=>model.selectAlternative(pool.items.find(item=>item.id===id)!)} options={pool.items.map(candidate=>{
   const choice=resolveComponentState(recipe,candidate,{settings:model.settings,preferRecipe:true});
   return {id:candidate.id,label:designName(candidate),shortLabel:componentLanguage(candidate.source),visual:<ComponentThumbnail item={candidate} variant={choice.variant} state="default" parameters={choice.runtimeParameters} recipe={recipe} prescription={choice.current.prescription} compact sample/>};
  })}/>}
  {step==='appearance'&&<AssetChoiceGrid label={label+'外观'} value={model.saved?current.variant:null} preview={current.variant} onChange={value=>model.selectVariant(value)} options={capabilities.variantOptions.map(option=>({...option,visual:sample({variant:option.id,state:'default'})}))}/>}
  {step==='settings'&&<Suspense fallback={<div role="status" className="asset-loading">载入参数…</div>}>{assetSettingsKind(item)==='table'?<TableControls parameters={current.parameters} onChange={parameters=>model.change({parameters})}/>:<ChartControls kind={({AreaChart:'area',BarChart:'bar',LineChart:'line',PieChart:'pie'} as const)[item.name as 'AreaChart']??'area'} parameters={current.parameters} onChange={parameters=>model.change({parameters})}/>}</Suspense>}
  {step==='states'&&<>
   {componentStates(item).length>1&&row('状态',<AssetChoiceGrid label={label+'状态'} value={model.saved?current.state:null} preview={current.state} onChange={state=>model.change({state})} options={componentStates(item).map(option=>({...option,visual:sample({state:option.id})}))}/>)}
   {capabilities.themable&&row('基准',<AssetChoiceGrid label={label+'基准'} value={model.saved?(current.prescription?'project':'original'):null} preview={current.prescription?'project':'original'} onChange={value=>model.change({prescription:value==='project'})} options={[{id:'project',label:'项目规范',visual:sample({prescription:true,state:'default'})},{id:'original',label:'原库规范',visual:sample({prescription:false,state:'default'})}]}/>)}
  </>}
 </AssetFlowFrame>;
}

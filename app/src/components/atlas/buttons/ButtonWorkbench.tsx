import {useEffect,useMemo,type Dispatch,type ReactNode,type SetStateAction} from 'react';
import {Eye} from '@phosphor-icons/react';
import {AssetFlowFrame} from '../AssetFlowFrame';
import {catalogStatusText} from '../CatalogStatus';
import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {useWorkbenchMotion} from '../../studio/useWorkbenchMotion';
import {useComponentWorkspace} from '../ComponentWorkspaceContext';
import {atlasItemFor} from '../../../data/atlas';
import {saveComponent} from '../../../data/component-designs';
import type {RecipeV2} from '../../../data/catalog';
import {buttonAxes,buttonStyleAxes,buttonStyleParameters,buttonItemId,buttonStyleChange,readButtonConfig,type ButtonStyleAxis,type ButtonConfig} from './model';
import {projectButtonConfig,projectButtonParameters,workbenchButtonParameters,patchButtonParameters} from './project';
import {ButtonSwatch} from './DesignedButton';
import {buttonFlowSteps,buttonFlowTitle,buttonStyleStarts,buttonVisualSignature,type ButtonFlowState,type ButtonFlowStep} from './flow';

type Props={recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>;flow:ButtonFlowState;onStep:(step:ButtonFlowStep)=>void;onExit:()=>void};

export function ButtonWorkbench({recipe,setRecipe,flow,onStep,onExit}:Props){
 const workspace=useComponentWorkspace(),reduced=useWorkbenchMotion();
 const parameters=useMemo(()=>workbenchButtonParameters(recipe),[recipe]);
 const config=readButtonConfig(parameters);
 const included=!!recipe.components?.some(item=>item.id===buttonItemId&&item.parameters?.buttonSystem);
 function swatchChoice(id:string,label:string,current:boolean,swatch:ReactNode) {
  const previewOnly=current&&!included;
  return {id,label,ariaDescription:previewOnly?catalogStatusText(false,true):undefined,
   visual:<>{previewOnly&&<Eye className="button-option-preview" size={14} aria-hidden="true"/>}{swatch}</>};
 }
 useEffect(()=>{
  if(workspace.activeId===buttonItemId)workspace.inspect(buttonItemId,false,'filled',parameters);
 },[workspace.activeId,workspace.variant,workspace.selection,workspace.inspect,parameters]);
 const commit=(parameters:Record<string,string|number|boolean>)=>{
  setRecipe(current=>{
   const value=saveComponent(current,atlasItemFor(buttonItemId)!,'filled','default','project',buttonStyleParameters(parameters));
   return {...value,sources:[...new Set([...value.sources,'motion','phosphor'])]};
  });
 };
 const setIncluded=(enabled:boolean)=>{
  if(enabled)commit(parameters);
  else setRecipe(current=>({...current,components:current.components?.filter(item=>item.id!==buttonItemId||!item.parameters?.buttonSystem)}));
 };
 const patch=(values:Partial<ButtonConfig>,preset=false)=>commit(patchButtonParameters(recipe,parameters,values,preset));
 const step=buttonFlowSteps.find(step=>step.id===flow.step)??buttonFlowSteps[0];
 const starts=buttonStyleStarts(projectButtonConfig(recipe));
 const signature=buttonVisualSignature(config);
 const preset=starts.find(item=>buttonVisualSignature(item.config)===signature);
 const currentStyle=preset??{id:'custom',label:'自定义风格',config};
 const styles=preset?starts:[...starts,currentStyle];
 const selectStyle=(value:string)=>{
  if(value==='project'){
   commit(projectButtonParameters(recipe));
   return;
  }
  const start=starts.find(item=>item.id===value);
  if(start)patch(Object.fromEntries(buttonStyleAxes.map(key=>[key,start.config[key]])),true);
 };
 const row=(axis:ButtonStyleAxis)=>{
  if(axis==='borderColor'&&(config.border==='none'||config.border==='auto'&&config.emphasis!=='outline'))return null;
  const meta=buttonAxes[axis];
  // Older prescriptions can carry a named colour alongside the two project choices.
  const change=(value:string)=>buttonStyleChange(config,axis,value);
  const demo=axis==='motion'||axis==='feedback'||axis==='light'?axis:undefined;
  const options=meta.options
   .filter(([value])=>axis!=='color'||value==='neutral'||value==='accent'||value===config.color)
   .map(([value,label])=>swatchChoice(value,label,config[axis]===value,
    <ButtonSwatch config={{...config,...change(value)}} demo={demo} reduced={reduced}/>));
  return <div className="button-axis-row" key={axis}>
   <h4>{axis==='color'?'用色':axis==='light'?'高光':meta.label}</h4>
   <ChoiceGroup label={'按钮'+meta.label} value={included?config[axis]:null} variant="visual" className="button-flow-choices"
    options={options} onChange={value=>patch(change(value))}/>
  </div>;
 };
 return <AssetFlowFrame label="按钮配置" title={buttonFlowTitle} className="button-workbench" steps={buttonFlowSteps} step={step.id} onStep={onStep} onExit={onExit} included={included} onInclude={setIncluded}>
   {step.id==='style'?<ChoiceGroup label={buttonFlowTitle} value={included?currentStyle.id:null} variant="visual" className="button-flow-choices button-flow-starts" onChange={selectStyle} options={styles.map(item=>swatchChoice(item.id,item.label,currentStyle.id===item.id,<ButtonSwatch config={item.config}/>))}/>:step.axes.map(row)}
 </AssetFlowFrame>;
}

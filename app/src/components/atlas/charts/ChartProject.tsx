import {useState} from 'react';
import {useStoredJson} from '../../../hooks/useStoredJson';
import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {chartDefinitions,chartKinds,chartKind,type ChartKind} from './data';
import {resetChartDemo,type ChartParameters} from './model';
import {useReducedPreference} from '../useReducedPreference';
import {ChartControls} from './ChartControls';
import ChartDemo from './ChartDemo';
import css from '../../../styles/chart-lab.css?inline';
export default function ChartProject({name,parameters={},reduced=false}:{name:string;parameters?:ChartParameters;reduced?:boolean}){
 const initialKind=chartKind(name),key='prescription-chart-project-v1:'+initialKind+':'+JSON.stringify(parameters);
 const [draft,setDraft]=useState<{kind:ChartKind;parameters:Partial<Record<ChartKind,ChartParameters>>}>(()=>{
  try{const saved=JSON.parse(localStorage.getItem(key)??'null');if(saved&&chartKinds.includes(saved.kind)&&saved.parameters&&typeof saved.parameters==='object'&&!Array.isArray(saved.parameters)&&Object.values(saved.parameters).every(value=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.values(value).every(item=>['string','number','boolean'].includes(typeof item))))return saved;}catch{}
  return {kind:initialKind,parameters:{[initialKind]:parameters}};
 });
 useStoredJson('localStorage',key,draft);
 const systemReduced=useReducedPreference();
 return <div className="chart-project"><style>{css}</style><main><ChartDemo key={draft.kind} kind={draft.kind} parameters={draft.parameters[draft.kind]??{}} reduced={reduced||systemReduced}/></main><aside><h1>图表设置</h1><ChoiceGroup label="图表场景" value={draft.kind} options={chartKinds.map(id=>({id,label:chartDefinitions[id].title}))} onChange={kind=>setDraft(value=>({...value,kind}))}/><ChartControls kind={draft.kind} parameters={draft.parameters[draft.kind]??{}} onChange={parameters=>setDraft(value=>({...value,parameters:{...value.parameters,[value.kind]:parameters}}))}/><button type="button" className="chart-project-reset" onClick={()=>resetChartDemo(draft.kind)}>重置演示</button></aside></div>;
}

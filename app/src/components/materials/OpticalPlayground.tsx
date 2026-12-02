import {useState} from 'react';
import {opticalCatalog,type MaterialParameters} from '../../data/material-controls';
import {useStoredJson} from '../../hooks/useStoredJson';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {OpticalControls} from './OpticalControls';
import OpticalSpecimen from '../atlas/OpticalSpecimen';
import css from '../../styles/optical-playground.css?inline';

type OpticalDraft={name:string;variants:Record<string,string>;settings:Record<string,MaterialParameters>};
const engines=Object.entries(opticalCatalog).map(([id,{label}])=>({id,label}));

/** The exported project uses the same shader and controls as the workbench. */
export default function OpticalPlayground({name='God Rays',variant='default',parameters={},reduced=false}:{name?:string;variant?:string;parameters?:MaterialParameters;reduced?:boolean}){
 const storageKey='prescription-optical-v1:'+name+':'+variant+':'+JSON.stringify(parameters);
 const [draft,setDraft]=useState<OpticalDraft>(()=>{
  const initial={name,variants:{[name]:variant},settings:{[name+':'+variant]:parameters}};
  try{const saved=JSON.parse(localStorage.getItem(storageKey)??'null');return saved&&opticalCatalog[saved.name]&&saved.variants&&saved.settings?{...initial,...saved}:initial;}catch{return initial;}
 });
 useStoredJson('localStorage',storageKey,draft);
 const catalog=opticalCatalog[draft.name],currentVariant=draft.variants[draft.name]??catalog.variants[0].id,key=draft.name+':'+currentVariant;
 const current=draft.settings[key]??{};
 return <div className="optical-playground"><style>{css}</style><div className="optical-playground-canvas"><OpticalSpecimen name={draft.name} variant={currentVariant} parameters={current} reduced={reduced}/></div><aside className="optical-playground-controls"><h1>光场与肌理</h1><ChoiceGroup label="效果" value={draft.name} options={engines} onChange={name=>setDraft(value=>({...value,name}))}/><ChoiceGroup label="官方变体" value={currentVariant} options={catalog.variants} onChange={variant=>setDraft(value=>({...value,variants:{...value.variants,[value.name]:variant}}))}/><OpticalControls key={key} name={draft.name} variant={currentVariant} parameters={current} onChange={parameters=>setDraft(value=>({...value,settings:{...value.settings,[key]:parameters}}))}/></aside></div>;
}

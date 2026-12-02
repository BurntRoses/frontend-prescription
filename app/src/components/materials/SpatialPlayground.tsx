import {useStoredJson} from '../../hooks/useStoredJson';
import {useState} from 'react';
import {spatialVariants,type MaterialParameters} from '../../data/material-controls';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {MaterialControls} from './MaterialControls';
import SpatialSpecimen from './SpatialSpecimen';
import css from '../../styles/spatial-lab.css?inline';

type SpatialDraft={variant:string;settings:Record<string,MaterialParameters>};

/** Editable standalone project; the workbench and export share the same renderer and controls. */
export default function SpatialPlayground({variant='glass',parameters={},reduced=false}:{variant?:string;parameters?:MaterialParameters;reduced?:boolean}){
 const storageKey='prescription-spatial-v1:'+variant+':'+JSON.stringify(parameters);
 const [draft,setDraft]=useState<SpatialDraft>(()=>{
  const initial={variant,settings:{[variant]:parameters} as Record<string,MaterialParameters>};
  try{const saved=JSON.parse(localStorage.getItem(storageKey)??'null');return saved&&spatialVariants.some(v=>v.id===saved.variant)&&saved.settings?{...initial,...saved}:initial;}catch{return initial;}
 });
 useStoredJson('localStorage',storageKey,draft);
 const current=draft.settings[draft.variant]??{};
 return <div className="spatial-playground"><style>{css}</style><div className="spatial-playground-canvas"><SpatialSpecimen variant={draft.variant} parameters={current} reduced={reduced}/></div><aside className="spatial-playground-controls"><h1>三维材质</h1><ChoiceGroup label="材质" value={draft.variant} options={spatialVariants} onChange={variant=>setDraft(value=>({...value,variant}))}/><MaterialControls kind="spatial" name="MeshTransmissionMaterial" variant={draft.variant} parameters={current} onChange={parameters=>setDraft(value=>({...value,settings:{...value.settings,[value.variant]:parameters}}))}/></aside></div>;
}

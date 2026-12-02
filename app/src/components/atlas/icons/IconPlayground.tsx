import {useState} from 'react';
import {useStoredJson} from '../../../hooks/useStoredJson';
import {ChoiceGroup} from '../../studio/ChoiceGroup';
import IconSpecimen from '../IconSpecimen';
import {IconControls} from './IconControls';
import {iconSource,iconSources,readIconDraft,type IconParameters} from './model';
import css from '../../../styles/icon-playground.css?inline';

type Draft={source:string;settings:Record<string,IconParameters>};
export default function IconPlayground({source='phosphor',parameters={},reduced=false}:{source?:string;parameters?:IconParameters;reduced?:boolean}) {
  const storageKey='prescription-icon-playground-v1:'+source+':'+JSON.stringify(parameters);
  const [draft,setDraft]=useState<Draft>(()=>{
    const initial={source:iconSource(source),settings:{[source]:parameters}};
    try{const saved=JSON.parse(localStorage.getItem(storageKey)??'null');return saved&&iconSources.some(source=>source.id===saved.source)&&saved.settings&&typeof saved.settings==='object'?saved:initial;}catch{return initial;}
  });
  useStoredJson('localStorage',storageKey,draft);
  const family=iconSource(draft.source),current=draft.settings[family]??{};
  const parametersWithLegacy={weight:readIconDraft(family).weight,...current};
  return <div className="icon-playground"><style>{css}</style><main><IconSpecimen source={family} parameters={parametersWithLegacy} reduced={reduced}/></main><aside><h1>图标工作台</h1><ChoiceGroup label="图标体系" value={family} options={iconSources.map(source=>({id:source.id,label:source.label}))} onChange={source=>setDraft(value=>({...value,source}))}/><IconControls source={family} parameters={parametersWithLegacy} onChange={parameters=>setDraft(value=>({...value,settings:{...value.settings,[family]:parameters}}))}/></aside></div>;
}

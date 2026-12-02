import {useState,type ReactNode} from 'react';
import {useStoredJson} from '../../../hooks/useStoredJson';
import {TableControls} from './TableControls';
import {resetTableDemo,type TableParameters} from './model';
import css from '../../../styles/table-lab.css?inline';
export default function TableProject({source,parameters={},children}:{source:string;parameters?:TableParameters;children:(parameters:TableParameters)=>ReactNode}){
 const key='prescription-table-project-v1:'+source+':'+JSON.stringify(parameters);
 const [draft,setDraft]=useState<TableParameters>(()=>{try{const saved=JSON.parse(localStorage.getItem(key)??'null');return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:parameters;}catch{return parameters;}});
 useStoredJson('localStorage',key,draft);
 return <div className="table-project"><style>{css}</style><main>{children(draft)}</main><aside><h1>表格设置</h1><TableControls parameters={draft} onChange={setDraft}/><button className="table-project-reset" onClick={()=>resetTableDemo(source)}>重置演示</button></aside></div>;
}

import {useState} from 'react';
import CodeEditor from '../../../atlas/collections/CodeEditor';
import {useTaskActions} from './task-actions';
import {Button} from '../ui/button';
export default function TaskConfiguration(){
 const {tasks,replaceTasks}=useTaskActions(),[draft,setDraft]=useState(()=>JSON.stringify(tasks,null,2)),[saved,setSaved]=useState(false),[error,setError]=useState('');
 return <details className="task-configuration" onToggle={event=>{if(event.currentTarget.open){setDraft(JSON.stringify(tasks,null,2));setSaved(false);setError('');}}}><summary style={{cursor:'pointer',padding:'12px 0'}}>任务配置</summary><CodeEditor content={draft} label="任务 JSON 配置" onChange={value=>{setDraft(value);setSaved(false);setError('');}}/>{error&&<p role="alert">{error}</p>}<div style={{display:'flex',justifyContent:'flex-end',gap:12,paddingTop:16}}><Button variant="outline" onClick={()=>{setDraft(JSON.stringify(tasks,null,2));setError('');setSaved(false);}}>恢复当前任务</Button><Button onClick={()=>{try{if(replaceTasks(JSON.parse(draft)))setSaved(true);}catch{setError('JSON 格式有误');}}}>{saved?'已应用':'应用配置'}</Button></div></details>;
}

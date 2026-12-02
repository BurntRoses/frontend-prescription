import {useState} from 'react';
import {Check,ArrowCounterClockwise} from '@phosphor-icons/react';
import {copyExamples,copyTones} from '../../data/copy-library';
import {SystemPages} from './SystemPages';
import {Surface} from './SystemEffects';
import {SystemButton} from './SystemPrimitives';
export function VoiceSpecimen({toneId,scenarioId}:{toneId:string;scenarioId:string}){
 const example=copyExamples.find(e=>e.id===scenarioId)??copyExamples[0],tone=copyTones.find(t=>t.id===toneId)??copyTones[0],voice=example.voices[tone.id];
 const [states,setStates]=useState<Record<string,{saved:boolean;removed:boolean}>>({});
 const {saved=false,removed=false}=states[example.id]??{};
 const setSaved=(value:boolean)=>setStates(s=>({...s,[example.id]:{...s[example.id],saved:value}}));
 const setRemoved=(value:boolean)=>setStates(s=>({...s,[example.id]:{...s[example.id],removed:value}}));
 const save=async()=>{await new Promise(resolve=>setTimeout(resolve,500));localStorage.setItem('prescription-copy-sample-'+example.id,JSON.stringify({tone:tone.id,title:voice.title}));setSaved(true);setRemoved(false);};
 return <div className="ds-voice-specimen"><SystemPages label="文案" brand={example.brand} resetKey={example.id} pages={[
  {id:'page',label:'页面',content:<div className="ds-voice-page"><header><h1>{voice.title}</h1><p>{voice.value}</p></header><Surface><section><h2>{example.entity}</h2><dl className="ds-summary">{example.fields.map(field=><div key={field.id}><dt>{field.label}</dt><dd>{field.placeholder??(field.type==='date'?'2026 年 11 月 20 日':'林禾')}</dd></div>)}</dl><SystemButton onAction={save} success={example.base.success} busyLabel={example.base.loading}>{example.base.cta}</SystemButton></section></Surface>{saved&&<div className="ds-voice-result" role="status"><Check/>{example.base.success}</div>}</div>},
  {id:'states',label:'状态',content:<div className="ds-voice-states"><h1>操作与状态</h1><Surface><section><h2>空状态</h2><div className="ds-empty">{example.base.empty}</div><SystemButton onAction={save} success={example.base.success} busyLabel={example.base.loading}>{example.base.cta}</SystemButton></section></Surface><Surface><section><h2>输入错误</h2><div className="ds-error">{example.base.error}</div></section></Surface><Surface><section><h2>移除与恢复</h2><div className="ds-inline-result"><span>{removed?example.base.empty:example.entity}</span><SystemButton variant="secondary" onAction={()=>setRemoved(!removed)} success={removed?example.base.restored:'已移除'}>{removed?<><ArrowCounterClockwise/>{example.base.undo}</>:'移除'+example.entity}</SystemButton></div></section></Surface></div>},
 ]}/></div>;
}

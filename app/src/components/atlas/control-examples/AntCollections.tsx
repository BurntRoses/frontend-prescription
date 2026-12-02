import { useState } from 'react';
import { Button, Result, Form, Input, Select, Space, Steps, Typography, Progress } from 'antd';
import { useProgressJob } from './model';

export function AntSteps({thumbnail=false}:{thumbnail?:boolean}) {
 const [step,setStep]=useState(0),[name,setName]=useState('交互组件'),[scope,setScope]=useState('设计系统'),[error,setError]=useState(false),[done,setDone]=useState(false);
 const next=()=>{if(!name.trim()){setError(true);return;}if(step<2)setStep(step+1);else setDone(true);};
 const navigation=<Steps type={thumbnail?"dot":"default"} responsive={!thumbnail} styles={thumbnail?{itemTitle:{fontSize:12,whiteSpace:"nowrap"}}:undefined} current={done?3:step} onChange={value=>{setDone(false);setStep(value);}} size="small" items={(thumbnail?['集合','范围']:['集合','范围','确认']).map(title=>({title}))}/>;
 if(thumbnail)return navigation;
 return <Space direction="vertical" size="large" style={{width:'100%'}}>{navigation}{done?<Result status="success" title={name+'已建立'}/>:step===0?<Form layout="vertical"><Form.Item label="集合名称" validateStatus={error?'error':undefined} help={error?'请输入集合名称':undefined}><Input aria-label="集合名称" value={name} onChange={e=>{setName(e.target.value);setError(false);}}/></Form.Item></Form>:step===1?<Form layout="vertical"><Form.Item label="资源范围"><Select aria-label="资源范围" value={scope} onChange={setScope} options={['设计系统','动态语言','字体排版'].map(value=>({value,label:value}))}/></Form.Item></Form>:<Typography.Paragraph>{name} · {scope} · 操作按钮、文本输入、搜索选择</Typography.Paragraph>}<Space>{done?<Button onClick={()=>{setDone(false);setStep(0);}}>新建集合</Button>:<>{step>0&&<Button onClick={()=>setStep(step-1)}>上一步</Button>}<Button type="primary" onClick={next}>{step===2?'建立集合':'下一步'}</Button></>}</Space></Space>;
}

export function AntProgress({reduced=false}:{reduced?:boolean}) {
 const job=useProgressJob(reduced);
 return <Space direction="vertical" size="large" style={{width:'100%'}}><Space size={28}><Progress type="circle" percent={job.progress} size={90}/><div style={{width:180}}><Progress percent={job.progress} status={job.running?'active':undefined}/></div></Space><Button onClick={job.toggle}>{job.label}</Button></Space>;
}

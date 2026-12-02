import { useState } from 'react';
import { Button, Group, Select, Stack, Text, TextInput, Stepper, Paper, Progress, RingProgress, SemiCircleProgress } from '@mantine/core';
import { useProgressJob } from './model';

export function MantineSteps({thumbnail=false}:{thumbnail?:boolean}) {
 const [step,setStep]=useState(0),[name,setName]=useState('交互组件'),[scope,setScope]=useState<string|null>('设计系统'),[error,setError]=useState(false),[done,setDone]=useState(false);
 const next=()=>{if(!name.trim()){setError(true);return;}if(step<2)setStep(step+1);else setDone(true);};
 const navigation=<Stepper styles={thumbnail?{separator:{minWidth:12,marginInline:6}}:undefined} size={thumbnail?"xs":"md"} active={done?3:step} onStepClick={value=>{setDone(false);setStep(value);}}><Stepper.Step label={thumbnail?undefined:"集合"}/><Stepper.Step label={thumbnail?undefined:"范围"}/><Stepper.Step label={thumbnail?undefined:"确认"}/><Stepper.Completed><Paper p="lg"><Text fw={600}>{name}已建立</Text><Text mt="sm">{scope} · 3 个组件</Text></Paper></Stepper.Completed></Stepper>;
 if(thumbnail)return navigation;
 return <Stack gap="xl">{navigation}{!done&&(step===0?<TextInput label="集合名称" value={name} error={error?'请输入集合名称':undefined} onChange={e=>{setName(e.currentTarget.value);setError(false);}}/>:step===1?<Select label="资源范围" value={scope} onChange={setScope} data={['设计系统','动态语言','字体排版']} allowDeselect={false}/>:<Paper p="lg" bg="var(--mantine-color-gray-0)"><Text fw={600}>{name}</Text><Text mt="sm">{scope} · 操作按钮、文本输入、搜索选择</Text></Paper>)}<Group justify="flex-end">{done?<Button variant="light" onClick={()=>{setDone(false);setStep(0);}}>新建集合</Button>:<>{step>0&&<Button variant="default" onClick={()=>setStep(step-1)}>上一步</Button>}<Button onClick={next}>{step===2?'建立集合':'下一步'}</Button></>}</Group></Stack>;
}

export function MantineProgress({name,reduced=false}:{name:string;reduced?:boolean}) {
 const job=useProgressJob(reduced);
 return <Stack gap="lg">{name==='RingProgress'?<RingProgress sections={[{value:job.progress,color:job.progress===100?'teal':'blue'}]} label={<Text ta="center" fw={600}>{job.progress}%</Text>}/>:name==='SemiCircleProgress'?<SemiCircleProgress value={job.progress} label={job.progress+'%'}/>:<Progress value={job.progress} size="lg" radius="xl" color={job.progress===100?'teal':'blue'} aria-label="整理进度"/>}<Button variant="light" onClick={job.toggle}>{job.label}</Button></Stack>;
}

import { useState } from 'react';
import { Box, Button, FormControl, InputLabel, LinearProgress, MenuItem, Select, Stack, Step, StepButton, Stepper, TextField, Typography } from '@mui/material';
import { useProgressJob } from './model';

export function MaterialSteps({thumbnail=false}:{thumbnail?:boolean}) {
 const [step,setStep]=useState(0),[name,setName]=useState('交互组件'),[scope,setScope]=useState('设计系统'),[error,setError]=useState(false),[done,setDone]=useState(false);
 const next=()=>{if(!name.trim()){setError(true);return;}if(step<2)setStep(step+1);else setDone(true);};
 const navigation=<Stepper sx={thumbnail?{"& .MuiStep-root":{padding:0},"& .MuiStepLabel-iconContainer":{paddingRight:4},"& .MuiSvgIcon-root":{fontSize:20}}:undefined} activeStep={done?3:step} nonLinear>{(thumbnail?['集合','范围']:['集合','范围','确认']).map((label,index)=><Step key={label} completed={done||step>index}><StepButton onClick={()=>{setDone(false);setStep(index);}}>{label}</StepButton></Step>)}</Stepper>;
 if(thumbnail)return navigation;
 return <Stack spacing={4}>{navigation}{done?<Box><Typography variant="h6">{name}已建立</Typography><Typography sx={{mt:1}}>{scope} · 3 个组件</Typography></Box>:step===0?<TextField label="集合名称" size="small" value={name} error={error} helperText={error?'请输入集合名称':undefined} onChange={e=>{setName(e.target.value);setError(false);}}/>:step===1?<FormControl size="small"><InputLabel id="material-collection-scope">资源范围</InputLabel><Select labelId="material-collection-scope" label="资源范围" value={scope} onChange={e=>setScope(e.target.value)}>{['设计系统','动态语言','字体排版'].map(label=><MenuItem key={label} value={label}>{label}</MenuItem>)}</Select></FormControl>:<Typography>{name} · {scope} · 操作按钮、文本输入、搜索选择</Typography>}<Stack direction="row" spacing={2} sx={{justifyContent:'flex-end'}}>{done?<Button onClick={()=>{setDone(false);setStep(0);}}>新建集合</Button>:<>{step>0&&<Button onClick={()=>setStep(step-1)}>上一步</Button>}<Button variant="contained" onClick={next}>{step===2?'建立集合':'下一步'}</Button></>}</Stack></Stack>;
}

export function MaterialProgress({reduced=false}:{reduced?:boolean}) {
 const job=useProgressJob(reduced);
 return <Stack spacing={3}><Stack direction="row" sx={{justifyContent:'space-between'}}><Typography>资源整理</Typography><Typography>{job.progress}%</Typography></Stack><LinearProgress variant="determinate" value={job.progress} color={job.progress===100?'success':'primary'} sx={reduced?{'& .MuiLinearProgress-bar':{transition:'none'}}:undefined}/><Button variant="outlined" onClick={job.toggle}>{job.label}</Button></Stack>;
}

import {useEffect,useRef,useState} from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {CloseIcon,DownloadIcon,UndoIcon} from '../icons';
import {tiers} from './Pricing';
export type ProjectTask={id:string;title:string;done:boolean};
export type Project={name:string;tasks:ProjectTask[];createdAt:string};
export default function ProjectDialog({open,onClose,project,onChange,plan}:{open:boolean;onClose:()=>void;project:Project|null;onChange:(project:Project)=>void;plan:string}){
 const [task,setTask]=useState(''),[error,setError]=useState(false),[removed,setRemoved]=useState<{task:ProjectTask;index:number}|null>(null),[exported,setExported]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);useEffect(()=>()=>clearTimeout(timer.current),[]);
 const panel=useRef<HTMLDivElement>(null);
 if(!project)return null;
 const completed=project.tasks.filter(item=>item.done).length;
 const add=()=>{if(!task.trim()){setError(true);return;}onChange({...project,tasks:[...project.tasks,{id:crypto.randomUUID(),title:task.trim(),done:false}]});setTask('');setError(false);};
 const download=()=>{const doc=panel.current?.ownerDocument??document;const blob=new Blob([JSON.stringify({schema:'pu-xi/project-v1',...project,plan},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=doc.createElement('a');link.href=url;link.download=(project.name||'项目')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setExported(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setExported(false),1600);};
 return <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="marketing-project-title"><DialogTitle component="div" sx={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:2}}><Typography component="h2" variant="h6" id="marketing-project-title">{project.name}</Typography><IconButton aria-label="关闭项目" onClick={onClose}><CloseIcon/></IconButton></DialogTitle><DialogContent ref={panel}><Stack spacing={3} sx={{pt:1}}><Box sx={{display:'flex',justifyContent:'space-between',gap:2}}><Typography sx={{fontSize:15,color:'text.secondary'}}>{tiers.find(tier=>tier.id===plan)?.title??'个人'}方案</Typography><Typography sx={{fontSize:15}}>{completed} / {project.tasks.length} 已完成</Typography></Box><LinearProgress variant="determinate" value={project.tasks.length?completed/project.tasks.length*100:0} aria-label="项目进度"/><TextField label="项目名称" value={project.name} onChange={event=>onChange({...project,name:event.target.value})} slotProps={{htmlInput:{maxLength:60}}} fullWidth/><Box component="form" onSubmit={event=>{event.preventDefault();add();}} sx={{display:'flex',gap:1,alignItems:'start'}}><TextField value={task} placeholder="添加任务" onChange={event=>{setTask(event.target.value);if(error)setError(!event.target.value.trim());}} error={error} helperText={error?'请填写任务名称':undefined} slotProps={{htmlInput:{'aria-label':'新任务',maxLength:100}}} fullWidth/><Button type="submit" variant="contained" sx={{minHeight:40}}>添加</Button></Box><Stack component="ul" spacing={1} sx={{m:0,p:0,listStyle:'none'}}>{project.tasks.map((item,index)=><Box component="li" key={item.id} sx={{display:'flex',gap:1,alignItems:'center',minHeight:52}}><Checkbox checked={item.done} onChange={event=>onChange({...project,tasks:project.tasks.map(current=>current.id===item.id?{...current,done:event.target.checked}:current)})} slotProps={{input:{'aria-label':'完成'+item.title}}}/><Typography sx={{fontSize:16,flex:1,textDecoration:item.done?'line-through':undefined,color:item.done?'text.secondary':'text.primary',overflowWrap:'anywhere'}}>{item.title}</Typography><IconButton aria-label={'删除'+item.title} onClick={()=>{setRemoved({task:item,index});onChange({...project,tasks:project.tasks.filter(current=>current.id!==item.id)});}}><CloseIcon fontSize="small"/></IconButton></Box>)}{!project.tasks.length&&<Typography sx={{fontSize:16,color:'text.secondary',py:3}}>添加第一项任务</Typography>}</Stack>{removed&&<Alert severity="info" action={<Button startIcon={<UndoIcon/>} onClick={()=>{const tasks=[...project.tasks];tasks.splice(removed.index,0,removed.task);onChange({...project,tasks});setRemoved(null);}}>撤销</Button>}>已删除{removed.task.title}</Alert>}</Stack></DialogContent><DialogActions sx={{px:3,pb:3}}><Button startIcon={<DownloadIcon/>} onClick={download}>{exported?'已导出':'导出项目'}</Button><Button variant="contained" onClick={onClose}>完成</Button></DialogActions></Dialog>;
}

import {useEffect,useState} from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import {Play,Pause,ArrowCounterClockwise,Check,Plus,ListChecks,SunHorizon} from '@phosphor-icons/react';
import {GlassScene} from './GlassScene';
import {GlassButton,GlassSegmented} from './GlassPrimitives';
import {landmarks} from './landmarks';
import {useStoredDraft} from '../../../hooks/useStoredDraft';
import {focusSeconds,pauseFocus,startFocus,type FocusClock} from './focus-model';
import type {GlassParameters} from '../../../data/glass-settings';

type Task={id:string;title:string;done:boolean};
const defaults={clock:{duration:25,remaining:1500,deadline:null} as FocusClock,tasks:[{id:'outline',title:'整理项目提纲',done:false},{id:'review',title:'复核组件状态',done:false},{id:'archive',title:'归档本周资料',done:true}] as Task[],active:'outline',wallpaper:0};
const wallpapers=[landmarks[4],landmarks[1],landmarks[5]];
export function GlassFocus({parameters,reduced=false}:{parameters?:GlassParameters;reduced?:boolean}){
 const [draft,setDraft]=useStoredDraft('localStorage','prescription-glass-focus',defaults),[now,setNow]=useState(Date.now),[showTasks,setShowTasks]=useState(false),[title,setTitle]=useState('');
 const seconds=focusSeconds(draft.clock,now),running=draft.clock.deadline!==null&&seconds>0,active=draft.tasks.find(task=>task.id===draft.active&&!task.done);
 useEffect(()=>{if(draft.clock.deadline===null)return;const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,250);return()=>clearInterval(timer);},[draft.clock.deadline]);
 useEffect(()=>{if(draft.clock.deadline!==null&&seconds===0)setDraft(current=>({...current,clock:{...current.clock,deadline:null,remaining:0}}));},[seconds,draft.clock.deadline,setDraft]);
 const toggle=()=>{const time=Date.now();setNow(time);setDraft(current=>({...current,clock:running?pauseFocus(current.clock,time):startFocus(current.clock,time)}));};
 const reset=()=>{setNow(Date.now());setDraft(current=>({...current,clock:{...current.clock,remaining:current.clock.duration*60,deadline:null}}));};
 const complete=(id:string,done:boolean)=>setDraft(current=>({...current,tasks:current.tasks.map(task=>task.id===id?{...task,done}:task)}));
 const add=()=>{const value=title.trim();if(!value)return;const id=crypto.randomUUID();setDraft(current=>({...current,tasks:[...current.tasks,{id,title:value,done:false}],active:id}));setTitle('');};
 const photo=wallpapers[draft.wallpaper%wallpapers.length];
 return <GlassScene parameters={parameters} reduced={reduced} className="lgs-focus" sampleKey={photo.id+':focus'} background={<><img className="lgs-photo" src={photo.image} alt="" draggable={false}/><div className="lgs-focus-shade" data-glass-scrim="0.24"/></>}>
  {({width,height,compact,hit,layer})=>{
   const tasksOpen=!compact||showTasks,taskWidth=compact?Math.min(336,width-32):304;
   return <>
    <header className="lgs-focus-heading"><h1>专注</h1><span>{photo.name}</span></header>
    {layer('focus-tools',<div className="lgs-gallery-tools"><GlassButton icon aria-label="切换环境" onClick={()=>setDraft(current=>({...current,wallpaper:(current.wallpaper+1)%wallpapers.length}))}><SunHorizon size={23}/></GlassButton>{compact&&<GlassButton icon aria-label={showTasks?'收起任务':'展开任务'} aria-pressed={showTasks} onClick={()=>setShowTasks(!showTasks)}><ListChecks size={23}/></GlassButton>}</div>,width-(compact?104:56)-20,20,compact?104:56,hit+8)}
    {(!compact||!showTasks)&&<><div className="lgs-focus-clock" style={{right:compact?0:taskWidth+48}}><span>{active?.title??'专注时段'}</span><output aria-label="剩余时间" aria-live={seconds===0?'polite':'off'}>{String(Math.floor(seconds/60)).padStart(2,'0')}<i>:</i>{String(seconds%60).padStart(2,'0')}</output></div>{layer('timer',<div className="lgs-timer-actions"><GlassButton primary onClick={toggle}>{running?<Pause size={19} weight="fill"/>:<Play size={19} weight="fill"/>}{running?'暂停':seconds===0?'再来一轮':'开始'}</GlassButton><GlassButton icon aria-label="重置计时" onClick={reset}><ArrowCounterClockwise size={22}/></GlassButton></div>,(width-(compact?0:taskWidth+48)-192)/2,height*.44+100,192,hit+12)}</>}
    {tasksOpen&&layer('tasks',<div className="lgs-focus-tasks"><h2>今日任务</h2><div className="lgs-focus-task-list">{draft.tasks.map(task=><div className="lgs-focus-task" key={task.id} data-done={task.done}><Checkbox.Root className="lgs-task-check" aria-label={'完成'+task.title} checked={task.done} onCheckedChange={value=>complete(task.id,value===true)}><Checkbox.Indicator><Check size={17} weight="bold"/></Checkbox.Indicator></Checkbox.Root><button type="button" aria-pressed={!task.done&&draft.active===task.id} onClick={()=>setDraft(current=>({...current,active:task.id}))}>{task.title}</button></div>)}</div><form onSubmit={event=>{event.preventDefault();add();}}><input aria-label="新任务" placeholder="添加任务" maxLength={60} value={title} onChange={event=>setTitle(event.target.value)}/><GlassButton icon type="submit" aria-label="添加任务" disabled={!title.trim()}><Plus size={22}/></GlassButton></form></div>,compact?(width-taskWidth)/2:width-taskWidth-24,compact?110:112,taskWidth,Math.max(220,Math.min(400,height-232)),28,'regular')}
    {layer('duration',<GlassSegmented label="专注时长" items={[{id:'15',label:'15 分钟'},{id:'25',label:'25 分钟'},{id:'50',label:'50 分钟'}]} value={String(draft.clock.duration)} onChange={value=>{const duration=Number(value);setNow(Date.now());setDraft(current=>({...current,clock:{duration,remaining:duration*60,deadline:null}}));}}/>,(width-Math.min(312,width-32))/2,height-hit-32,Math.min(312,width-32),hit+12)}
   </>;
  }}
 </GlassScene>;
}

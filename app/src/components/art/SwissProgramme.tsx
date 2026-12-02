import {useStoredJson} from '../../hooks/useStoredJson';
import {useEffect, useId, useRef, useState, type CSSProperties} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import * as RadioGroup from '@radix-ui/react-radio-group';
import * as Dialog from '@radix-ui/react-dialog';
import * as Toggle from '@radix-ui/react-toggle';
import {ArrowDown, ArrowUpRight, ArrowCounterClockwise, Check, DownloadSimple, GridFour, X} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {useSystemColorMode} from '../../hooks/useSystemColorMode';
import {resolveFoundation} from '../../data/foundations';
import {normaliseProgrammeState, programmeCalendar, programmeDays, visibleProgramme, type ProgrammeState, type ProgrammeFilter} from '../../data/swiss-programme';
import {useFoundationGrid} from '../foundations/FoundationGrid';

const storageKey = 'prescription-art-v1-swiss';
const filters: {id: ProgrammeFilter; label: string}[] = [{id:'all',label:'全部'}, {id:'talk',label:'讲座'}, {id:'workshop',label:'工作坊'}, {id:'booked',label:'已预约'}];
const ease = [.22, .8, .22, 1] as const;

function ProgrammeArtwork({day, reduced}: {day: string; reduced: boolean}) {
  const id = useId();
  return <svg className="sw-artwork" viewBox="0 0 440 440" aria-hidden="true">
    <defs><clipPath id={id}><rect width="440" height="440"/></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <motion.g animate={{rotate: day === 'sat' ? -18 : 18}} style={{transformOrigin:'220px 220px'}} transition={{duration:reduced?0:.7,ease}}>
        {Array.from({length:15}, (_, index) => <circle key={index} cx="220" cy="220" r={38+index*14} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${(38+index*14)*Math.PI*1.5} ${(38+index*14)*Math.PI*.5}`} transform={`rotate(${index*2} 220 220)`}/>)}
      </motion.g>
      <motion.circle fill="var(--art-accent)" r="64" animate={{cx:day==='sat'?289:153,cy:day==='sat'?142:298}} transition={{duration:reduced?0:.7,ease}}/>
    </g>
  </svg>;
}

/** Shared tracks drive the actual composition and its optional proofing overlay. */
export function SwissProgramme({recipe, reduced}: {recipe: RecipeV2; reduced: boolean}) {
  const {ref,grid,style:gridStyle} = useFoundationGrid(recipe);
  const systemMode=useSystemColorMode(),tokens = resolveFoundation(recipe,systemMode,grid.width);
  const [state,setState] = useState<ProgrammeState>(() => {try {return normaliseProgrammeState(JSON.parse(localStorage.getItem(storageKey)??'null'));} catch {return normaliseProgrammeState(null);}});
  const [guides,setGuides] = useState(false);
  const [opened,setOpened] = useState<string|null>(null);
  const [cancelled,setCancelled] = useState<string|null>(null);
  const [exported,setExported] = useState<'idle'|'done'|'error'>('idle');
  const receiptTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const programme = useRef<HTMLElement>(null);
  const rows = visibleProgramme(state);
  const day = programmeDays.find(item=>item.id===state.day)!;
  const headerId = useId();
 useStoredJson('localStorage',storageKey,state);
  useEffect(()=>()=>{if(receiptTimer.current)clearTimeout(receiptTimer.current);},[]);
  const toggleBooking = (id:string, booked:boolean) => {
    setState(old=>({...old,booked:booked?[...new Set([...old.booked,id])]:old.booked.filter(value=>value!==id)}));
    setCancelled(booked?null:id); setExported('idle');
  };
  const download = () => {
    try {
      const url=URL.createObjectURL(new Blob([programmeCalendar(state.booked)],{type:'text/calendar;charset=utf-8'}));
      const anchor=document.createElement('a');anchor.href=url;anchor.download='平面设计周-我的日程.ics';anchor.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);setExported('done');
    } catch {setExported('error');}
    if(receiptTimer.current)clearTimeout(receiptTimer.current);
    receiptTimer.current=setTimeout(()=>setExported('idle'),2200);
  };
  const timeSpan = Math.max(1,Math.round(grid.columns/6));
  const actionSpan = Math.max(1,Math.round(grid.columns/5));
  const style = {...gridStyle,
    '--sw-main':grid.main,'--sw-aside':grid.aside,'--sw-time':timeSpan,'--sw-action':actionSpan,
    '--sw-title':grid.columns-timeSpan-actionSpan,'--sw-main-start':timeSpan+1,
    '--sw-inside':tokens.spacing.inside+'px','--sw-group':tokens.spacing.group+'px','--sw-section':tokens.spacing.section+'px',
    '--sw-hit':tokens.control.hitArea+'px',
  } as CSSProperties;
  return <div className="sw-host" ref={ref} data-split={grid.split} data-columns={grid.columns} data-input={tokens.environment.input} data-guides={guides} style={style}>
    <main className="sw-page">
      {guides&&<div className="sw-guides" aria-hidden="true">{Array.from({length:grid.columns},(_,i)=><span key={i}/>)}</div>}
      <header className="sw-mast sw-tracks"><strong>平面设计周</strong><span>杭州 · 城市设计馆</span><button className="sw-icon" type="button" aria-label="网格校对" aria-pressed={guides} onClick={()=>setGuides(value=>!value)}><GridFour size={21}/></button></header>
      <section className="sw-hero sw-tracks" aria-labelledby={headerId}>
        <div className="sw-headline"><span className="sw-edition">第七届</span><h1 id={headerId}>文字<br/>与秩序</h1></div>
        <div className="sw-poster"><ProgrammeArtwork day={state.day} reduced={reduced}/></div>
        <div className="sw-hero-meta"><span>2026<br/>11.21—22</span><span>字体 · 图像 · 出版<br/>六场讲座与工作坊</span></div>
        <button type="button" className="sw-programme-link" onClick={()=>programme.current?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'})}>查看日程<ArrowDown size={22}/></button>
      </section>
      <section className="sw-programme sw-tracks" aria-label="活动日程" ref={programme}>
        <div className="sw-programme-heading"><h2>日程</h2></div>
        <RadioGroup.Root className="sw-days" aria-label="活动日期" value={state.day} onValueChange={value=>{setState(old=>({...old,day:value==='sun'?'sun':'sat'}));setCancelled(null);}}>
          {programmeDays.map(item=><RadioGroup.Item key={item.id} value={item.id}><span>{item.date}</span>{item.weekday}</RadioGroup.Item>)}
        </RadioGroup.Root>
        <div className="sw-toolbar">
          <RadioGroup.Root className="sw-filters" aria-label="日程类型" value={state.filter} onValueChange={value=>setState(old=>({...old,filter:value as ProgrammeFilter}))}>{filters.map(filter=><RadioGroup.Item key={filter.id} value={filter.id}>{filter.label}{filter.id==='booked'&&state.booked.length>0&&<span>{state.booked.length}</span>}</RadioGroup.Item>)}</RadioGroup.Root>
          <button type="button" className="sw-export" disabled={!state.booked.length} onClick={download}>{exported==='done'?<Check size={18}/>:<DownloadSimple size={18}/>}<span>{exported==='done'?'已导出':exported==='error'?'重新导出':'导出日程'}</span></button>
        </div>
        {cancelled&&<div className="sw-undo" role="status"><span>已取消预约</span><button type="button" onClick={()=>toggleBooking(cancelled,true)}><ArrowCounterClockwise size={17}/>撤销</button></div>}
        <div className="sw-sessions">
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map(item=><motion.article className="sw-session sw-tracks" key={item.id} layout={reduced?false:'position'} initial={{opacity:0,y:reduced?0:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduced?0:.24,ease}}>
              <div className="sw-time"><time dateTime={`2026-11-${state.day==='sat'?'21':'22'}T${item.time}:00+08:00`}>{item.time}</time><span>{item.kind==='talk'?'讲座':'工作坊'}</span></div>
              <Dialog.Root open={opened===item.id} onOpenChange={open=>setOpened(open?item.id:null)}>
                <Dialog.Trigger asChild><button type="button" className="sw-session-title" aria-label={'查看'+item.title}><h3>{item.title}<ArrowUpRight size={22}/></h3><span>{item.speaker} · {item.room}</span></button></Dialog.Trigger>
                <Dialog.Portal container={ref.current?.ownerDocument.body}><Dialog.Overlay className="sw-dialog-shade"/><Dialog.Content className="sw-dialog" style={{'--art-bg':tokens.colors.background,'--art-ink':tokens.colors.ink,'--art-action':tokens.colors.accent,'--art-muted':tokens.colors.muted,'--art-font':tokens.font,'--sw-hit':tokens.control.hitArea+'px','--sw-rule':tokens.colors.line} as CSSProperties} aria-describedby={`${headerId}-summary-${item.id}`}>
                  <div className="sw-dialog-top"><span>{day.date} · {item.time}—{item.end}</span><Dialog.Close asChild><button type="button" className="sw-icon" aria-label="关闭活动详情"><X size={22}/></button></Dialog.Close></div>
                  <Dialog.Title>{item.title}</Dialog.Title><Dialog.Description id={`${headerId}-summary-${item.id}`}>{item.summary}</Dialog.Description>
                  <ul>{item.agenda.map(topic=><li key={topic}>{topic}</li>)}</ul>
                  <dl><div><dt>主讲</dt><dd>{item.speaker} · {item.role}</dd></div><div><dt>地点</dt><dd>{item.room}</dd></div></dl>
                  <Toggle.Root className="sw-book sw-dialog-book" pressed={state.booked.includes(item.id)} onPressedChange={pressed=>toggleBooking(item.id,pressed)} aria-label={(state.booked.includes(item.id)?'取消预约':'预约')+item.title}>{state.booked.includes(item.id)?<><Check size={18}/>已预约</>:<>预约活动<ArrowUpRight size={20}/></>}</Toggle.Root>
                </Dialog.Content></Dialog.Portal>
              </Dialog.Root>
              <Toggle.Root className="sw-book" pressed={state.booked.includes(item.id)} onPressedChange={pressed=>toggleBooking(item.id,pressed)} aria-label={(state.booked.includes(item.id)?'取消预约':'预约')+item.title}>{state.booked.includes(item.id)?<><Check size={18}/>已预约</>:<>预约<ArrowUpRight size={20}/></>}</Toggle.Root>
            </motion.article>)}
          </AnimatePresence>
          {!rows.length&&<div className="sw-empty"><span>{state.filter==='booked'?'当天暂无预约':'当天没有这类活动'}</span><button type="button" onClick={()=>setState(old=>({...old,filter:'all'}))}>显示全部</button></div>}
        </div>
      </section>
      <footer className="sw-footer sw-tracks"><span>城市设计馆<br/>杭州 · 良渚</span><span>11 月 21—22 日<br/>10:00—17:00</span><span className="sw-footer-mark" aria-hidden="true">07</span></footer>
    </main>
  </div>;
}

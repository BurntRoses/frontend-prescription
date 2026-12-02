import {useId,useRef,type KeyboardEvent,type ReactNode} from 'react';
import {ArrowLeft} from '@phosphor-icons/react';
import {motion} from 'motion/react';
import {SwitchControl} from '../studio/ControlPrimitives';
import {useWorkbenchMotion} from '../studio/useWorkbenchMotion';
import {studioMotion} from '../../data/studio-motion';
import './asset-flow.css';

type Props<T extends string>={
  label:string; title:string; className?:string; steps:readonly {id:T;label:string}[]; step:T;
  onStep:(step:T)=>void; onExit:()=>void; included?:boolean; onInclude?:(value:boolean)=>void;
  children:ReactNode;
};

export function AssetFlowFrame<T extends string>({label,title,className='',steps,step,onStep,onExit,included,onInclude,children}:Props<T>){
  const id=useId(), tabs=useRef<HTMLDivElement>(null), reduced=useWorkbenchMotion();
  const hasTabs=steps.length>1;
  function navigate(event:KeyboardEvent<HTMLButtonElement>){
    if(event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const index=steps.findIndex(option=>option.id===step);
    const next=event.key==='Home'?0:event.key==='End'?steps.length-1:(index+(event.key==='ArrowRight'?1:-1)+steps.length)%steps.length;
    tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus({preventScroll:true});
    onStep(steps[next].id);
  }
  return <div className={'asset-workbench '+className} aria-label={label} data-step={step} data-reduced={reduced}>
    <header className="asset-flow-toolbar">
      <button type="button" className="asset-flow-directory" onClick={onExit}><ArrowLeft size={16} aria-hidden="true"/>组件目录</button>
      <h2 id={id+'-title'}>{title}</h2>
      {onInclude&&<div className="asset-flow-actions"><SwitchControl label="选用组件" aria-label={'选用'+title} checked={!!included} onChange={onInclude}/></div>}
    </header>
    {hasTabs&&<div ref={tabs} className="asset-flow-tabs" role="tablist" aria-label={label}>{steps.map(option=><button type="button" role="tab" id={id+'-'+option.id} key={option.id} aria-selected={option.id===step} aria-controls={id+'-panel-'+option.id} tabIndex={option.id===step?0:-1} onKeyDown={navigate} onClick={()=>onStep(option.id)}>{option.label}</button>)}</div>}
    {steps.map(option=>option.id===step?<motion.section key={step} id={id+'-panel-'+step} className="asset-flow-panel" role={hasTabs?'tabpanel':undefined} aria-labelledby={hasTabs?id+'-'+step:id+'-title'} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={reduced?{duration:0}:{...studioMotion.enter,duration:.16}}>{children}</motion.section>:hasTabs?<section key={option.id} hidden role="tabpanel" aria-labelledby={id+'-'+option.id} id={id+'-panel-'+option.id}/>:null)}
  </div>;
}

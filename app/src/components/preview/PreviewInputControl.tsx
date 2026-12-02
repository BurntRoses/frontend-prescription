import {useRef} from 'react';
import {IconButton} from '../studio/ControlPrimitives';
import * as Popover from '@radix-ui/react-popover';
import {Check,HandTap,MouseSimple,Devices} from '@phosphor-icons/react';
import {usePreviewValue} from './PreviewState';
import {useControlPortal} from '../studio/useControlPortal';
export type PreviewInput='project'|'pointer'|'touch'|'hybrid';
const inputs=[{id:'project',label:'沿用项目'},{id:'pointer',label:'鼠标键盘'},{id:'touch',label:'触屏'},{id:'hybrid',label:'混合输入'}] as const;
export function usePreviewInput(scope:string){return usePreviewValue<PreviewInput>(scope+'.input','project');}
export function PreviewInputControl({value,onChange}:{value:PreviewInput;onChange:(value:PreviewInput)=>void}){
 const {container,attachTrigger}=useControlPortal();
 const panel=useRef<HTMLDivElement>(null);
 const label=inputs.find(input=>input.id===value)!.label;
 return <Popover.Root>
  <Popover.Trigger asChild><IconButton ref={attachTrigger} className="foundation-icon-button preview-input-trigger" label="预览输入方式" title={'当前输入方式：'+label}>
   {value==='touch'?<HandTap size={19}/>:value==='pointer'?<MouseSimple size={19}/>:<Devices size={19}/>}
  </IconButton></Popover.Trigger>
  <Popover.Portal container={container}><Popover.Content ref={panel} className="editor-group-menu preview-input-menu" sideOffset={8} align="end" aria-label="预览输入方式" onOpenAutoFocus={event=>{
   const current=panel.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]');
   if(current){event.preventDefault();current.focus();}
  }}>
   {inputs.map(input=><Popover.Close key={input.id} className="editor-group-option" aria-pressed={input.id===value} onClick={()=>onChange(input.id)}>
    {input.label}<Check size={17} aria-hidden="true"/>
   </Popover.Close>)}
  </Popover.Content></Popover.Portal>
 </Popover.Root>;
}

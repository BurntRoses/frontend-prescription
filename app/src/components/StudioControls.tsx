import { fonts } from '../data/catalog';
import { useRef, type ReactNode } from 'react';
import * as Select from '@radix-ui/react-select';
import { Check } from '@phosphor-icons/react/Check';
import { CaretDown } from '@phosphor-icons/react/CaretDown';
import { CircleNotch } from '@phosphor-icons/react/CircleNotch';
import { motion } from 'motion/react';
import {usePressFeedback} from './studio/usePressFeedback';
import {useWorkbenchMotion} from './studio/useWorkbenchMotion';
import { studioMotion } from '../data/studio-motion';
import {useActionFeedback} from '../hooks/useActionFeedback';
import {useControlPortal} from './studio/useControlPortal';
type SelectOption = { id: string; label: string; css?: string; disabled?: boolean };

export function SelectControl({ label, value, options, onChange, disabled = false, invalid = false }: {
  disabled?: boolean;
  invalid?: boolean;
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
}) {
  const {container:portalContainer,attachTrigger}=useControlPortal();
  const selected = options.find(option => option.id === value);
  const fontFamily = selected?.css ?? (label === '字体' ? fonts.find(font => font.id === value)?.css : undefined);

  return <Select.Root value={value} disabled={disabled} onValueChange={next => {
    if (next !== value) onChange(next);
  }}>
    <Select.Trigger
      ref={attachTrigger}
      className="option-trigger studio-select-trigger"
      aria-label={label}
      aria-invalid={invalid || undefined}
      title={selected?.label}
      style={fontFamily ? { fontFamily } : undefined}
    >
      <Select.Value className="studio-select-value"/>
      <Select.Icon className="studio-select-caret"><CaretDown size={14}/></Select.Icon>
    </Select.Trigger>
    <Select.Portal container={portalContainer}>
      <Select.Content className="option-popover radix-options studio-select-content" position="popper" align="start" sideOffset={7} collisionPadding={12}>
        <Select.ScrollUpButton className="studio-select-scroll" aria-hidden="true"><CaretDown className="studio-select-up" size={14}/></Select.ScrollUpButton>
        <Select.Viewport className="studio-select-viewport">
          {options.map(option => <Select.Item
            key={option.id}
            value={option.id}
            textValue={option.label}
            disabled={option.disabled}
            className="option-item studio-select-item"
            title={option.label}
            style={option.css ? { fontFamily: option.css } : undefined}
          >
            <Select.ItemText className="studio-select-text">{option.label}</Select.ItemText>
            <Select.ItemIndicator className="studio-select-indicator"><Check size={14} weight="bold"/></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="studio-select-scroll" aria-hidden="true"><CaretDown size={14}/></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>;
}
export function ActionButton({children,onAction,success='已完成',quiet=false,className='',disabled=false,id,'aria-label':ariaLabel,title}:{children:ReactNode;onAction:()=>void|Promise<void>;success?:string;quiet?:boolean;className?:string;disabled?:boolean;id?:string;'aria-label'?:string;title?:string}){
 const button=useRef<HTMLButtonElement>(null),reduced=useWorkbenchMotion();
 const {state,message,run}=useActionFeedback();
 usePressFeedback(button,reduced,disabled||state==='busy');
 const content=state==='busy'?<><CircleNotch className="spin" size={15}/>处理中</>:state==='done'?<><Check size={15}/>{message}</>:state==='error'?'重试':children;
 return <motion.button ref={button} id={id} title={title} aria-label={state==='idle'?ariaLabel:undefined} type="button" disabled={disabled||state==='busy'} aria-busy={state==='busy'} className={(quiet?'experience-secondary':'experience-primary')+' action-feedback '+className} data-state={state} transition={studioMotion.transition} onClick={()=>void run(onAction,success)} aria-live="polite"><span className="action-measure" aria-hidden="true"><span>{children}</span><span><Check size={15}/>{success}</span><span><CircleNotch size={15}/>处理中</span></span><motion.span className="action-content" key={state} initial={reduced?false:{opacity:0,y:3}} animate={{opacity:1,y:0}} transition={reduced?{duration:0}:studioMotion.enter}>{content}</motion.span></motion.button>;
}

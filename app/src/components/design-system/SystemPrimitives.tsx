import {useContext,useRef,type ReactNode,type ComponentProps,type Ref} from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Switch from '@radix-ui/react-switch';
import * as Select from '@radix-ui/react-select';
import * as Dialog from '@radix-ui/react-dialog';
import {motion} from 'motion/react';
import {Check,CaretDown,X,SpinnerGap} from '@phosphor-icons/react';
import {Surface,SurfaceOptics,SystemContext} from './SystemEffects';
import {useButtonTimeline,type ButtonTimeline} from './useButtonTimeline';
import {useActionFeedback} from '../../hooks/useActionFeedback';
type SystemButtonProps = ComponentProps<'button'> & {
  variant?: 'primary'|'secondary'|'quiet'|'danger';
  onAction?: () => void | Promise<void>;
  success?: string;
  busyLabel?: string;
  alternateLabel?: string;
  timelineRef?: Ref<ButtonTimeline>;
  onMotionFrame?: (point:{ms:number;scale:number}) => void;
};
const activationKey=(key:string)=>key===' '||key==='Enter';
export function SystemButton({children,variant='primary',onAction,onClick,success='已完成',busyLabel='处理中',alternateLabel,timelineRef,onMotionFrame,type='button',...props}:SystemButtonProps){
  const context=useContext(SystemContext)!;
  const {state,message,run}=useActionFeedback();
  const feedback=context.spec.basics.active.includes('feedback');
  const unavailable=state==='busy'||props['aria-disabled']===true||props['aria-disabled']==='true';
  const config=context.spec.rules.motion;
  const timeline=useButtonTimeline(config.button,!feedback||config.reduced||!!props.disabled,timelineRef,onMotionFrame);
  const toggle=props['aria-pressed']!==undefined;
  // A toggle keeps its live value visible even as an earlier action reports success.
  const display=state==='busy'?<><SpinnerGap className="ds-spin"/>{busyLabel}</>:state==='done'&&!toggle?<><Check/>{message}</>:state==='error'?'重试':children;
  return <motion.button {...props as Omit<typeof props,'onAnimationStart'|'onDrag'|'onDragEnd'|'onDragStart'>} type={type} className={'ds-button '+(props.className??'')}
    data-glass={context.spec.effects.some(effect=>effect.id==='liquidGlass'&&effect.scopes.includes('control'))} data-variant={variant} data-result={toggle&&state==='done'?'idle':state}
    disabled={props.disabled} aria-disabled={unavailable||undefined} aria-busy={state==='busy'} style={props.style}
    onPointerDown={event=>{props.onPointerDown?.(event);if(event.button===0&&!event.defaultPrevented)timeline.press();}}
    onPointerUp={event=>{props.onPointerUp?.(event);timeline.release();}}
    onPointerLeave={event=>{props.onPointerLeave?.(event);timeline.release();}}
    onPointerCancel={event=>{props.onPointerCancel?.(event);timeline.release();}}
    onKeyDown={event=>{props.onKeyDown?.(event);if(!event.defaultPrevented&&activationKey(event.key)&&!event.repeat)timeline.press();}}
    onKeyUp={event=>{props.onKeyUp?.(event);if(activationKey(event.key))timeline.release();}}
    onBlur={event=>{props.onBlur?.(event);timeline.release();}}
    onClick={event=>{
      if(unavailable){event.preventDefault();return;}
      onClick?.(event);
      if(!onAction||event.defaultPrevented)return;
      if(!feedback){void Promise.resolve().then(onAction).catch(()=>context.announce?.('操作失败'));return;}
      const toast=context.spec.rules.interaction.feedback==='toast';
      void run(async()=>{await onAction();if(toast)context.announce?.(success);},success,!toast);
    }}>
    <motion.span className="ds-button-face" style={{scale:timeline.scale}} aria-hidden="true"><SurfaceOptics scope="control"/></motion.span>
    <motion.span className="ds-button-slot" style={{scale:timeline.scale}}>
      {onAction&&<><span className="ds-button-measure" aria-hidden="true">{children}</span>
        {(!toggle||alternateLabel)&&<span className="ds-button-measure" aria-hidden="true"><Check/>{toggle?alternateLabel:success}</span>}
        <span className="ds-button-measure" aria-hidden="true"><SpinnerGap/>{busyLabel}</span></>}
      <span className="ds-button-live" aria-live={onAction?'polite':undefined}>{display}</span>
    </motion.span>
  </motion.button>;
}
export function SystemCheckbox({label,checked,onChange}:{label:string;checked:boolean;onChange:(checked:boolean)=>void}){
 return <label className="ds-check-label"><Checkbox.Root className="ds-checkbox" checked={checked} onCheckedChange={value=>onChange(value===true)}><Checkbox.Indicator><Check weight="bold"/></Checkbox.Indicator></Checkbox.Root>{label}</label>;
}
export function SystemSwitch({label,checked,onChange}:{label:string;checked:boolean;onChange:(checked:boolean)=>void}){
 return <label className="ds-switch-label">{label}<Switch.Root className="ds-switch" checked={checked} onCheckedChange={onChange}><Switch.Thumb className="ds-switch-thumb"/></Switch.Root></label>;
}
export function SystemSelect({label,value,options,onChange}:{label:string;value:string;options:string[];onChange:(value:string)=>void}){
 const context=useContext(SystemContext);
 const trigger=useRef<HTMLButtonElement>(null);
 const keyboard=useRef(true);
 const fromPointer=()=>{keyboard.current=false;};
 const fromKeyboard=()=>{keyboard.current=true;};
 return <Select.Root value={value} onValueChange={onChange}>
  <Select.Trigger ref={trigger} className="ds-input ds-select" aria-label={label}
   onPointerDownCapture={fromPointer} onKeyDownCapture={fromKeyboard}>
   <SurfaceOptics scope="control"/><Select.Value/><Select.Icon><CaretDown size={16}/></Select.Icon>
  </Select.Trigger>
  <Select.Portal container={context?.root}>
   <Select.Content className="ds-select-menu" position="popper" sideOffset={8} collisionPadding={16}
    onPointerUpCapture={fromPointer} onPointerDownOutside={fromPointer}
    onKeyDownCapture={fromKeyboard} onEscapeKeyDown={fromKeyboard}
    onFocus={event=>{
     // In the preview iframe Radix can fall back to the listbox after focusing its selected option.
     if(keyboard.current && event.target===event.currentTarget){
      event.currentTarget.querySelector<HTMLElement>('[role="option"][data-state="checked"]')?.focus({preventScroll:true});
     }
    }}
    onKeyDown={event=>{
     const menu=event.currentTarget;
     if(menu.ownerDocument===document || !['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
     // Radix checks the outer document's active element while advancing through its candidates.
     const items=Array.from(menu.querySelectorAll<HTMLElement>('[role="option"]'));
     const index=items.findIndex(item=>item===menu.ownerDocument.activeElement);
     const next=event.key==='Home'?0:event.key==='End'?items.length-1:index+(event.key==='ArrowDown'?1:-1);
     event.preventDefault();
     items[Math.max(0,Math.min(items.length-1,next))]?.focus();
    }}
    onCloseAutoFocus={event=>{
     // Radix returns focus from the option after the menu unmounts. Preserve the input that dismissed it.
     event.preventDefault();
     trigger.current?.focus({preventScroll:true,focusVisible:keyboard.current});
    }}>
    <Surface scope="overlay"><Select.Viewport>{options.map(option=>
     <Select.Item className="ds-select-option" key={option} value={option}>
      <Select.ItemText>{option}</Select.ItemText><Select.ItemIndicator><Check size={15}/></Select.ItemIndicator>
     </Select.Item>
    )}</Select.Viewport></Surface>
   </Select.Content>
  </Select.Portal>
 </Select.Root>;
}
export function SystemDialog({children,title,open,onClose,trigger}:{children:ReactNode;title:string;open:boolean;onClose:()=>void;trigger:{current:HTMLElement|null}}){
 const context=useContext(SystemContext);
 const content=useRef<HTMLDivElement>(null);
 return <Dialog.Root open={open} onOpenChange={value=>{if(!value)onClose();}}>
  <Dialog.Portal container={context?.root}><Dialog.Overlay className="ds-modal-overlay"/>
   <Dialog.Content ref={content} className="ds-modal" aria-describedby={undefined} onOpenAutoFocus={event=>{
    const dialog=content.current;
    if(!dialog)return;
    event.preventDefault();
    const first=dialog.querySelector<HTMLElement>('input:not(:disabled):not([type="hidden"]),textarea:not(:disabled)')??dialog.querySelector<HTMLElement>('button');
    (first??dialog).focus({preventScroll:true});
   }} onKeyDown={event=>{
    const dialog=event.currentTarget;
    // FocusScope uses the host document; a portal inside a preview has its own active element.
    if(dialog.ownerDocument===document||event.key!=='Tab'||event.altKey||event.ctrlKey||event.metaKey||!dialog.contains(event.target as Node))return;
    const items=Array.from(dialog.querySelectorAll<HTMLElement>('button,input,select,textarea,a[href],[tabindex]'))
     .filter(item=>item.tabIndex>=0&&!item.matches(':disabled')&&item.getClientRects().length);
    const first=items[0],last=items.at(-1);
    if(!first||!last)return;
    const active=dialog.ownerDocument.activeElement;
    if(event.shiftKey?active===first:active===last){
     event.preventDefault();
     (event.shiftKey?last:first).focus();
    }
   }} onCloseAutoFocus={event=>{
    event.preventDefault();
    const opener=trigger.current;
    if(opener?.isConnected && opener.getClientRects().length)opener.focus({preventScroll:true});
    else Array.from(context?.root?.querySelectorAll<HTMLElement>('[role="tab"][aria-selected="true"]')??[])
     .find(tab=>tab.getClientRects().length)?.focus({preventScroll:true});
   }}>
    <Surface scope="overlay"><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="ds-icon" aria-label="关闭对话框"><X size={19}/></Dialog.Close></header>{children}</Surface>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}

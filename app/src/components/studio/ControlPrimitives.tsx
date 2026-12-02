import {forwardRef,useCallback,useRef,useId,type ReactNode,type ComponentProps} from 'react';
import {IconHint} from './IconHint';
import * as Switch from '@radix-ui/react-switch';
import {usePressFeedback} from './usePressFeedback';
import {useWorkbenchMotion} from './useWorkbenchMotion';

export const IconButton=forwardRef<HTMLButtonElement,ComponentProps<'button'>&{label:string}>(function IconButton({label,title,className='',children,...props},forwarded){
 const ref=useRef<HTMLButtonElement>(null);
 const attach=useCallback((node:HTMLButtonElement|null)=>{ref.current=node;if(typeof forwarded==='function')forwarded(node);else if(forwarded)forwarded.current=node;},[forwarded]);
 const reduced=useWorkbenchMotion();
 usePressFeedback(ref,!!reduced,props.disabled);
 return <IconHint label={title ?? label}><button {...props} ref={attach} type={props.type??'button'} aria-label={label} className={'ui-icon-button '+className}>{children}</button></IconHint>;
});

export function SwitchControl({label,checked,onChange,className='',disabled=false,'aria-label':accessibleLabel=label}:{label:string;checked:boolean;onChange:(value:boolean)=>void;className?:string;disabled?:boolean;'aria-label'?:string}){
 const id=useId(),target=useRef<HTMLLabelElement>(null);
 const reduced=useWorkbenchMotion();
 usePressFeedback(target,reduced,disabled);
 return <div className={'ui-switch-control '+className}>
   <label ref={target} htmlFor={id}>
     <span>{label}</span>
     <Switch.Root className="ui-switch" id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} aria-label={accessibleLabel}>
       <Switch.Thumb className="ui-switch-thumb"/>
     </Switch.Root>
   </label>
 </div>;
}

export function Panel({className='',children,...props}:ComponentProps<'section'>){
 return <section {...props} className={'workbench-panel '+className}>{children}</section>;
}
export function ParameterRow({label,children}:{label:ReactNode;children:ReactNode}){
 return <div className="component-setting-row"><span>{label}</span>{children}</div>;
}

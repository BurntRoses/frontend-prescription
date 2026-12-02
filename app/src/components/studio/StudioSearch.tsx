import type {Ref} from 'react';
import {MagnifyingGlass,X} from '@phosphor-icons/react';
export function StudioSearch({value,onChange,label,placeholder=label,className='',inputRef,onEscape}:{value:string;onChange:(value:string)=>void;label:string;placeholder?:string;className?:string;inputRef?:Ref<HTMLInputElement>;onEscape?:()=>void}){
 return <label className={'studio-search '+className}><MagnifyingGlass size={18} aria-hidden="true"/><input ref={inputRef} type="search" aria-label={label} placeholder={placeholder} value={value} onChange={event=>onChange(event.target.value)} onKeyDown={event=>{if(event.key==='Escape'&&(value||onEscape)){event.preventDefault();event.stopPropagation();onChange('');onEscape?.();}}}/>{value&&<button type="button" aria-label="清空搜索" onClick={event=>{onChange('');event.currentTarget.parentElement?.querySelector('input')?.focus({preventScroll:true});}}><X size={17}/></button>}</label>;
}

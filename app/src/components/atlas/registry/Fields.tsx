import {Input} from '../../upstream/shadcn/ui/input';
import {Textarea} from '../../upstream/shadcn/ui/textarea';
import {Select,SelectTrigger,SelectValue,SelectContent,SelectItem} from '../../upstream/shadcn/ui/select';
import type {SpecimenProps} from '../types';
import type {RegistrySample} from './model';
export default function Fields({model,name,disabled,invalid}:SpecimenProps&{model:RegistrySample}){
 const {uid,value,setValue,options}=model;
 let node;
 switch(name){
 case 'Input':case 'Textarea':node=<div className="grid w-full gap-2"><label htmlFor={uid}>项目名称</label>{name==='Textarea'?<Textarea id={uid} disabled={disabled} aria-invalid={invalid} defaultValue="设计资产与项目进展"/>:<Input id={uid} disabled={disabled} aria-invalid={invalid} defaultValue="工作室档案"/>}{invalid&&<span role="alert" className="text-destructive">请填写项目名称</span>}</div>;break;
 case 'Select':node=<Select value={value} onValueChange={setValue} disabled={disabled}><SelectTrigger aria-label="项目分类" aria-invalid={invalid}><SelectValue/></SelectTrigger><SelectContent>{options.map(o=><SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}</SelectContent></Select>;break;
 default:node=null;
 }
 return node;
}

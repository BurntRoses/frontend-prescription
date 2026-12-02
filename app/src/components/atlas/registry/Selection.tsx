import {Checkbox} from '../../upstream/shadcn/ui/checkbox';
import {Switch} from '../../upstream/shadcn/ui/switch';
import {RadioGroup,RadioGroupItem} from '../../upstream/shadcn/ui/radio-group';
import {Slider} from '../../upstream/shadcn/ui/slider';
import type {SpecimenProps} from '../types';
import type {RegistrySample} from './model';
export default function Selection({model,name,disabled}:SpecimenProps&{model:RegistrySample}){
 const {uid,checked,setChecked,value,setValue,options}=model;
 let node;
 switch(name){
 case 'Checkbox':node=<div className="flex items-center gap-3"><Checkbox id={uid} checked={checked} onCheckedChange={v=>setChecked(v===true)} disabled={disabled}/><label htmlFor={uid}>同步项目更新</label></div>;break;
 case 'Switch':node=<div className="flex items-center gap-3"><Switch id={uid} checked={checked} onCheckedChange={setChecked} disabled={disabled}/><label htmlFor={uid}>自动保存</label></div>;break;
 case 'Radio Group':node=<RadioGroup value={value} onValueChange={setValue} disabled={disabled} aria-label="项目分类">{options.map(o=><div key={o.id} className="flex items-center gap-3"><RadioGroupItem id={uid+o.id} value={o.id}/><label htmlFor={uid+o.id}>{o.label}</label></div>)}</RadioGroup>;break;
 case 'Slider':node=<Slider defaultValue={[48]} disabled={disabled} aria-label="间距"/>;break;
 default:node=null;
 }
 return node;
}

import {Progress} from '../../upstream/shadcn/ui/progress';
import {Button} from '../../upstream/shadcn/ui/button';
import type {SpecimenProps} from '../types';
import type {RegistrySample} from './model';
export default function Feedback({model,name}:SpecimenProps&{model:RegistrySample}){
 const {job}=model;
 let node;
 switch(name){
 case 'Progress':node=<div className="grid gap-4"><div className="flex justify-between"><span>资源整理</span><span>{job.progress}%</span></div><Progress value={job.progress} aria-label="整理进度"/><Button variant="outline" onClick={job.toggle}>{job.label}</Button></div>;break;
 default:node=null;
 }
 return node;
}

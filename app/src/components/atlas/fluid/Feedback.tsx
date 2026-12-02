import {createElement as el} from 'react';
import '@fluid-ds/components/define/progress-bar';
import '@fluid-ds/components/define/progress-ring';
import '@fluid-ds/components/define/spinner';
import '@fluid-ds/components/define/skeleton';
import '@fluid-ds/components/define/button';
import type {SpecimenProps} from '../types';
import type {FluidSample} from './model';
export default function Feedback({model,name}:SpecimenProps&{model:FluidSample}) {
 const {job}=model;

 let node;
 switch(name){
 case 'Progress':case 'Progress Bar':case 'Progress Ring':node=el('div',{className:'demo-stack'},el('fluid-'+(name==='Progress Ring'?'progress-ring':'progress-bar'),{value:job.progress,label:'整理进度'},job.progress+'%'),el('fluid-button',{variant:'secondary',onClick:job.toggle},job.label));break;
 case 'Spinner':node=el('fluid-spinner',{'aria-label':'载入组件'});break;
 case 'Skeleton':node=el('div',{className:'demo-stack'},el('fluid-skeleton',{style:{width:'100%',height:14}}),el('fluid-skeleton',{style:{width:'72%',height:14}}));break;
 default:node=null;
 }
 return node;
}

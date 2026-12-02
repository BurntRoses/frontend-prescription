import {createElement as el} from 'react';
import '@fluid-ds/components/define/button';
import '@fluid-ds/components/define/copy-button';
import type {SpecimenProps} from '../types';
import type {FluidSample} from './model';
export default function Actions({model,name,disabled,invalid,variant,parameters}:SpecimenProps&{model:FluidSample}) {
 const {done,setDone}=model;
 const props={disabled:!!disabled,invalid:!!invalid};

 let node;
 switch(name){
 case 'Button':node=el('fluid-button',{...props,style:parameters?.comparison?{width:112,height:40}:undefined,variant:variant==='subtle'?'ghost':variant==='outline'?'secondary':'primary',onClick:()=>setDone(!done)},parameters?.comparison?(done?'已选择':'选择'):(done?'已创建':'创建项目'));break;
 case 'Copy Button':node=el('fluid-copy-button',{value:'海岸观测计划',label:'复制组件名'});break;
 default:node=null;
 }
 return node;
}

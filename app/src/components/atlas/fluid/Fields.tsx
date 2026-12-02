import {createElement as el} from 'react';
import '@fluid-ds/components/define/input';
import '@fluid-ds/components/define/textarea';
import '@fluid-ds/components/define/select';
import '@fluid-ds/components/define/color-picker';
import {choices} from './model';
import type {SpecimenProps} from '../types';
export default function Fields({name,disabled,invalid,parameters}:SpecimenProps) {
 const props={disabled:!!disabled,invalid:!!invalid};
 const sample=!!parameters?.sample;

 let node;
 switch(name){
 case 'Input':case 'Textarea':node=el('fluid-'+name.toLowerCase(),{...props,label:sample?undefined:'项目名称',value:'海岸观测计划',placeholder:'输入项目名称'});break;
 case 'Select':node=el('fluid-select',{...props,label:sample?undefined:'资源类型',value:'design'},...choices.map((s,i)=>el('fluid-option',{key:s,value:['design','motion','type'][i]},s)));break;
 case 'Color Picker':node=el('fluid-color-picker',{value:'#3976e8',label:sample?undefined:'强调色'});break;
 default:node=null;
 }
 return node;
}

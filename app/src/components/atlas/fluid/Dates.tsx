import {createElement as el} from 'react';
import '@fluid-ds/components/define/calendar';
import '@fluid-ds/components/define/date-picker';
import type {SpecimenProps} from '../types';
export default function Dates({name}:SpecimenProps) {

 let node;
 switch(name){
 case 'Calendar':case 'Date Picker':node=el('fluid-'+name.toLowerCase().replace(' ','-'),{label:'发布日期',locale:'zh-CN'});break;
 default:node=null;
 }
 return node;
}

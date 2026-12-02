import {createElement as el} from 'react';
import '@fluid-ds/components/define/checkbox';
import '@fluid-ds/components/define/switch';
import '@fluid-ds/components/define/slider';
import '@fluid-ds/components/define/rating';
import type {SpecimenProps} from '../types';
export default function Selection({name,disabled,invalid}:SpecimenProps) {
 const props={disabled:!!disabled,invalid:!!invalid};

 let node;
 switch(name){
 case 'Checkbox':node=el('div',{className:'demo-stack'},el('fluid-checkbox',{...props,checked:true},'同步设计令牌'),el('fluid-checkbox',{},'更新通知'));break;
 case 'Switch':node=el('fluid-switch',{...props,checked:true},'自动保存');break;
 case 'Slider':node=el('fluid-slider',{...props,label:'间距',min:4,max:64,step:4,value:24});break;
 case 'Rating':node=el('fluid-rating',{...props,value:3.5,precision:.5,'aria-label':'评分'});break;
 default:node=null;
 }
 return node;
}

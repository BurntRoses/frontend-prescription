import {createElement as el} from 'react';
import '@fluid-ds/components/define/tabs';
import '@fluid-ds/components/define/accordion';
import {choices} from './model';
import {sections} from '../control-examples/model';
import type {SpecimenProps} from '../types';
export default function Navigation({name,parameters}:SpecimenProps) {

 const thumbnail=!!parameters?.thumbnail;
 let node;
 switch(name){
 case 'Tabs':node=el('fluid-tabs',{},...(thumbnail?choices.slice(0,2):choices).map((s,i)=>el('fluid-tab',{key:s,slot:'nav',panel:'p'+i},thumbnail?s.slice(0,2):s)),...(!parameters?.thumbnail?sections:[]).map((section,i)=>el('fluid-tab-panel',{key:section.id,name:'p'+i},el('h3',{},section.title),el('ul',{},...section.rows.map(row=>el('li',{key:row},row))))));break;
 case 'Accordion':node=el('fluid-accordion',{},...(thumbnail?choices.slice(0,1):choices).map(s=>el('fluid-details',{key:s},el('span',{slot:'summary'},s),'收录操作按钮、文本输入与搜索选择。')));break;
 default:node=null;
 }
 return node;
}

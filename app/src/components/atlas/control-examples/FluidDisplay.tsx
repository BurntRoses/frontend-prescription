import {createElement as el,useState} from 'react';
import {displayPeople,displayStories} from './display-assets';

export function FluidDisplayCard({disabled,variant}:{disabled?:boolean;variant?:string}) {
  const [index,setIndex]=useState(0),[saved,setSaved]=useState(false),[expanded,setExpanded]=useState(false),story=displayStories[index];
  return el('fluid-card',{variant:variant==='outline'?'outlined':variant==='light'?'filled':'elevated',style:{width:'100%','--fluid-font-size-xs':'14px'}},
    el('div',{slot:'header',style:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:16}},el('fluid-badge',{variant:index===0?'info':index===1?'success':'warning',size:'md'},story.category),el('span',{style:{fontSize:14}},story.period)),
    el('div',{style:{display:'grid',gap:18}},el('img',{src:story.cover,alt:story.title+'插画',style:{width:'100%',height:162,objectFit:'cover',borderRadius:'var(--fluid-radius-md, 8px)'}}),el('h3',{style:{fontSize:22,margin:0,lineHeight:1.3}},story.title),el('p',{style:{fontSize:16,margin:0,lineHeight:1.75}},story.summary),el('div',{style:{display:'flex',gap:22,fontSize:14}},...story.metrics.slice(0,2).map(v=>el('span',{key:v},v))),expanded&&el('p',{style:{fontSize:16,margin:0,lineHeight:1.8}},story.detail)),
    el('div',{slot:'footer',style:{display:'flex',justifyContent:'space-between',gap:8}},el('fluid-button',{variant:'secondary',disabled:!!disabled,onClick:()=>setSaved(!saved)},saved?'已收藏':'收藏'),el('div',{style:{display:'flex',gap:8}},el('fluid-button',{variant:'ghost',disabled:!!disabled,onClick:()=>setExpanded(!expanded)},expanded?'收起':'展开'),el('fluid-button',{variant:'ghost',disabled:!!disabled,'aria-label':'切换专题',onClick:()=>{setIndex((index+1)%displayStories.length);setSaved(false);setExpanded(false);}},'→'))));
}

export function FluidPeople({disabled}:{disabled?:boolean}) {
  const [index,setIndex]=useState(0),person=displayPeople[index];
  return el('div',{style:{display:'grid',gap:22,'--fluid-font-size-xs':'14px'}},el('div',{style:{display:'flex',gap:12}},...displayPeople.map(p=>el('fluid-avatar',{key:p.name,image:p.image,initials:p.initials,label:p.name,size:'lg'}))),el('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}},el('strong',{style:{fontSize:18}},person.name),el('fluid-badge',{variant:'info',size:'md'},person.role)),el('p',{style:{fontSize:16,lineHeight:1.8,margin:0}},person.note),el('fluid-button',{variant:'secondary',disabled:!!disabled,onClick:()=>setIndex((index+1)%displayPeople.length)},'下一位成员 →'));
}

export function FluidStatus({disabled}:{disabled?:boolean}) {
  const [state,setState]=useState(0),labels=['待校对','校对完成','已发布'],variants=['warning','info','success'];
  return el('div',{style:{display:'grid',gap:22,'--fluid-font-size-xs':'14px'}},el('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16}},el('strong',{style:{fontSize:18}},'海岸观测计划'),el('fluid-badge',{variant:variants[state],size:'md'},labels[state])),el('div',{style:{display:'flex',gap:10,flexWrap:'wrap'}},el('fluid-badge',{variant:'neutral',size:'md'},'秋季专题'),el('fluid-badge',{variant:'info',size:'md'},'24 份记录'),el('fluid-badge',{variant:'success',size:'md'},'6 位协作者')),el('fluid-button',{variant:'secondary',disabled:!!disabled,onClick:()=>setState((state+1)%labels.length)},['完成校对','发布专题','重新编辑'][state]));
}

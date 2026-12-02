import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
export default function MantineActions({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name,disabled,parameters}=props;
 const {checked,setChecked,dismissed,setDismissed,btnVariant}=model;
 let node;
 switch(name){
 case 'Button':node=<M.Button style={parameters?.comparison?{width:112,height:40,minWidth:112,paddingInline:12}:undefined} disabled={disabled} variant={btnVariant} onClick={()=>setChecked(!checked)}>{parameters?.comparison?(checked?'选择':'已选择'):(checked?'创建项目':'已创建')}</M.Button>;break;
 case 'CloseButton':node=dismissed?<M.Button variant="subtle" onClick={()=>setDismissed(false)}>恢复组件</M.Button>:<M.Group>{!parameters?.comparison&&<M.Text>设计资源</M.Text>}<M.CloseButton size="lg" aria-label="移除组件" onClick={()=>setDismissed(true)} disabled={disabled}/></M.Group>;break;
 case 'ActionIcon':node=<M.ActionIcon size="lg" variant={btnVariant} aria-label={checked?'收藏设计':'已收藏'} disabled={disabled} onClick={()=>setChecked(!checked)}>{checked?'＋':'✓'}</M.ActionIcon>;break;
 case 'CopyButton':node=<M.CopyButton value="海岸观测计划">{({copied,copy})=><M.Button onClick={copy}>{copied?'已复制':'复制组件名'}</M.Button>}</M.CopyButton>;break;
 default:node=null;
 }
 return node;
}

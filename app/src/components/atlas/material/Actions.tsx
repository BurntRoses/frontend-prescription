import * as M from '@mui/material';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
import {choices} from './model';
export default function MaterialActions({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name,disabled,variant,parameters}=props;
 const {value,setValue,done,setDone}=model;
 let node;
 switch(name){
 case 'Button':case 'Button Group':node=name==='Button Group'?<M.ButtonGroup>{choices.map(o=><M.Button key={o.value} onClick={()=>setValue(o.value)} variant={value===o.value?'contained':'outlined'}>{parameters?.comparison?(['甲','乙','丙'][choices.indexOf(o)]):o.label}</M.Button>)}</M.ButtonGroup>:<M.Button style={parameters?.comparison?{width:112,height:40,minWidth:112,paddingInline:12}:undefined} variant={variant==='outline'?'outlined':variant==='subtle'||variant==='light'?'text':'contained'} disabled={disabled} onClick={()=>setDone(!done)}>{parameters?.comparison?(done?'已选择':'选择'):(done?'已创建':'创建项目')}</M.Button>;break;
 case 'Floating Action Button':node=<M.Stack direction="row" spacing={parameters?.comparison?0:3}><M.Fab color="primary" aria-label="加入" onClick={()=>setDone(!done)}>{done?'✓':'＋'}</M.Fab>{!parameters?.comparison&&<M.Fab variant="extended" onClick={()=>setDone(!done)}>↗ 打开组件</M.Fab>}</M.Stack>;break;
 default:node=null;
 }
 return node;
}

import * as M from '@mui/material';
import type {ReactNode} from 'react';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
import { MaterialDisplayCard, MaterialPeople, MaterialStatus, MaterialEditorial } from '../control-examples/MaterialDisplay';
import {displayPeople} from '../control-examples/display-assets';
export default function MaterialDisplay({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name,disabled,variant,reduced,parameters}=props;
 const comparison=parameters?.comparison===true;
 const {done,setDone,dismissed,setDismissed}=model;
 let node:ReactNode;
 switch(name){
 case 'Avatar':node=comparison?<M.Stack direction="row" spacing={-1}>{displayPeople.map(person=><M.Avatar key={person.name} src={person.image} alt={person.name} sx={{width:32,height:32}}/>)}</M.Stack>:<MaterialPeople disabled={disabled}/>;break;
 case 'Badge':node=comparison?<M.Badge badgeContent={8} color="primary"><M.Avatar variant="rounded" src={displayPeople[2].image} alt={displayPeople[2].name} sx={{width:32,height:32}}/></M.Badge>:<MaterialStatus disabled={disabled}/>;break;
 case 'Chip':node=comparison?<M.Chip label={done?'已收藏':'收藏'} color={done?'primary':'default'} onClick={()=>setDone(!done)}/>:<M.Stack direction="row" spacing={1}>{!dismissed&&<M.Chip label="组件" color="primary" onDelete={()=>setDismissed(true)}/>}<M.Chip label={done?'已收藏':'收藏'} variant="outlined" onClick={()=>setDone(!done)}/>{dismissed&&<M.Button size="small" onClick={()=>setDismissed(false)}>恢复组件</M.Button>}</M.Stack>;break;
 case 'Typography':node=<MaterialEditorial/>;break;
 case 'Card':case 'Paper':node=<MaterialDisplayCard kind={name} disabled={disabled} variant={variant} reduced={reduced}/>;break;
 case 'Divider':node=<M.Stack spacing={2}><M.Typography>设计资源</M.Typography><M.Divider>分组</M.Divider><M.Typography>组件与状态</M.Typography></M.Stack>;break; default:node=null;
 }
 return node;
}

import * as M from '@mui/material';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
import { MaterialProgress } from '../control-examples/MaterialCollections';
export default function MaterialFeedback({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name,invalid,reduced}=props;
 const {open,setOpen,done,setDone,dismissed,setDismissed}=model;
 let node;
 switch(name){
 case 'Alert':node=dismissed?<M.Button onClick={()=>setDismissed(false)}>显示通知</M.Button>:<M.Alert severity={invalid?'error':'success'} onClose={()=>setDismissed(true)}>3 个组件已更新</M.Alert>;break;
 case 'Progress':node=<MaterialProgress reduced={reduced}/>;break;
 case 'Skeleton':node=<M.Stack spacing={1}><M.Skeleton animation={reduced?false:'pulse'} variant="circular" width={40} height={40}/><M.Skeleton animation={reduced?false:'pulse'} height={22}/><M.Skeleton animation={reduced?false:'pulse'} width="72%" height={22}/></M.Stack>;break;
 case 'Snackbar':node=<><M.Button onClick={()=>setOpen(true)}>移除组件</M.Button><M.Snackbar open={open} onClose={()=>setOpen(false)} autoHideDuration={6000} message="组件已移入归档" action={<M.Button color="inherit" size="small" onClick={()=>{setOpen(false);setDone(true);}}>撤销</M.Button>}/>{done&&<M.Chip label="已恢复" color="success"/>}</>;break;
 default:node=null;
 }
 return node;
}

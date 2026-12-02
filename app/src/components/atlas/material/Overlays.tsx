import * as M from '@mui/material';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
export default function MaterialOverlays({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name}=props;
 const {open,setOpen,done,setDone,collection,setCollection,draft,setDraft}=model;
 let node;
 switch(name){
 case 'Tooltip':node=<M.Tooltip title="复制组件名称"><M.Button>悬停或聚焦</M.Button></M.Tooltip>;break;
 case 'Dialog':case 'Drawer':case 'Backdrop':node=<M.Stack spacing={2}><M.Typography sx={{fontWeight:600}}>{collection}</M.Typography><M.Button variant="outlined" onClick={()=>{setDraft(collection);setOpen(true);}}>打开{name==='Dialog'?'对话框':name==='Drawer'?'抽屉':'遮罩'}</M.Button>{name==='Dialog'?<M.Dialog open={open} onClose={()=>setOpen(false)}><M.DialogTitle>编辑集合</M.DialogTitle><M.DialogContent><M.TextField label="集合名称" value={draft} onChange={e=>setDraft(e.target.value)} margin="dense" autoFocus/></M.DialogContent><M.DialogActions><M.Button onClick={()=>setOpen(false)}>取消</M.Button><M.Button disabled={!draft.trim()} onClick={()=>{setCollection(draft.trim());setOpen(false);}}>保存名称</M.Button></M.DialogActions></M.Dialog>:name==='Drawer'?<M.Drawer open={open} onClose={()=>setOpen(false)} anchor="right"><M.Box sx={{p:4,width:320}}><M.Typography variant="h6">{collection}</M.Typography><M.FormControlLabel sx={{my:3}} label="接收集合更新" control={<M.Switch checked={done} onChange={(_,checked)=>setDone(checked)}/>}/><M.Button onClick={()=>setOpen(false)}>完成</M.Button></M.Box></M.Drawer>:<M.Backdrop open={open} sx={{zIndex:1600,color:'#fff'}} onClick={()=>setOpen(false)}><M.Stack spacing={3} sx={{alignItems:'center'}}><M.CircularProgress color="inherit"/><M.Button color="inherit" onClick={()=>setOpen(false)}>停止载入</M.Button></M.Stack></M.Backdrop>}</M.Stack>;break;
 default:node=null;
 }
 return node;
}

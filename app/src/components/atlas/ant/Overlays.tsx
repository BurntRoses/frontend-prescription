import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
export default function AntOverlays({model,...props}:SpecimenProps&{model:AntSample}){
 const {name}=props;
 const {open,setOpen,done,setDone,collection,setCollection,draft,setDraft,archived,setArchived,text}=model;
 let node;
 switch(name){
 case 'Tooltip':node=<A.Tooltip title="复制组件名称"><A.Button>悬停或聚焦</A.Button></A.Tooltip>;break;
 case 'Popover':case 'Popconfirm':node=name==='Popover'?<A.Popover title="组件信息" content={text} trigger="click"><A.Button>打开面板</A.Button></A.Popover>:archived?<A.Button onClick={()=>setArchived(false)}>恢复集合</A.Button>:<A.Popconfirm title="归档这个集合？" okText="归档" cancelText="保留" onConfirm={()=>setArchived(true)}><A.Button danger>归档集合</A.Button></A.Popconfirm>;break;
 case 'Modal':case 'Drawer':node=<A.Space direction="vertical"><A.Typography.Text strong>{collection}</A.Typography.Text><A.Button onClick={()=>{setDraft(collection);setOpen(true);}}>打开{name==='Modal'?'对话框':'抽屉'}</A.Button>{name==='Modal'?<A.Modal getContainer={false} title="编辑集合" open={open} onCancel={()=>setOpen(false)} onOk={()=>{setCollection(draft.trim());setOpen(false);}} okButtonProps={{disabled:!draft.trim()}} okText="保存名称" cancelText="取消"><A.Input aria-label="集合名称" value={draft} onChange={e=>setDraft(e.target.value)}/></A.Modal>:<A.Drawer getContainer={false} title="集合详情" open={open} onClose={()=>setOpen(false)}>{text}<A.Switch checked={done} onChange={setDone} checkedChildren="接收更新" unCheckedChildren="关闭更新"/></A.Drawer>}</A.Space>;break;
 default:node=null;
 }
 return node;
}

import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
export default function MantineOverlays({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name}=props;
 const {opened,setOpened,checked,setChecked,collection,setCollection,draft,setDraft,archived,setArchived,clipboard}=model;
 const sample=<M.Stack gap="md"><M.Text fw={600}>{collection}</M.Text><M.Text>6 个组件 · 更新于今天</M.Text></M.Stack>;
 let node;
 switch(name){
 case 'Tooltip':node=<M.Tooltip label="复制组件名称" withArrow><M.Button variant="light">悬停或聚焦</M.Button></M.Tooltip>;break;
 case 'Popover':node=<M.Popover width={240} position="bottom" withArrow><M.Popover.Target><M.Button>打开面板</M.Button></M.Popover.Target><M.Popover.Dropdown>{sample}</M.Popover.Dropdown></M.Popover>;break;
 case 'HoverCard':node=<M.HoverCard width={240} withinPortal={false}><M.HoverCard.Target><M.Button variant="light">悬停查看集合</M.Button></M.HoverCard.Target><M.HoverCard.Dropdown>{sample}</M.HoverCard.Dropdown></M.HoverCard>;break;
 case 'Menu':node=<M.Stack>{!props.parameters?.thumbnail&&<M.Group justify="space-between"><M.Text td={archived?'line-through':undefined}>{collection}</M.Text>{archived&&<M.Button variant="subtle" onClick={()=>setArchived(false)}>恢复</M.Button>}</M.Group>}<M.Menu shadow="md" width={200}><M.Menu.Target><M.Button>{clipboard.copied?'已复制':clipboard.error?'复制失败':'集合操作'}</M.Button></M.Menu.Target><M.Menu.Dropdown><M.Menu.Item onClick={()=>void clipboard.copy(collection)}>复制名称</M.Menu.Item><M.Menu.Item onClick={()=>{setDraft(collection);setOpened(true);}}>重命名</M.Menu.Item><M.Menu.Item color="red" onClick={()=>setArchived(true)}>归档</M.Menu.Item></M.Menu.Dropdown></M.Menu><M.Modal opened={opened} onClose={()=>setOpened(false)} title="重命名集合"><M.TextInput label="集合名称" value={draft} onChange={e=>setDraft(e.currentTarget.value)}/><M.Button mt="lg" disabled={!draft.trim()} onClick={()=>{setCollection(draft.trim());setOpened(false);}}>保存名称</M.Button></M.Modal></M.Stack>;break;
 case 'Modal':case 'Drawer':node=<M.Stack><M.Text fw={600}>{collection}</M.Text><M.Button onClick={()=>{setDraft(collection);setOpened(true);}}>打开{name==='Modal'?'对话框':'抽屉'}</M.Button>{name==='Modal'?<M.Modal opened={opened} onClose={()=>setOpened(false)} title="编辑集合"><M.TextInput label="集合名称" value={draft} onChange={e=>setDraft(e.currentTarget.value)}/><M.Button mt="lg" disabled={!draft.trim()} onClick={()=>{setCollection(draft.trim());setOpened(false);}}>保存名称</M.Button></M.Modal>:<M.Drawer opened={opened} onClose={()=>setOpened(false)} title="集合详情" position="right">{sample}<M.Switch mt="xl" label="接收集合更新" checked={checked} onChange={e=>setChecked(e.currentTarget.checked)}/></M.Drawer>}</M.Stack>;break;
 default:node=null;
 }
 return node;
}

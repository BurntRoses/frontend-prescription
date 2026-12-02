import {useState} from 'react';
import {ActionIcon,Badge,Button,Checkbox,Group,Modal,NumberInput,Pagination,Radio,Select,Stack,Table,Text,TextInput,Textarea,UnstyledButton} from '@mantine/core';
import {ArrowDown,ArrowUp,ArrowUUpLeft,Check,DownloadSimple,MagnifyingGlass,PencilSimple} from '@phosphor-icons/react';
import type {SpecimenProps} from '../types';
import {assetKinds,assetSeed,assetStatuses,fileSize,type Asset} from './data';
import {assetsConfig} from './config';
import {downloadTableCsv,resolveTableParameters,tableCsv} from './model';
import {useTableFeedback,useTableModel} from './useTableModel';
import css from '../../../styles/table-lab.css?inline';
const color=(status:string)=>status==='已入库'?'blue':status==='待整理'?'orange':'gray';
function AssetEditor({row,rows,onSave,onClose}:{row:Asset;rows:Asset[];onSave:(row:Asset)=>void;onClose:()=>void}){
 const [value,setValue]=useState({...row}),[error,setError]=useState('');
 const update=(patch:Partial<Asset>)=>{setValue(current=>({...current,...patch}));setError('');};
 return <Modal opened onClose={onClose} title="编辑素材" centered withinPortal={false} size="md"><form className="table-edit-form" onSubmit={event=>{event.preventDefault();const name=value.name.trim();if(!name)return setError('请输入素材名称');if(rows.some(item=>item.id!==row.id&&item.name===name))return setError('素材名称已存在');onSave({...value,name});}}>
  <TextInput label="素材名称" value={value.name} onChange={event=>update({name:event.target.value})} error={error||undefined} autoFocus required/>
  <Group grow align="start"><Select label="类型" data={assetKinds} value={value.kind} onChange={kind=>kind&&update({kind})} allowDeselect={false}/><Select label="状态" data={assetStatuses} value={value.status} onChange={status=>status&&update({status})} allowDeselect={false}/></Group>
  <Group grow><TextInput label="负责人" value={value.owner} onChange={event=>update({owner:event.target.value})} required/><NumberInput label="大小（MB）" value={value.size} min={0} max={1000000} onChange={size=>update({size:Number(size)})}/></Group>
  <TextInput label="更新日期" type="date" value={value.updated} onChange={event=>update({updated:event.target.value})} required/>
  <Textarea label="备注" value={value.note} onChange={event=>update({note:event.target.value})} autosize minRows={2}/>
  <div className="table-edit-actions"><Button variant="default" onClick={onClose}>取消</Button><Button type="submit">保存</Button></div>
 </form></Modal>;
}
function AssetTable({parameters={},disabled=false}:SpecimenProps){
 const settings=resolveTableParameters(parameters),model=useTableModel(assetsConfig,settings,disabled),{draft,view,selected,selectedIds}=model;
 const [editing,setEditing]=useState<Asset|null>(null),csv=useTableFeedback(),batch=useTableFeedback();
 const head=(key:string,label:string)=><UnstyledButton className="table-head-sort" disabled={disabled} onClick={()=>model.sort(key)} aria-label={label+'排序'}>{label}{draft.sort.key===key&&(draft.sort.direction==='asc'?<ArrowUp size={14}/>:<ArrowDown size={14}/>)}</UnstyledButton>;
 const exportRows=()=>{const rows=selected.length?selected:view.filtered;downloadTableCsv('素材登记.csv',tableCsv(['编号','素材','类型','负责人','大小（MB）','状态','日期','备注'],rows.map(row=>[row.id,row.name,row.kind,row.owner,row.size,row.status,row.updated,row.note])));csv.done('已导出');};
 return <Stack className="table-lab" gap="md" data-table-source="mantine"><style>{css}</style>
  <div className="table-toolbar"><h2 className="table-main-title">素材登记</h2><Button className="table-result-button" variant="subtle" leftSection={csv.text?<Check size={16}/>:<DownloadSimple size={16}/>} disabled={disabled||!view.total&&!selected.length} onClick={exportRows}>{csv.text||(selected.length?'导出所选':'导出结果')}</Button></div>
  <div className="table-toolbar"><TextInput className="table-search" aria-label="搜索素材" placeholder="搜索素材" leftSection={<MagnifyingGlass size={16}/>} value={draft.query} onChange={event=>model.search(event.target.value)} disabled={disabled}/><Select aria-label="素材类型" placeholder="全部类型" data={assetKinds} value={draft.filters.kind?.[0]??null} onChange={value=>model.filter('kind',value?[value]:[])} clearable disabled={disabled} w={130}/><Select aria-label="素材状态" placeholder="全部状态" data={assetStatuses} value={draft.filters.status?.[0]??null} onChange={value=>model.filter('status',value?[value]:[])} clearable disabled={disabled} w={130}/></div>
  <div className="table-selection-bar"><span>{selected.length?'已选 '+selected.length+' 项':view.total+' 项素材'}</span>{settings.selection==='multiple'&&<Button size="compact-sm" variant="subtle" disabled={disabled||!view.total} onClick={()=>model.select(view.filtered.map(row=>row.id),true)}>选择筛选结果</Button>}{selected.length>0&&<Button size="compact-sm" variant="subtle" disabled={disabled} onClick={()=>model.patch({selected:[]})}>取消选择</Button>}<Button size="compact-sm" disabled={disabled||!selected.some(row=>row.status!=='已归档')} onClick={()=>{const ids=new Set(selectedIds);model.mutate(draft.rows.map(row=>ids.has(row.id)?{...row,status:'已归档'}:row),'归档',true);batch.done('已归档');}}>{batch.text||'归档'}</Button>{draft.undo&&<Button size="compact-sm" variant="subtle" leftSection={<ArrowUUpLeft size={15}/>} disabled={disabled} onClick={model.undo}>撤销{draft.undo.label}</Button>}</div>
  <div className="table-scroll"><Table aria-label="素材登记" highlightOnHover verticalSpacing={settings.density==='compact'?'sm':'lg'} horizontalSpacing="sm" stickyHeader={settings.sticky} miw={settings.columns==='extended'?880:690}>
   <Table.Thead><Table.Tr>{settings.selection!=='none'&&<Table.Th w={42}>{settings.selection==='multiple'&&<Checkbox aria-label="选择本页素材" checked={view.all} indeterminate={view.some} onChange={event=>model.select(view.pageIds,event.currentTarget.checked)} disabled={disabled||!view.total}/>}</Table.Th>}<Table.Th aria-sort={draft.sort.key==='name'?(draft.sort.direction==='asc'?'ascending':'descending'):'none'}>{head('name','素材')}</Table.Th><Table.Th>类型</Table.Th><Table.Th>状态</Table.Th><Table.Th aria-sort={draft.sort.key==='size'?(draft.sort.direction==='asc'?'ascending':'descending'):'none'}>{head('size','大小')}</Table.Th><Table.Th aria-sort={draft.sort.key==='updated'?(draft.sort.direction==='asc'?'ascending':'descending'):'none'}>{head('updated','更新日期')}</Table.Th>{settings.columns==='extended'&&<><Table.Th>编号</Table.Th><Table.Th>负责人</Table.Th></>}<Table.Th w={44}><span className="table-feedback">操作</span></Table.Th></Table.Tr></Table.Thead>
   <Table.Tbody>{view.rows.map(row=><Table.Tr key={row.id} bg={selectedIds.includes(row.id)?'var(--mantine-primary-color-light)':undefined}>
    {settings.selection!=='none'&&<Table.Td>{settings.selection==='single'?<Radio aria-label={'选择 '+row.name} checked={selectedIds.includes(row.id)} onChange={()=>model.toggle(row.id,true)} disabled={disabled}/>:<Checkbox aria-label={'选择 '+row.name} checked={selectedIds.includes(row.id)} onChange={event=>model.toggle(row.id,event.currentTarget.checked)} disabled={disabled}/>}</Table.Td>}
    <Table.Td className="table-name">{row.name}</Table.Td><Table.Td>{row.kind}</Table.Td><Table.Td><Badge variant="light" color={color(row.status)}>{row.status}</Badge></Table.Td><Table.Td>{fileSize(row.size)}</Table.Td><Table.Td>{row.updated}</Table.Td>{settings.columns==='extended'&&<><Table.Td>{row.id}</Table.Td><Table.Td>{row.owner}</Table.Td></>}<Table.Td><ActionIcon variant="subtle" aria-label={'编辑 '+row.name} disabled={disabled} onClick={()=>setEditing(row)}><PencilSimple size={17}/></ActionIcon></Table.Td>
   </Table.Tr>)}{!view.rows.length&&<Table.Tr><Table.Td colSpan={9} className="table-empty"><div><Text>没有匹配的素材</Text><Button variant="subtle" onClick={model.reset}>清除筛选</Button></div></Table.Td></Table.Tr>}</Table.Tbody>
  </Table></div>
  <div className="table-filtered-footer"><Select aria-label="每页素材数量" value={String(draft.pageSize)} data={[6,12,24].map(value=>({value:String(value),label:value+' 项 / 页'}))} allowDeselect={false} onChange={value=>model.patch({pageSize:Number(value),page:0})} w={125} disabled={disabled}/><Pagination total={view.pageCount} value={view.page+1} onChange={page=>model.patch({page:page-1})} disabled={disabled||!view.total} getControlProps={control=>({'aria-label':control==='next'?'下一页素材':control==='previous'?'上一页素材':control})}/></div>
  <span role="status" className="table-feedback">{csv.text||batch.text}</span>
  {editing&&<AssetEditor key={editing.id} row={editing} rows={draft.rows} onClose={()=>setEditing(null)} onSave={row=>{model.mutate(draft.rows.map(item=>item.id===row.id?row:item),'编辑');setEditing(null);}}/>}
 </Stack>;
}
export default function MantineTable(props:SpecimenProps){
 if(props.parameters?.thumbnail)return <Table aria-label="素材登记样张" verticalSpacing="sm" horizontalSpacing="sm"><Table.Thead><Table.Tr><Table.Th>素材</Table.Th><Table.Th>类型</Table.Th><Table.Th>状态</Table.Th></Table.Tr></Table.Thead><Table.Tbody>{assetSeed.slice(0,4).map(row=><Table.Tr key={row.id}><Table.Td>{row.name}</Table.Td><Table.Td>{row.kind}</Table.Td><Table.Td><Badge variant="light" color={color(row.status)}>{row.status}</Badge></Table.Td></Table.Tr>)}</Table.Tbody></Table>;
 return <AssetTable {...props}/>;
}

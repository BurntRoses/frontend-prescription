import {useMemo,useState} from 'react';
import {Button,ConfigProvider,Form,Input,InputNumber,Modal,Progress,Select,Space,Table,Tag} from 'antd';
import type {TableColumnsType,TableProps} from 'antd';
import {ArrowUUpLeft,Check,DownloadSimple,MagnifyingGlass,PencilSimple} from '@phosphor-icons/react';
import type {SpecimenProps} from '../types';
import {useReducedPreference} from '../useReducedPreference';
import {releaseSeed,releaseStatuses,type Release} from './data';
import {releasesConfig} from './config';
import {downloadTableCsv,resolveTableParameters,tableCsv} from './model';
import {useTableFeedback,useTableModel} from './useTableModel';
import css from '../../../styles/table-lab.css?inline';
const color=(status:string)=>({'开发中':'processing','待审核':'warning','可发布':'cyan','已发布':'success'}[status]);
function ReleaseEditor({row,rows,onSave,onClose}:{row:Release;rows:Release[];onSave:(row:Release)=>void;onClose:()=>void}){
 const [form]=Form.useForm();
 return <Modal open title="编辑版本" onCancel={onClose} footer={null} getContainer={false} destroyOnHidden><Form name={'release-'+row.id} requiredMark={false} form={form} layout="vertical" initialValues={{...row,changes:row.changes.join('\n')}} onFinish={value=>onSave({...row,...value,name:value.name.trim(),version:value.version.trim(),progress:['可发布','已发布','待审核'].includes(value.status)?100:value.progress,changes:value.changes.split('\n').map((line:string)=>line.trim()).filter(Boolean)})}>
  <Form.Item label="发布内容" name="name" rules={[{required:true,whitespace:true,message:'请输入发布内容'},{validator:async(_,value)=>{if(rows.some(item=>item.id!==row.id&&item.name===String(value).trim()))throw new Error('发布内容已存在');}}]}><Input autoFocus/></Form.Item>
  <Space align="start" style={{display:'flex'}}><Form.Item label="版本号" name="version" rules={[{required:true,message:'请输入版本号'},{pattern:/^\d+\.\d+\.\d+$/,message:'版本格式为 3.20.0'},{validator:async(_,value)=>{if(rows.some(item=>item.id!==row.id&&item.version===String(value).trim()))throw new Error('版本号已存在');}}]}><Input/></Form.Item><Form.Item label="负责人" name="owner" rules={[{required:true}]}><Select style={{minWidth:140}} options={releasesConfig.filters.owner.map(value=>({value,label:value}))}/></Form.Item></Space>
  <Space align="start"><Form.Item label="状态" name="status"><Select style={{minWidth:140}} options={releaseStatuses.map(value=>({value,label:value}))}/></Form.Item><Form.Item label="进度（%）" name="progress" rules={[{required:true,message:'请输入进度'}]}><InputNumber min={0} max={100} precision={0}/></Form.Item><Form.Item label="计划日期" name="date" rules={[{required:true,message:'请选择日期'}]}><Input type="date"/></Form.Item></Space>
  <Form.Item label="变更项" name="changes" rules={[{required:true,whitespace:true,message:'请输入变更项'}]}><Input.TextArea rows={3}/></Form.Item><Form.Item label="备注" name="note"><Input.TextArea rows={2}/></Form.Item>
  <div className="table-edit-actions"><Button onClick={onClose}>取消</Button><Button type="primary" htmlType="submit">保存</Button></div>
 </Form></Modal>;
}
function ReleaseTable({parameters={},disabled=false}:SpecimenProps){
 const settings=resolveTableParameters(parameters),model=useTableModel(releasesConfig,settings,disabled),{draft,view,selected,selectedIds}=model;
 const [editing,setEditing]=useState<Release|null>(null),csv=useTableFeedback(),batch=useTableFeedback();
 const sortOrder=(key:string)=>draft.sort.key===key?(draft.sort.direction==='asc'?'ascend' as const:'descend' as const):null;
 const columns:TableColumnsType<Release>=[
  {title:'发布内容',dataIndex:'name',key:'name',sorter:true,sortOrder:sortOrder('name'),width:190,render:value=><span className="table-name">{value}</span>},
  {title:'版本',dataIndex:'version',key:'version',width:100,sorter:true,sortOrder:sortOrder('version')},
  {title:'负责人',dataIndex:'owner',key:'owner',width:100,filters:releasesConfig.filters.owner.map(text=>({text,value:text})),filteredValue:draft.filters.owner??[]},
  {title:'状态',dataIndex:'status',key:'status',width:120,filters:releaseStatuses.map(text=>({text,value:text})),filteredValue:draft.filters.status??[],render:value=><Tag color={color(value)}>{value}</Tag>},
  {title:'进度',dataIndex:'progress',key:'progress',width:150,sorter:true,sortOrder:sortOrder('progress'),render:(value,row)=><Progress percent={value} size="small" status={row.status==='已发布'?'success':'normal'}/>},
  {title:'计划日期',dataIndex:'date',key:'date',width:130,sorter:true,sortOrder:sortOrder('date')},
  ...(settings.columns==='extended'?[{title:'编号',dataIndex:'id',key:'id',width:110}]:[]),
  {title:'操作',key:'action',width:60,render:(_,row)=><Button type="text" icon={<PencilSimple size={17}/>} aria-label={'编辑 '+row.name} disabled={disabled} onClick={()=>setEditing(row)}/>}
 ];
 const onChange:TableProps<Release>['onChange']=(pagination,filters,sorter,extra)=>{
  const sort=Array.isArray(sorter)?sorter[0]:sorter;
  model.patch({page:extra.action==='paginate'?(pagination.current??1)-1:0,pageSize:pagination.pageSize??draft.pageSize,filters:Object.fromEntries(Object.entries(filters).map(([key,values])=>[key,(values??[]).map(String)])),sort:sort?.order?{key:String(sort.columnKey),direction:sort.order==='ascend'?'asc':'desc'}:releasesConfig.sort});
 };
 const exportRows=()=>{const rows=selected.length?selected:view.filtered;downloadTableCsv('版本发布.csv',tableCsv(['编号','内容','版本','负责人','状态','进度（%）','计划日期','变更项','备注'],rows.map(row=>[row.id,row.name,row.version,row.owner,row.status,row.progress,row.date,row.changes.join('；'),row.note])));csv.done('已导出');};
 return <Space direction="vertical" size={20} className="table-lab" style={{display:'flex'}} data-table-source="antd"><style>{css}</style>
  <div className="table-toolbar"><h2 className="table-main-title">版本发布</h2><Button type="text" className="table-result-button" icon={csv.text?<Check size={16}/>:<DownloadSimple size={16}/>} onClick={exportRows} disabled={disabled||!view.total&&!selected.length}>{csv.text||(selected.length?'导出所选':'导出结果')}</Button></div>
  <div className="table-toolbar"><Input className="table-search" aria-label="搜索版本" placeholder="搜索版本、内容或负责人" prefix={<MagnifyingGlass size={16}/>} allowClear value={draft.query} onChange={event=>model.search(event.target.value)} disabled={disabled}/><Button type="text" onClick={model.reset} disabled={disabled}>重置筛选</Button></div>
  <div className="table-selection-bar"><span>{selected.length?'已选 '+selected.length+' 个版本':view.total+' 个版本'}</span>{selected.length>0&&<Button type="text" size="small" onClick={()=>model.patch({selected:[]})} disabled={disabled}>取消选择</Button>}<Button type="primary" disabled={disabled||!selected.length||selected.some(row=>row.status!=='可发布')} onClick={()=>{const ids=new Set(selectedIds);model.mutate(draft.rows.map(row=>ids.has(row.id)?{...row,status:'已发布',progress:100}:row),'发布',true);batch.done('已发布');}}>{batch.text||'发布所选'}</Button>{draft.undo&&<Button type="text" icon={<ArrowUUpLeft size={16}/>} disabled={disabled} onClick={model.undo}>撤销{draft.undo.label}</Button>}</div>
  <Table<Release> aria-label="版本发布" rowKey="id" columns={columns} dataSource={view.filtered} size={settings.density==='compact'?'small':'middle'} onChange={onChange} scroll={{x:settings.columns==='extended'?1060:950,...(settings.sticky?{y:430}:{})}} pagination={{current:view.page+1,pageSize:draft.pageSize,total:view.total,showSizeChanger:true,pageSizeOptions:[6,12,24],showTotal:total=>'共 '+total+' 个',disabled}}
   rowSelection={settings.selection==='none'?undefined:{type:settings.selection==='single'?'radio':'checkbox',selectedRowKeys:selectedIds,preserveSelectedRowKeys:true,onChange:keys=>{if(!disabled)model.patch({selected:keys.map(String)});},getCheckboxProps:row=>({disabled,'aria-label':'选择 '+row.name}),...(settings.selection==='multiple'?{selections:[{key:'filtered',text:'选择筛选结果',onSelect:()=>model.select(view.filtered.map(row=>row.id),true)},{key:'none',text:'取消全部选择',onSelect:()=>model.patch({selected:[]})}]}:{})}}
   expandable={{expandedRowKeys:draft.expanded,onExpandedRowsChange:keys=>model.patch({expanded:keys.map(String)}),expandedRowRender:row=><div className="table-detail"><dl><dt>版本</dt><dd>{row.version}</dd><dt>备注</dt><dd>{row.note}</dd></dl><ol style={{margin:0,paddingLeft:20,lineHeight:1.9}}>{row.changes.map(change=><li key={change}>{change}</li>)}</ol></div>}}
   locale={{emptyText:<div className="table-empty"><div><span>没有匹配的版本</span><Button type="link" onClick={model.reset}>清除筛选</Button></div></div>,filterConfirm:'应用',filterReset:'清除'}}/>
  <span className="table-feedback" role="status">{csv.text||batch.text}</span>
  {editing&&<ReleaseEditor key={editing.id} row={editing} rows={draft.rows} onClose={()=>setEditing(null)} onSave={row=>{model.mutate(draft.rows.map(item=>item.id===row.id?row:item),'编辑');setEditing(null);}}/>}
 </Space>;
}
export default function AntTable(props:SpecimenProps){
 const preference=useReducedPreference(),reduced=props.reduced||preference,theme=useMemo(()=>({token:{motion:!reduced}}),[reduced]);
 if(props.parameters?.thumbnail)return <Table rowKey="id" size="small" pagination={false} dataSource={releaseSeed.slice(0,4)} columns={[{title:'版本',dataIndex:'version'},{title:'发布内容',dataIndex:'name'},{title:'状态',dataIndex:'status',render:status=><Tag color={color(status)}>{status}</Tag>}]}/>;
 return <ConfigProvider theme={theme}><ReleaseTable {...props} reduced={reduced}/></ConfigProvider>;
}

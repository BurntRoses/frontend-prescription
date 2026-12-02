import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
import {choices,tree} from './model';
import {AntSteps} from '../control-examples/AntCollections';
import {sections} from '../control-examples/model';
import {AntResourceSplitter} from '../control-examples/AntDisplay';
export default function AntNavigation({model,...props}:SpecimenProps&{model:AntSample}){
 const {name,disabled}=props;
 const thumbnail=!!props.parameters?.thumbnail;
 const {value,setValue,open,setOpen,tab,setTab,collection,setCollection,draft,setDraft,archived,setArchived,message}=model;
 let node;
 switch(name){
 case 'Tree':node=<A.Tree treeData={tree} checkable defaultExpandedKeys={['root']} defaultCheckedKeys={['design']}/>;break;
 case 'Tabs':node=<A.Tabs size={thumbnail?"small":undefined} tabBarGutter={thumbnail?12:undefined} activeKey={tab} onChange={setTab} items={(thumbnail?sections.slice(0,2):sections).map(o=>({key:o.id,label:thumbnail?o.label.slice(0,2):o.label,children:props.parameters?.thumbnail?undefined:<div><A.Typography.Title level={5}>{o.title}</A.Typography.Title><A.List size="small" dataSource={o.rows} renderItem={row=><A.List.Item>{row}</A.List.Item>}/></div>}))}/>;break;
 case 'Menu':case 'Dropdown':node=name==='Menu'?<A.Space direction="vertical" style={{width:'100%'}}><A.Menu mode="horizontal" selectedKeys={[value]} onClick={e=>setValue(e.key)} items={choices.map(o=>({key:o.value,label:o.label}))}/><A.List size="small" dataSource={sections.find(o=>o.id===value)?.rows} renderItem={row=><A.List.Item>{row}</A.List.Item>}/></A.Space>:<A.Space direction="vertical">{!thumbnail&&<A.Typography.Text delete={archived}>{collection}</A.Typography.Text>}<A.Dropdown menu={{items:[{key:'copy',label:'复制名称'},{key:'rename',label:'重命名'},{key:'archive',label:'归档',danger:true}],onClick:e=>{if(e.key==='copy')navigator.clipboard.writeText(collection).then(()=>message.success('已复制')).catch(()=>message.error('复制失败'));if(e.key==='rename'){setDraft(collection);setOpen(true);}if(e.key==='archive')setArchived(true);}}}><A.Button>集合操作 ↓</A.Button></A.Dropdown>{archived&&<A.Button type="link" onClick={()=>setArchived(false)}>恢复集合</A.Button>}<A.Modal getContainer={false} title="重命名集合" open={open} onCancel={()=>setOpen(false)} okText="保存名称" cancelText="取消" okButtonProps={{disabled:!draft.trim()}} onOk={()=>{setCollection(draft.trim());setOpen(false);}}><A.Input aria-label="集合名称" value={draft} onChange={e=>setDraft(e.target.value)}/></A.Modal></A.Space>;break;
 case 'Pagination':node=<A.Pagination simple={thumbnail} size={thumbnail?"small":undefined} defaultCurrent={2} total={thumbnail?30:80} showSizeChanger={false}/>;break;
 case 'Steps':node=<AntSteps thumbnail={!!props.parameters?.thumbnail}/>;break;
 case 'Collapse':node=<A.Collapse items={(thumbnail?choices.slice(0,1):choices).map(o=>({key:o.value,label:o.label,children:<p>收录操作按钮、文本输入与搜索选择。</p>}))} defaultActiveKey={thumbnail?[]:['design']}/>;break;
 case 'Splitter':node=<AntResourceSplitter disabled={disabled}/>;break;
 default:node=null;
 }
 return node;
}

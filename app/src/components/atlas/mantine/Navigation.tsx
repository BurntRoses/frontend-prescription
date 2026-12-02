import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
import { MantineSteps } from '../control-examples/MantineCollections';
import { sections } from '../control-examples/model';
export default function MantineNavigation({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name,}=props;
 const thumbnail=!!props.parameters?.thumbnail;
 const {value,setValue,page,setPage,options}=model;
 let node;
 switch(name){
 case 'Tabs':node=<M.Tabs defaultValue="design" styles={thumbnail?{tab:{padding:"8px 12px",fontSize:13}}:undefined}><M.Tabs.List>{(thumbnail?sections.slice(0,2):sections).map(o=><M.Tabs.Tab value={o.id} key={o.id}>{thumbnail?o.label.slice(0,2):o.label}</M.Tabs.Tab>)}</M.Tabs.List>{!props.parameters?.thumbnail&&sections.map(o=><M.Tabs.Panel value={o.id} key={o.id} pt="lg"><M.Text fw={600} mb="sm">{o.title}</M.Text><M.List spacing="sm">{o.rows.map(row=><M.List.Item key={row}>{row}</M.List.Item>)}</M.List></M.Tabs.Panel>)}</M.Tabs>;break;
 case 'Accordion':node=<M.Accordion defaultValue={thumbnail?undefined:"design"}>{(thumbnail?options.slice(0,1):options).map(o=><M.Accordion.Item key={o.value} value={o.value}><M.Accordion.Control>{o.label}</M.Accordion.Control><M.Accordion.Panel>收录操作按钮、文本输入与搜索选择。</M.Accordion.Panel></M.Accordion.Item>)}</M.Accordion>;break;
 case 'Breadcrumbs':case 'Anchor':node=<M.Breadcrumbs>{(thumbnail?['资源','组件']:['资源仓库','组件','按钮']).map(s=><M.Anchor component="button" key={s} onClick={()=>setValue(s)}>{s===value?'✓ '+s:s}</M.Anchor>)}</M.Breadcrumbs>;break;
 case 'Pagination':node=<M.Pagination total={thumbnail?3:10} withControls={!thumbnail} size={thumbnail?"xs":"md"} value={page} onChange={setPage}/>;break;
 case 'Stepper':node=<MantineSteps thumbnail={!!props.parameters?.thumbnail}/>;break;
 case 'NavLink':node=<M.Stack gap={4}>{(thumbnail?options.slice(0,2):options).map(o=><M.NavLink key={o.value} label={thumbnail?o.label.slice(0,2):o.label} active={value===o.value} onClick={()=>setValue(o.value)}/>)}</M.Stack>;break;
 case 'ScrollArea':node=<M.ScrollArea h={150} type="always"><M.Stack gap="xs">{Array.from({length:12},(_,i)=><M.Paper key={i} p="sm" bg="blue.0">组件 {String(i+1).padStart(2,'0')}</M.Paper>)}</M.Stack></M.ScrollArea>;break; default:node=null;
 }
 return node;
}

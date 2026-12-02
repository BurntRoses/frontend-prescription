import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
import {AntProgress} from '../control-examples/AntCollections';
export default function AntFeedback({model,...props}:SpecimenProps&{model:AntSample}){
 const {name,invalid,reduced}=props;
 const {done,setDone,message,notice}=model;
 let node;
 switch(name){
 case 'Message':case 'Notification':node=<A.Space>{['成功','错误','提示'].map((s,i)=><A.Button key={s} onClick={()=>name==='Message'?message.open({type:(['success','error','info'] as const)[i],content:s==='成功'?'集合已保存':s==='错误'?'名称不能为空':'有 3 个组件待发布'}):notice.open({title:s,description:'组件集合已更新。'})}>{s}</A.Button>)}</A.Space>;break;
 case 'Alert':node=<A.Alert title="组件已更新" description="3 个组件现在使用新的间距。" type={invalid?'error':'success'} showIcon closable/>;break;
 case 'Progress':node=<AntProgress reduced={reduced}/>;break;
 case 'Result':node=<A.Result status="success" title="集合已发布" extra={<A.Button onClick={()=>setDone(!done)}>{done?'已打开':'查看集合'}</A.Button>}/>;break;
 case 'Skeleton':node=<A.Skeleton avatar active={!reduced} paragraph={{rows:2}}/>;break;
 case 'Spin':node=<A.Spin size="large"/>;break;
 default:node=null;
 }
 return node;
}

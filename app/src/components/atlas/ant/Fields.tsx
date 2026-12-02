import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
import {choices,tree} from './model';
export default function AntFields({model,...props}:SpecimenProps&{model:AntSample}){
 const {name}=props;
 const {value,setValue,fieldState}=model;
 let node;
 switch(name){
 case 'Input':node=<A.Input {...fieldState} aria-label="项目名称" placeholder="输入项目名称" defaultValue="海岸观测计划" allowClear/>;break;
 case 'InputNumber':node=<A.InputNumber {...fieldState} aria-label="组件间距" min={4} max={64} step={4} defaultValue={16} suffix="px"/>;break;
 case 'Mentions':node=<A.Mentions {...fieldState} aria-label="协作成员" style={{width:'100%'}} placeholder="输入 @ 提及成员" options={[{value:'Lin',label:'Lin'},{value:'Shen',label:'Shen'}]}/>;break;
 case 'AutoComplete':node=<A.AutoComplete {...fieldState} aria-label="搜索组件" style={{width:'100%'}} options={choices.map(item=>({value:item.label}))} placeholder="搜索组件" filterOption={(input,option)=>String(option?.value).includes(input)}/>;break;
 case 'Select':node=<A.Select {...fieldState} aria-label="资源类型" style={{width:'100%'}} options={choices} value={value} onChange={setValue} showSearch/>;break;
 case 'Cascader':node=<A.Cascader {...fieldState} aria-label="资源路径" style={{width:'100%'}} options={[{value:'assets',label:'设计资产',children:choices}]} placeholder="选择资源路径"/>;break;
 case 'TreeSelect':node=<A.TreeSelect {...fieldState} aria-label="资源目录" treeData={tree} style={{width:'100%'}} placeholder="选择资源" treeDefaultExpandAll allowClear/>;break;
 case 'ColorPicker':node=<A.ColorPicker defaultValue="#1677ff" showText/>;break;
 case 'DatePicker':node=<A.DatePicker.RangePicker/>;break;
 case 'TimePicker':node=<A.TimePicker format="HH:mm"/>;break;
 case 'Upload':node=<A.Upload.Dragger beforeUpload={()=>false} multiple><p style={{fontSize:28,margin:0}}>↑</p><p>拖入文件，或点击选择</p></A.Upload.Dragger>;break;
 default:node=null;
 }
 return node;
}

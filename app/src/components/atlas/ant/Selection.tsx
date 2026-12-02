import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
import {choices} from './model';
export default function AntSelection({model,...props}:SpecimenProps&{model:AntSample}){
 const {name,disabled}=props;
 const {transfer,setTransfer,value,setValue}=model;
 let node;
 switch(name){
 case 'Checkbox':node=<A.Checkbox.Group defaultValue={['design']} options={choices} disabled={disabled}/>;break;
 case 'Radio':node=<A.Radio.Group value={value} onChange={e=>setValue(e.target.value)} options={choices} disabled={disabled}/>;break;
 case 'Segmented':node=<A.Segmented options={choices} value={value} onChange={setValue}/>;break;
 case 'Switch':node=<A.Space direction="vertical"><A.Switch defaultChecked checkedChildren="开启" unCheckedChildren="关闭" disabled={disabled}/></A.Space>;break;
 case 'Slider':node=<A.Slider defaultValue={48} marks={{0:'紧凑',50:'均衡',100:'舒展'}} disabled={disabled}/>;break;
 case 'Rate':node=<A.Rate allowHalf defaultValue={3.5} disabled={disabled}/>;break;
 case 'Transfer':node=<A.Transfer dataSource={choices.map(o=>({key:o.value,title:o.label}))} titles={['可用','已选']} targetKeys={transfer} onChange={setTransfer} render={r=>r.title}/>;break;
 default:node=null;
 }
 return node;
}

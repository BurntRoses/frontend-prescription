import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
export default function AntActions({model,...props}:SpecimenProps&{model:AntSample}){
 const {name,disabled,variant,parameters}=props;
 const {done,setDone}=model;
 let node;
 switch(name){
 case 'Button':node=<A.Button style={parameters?.comparison?{width:112,height:40,minWidth:112,paddingInline:12}:undefined} type={variant==='subtle'?'text':variant==='filled'?'primary':'default'} variant={variant==='light'?'filled':variant==='outline'?'outlined':undefined} disabled={disabled} onClick={()=>setDone(!done)}>{parameters?.comparison?(done?'已选择':'选择'):(done?'已创建':'创建项目')}</A.Button>;break;
 case 'FloatButton':node=<A.FloatButton.Group style={{position:'relative',inset:'auto'}} shape="square"><A.FloatButton description={parameters?.comparison?undefined:"返回"} onClick={()=>setDone(!done)}/>{!parameters?.comparison&&<A.FloatButton description={done?'完成':'编辑'} onClick={()=>setDone(!done)}/>} </A.FloatButton.Group>;break;
 default:node=null;
 }
 return node;
}

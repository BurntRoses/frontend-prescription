import {ButtonSystemPreview} from '../buttons/ButtonSystemPreview';
import {DesignedButton} from '../buttons/DesignedButton';
import {readButtonConfig} from '../buttons/model';
import {Button} from '../../upstream/shadcn/ui/button';
import type {SpecimenProps} from '../types';
import type {RegistrySample} from './model';
export default function Actions({model,name,disabled,variant,parameters,reduced}:SpecimenProps&{model:RegistrySample}){
 const {checked,setChecked}=model;
 if(name==='Button'&&parameters?.buttonSystem){
  const config=readButtonConfig(parameters);
  return parameters.comparison?<DesignedButton config={config} label="查看详情" disabled={disabled} reduced={reduced}/>:<ButtonSystemPreview config={config} disabled={disabled} reduced={reduced}/>;
 }
 let node;
 switch(name){
 case 'Button':node=<Button style={parameters?.comparison?{width:112,height:40,minWidth:112,paddingInline:12}:undefined} disabled={disabled} variant={variant==='outline'?'outline':variant==='light'?'secondary':variant==='subtle'?'ghost':'default'} onClick={()=>setChecked(!checked)}>{parameters?.comparison?(checked?'选择':'已选择'):(checked?'创建项目':'已创建')}</Button>;break;
 default:node=null;
 }
 return node;
}

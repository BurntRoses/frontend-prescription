import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
import { MantineProgress } from '../control-examples/MantineCollections';
export default function MantineFeedback({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name,reduced}=props;
 const {dismissed,setDismissed}=model;
 let node;
 switch(name){
 case 'Progress':case 'RingProgress':case 'SemiCircleProgress':node=<MantineProgress name={name} reduced={reduced}/>;break;
 case 'Skeleton':node=<M.Stack><M.Skeleton height={36} circle/><M.Skeleton height={14} radius="xl"/><M.Skeleton height={14} width="75%" radius="xl"/></M.Stack>;break;
 case 'Loader':node=<M.Group><M.Loader type="oval"/><M.Loader type="dots"/><M.Loader type="bars"/></M.Group>;break;
 case 'Alert':case 'Notification':node=dismissed?<M.Button variant="subtle" onClick={()=>setDismissed(false)}>显示通知</M.Button>:name==='Alert'?<M.Alert title="组件已更新" withCloseButton onClose={()=>setDismissed(true)}>3 个组件已采用新的间距。</M.Alert>:<M.Notification title="集合已保存" onClose={()=>setDismissed(true)}>6 个组件已同步</M.Notification>;break;
 default:node=null;
 }
 return node;
}

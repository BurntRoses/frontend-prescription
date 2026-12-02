import * as A from 'antd';
import type {SpecimenProps} from '../types';
import type {AntSample} from './model';
import {AntDisplayCard, AntPeople, AntStatus, AntProjectDescription, AntDisplayTimeline, AntEditorial, AntDocumentWatermark} from '../control-examples/AntDisplay';
import {displayPeople} from '../control-examples/display-assets';
export default function AntDisplay({model,...props}:SpecimenProps&{model:AntSample}){
 const {name,disabled,variant,parameters}=props;
 const comparison=parameters?.comparison===true;
 const {done,setDone,button}=model;
 let node;
 switch(name){
 case 'Typography':node=<AntEditorial/>;break;
 case 'Avatar':node=comparison?<A.Avatar.Group max={{count:3}}>{displayPeople.map(person=><A.Avatar key={person.name} src={person.image} alt={person.name}/>)}</A.Avatar.Group>:<AntPeople disabled={disabled}/>;break;
 case 'Badge':node=comparison?<A.Badge status="success" text="协作中"/>:<AntStatus disabled={disabled}/>;break;
 case 'Calendar':node=<div style={{maxWidth:340}}><A.Calendar fullscreen={false}/></div>;break;
 case 'Card':node=<AntDisplayCard disabled={disabled} variant={variant}/>;break;
 case 'Descriptions':node=<AntProjectDescription disabled={disabled}/>;break;
 case 'Empty':node=<A.Empty description="还没有收藏">{button}</A.Empty>;break;
 case 'QRCode':node=<A.QRCode value="https://ant.design/components/overview/"/>;break;
 case 'Statistic':node=<A.Space size={48}><A.Statistic title="组件" value={128}/><A.Statistic title="完成率" value={92.4} suffix="%" precision={1}/></A.Space>;break;
 case 'Tag':node=comparison?<A.Tag color="blue" closable>组件</A.Tag>:<A.Space><A.Tag color="blue" closable>组件</A.Tag><A.Tag color="green">已发布</A.Tag><A.Tag.CheckableTag checked={done} onChange={setDone}>收藏</A.Tag.CheckableTag></A.Space>;break;
 case 'Timeline':node=<AntDisplayTimeline disabled={disabled}/>;break;
 case 'Watermark':node=comparison?<A.Watermark content="内部评审" font={{fontSize:10}} gap={[24,20]}><div style={{width:120,height:56,display:'grid',placeItems:'center'}}>观测记录</div></A.Watermark>:<AntDocumentWatermark disabled={disabled}/>;break;
 case 'Divider':node=<div>设计资源<A.Divider titlePlacement="start">分组</A.Divider>组件与状态</div>;break;
 default:node=null;
 }
 return node;
}

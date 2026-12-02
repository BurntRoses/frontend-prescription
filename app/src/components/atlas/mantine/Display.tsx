import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
import { MantineDisplayCard, MantinePeople, MantineStatus, MantineDisplayTimeline, MantineEditorial } from '../control-examples/MantineDisplay';
import {displayPeople} from '../control-examples/display-assets';
export default function MantineDisplay({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name,disabled,variant,reduced,parameters}=props;
 const comparison=parameters?.comparison===true;
 const {dismissed,setDismissed,options}=model;
 let node;
 switch(name){
 case 'Badge':node=comparison?<M.Badge color="orange" variant="light">待发布</M.Badge>:<MantineStatus disabled={disabled}/>;break;
 case 'Pill':node=<M.Group>{!dismissed&&<M.Pill withRemoveButton onRemove={()=>setDismissed(true)}>排版</M.Pill>}<M.Pill>组件</M.Pill>{dismissed&&<M.Button variant="subtle" size="compact-sm" onClick={()=>setDismissed(false)}>恢复排版</M.Button>}</M.Group>;break;
 case 'Indicator':node=comparison?<M.Indicator color="teal" size={10} offset={3}><M.Avatar src={displayPeople[0].image} alt={displayPeople[0].name}/></M.Indicator>:<MantinePeople indicator disabled={disabled}/>;break;
 case 'Avatar':node=comparison?<M.Avatar.Group>{displayPeople.slice(0,3).map(person=><M.Avatar key={person.name} src={person.image} alt={person.name}/>)}</M.Avatar.Group>:<MantinePeople disabled={disabled}/>;break;
 case 'Card':case 'Paper':case 'EmptyState':node=<MantineDisplayCard kind={name} disabled={disabled} variant={variant} reduced={reduced}/>;break;
 case 'Timeline':node=<MantineDisplayTimeline disabled={disabled}/>;break;
 case 'Blockquote':node=<MantineEditorial kind={name}/>;break;
 case 'Code':case 'Kbd':node=name==='Code'?<M.Code block>{'const rhythm = [4, 8, 12, 16, 24, 32];'}</M.Code>:<M.Group><M.Kbd>⌘</M.Kbd><M.Text>+</M.Text><M.Kbd>K</M.Kbd></M.Group>;break;
 case 'Typography':node=<MantineEditorial kind={name}/>;break;
 case 'Text':case 'Title':node=<MantineEditorial kind={name}/>;break;
 case 'Highlight':node=<M.Highlight highlight="检索组件">按名称与类型检索组件，查看完整状态。</M.Highlight>;break;
 case 'Mark':node=comparison?<M.Mark color="yellow.2">采集日程</M.Mark>:<MantineEditorial kind={name}/>;break;
 case 'Spoiler':node=<M.Spoiler maxHeight={props.parameters?.thumbnail?24:60} showLabel="展开" hideLabel="收起"><M.Text>{'组件资源按类型整理，支持查看状态与交互。'.repeat(12)}</M.Text></M.Spoiler>;break;
 case 'Divider':node=<M.Stack><M.Text size="sm">设计资源</M.Text><M.Divider label="分组"/><M.Text size="sm">组件与状态</M.Text></M.Stack>;break;
 case 'List':node=<M.List spacing="md">{options.map(o=><M.List.Item key={o.value}>{o.label}</M.List.Item>)}</M.List>;break;
 default:node=null;
 }
 return node;
}

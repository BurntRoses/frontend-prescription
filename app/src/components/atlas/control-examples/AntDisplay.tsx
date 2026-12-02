import {useState} from 'react';
import * as A from 'antd';
import {displayPeople,displayStories,displayTimeline} from './display-assets';

export function AntDisplayCard({disabled,variant}:{disabled?:boolean;variant?:string}) {
  const [index,setIndex]=useState(1),[saved,setSaved]=useState(false),[expanded,setExpanded]=useState(false);
  const story=displayStories[index];
  return <A.Card variant={variant==='outline'?'outlined':'borderless'} cover={<img src={story.cover} alt={story.title+'插画'} style={{height:174,objectFit:'cover'}}/>} actions={[
    <A.Button key="save" type="text" disabled={disabled} onClick={()=>setSaved(!saved)}>{saved?'已收藏':'收藏'}</A.Button>,
    <A.Button key="expand" type="text" disabled={disabled} onClick={()=>setExpanded(!expanded)}>{expanded?'收起':'展开'}</A.Button>,
    <A.Button key="next" type="text" disabled={disabled} onClick={()=>{setIndex((index+1)%displayStories.length);setSaved(false);setExpanded(false);}}>下一专题 →</A.Button>,
  ]}><A.Space direction="vertical" size={16} style={{width:'100%'}}><A.Flex justify="space-between" align="center"><A.Tag style={{fontSize:14}} color={index===0?'cyan':index===1?'green':'volcano'}>{story.category}</A.Tag><A.Typography.Text>{story.period}</A.Typography.Text></A.Flex><A.Card.Meta title={<span style={{fontSize:22}}>{story.title}</span>} description={<span style={{color:'var(--ant-color-text, #262626)',fontSize:16}}>{story.summary}</span>}/><A.Flex gap={20} wrap>{story.metrics.slice(0,2).map(v=><A.Typography.Text key={v}>{v}</A.Typography.Text>)}</A.Flex>{expanded&&<A.Typography.Paragraph style={{fontSize:16,lineHeight:1.8,margin:0}}>{story.detail}</A.Typography.Paragraph>}</A.Space></A.Card>;
}

export function AntPeople({disabled}:{disabled?:boolean}) {
  const [active,setActive]=useState(1),person=displayPeople[active];
  return <A.Space direction="vertical" size={20} style={{width:'100%'}}><A.Flex gap={12}>{displayPeople.map((p,i)=><A.Button key={p.name} type="text" disabled={disabled} aria-label={p.name} aria-pressed={i===active} onClick={()=>setActive(i)} style={{padding:0,height:'auto',border:0,opacity:active===i?1:.5}}><A.Avatar size={56} src={p.image} alt={p.name}/></A.Button>)}</A.Flex><A.Flex justify="space-between" align="center"><A.Typography.Text strong style={{fontSize:18}}>{person.name}</A.Typography.Text><A.Tag style={{fontSize:14}}>{person.role}</A.Tag></A.Flex><A.Typography.Paragraph style={{fontSize:16,margin:0}}>{person.note}</A.Typography.Paragraph></A.Space>;
}

export function AntStatus({disabled}:{disabled?:boolean}) {
  const [unread,setUnread]=useState(6),[live,setLive]=useState(true);
  return <A.Space direction="vertical" size={24} style={{width:'100%'}}><A.Flex align="center" gap={20}><A.Badge count={unread}><A.Avatar shape="square" size={56} src={displayStories[2].cover} alt="城市声音档案"/></A.Badge><div><A.Typography.Text strong style={{fontSize:18}}>城市声音档案</A.Typography.Text><div style={{marginTop:8}}><A.Badge status={live?'success':'default'} text={live?'协作中':'已暂停'}/></div></div></A.Flex><A.Flex gap={12}><A.Button disabled={disabled} onClick={()=>setUnread(unread?0:6)}>{unread?'全部已读':'恢复未读'}</A.Button><A.Button disabled={disabled} onClick={()=>setLive(!live)}>{live?'暂停协作':'继续协作'}</A.Button></A.Flex></A.Space>;
}

export function AntProjectDescription({disabled}:{disabled?:boolean}) {
  const [index,setIndex]=useState(0),[editable,setEditable]=useState(false),[title,setTitle]=useState(displayStories[0].title);
  const story=displayStories[index];
  return <A.Space direction="vertical" size={24} style={{width:'100%'}}><A.Segmented disabled={disabled} value={index} options={displayStories.map((s,i)=>({label:s.category,value:i}))} onChange={v=>{setIndex(v);setTitle(displayStories[v].title);setEditable(false);}}/><A.Descriptions column={2} layout="vertical" size="middle" title={<A.Typography.Text editable={editable?{onChange:setTitle}:false} style={{fontSize:20,fontWeight:600}}>{title}</A.Typography.Text>} extra={<A.Button disabled={disabled} type="text" onClick={()=>setEditable(!editable)}>{editable?'完成':'编辑'}</A.Button>} items={[{key:'category',label:'项目类型',children:story.category},{key:'status',label:'项目状态',children:<A.Badge status="processing" text="进行中"/>},{key:'period',label:'采集周期',children:story.period},{key:'owner',label:'负责人',children:<A.Flex gap={8} align="center"><A.Avatar size={24} src={displayPeople[index].image}/>{displayPeople[index].name}</A.Flex>},{key:'summary',span:2,label:'本期内容',children:story.detail}]}/></A.Space>;
}

export function AntDisplayTimeline({disabled}:{disabled?:boolean}) {
  const [active,setActive]=useState(1),[expanded,setExpanded]=useState(true);
  return <A.Space direction="vertical" size={16} style={{width:'100%'}}><A.Timeline items={displayTimeline.map((item,i)=>({color:i<=active?'green':'gray',content:<div><A.Typography.Text strong style={{fontSize:16}}>{item.title}</A.Typography.Text><div style={{marginTop:6,fontSize:14}}>{item.date}</div>{expanded&&<A.Typography.Paragraph style={{marginTop:8,marginBottom:0,fontSize:16}}>{item.detail}</A.Typography.Paragraph>}</div>}))}/><A.Flex gap={12}><A.Button disabled={disabled} onClick={()=>setActive(active===2?0:active+1)}>{active===2?'重新开始':'完成下一步'}</A.Button><A.Button disabled={disabled} type="text" onClick={()=>setExpanded(!expanded)}>{expanded?'收起详情':'展开详情'}</A.Button></A.Flex></A.Space>;
}

export function AntEditorial() {
  const [index,setIndex]=useState(2),story=displayStories[index];
  return <A.Space direction="vertical" size={16} style={{width:'100%'}}><A.Segmented value={index} options={displayStories.map((s,i)=>({label:s.category,value:i}))} onChange={setIndex}/><A.Typography.Text style={{color:story.color,fontWeight:600}}>{story.period}</A.Typography.Text><A.Typography.Title level={2} style={{margin:0}}>{story.title}</A.Typography.Title><A.Typography.Paragraph style={{fontSize:20,lineHeight:1.5,margin:0}}>{story.summary}</A.Typography.Paragraph><A.Typography.Paragraph copyable style={{fontSize:16,lineHeight:1.9,margin:0}}>{story.detail}</A.Typography.Paragraph><A.Flex gap={24} wrap>{story.metrics.map(v=><A.Typography.Text key={v}>{v}</A.Typography.Text>)}</A.Flex></A.Space>;
}

export function AntDocumentWatermark({disabled}:{disabled?:boolean}) {
  const [visible,setVisible]=useState(true),[label,setLabel]=useState('内部评审');
  return <A.Space direction="vertical" size={20} style={{width:'100%'}}><A.Flex align="center" gap={12}><A.Input aria-label="水印文字" value={label} disabled={disabled} onChange={e=>setLabel(e.target.value)} style={{width:180}}/><A.Switch checked={visible} disabled={disabled} onChange={setVisible} checkedChildren="显示" unCheckedChildren="隐藏"/></A.Flex><A.Watermark content={visible?label:''} font={{fontSize:16,color:'rgba(0,0,0,.1)'}} gap={[70,65]}><div style={{padding:'26px 30px',minHeight:260,background:'#faf9f5'}}><A.Typography.Title level={3} style={{marginTop:0}}>海岸观测 · 秋季简报</A.Typography.Title><A.Typography.Paragraph style={{fontSize:16,lineHeight:1.9}}>本期完成 8 处海岸观测点的现场记录，共整理照片 146 张、潮位记录 24 份。</A.Typography.Paragraph><A.Descriptions size="small" column={2} items={[{key:'a',label:'观测周期',children:'10 月—11 月'},{key:'b',label:'负责人',children:'林禾'},{key:'c',label:'下次采集',children:'11 月 16 日'},{key:'d',label:'资料状态',children:'校对完成'}]}/></div></A.Watermark></A.Space>;
}

export function AntResourceSplitter({disabled}:{disabled?:boolean}) {
  const [index,setIndex]=useState(0),story=displayStories[index];
  return <A.Splitter style={{height:330,background:'#fafafa'}}><A.Splitter.Panel defaultSize="37%" min="28%" collapsible><A.Menu selectedKeys={[String(index)]} onClick={e=>setIndex(Number(e.key))} style={{height:'100%',paddingTop:14,border:0,background:'transparent'}} items={displayStories.map((s,i)=>({key:String(i),disabled,label:s.category}))}/></A.Splitter.Panel><A.Splitter.Panel min="35%"><div style={{padding:24}}><img src={story.cover} alt={story.title+'插画'} style={{width:'100%',height:100,objectFit:'cover',borderRadius:6}}/><A.Typography.Title level={4} style={{margin:'18px 0 10px'}}>{story.title}</A.Typography.Title><A.Typography.Paragraph style={{fontSize:16}}>{story.summary}</A.Typography.Paragraph><A.Flex gap={8} wrap>{story.metrics.map(v=><A.Tag style={{fontSize:14}} key={v}>{v}</A.Tag>)}</A.Flex></div></A.Splitter.Panel></A.Splitter>;
}

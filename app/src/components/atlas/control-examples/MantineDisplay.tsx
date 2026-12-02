import {useState} from 'react';
import * as M from '@mantine/core';
import {displayPeople, displayStories, displayTimeline} from './display-assets';

export function MantineDisplayCard({kind,disabled,variant,reduced}:{kind:string;disabled?:boolean;variant?:string;reduced?:boolean}) {
  const [index,setIndex]=useState(0),[saved,setSaved]=useState(false),[expanded,setExpanded]=useState(false),[restored,setRestored]=useState(false);
  const story=displayStories[index];
  if(kind==='EmptyState'&&!restored) return <M.Stack align="center" gap="lg" py="xl"><M.ThemeIcon size={64} radius="xl" variant="light"><span aria-hidden style={{fontSize:32}}>＋</span></M.ThemeIcon><M.Title order={3}>收藏夹还没有内容</M.Title><M.Button disabled={disabled} onClick={()=>setRestored(true)}>收藏海岸观测计划</M.Button></M.Stack>;
  if(kind==='Paper') return <M.Paper p="xl" shadow={variant==='outline'?undefined:'sm'} withBorder={variant==='outline'}><M.Stack gap="lg"><M.Group justify="space-between"><M.Text size="lg" fw={600}>秋季采集日程</M.Text><M.Badge style={{fontSize:14}} variant="light" color="teal">已确认</M.Badge></M.Group><M.Text size="xl" fw={700}>11 月 16 日，舟山</M.Text><M.Text>06:30 集合 · 东沙观测点</M.Text><M.Group><M.Avatar.Group>{displayPeople.slice(0,3).map(p=><M.Avatar src={p.image} name={p.name} key={p.name}/>)}</M.Avatar.Group><M.Text>林禾、沈予、周远</M.Text></M.Group><M.Button disabled={disabled} variant="light" onClick={()=>setSaved(!saved)}>{saved?'已加入日程':'加入日程'}</M.Button></M.Stack></M.Paper>;
  return <M.Card shadow={variant==='outline'?undefined:'sm'} withBorder={variant==='outline'} padding="lg" radius="md"><M.Card.Section><M.Image src={story.cover} alt={story.title+'插画'} h={174}/></M.Card.Section><M.Stack gap="md" mt="lg"><M.Group justify="space-between"><M.Badge style={{fontSize:14}} variant="light" color={index===0?'teal':index===1?'green':'orange'}>{story.category}</M.Badge><M.Text size="sm">{story.period}</M.Text></M.Group><M.Title order={3}>{story.title}</M.Title><M.Text>{story.summary}</M.Text><M.Group gap="lg">{story.metrics.slice(0,2).map(v=><M.Text size="sm" key={v}>{v}</M.Text>)}</M.Group><M.Collapse expanded={expanded} transitionDuration={reduced?0:240}><M.Text>{story.detail}</M.Text></M.Collapse><M.Group justify="space-between"><M.Button variant="light" disabled={disabled} onClick={()=>setSaved(!saved)}>{saved?'已收藏':'收藏'}</M.Button><M.Group gap="xs"><M.Button variant="subtle" disabled={disabled} onClick={()=>setExpanded(!expanded)}>{expanded?'收起':'展开'}</M.Button><M.ActionIcon variant="subtle" aria-label="切换专题" disabled={disabled} onClick={()=>{setIndex((index+1)%displayStories.length);setExpanded(false);setSaved(false);}}>→</M.ActionIcon></M.Group></M.Group></M.Stack></M.Card>;
}

export function MantinePeople({indicator=false,disabled}:{indicator?:boolean;disabled?:boolean}) {
  const [active,setActive]=useState(0),[online,setOnline]=useState(true);
  const person=displayPeople[active];
  if(indicator) return <M.Group gap="xl"><M.Indicator disabled={!online} color="teal" size={13} offset={7}><M.Avatar src={person.image} name={person.name} size={64} radius="xl"/></M.Indicator><M.Stack gap="xs"><M.Text fw={600}>{person.name}</M.Text><M.Switch checked={online} onChange={e=>setOnline(e.currentTarget.checked)} disabled={disabled} label={online?'在线':'离线'}/></M.Stack></M.Group>;
  return <M.Stack gap="lg"><M.Group gap="sm">{displayPeople.map((p,i)=><M.Tooltip label={p.name} key={p.name}><M.UnstyledButton disabled={disabled} aria-label={p.name} aria-pressed={active===i} onClick={()=>setActive(i)} style={{opacity:active===i?1:.55}}><M.Avatar src={p.image} name={p.name} size={56} radius="xl"/></M.UnstyledButton></M.Tooltip>)}</M.Group><M.Group justify="space-between"><M.Text fw={600}>{person.name}</M.Text><M.Badge style={{fontSize:14}} variant="light">{person.role}</M.Badge></M.Group><M.Text>{person.note}</M.Text></M.Stack>;
}

export function MantineStatus({disabled}:{disabled?:boolean}) {
  const [published,setPublished]=useState(false);
  return <M.Stack gap="lg"><M.Group justify="space-between"><M.Text fw={600}>海岸观测计划</M.Text><M.Badge style={{fontSize:14}} color={published?'teal':'orange'} variant="light">{published?'已发布':'待发布'}</M.Badge></M.Group><M.Group><M.Badge style={{fontSize:14}} variant="dot" color="teal">内容已校对</M.Badge><M.Badge style={{fontSize:14}} variant="outline">秋季专题</M.Badge><M.Badge style={{fontSize:14}} variant="light">24 份记录</M.Badge></M.Group><M.Button variant="light" disabled={disabled} onClick={()=>setPublished(!published)}>{published?'撤回发布':'发布专题'}</M.Button></M.Stack>;
}

export function MantineDisplayTimeline({disabled}:{disabled?:boolean}) {
  const [active,setActive]=useState(1);
  return <M.Stack gap="lg"><M.Timeline active={active} bulletSize={24} lineWidth={2}>{displayTimeline.map((item,i)=><M.Timeline.Item key={item.title} title={item.title} bullet={i<=active?'✓':undefined}><M.Text size="sm" mt={6}>{item.date}</M.Text><M.Text mt={8}>{item.detail}</M.Text></M.Timeline.Item>)}</M.Timeline><M.Button variant="light" disabled={disabled} onClick={()=>setActive(active===2?0:active+1)}>{active===2?'重新开始':'完成下一步'}</M.Button></M.Stack>;
}

export function MantineEditorial({kind}:{kind:string}) {
  const [index,setIndex]=useState(0),story=displayStories[index];
  if(kind==='Mark')return <M.Text size="lg">下次采集安排在 <M.Mark color="yellow.2">11 月 16 日清晨</M.Mark>，集合地点为东沙观测点。</M.Text>;
  if(kind==='Blockquote')return <M.Blockquote cite="《海岸观测手记》· 第 04 期">清晨六点，潮水刚刚退去。沙滩上留下细小的波纹，昨天的足迹已经消失。</M.Blockquote>;
  return <M.Stack gap="lg"><M.SegmentedControl value={String(index)} onChange={v=>setIndex(Number(v))} data={displayStories.map((s,i)=>({value:String(i),label:s.category}))}/><M.Text fw={600} tt="uppercase" c={story.color}>{story.period}</M.Text><M.Title order={2}>{story.title}</M.Title><M.Text size="lg" fw={500}>{story.summary}</M.Text><M.Text style={{lineHeight:1.8}}>{story.detail}</M.Text><M.Group gap="lg">{story.metrics.map(v=><M.Text size="sm" key={v}>{v}</M.Text>)}</M.Group></M.Stack>;
}

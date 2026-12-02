import {useEffect,useId,useRef,useState} from 'react';
import {Area,AreaChart,Bar,BarChart,Brush,CartesianGrid,Cell,Line,LineChart,Pie,PieChart,ReferenceArea,ReferenceLine,ResponsiveContainer,Sector,Tooltip,XAxis,YAxis,type MouseHandlerDataParam,type PieSectorDataItem} from 'recharts';
import {chartDefinitions,type ChartKind,type ChartRow} from './data';
import {chartColors,chartLabel,chartNumber,projectChart,type ChartDraft,type ChartSettings} from './model';
type Props={kind:ChartKind;draft:ChartDraft;settings:ChartSettings;reduced:boolean;onRange:(start:number,end:number)=>void;onSelect:(id:string|null)=>void};
const tooltipStyle={border:0,borderRadius:10,boxShadow:'0 8px 32px #19202720',padding:'12px 16px',fontSize:14,lineHeight:1.7};
const flattened=(rows:ChartRow[])=>rows.map(row=>({...row,...row.values}));
function PlotTooltip({kind}:{kind:ChartKind}){
 const definition=chartDefinitions[kind];
 return <Tooltip contentStyle={tooltipStyle} labelFormatter={label=>chartLabel(kind,String(label))} formatter={(value,name)=>{const series=definition.series.find(series=>series.label===name||series.id===name);return [chartNumber(Number(value),series?.decimals)+(series?.unit??''),series?.label??String(name)];}} cursor={{stroke:'#b6becb',strokeDasharray:'4 4'}}/>;
}
export function AreaPlot({draft,settings,reduced,onSelect}:Props){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,''),view=projectChart('area',draft),colors=chartColors('area',settings);
 return <ResponsiveContainer width="100%" height="100%"><AreaChart data={flattened(view.rows)} margin={{top:14,right:12,bottom:8,left:0}} accessibilityLayer onClick={event=>{const row=view.rows.find(row=>row.label===event.activeLabel);if(row)onSelect(draft.selected===row.id?null:row.id);}} title="访问趋势">
  <defs>{view.series.map(series=><linearGradient key={series.id} id={id+series.id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={colors[chartDefinitions.area.series.indexOf(series)]} stopOpacity={.5}/><stop offset="100%" stopColor={colors[chartDefinitions.area.series.indexOf(series)]} stopOpacity={.04}/></linearGradient>)}</defs>
  {settings.grid&&<CartesianGrid vertical={false} stroke="#e8ebef" strokeDasharray="3 5"/>}<XAxis dataKey="label" axisLine={false} tickLine={false} tickFormatter={label=>chartLabel('area',label)} minTickGap={26} tickMargin={12}/><YAxis axisLine={false} tickLine={false} width={46} tickFormatter={value=>chartNumber(value)}/><PlotTooltip kind="area"/>
  {view.selected&&<ReferenceLine x={view.selected.label} stroke="#7d8493" strokeDasharray="3 4"/>}
  {view.series.map(series=><Area key={series.id} dataKey={series.id} name={series.label} stackId={settings.arrangement==='stacked'?'visits':undefined} type={settings.curve} stroke={colors[chartDefinitions.area.series.indexOf(series)]} strokeWidth={2.4} fill={'url(#'+id+series.id+')'} isAnimationActive={!reduced&&settings.animate} animationDuration={650} animationEasing="ease-in-out"/>)}</AreaChart></ResponsiveContainer>;
}
export function BarPlot({draft,settings,reduced,onRange,onSelect}:Props){
 const view=projectChart('bar',draft),colors=chartColors('bar',settings);
 return <ResponsiveContainer width="100%" height="100%"><BarChart data={flattened(view.all)} margin={{top:14,right:12,left:0,bottom:8}} barGap={3} stackOffset="sign" accessibilityLayer title="渠道净额" onClick={event=>{const row=view.rows.find(row=>row.label===event.activeLabel);if(row)onSelect(draft.selected===row.id?null:row.id);}}>
  {settings.grid&&<CartesianGrid vertical={false} stroke="#e8ebef" strokeDasharray="3 5"/>}<XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} minTickGap={15}/><YAxis width={48} axisLine={false} tickLine={false}/><ReferenceLine y={0} stroke="#aeb8c4"/><PlotTooltip kind="bar"/>
  {view.series.map(series=><Bar key={series.id} dataKey={series.id} name={series.label} stackId={settings.bars==='stacked'?'net':undefined} fill={colors[chartDefinitions.bar.series.indexOf(series)]} maxBarSize={32} radius={3} isAnimationActive={!reduced&&settings.animate} animationDuration={550} animationEasing="ease-in-out">{view.all.map(row=><Cell key={row.id} opacity={!view.selected||view.selected.id===row.id?1:.32}/>)}</Bar>)}
  <Brush dataKey="label" height={28} stroke={colors[0]} fill="#f8f9fb" travellerWidth={9} startIndex={view.start} endIndex={view.end} onChange={range=>{if(range.startIndex!==undefined&&range.endIndex!==undefined&&(range.startIndex!==view.start||range.endIndex!==view.end))onRange(range.startIndex,range.endIndex);}}/>
 </BarChart></ResponsiveContainer>;
}
export function LinePlot({draft,settings,reduced,onRange,onSelect}:Props){
 const view=projectChart('line',draft),colors=chartColors('line',settings),[drag,setDrag]=useState<[string,string]|null>(null),latest=useRef(drag),dragMoved=useRef(false);latest.current=drag;
 const complete=useRef(()=>{});complete.current=()=>{const range=latest.current;if(!range)return;latest.current=null;setDrag(null);const start=view.all.findIndex(row=>row.label===range[0]),end=view.all.findIndex(row=>row.label===range[1]);if(start>=0&&end>=0&&start!==end){dragMoved.current=true;onRange(Math.min(start,end),Math.max(start,end));}};
 useEffect(()=>{if(!drag)return;const up=()=>complete.current(),cancel=(event:KeyboardEvent)=>{if(event.key==='Escape'){latest.current=null;setDrag(null);}};window.addEventListener('mouseup',up);window.addEventListener('keydown',cancel);return()=>{window.removeEventListener('mouseup',up);window.removeEventListener('keydown',cancel);};},[!!drag]);
 const begin=(event:MouseHandlerDataParam)=>{dragMoved.current=false;if(typeof event.activeLabel==='string')setDrag([event.activeLabel,event.activeLabel]);};
 return <ResponsiveContainer width="100%" height="100%"><LineChart data={flattened(view.rows)} margin={{top:14,right:0,left:0,bottom:10}} accessibilityLayer title="单位成本与曝光" onMouseDown={begin} onMouseMove={event=>{if(latest.current&&typeof event.activeLabel==='string')setDrag([latest.current[0],event.activeLabel]);}} onMouseUp={()=>complete.current()} onClick={event=>{if(dragMoved.current){dragMoved.current=false;return;}const row=view.rows.find(row=>row.label===event.activeLabel);if(row)onSelect(draft.selected===row.id?null:row.id);}}>
  {settings.grid&&<CartesianGrid vertical={false} stroke="#e8ebef" strokeDasharray="3 5"/>}<XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={12} minTickGap={20}/>
  <YAxis yAxisId="cost" width={40} hide={!view.series.some(series=>series.id==='cost')} axisLine={false} tickLine={false} tickFormatter={value=>'¥'+value}/><YAxis yAxisId="impression" orientation="right" width={46} hide={!view.series.some(series=>series.id==='impression')} axisLine={false} tickLine={false}/><PlotTooltip kind="line"/>
  {view.selected&&<ReferenceLine yAxisId={view.series[0].id} x={view.selected.label} stroke="#a0a8b5" strokeDasharray="3 4"/>}
  {view.series.map(series=><Line key={series.id} yAxisId={series.id} dataKey={series.id} name={series.label} type={settings.curve} stroke={colors[chartDefinitions.line.series.indexOf(series)]} strokeWidth={2.4} dot={settings.points?{r:3,strokeWidth:2,fill:'#fff'}:false} activeDot={{r:5,strokeWidth:3,stroke:'#fff'}} isAnimationActive={!reduced&&settings.animate} animationDuration={600} animationEasing="ease-in-out"/>)}
  {drag&&drag[0]!==drag[1]&&<ReferenceArea yAxisId={view.series[0].id} x1={drag[0]} x2={drag[1]} fill={colors[0]} fillOpacity={.12} strokeOpacity={0}/>}</LineChart></ResponsiveContainer>;
}
export function PiePlot({draft,settings,reduced,onSelect}:Props){
 const view=projectChart('pie',draft),colors=chartColors('pie',settings),total=view.rows.reduce((sum,row)=>sum+row.values.value,0);
 const shape=(props:PieSectorDataItem)=><Sector {...props} outerRadius={(props.outerRadius??0)+((props.payload as ChartRow|undefined)?.id===view.selected?.id?5:0)}/>;
 return <div className="chart-pie-layout"><div className="chart-pie-graphic"><ResponsiveContainer width="100%" height="100%"><PieChart accessibilityLayer title="访问来源">
  <Pie data={view.rows.map(row=>({...row,value:row.values.value}))} dataKey="value" nameKey="label" innerRadius={settings.shape==='donut'?'62%':0} outerRadius="82%" paddingAngle={3} stroke="none" shape={shape} activeShape={shape} onClick={sector=>{const row=sector.payload as ChartRow|undefined;if(row)onSelect(draft.selected===row.id?null:row.id);}} isAnimationActive={!reduced&&settings.animate} animationDuration={650} animationEasing="ease-in-out">{view.rows.map(row=><Cell key={row.id} fill={colors[chartDefinitions.pie.seed.findIndex(seed=>seed.id===row.id)]} opacity={!view.selected||view.selected.id===row.id?1:.3}/>)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={value=>[chartNumber(Number(value))+'次','访问量']}/></PieChart></ResponsiveContainer>
  {settings.shape==='donut'&&<div className="chart-pie-center" aria-live="polite"><span>{view.selected?.label??'总访问'}</span><strong>{chartNumber(view.selected?.values.value??total)}</strong>{view.selected&&<span>{total?(view.selected.values.value/total*100).toFixed(1):'0.0'}%</span>}</div>}</div>
  <div className="chart-pie-key" aria-label="访问来源选择">{view.rows.map(row=><button type="button" key={row.id} aria-pressed={view.selected?.id===row.id} onClick={()=>onSelect(draft.selected===row.id?null:row.id)}><i style={{background:colors[chartDefinitions.pie.seed.findIndex(seed=>seed.id===row.id)]}}/><span>{row.label}</span><strong>{chartNumber(row.values.value)}</strong><span>{total?(row.values.value/total*100).toFixed(1):'0.0'}%</span></button>)}</div>
 </div>;
}

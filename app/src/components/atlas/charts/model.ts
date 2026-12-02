import {chartDefinitions,type ChartKind,type ChartRow} from './data';

export type ChartParameters=Record<string,string|number|boolean>;
export function resolveChartParameters(parameters:ChartParameters={}){
 return {palette:parameters.palette==='ink'||parameters.palette==='contrast'?parameters.palette:'source',grid:parameters.grid!==false,points:parameters.points===true,curve:parameters.curve==='linear'?'linear' as const:'monotone' as const,arrangement:parameters.arrangement==='overlap'?'overlap':'stacked',bars:parameters.bars==='stacked'?'stacked':'grouped',shape:parameters.shape==='pie'?'pie':'donut',animate:parameters.animate!==false};
}
export type ChartSettings=ReturnType<typeof resolveChartParameters>;
export type ChartDraft={schema:1;rows:ChartRow[];period:7|30|91;start:number;end:number;hidden:string[];selected:string|null;showTable:boolean;order:'source'|'value';undo:ChartRow[]|null};
export const chartStorageKey=(kind:ChartKind)=>'prescription-chart-v1:'+kind;
export const chartResetEvent='prescription-chart-reset';
export function resetChartDemo(kind:ChartKind){try{localStorage.removeItem(chartStorageKey(kind));}catch{}window.dispatchEvent(new CustomEvent(chartResetEvent,{detail:kind}));}
export function validChartRows(value:unknown,kind:ChartKind):value is ChartRow[]{
 const definition=chartDefinitions[kind];
 if(!Array.isArray(value)||value.length!==definition.seed.length)return false;
 const ids=new Set(definition.seed.map(row=>row.id)),labels=new Set<string>();
 return value.every(row=>{
  if(!row||!ids.delete(row.id)||typeof row.label!=='string'||!row.label.trim()||row.label.length>80||!row.values||typeof row.values!=='object')return false;
  if(labels.has(row.label.trim())||kind==='area'&&row.label!==row.id)return false;
  labels.add(row.label.trim());
  return definition.series.every(series=>{const value=row.values[series.id];return typeof value==='number'&&Number.isFinite(value)&&Math.abs(value)<=1e12&&(kind==='bar'||value>=0)&&Math.abs(value*10**series.decimals-Math.round(value*10**series.decimals))<.001;});
 });
}
export function normalizeChartDraft(value:unknown,kind:ChartKind):ChartDraft{
 const definition=chartDefinitions[kind],initial:ChartDraft={schema:1,rows:definition.seed,period:91,start:0,end:kind==='bar'?11:definition.seed.length-1,hidden:[],selected:null,showTable:false,order:'source',undo:null};
 if(!value||typeof value!=='object')return initial;
 const saved=value as Partial<ChartDraft>,rows=validChartRows(saved.rows,kind)?saved.rows:initial.rows;
 const hidden=Array.isArray(saved.hidden)?[...new Set(saved.hidden.filter(id=>definition.series.some(series=>series.id===id)))].slice(0,definition.series.length-1):[];
 return {...initial,rows,hidden,period:saved.period===7||saved.period===30?saved.period:91,
  start:Number.isInteger(saved.start)?Math.max(0,Math.min(rows.length-1,Number(saved.start))):initial.start,
  end:Number.isInteger(saved.end)?Math.max(0,Math.min(rows.length-1,Number(saved.end))):initial.end,
  selected:typeof saved.selected==='string'&&rows.some(row=>row.id===saved.selected)?saved.selected:null,
  showTable:saved.showTable===true,order:saved.order==='value'?'value':'source',undo:validChartRows(saved.undo,kind)?saved.undo:null};
}
export function readChartDraft(kind:ChartKind){try{return normalizeChartDraft(JSON.parse(localStorage.getItem(chartStorageKey(kind))??'null'),kind);}catch{return normalizeChartDraft(null,kind);}}
export function projectChart(kind:ChartKind,draft:ChartDraft){
 const definition=chartDefinitions[kind],series=definition.series.filter(series=>!draft.hidden.includes(series.id));
 const all=kind==='area'?draft.rows.slice(-draft.period):draft.order==='value'?[...draft.rows].sort((a,b)=>definition.series.reduce((n,s)=>n+b.values[s.id]-a.values[s.id],0)):draft.rows;
 const start=Math.max(0,Math.min(all.length-1,Math.min(draft.start,draft.end))),end=Math.min(all.length-1,Math.max(draft.start,draft.end));
 const rows=kind==='area'||kind==='pie'?all:all.slice(start,end+1);
 const selected=rows.find(row=>row.id===draft.selected)??null;
 return {all,rows,series,start,end,selected,exportRows:selected?[selected]:rows};
}
export function commitChartRow(draft:ChartDraft,row:ChartRow,kind:ChartKind){
 if(!draft.rows.some(current=>current.id===row.id))return draft;
 const rows=draft.rows.map(current=>current.id===row.id?row:current);
 return validChartRows(rows,kind)?{...draft,rows,undo:draft.rows}:draft;
}
export const chartLabel=(kind:ChartKind,label:string)=>kind==='area'?Number(label.slice(5,7))+'/'+Number(label.slice(8)):label;
export function chartNumber(value:number,decimals=0){return value.toLocaleString('zh-CN',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});}
export function chartColors(kind:ChartKind,settings:ChartSettings){
 return settings.palette==='ink'?['#25282f','#7d8493','#b7bcc6','#dce0e5']:settings.palette==='contrast'?['#2563c6','#d27b31','#43845d','#9b596c']:kind==='bar'?['#82ca9d','#8884d8','#ffc658','#c57b8c']:['#8884d8','#82ca9d','#ffc658','#c57b8c'];
}
export function chartCsv(kind:ChartKind,draft:ChartDraft){
 const view=projectChart(kind,draft),definition=chartDefinitions[kind];
 const cell=(value:string|number)=>'"'+(typeof value==='string'&&/^[=+\-@\t\r]/.test(value)?'\t'+value:value).toString().replaceAll('"','""')+'"';
 return '\uFEFF'+[[definition.dimension,...view.series.map(series=>series.label+(series.unit?'（'+series.unit+'）':''))],...view.exportRows.map(row=>[row.label,...view.series.map(series=>row.values[series.id])])].map(row=>row.map(cell).join(',')).join('\r\n');
}
export function downloadChartCsv(kind:ChartKind,draft:ChartDraft){
 const url=URL.createObjectURL(new Blob([chartCsv(kind,draft)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=chartDefinitions[kind].title+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}

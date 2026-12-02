import {useEffect,useState} from 'react';
import {ArrowUUpLeft,CaretLeft,CaretRight,Check,DownloadSimple,ListBullets,PencilSimple,X} from '@phosphor-icons/react';
import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {chartDefinitions,type ChartKind,type ChartRow} from './data';
import {chartColors,chartLabel,chartNumber,commitChartRow,downloadChartCsv,projectChart,resolveChartParameters,type ChartParameters} from './model';
import {useChartDraft} from './useChartDraft';
import {AreaPlot,BarPlot,LinePlot,PiePlot} from './ChartPlots';
import {ChartEditor} from './ChartEditor';
import css from '../../../styles/chart-lab.css?inline';

export default function ChartDemo({kind,parameters={},reduced=false}:{kind:ChartKind;parameters?:ChartParameters;reduced?:boolean}){
 const [draft,setDraft]=useChartDraft(kind),[editing,setEditing]=useState<ChartRow|null>(null),[feedback,setFeedback]=useState<{text:string;until:number}|null>(null);
 useEffect(()=>{if(!feedback)return;const timer=setTimeout(()=>setFeedback(null),Math.max(0,feedback.until-Date.now()));return()=>clearTimeout(timer);},[feedback]);
 const definition=chartDefinitions[kind],settings=resolveChartParameters(parameters),view=projectChart(kind,draft),colors=chartColors(kind,settings);
 const done=(text:string)=>setFeedback({text,until:Date.now()+1600});
 const patch=(changes:Partial<typeof draft>)=>setDraft(value=>({...value,...changes}));
 const onRange=(start:number,end:number)=>patch({start,end,selected:null});
 const onSelect=(selected:string|null)=>patch({selected});
 const plotProps={kind,draft,settings,reduced,onRange,onSelect};
 const total=kind==='pie'?view.rows.reduce((sum,row)=>sum+row.values.value,0):0,empty=kind==='pie'&&total===0;
 const Plot=kind==='area'?AreaPlot:kind==='bar'?BarPlot:kind==='line'?LinePlot:PiePlot;
 const step=Math.max(1,Math.floor((view.end-view.start+1)/2));
 const move=(direction:number)=>{const delta=Math.max(-view.start,Math.min(view.all.length-1-view.end,step*direction));onRange(view.start+delta,view.end+delta);};
 const rangeLabel=kind==='area'?view.rows[0].label+' — '+view.rows.at(-1)!.label:chartLabel(kind,view.rows[0].label)+' — '+chartLabel(kind,view.rows.at(-1)!.label);
 return <section className="chart-lab" data-chart-kind={kind} data-reduced={reduced||!settings.animate}>
  <style>{css}</style>
  <header className="chart-toolbar"><h2>{definition.title}</h2><div>
   <button type="button" aria-pressed={draft.showTable} onClick={()=>patch({showTable:!draft.showTable})}><ListBullets size={17}/>数据</button>
   <button type="button" className="chart-export" onClick={()=>{downloadChartCsv(kind,draft);done('已导出');}}>{feedback?.text==='已导出'?<><Check size={17}/>已导出</>:<><DownloadSimple size={17}/>{view.selected?'导出所选':'导出数据'}</>}</button>
  </div></header>
  <div className="chart-options">
   {kind==='area'?<ChoiceGroup label="访问周期" value={String(draft.period)} options={[{id:'7',label:'7 天'},{id:'30',label:'30 天'},{id:'91',label:'全部'}]} onChange={value=>patch({period:Number(value) as 7|30|91,selected:null})}/>:kind==='bar'||kind==='pie'?<ChoiceGroup label="数据顺序" value={draft.order} options={[{id:'source',label:'原序'},{id:'value',label:kind==='bar'?'按净额':'按访问量'}]} onChange={value=>patch({order:value,start:0,end:kind==='bar'?11:draft.rows.length-1,selected:null})}/>:null}
   {kind!=='pie'&&<output className="chart-range-label">{rangeLabel}</output>}
  </div>
  <div className="chart-summary" aria-label={view.selected?'所选数据':'区间汇总'}>
   {kind==='pie'?<><div><span>总访问</span><strong>{chartNumber(total)}<em>次</em></strong></div><div><span>{view.selected?.label??'占比最高'}</span><strong>{total?((view.selected?.values.value??Math.max(...view.rows.map(row=>row.values.value)))/total*100).toFixed(1):'0.0'}<em>%</em></strong></div></>:view.series.map(series=>{
    const sum=view.rows.reduce((sum,row)=>sum+row.values[series.id],0),value=view.selected?view.selected.values[series.id]:kind==='line'&&series.id==='cost'?sum/view.rows.length:sum;
    return <div key={series.id}><span>{series.label}{!view.selected&&kind==='line'&&series.id==='cost'?'均值':''}</span><strong>{chartNumber(value,series.decimals)}<em>{series.unit}</em></strong></div>;
   })}
  </div>
  {empty?<div className="chart-empty"><strong>暂无访问数据</strong><button type="button" onClick={()=>setEditing(draft.rows[0])}>录入数据</button></div>:<div className={'chart-plot'+(kind==='line'?' chart-plot-zoom':'')}><Plot {...plotProps}/></div>}
  {kind!=='pie'&&<div className="chart-legend" aria-label="图表系列">{definition.series.map((series,index)=>{
   const shown=!draft.hidden.includes(series.id);
   return <button type="button" key={series.id} aria-pressed={shown} disabled={shown&&view.series.length===1} onClick={()=>patch({hidden:shown?[...draft.hidden,series.id]:draft.hidden.filter(id=>id!==series.id)})}><i style={{background:shown?colors[index]:'#d9dee6'}}/>{series.label}</button>;
  })}</div>}
  {(kind==='line'||kind==='bar')&&<div className="chart-range-actions"><button type="button" aria-label="前一区间" disabled={view.start===0} onClick={()=>move(-1)}><CaretLeft size={17}/></button><button type="button" onClick={()=>onRange(0,view.all.length-1)} disabled={view.start===0&&view.end===view.all.length-1}>全部区间</button>{kind==='line'&&<button type="button" disabled={view.rows.length<=2} onClick={()=>{const trim=Math.max(1,Math.floor(view.rows.length/4));onRange(view.start+trim,view.end-trim);}}>缩小区间</button>}<button type="button" aria-label="后一区间" disabled={view.end===view.all.length-1} onClick={()=>move(1)}><CaretRight size={17}/></button></div>}
  <div className="chart-selection">
   <span>{view.selected?chartLabel(kind,view.selected.label):view.rows.length+' '+(kind==='pie'?'个来源':'条记录')}</span>
   {view.selected&&<button type="button" aria-label="清除数据选择" onClick={()=>onSelect(null)}><X size={16}/></button>}
   <button type="button" onClick={()=>setEditing(view.selected??view.rows[0])}>{feedback?.text==='已保存'?<><Check size={16}/>已保存</>:<><PencilSimple size={16}/>编辑数据</>}</button>
   {draft.undo&&<button type="button" onClick={()=>setDraft(value=>value.undo?{...value,rows:value.undo,undo:null}:value)}><ArrowUUpLeft size={16}/>撤销编辑</button>}
  </div>
  {draft.showTable&&<div className="chart-data-scroll"><table aria-label={definition.title+'数据'}><thead><tr><th>{definition.dimension}</th>{view.series.map(series=><th key={series.id}>{series.label}（{series.unit}）</th>)}<th>操作</th></tr></thead><tbody>{view.rows.map(row=><tr key={row.id} tabIndex={0} aria-selected={view.selected?.id===row.id} onClick={()=>onSelect(view.selected?.id===row.id?null:row.id)} onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==='Enter'||event.key===' '){event.preventDefault();onSelect(view.selected?.id===row.id?null:row.id);}if(event.key==='Escape')onSelect(null);}}><td>{chartLabel(kind,row.label)}</td>{view.series.map(series=><td key={series.id}>{chartNumber(row.values[series.id],series.decimals)}</td>)}<td><button type="button" aria-label={'编辑 '+chartLabel(kind,row.label)} onClick={event=>{event.stopPropagation();setEditing(row);}}><PencilSimple size={16}/></button></td></tr>)}</tbody></table></div>}
  {editing&&<ChartEditor key={editing.id} kind={kind} row={editing} rows={draft.rows} onClose={()=>setEditing(null)} onSave={row=>{setDraft(value=>commitChartRow(value,row,kind));setEditing(null);done('已保存');}}/>}
 </section>;
}

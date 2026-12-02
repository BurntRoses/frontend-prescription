import type {SpecimenProps} from '../types';
import {chartKind} from '../charts/data';
import {normalizeChartDraft,resolveChartParameters} from '../charts/model';
import {AreaPlot,BarPlot,LinePlot,PiePlot} from '../charts/ChartPlots';
import ChartDemo from '../charts/ChartDemo';
import css from '../../../styles/chart-lab.css?inline';
const noop=()=>{};
export default function ChartSample({name,parameters={},reduced=false}:SpecimenProps){
 const kind=chartKind(name);
 if(parameters.thumbnail){
  const draft=normalizeChartDraft(null,kind),Plot=kind==='area'?AreaPlot:kind==='bar'?BarPlot:kind==='line'?LinePlot:PiePlot;
  return <div className="chart-lab chart-thumbnail"><style>{css}</style><Plot kind={kind} draft={draft} settings={resolveChartParameters({animate:false})} reduced onRange={noop} onSelect={noop}/></div>;
 }
 return <ChartDemo key={kind} kind={kind} parameters={parameters} reduced={reduced}/>;
}

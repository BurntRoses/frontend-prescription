import {ChoiceGroup} from '../../studio/ChoiceGroup';
import type {ChartKind} from './data';
import {resolveChartParameters,type ChartParameters} from './model';
export function ChartControls({kind,parameters,onChange}:{kind:ChartKind;parameters:ChartParameters;onChange:(value:ChartParameters)=>void}){
 const settings=resolveChartParameters(parameters),update=(key:string,value:string|boolean)=>onChange({...parameters,[key]:value});
 return <div className="chart-controls">
  <div><span>配色</span><ChoiceGroup label="图表配色" value={settings.palette} options={[{id:'source',label:'原例'},{id:'ink',label:'墨色'},{id:'contrast',label:'蓝橙'}]} onChange={value=>update('palette',value)}/></div>
  {kind!=='pie'&&<div><span>网格</span><ChoiceGroup label="图表网格" value={settings.grid?'on':'off'} options={[{id:'on',label:'显示'},{id:'off',label:'隐藏'}]} onChange={value=>update('grid',value==='on')}/></div>}
  {(kind==='area'||kind==='line')&&<div><span>线形</span><ChoiceGroup label="图表线形" value={settings.curve} options={[{id:'monotone',label:'平滑'},{id:'linear',label:'折线'}]} onChange={value=>update('curve',value)}/></div>}
  {kind==='area'&&<div><span>叠放</span><ChoiceGroup label="面积叠放" value={settings.arrangement} options={[{id:'stacked',label:'堆叠'},{id:'overlap',label:'重叠'}]} onChange={value=>update('arrangement',value)}/></div>}
  {kind==='bar'&&<div><span>排列</span><ChoiceGroup label="柱形排列" value={settings.bars} options={[{id:'grouped',label:'分组'},{id:'stacked',label:'堆叠'}]} onChange={value=>update('bars',value)}/></div>}
  {kind==='line'&&<div><span>点位</span><ChoiceGroup label="折线点位" value={settings.points?'on':'off'} options={[{id:'on',label:'显示'},{id:'off',label:'隐藏'}]} onChange={value=>update('points',value==='on')}/></div>}
  {kind==='pie'&&<div><span>图形</span><ChoiceGroup label="分布图形" value={settings.shape} options={[{id:'donut',label:'环形'},{id:'pie',label:'扇形'}]} onChange={value=>update('shape',value)}/></div>}
  <div><span>动态</span><ChoiceGroup label="图表动态" value={settings.animate?'on':'off'} options={[{id:'on',label:'开启'},{id:'off',label:'静止'}]} onChange={value=>update('animate',value==='on')}/></div>
 </div>;
}

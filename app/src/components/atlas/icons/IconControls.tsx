import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {iconDefaults,iconWeights,resolveIconParameters,type IconParameters,type IconSource} from './model';
import css from '../../../styles/icon-controls.css?inline';

export function IconControls({source,parameters,onChange}:{source:IconSource;parameters:IconParameters;onChange:(next:IconParameters)=>void}) {
  const settings=resolveIconParameters(source,parameters);
  const update=(key:string,value:string|number|boolean)=>onChange({...parameters,[key]:value});
  return <div className="icon-controls"><style>{css}</style>
    <div><span>尺寸</span><ChoiceGroup label="图标尺寸" value={String(settings.size)} options={[16,20,24,32].map(size=>({id:String(size),label:String(size)}))} onChange={value=>update('size',Number(value))}/></div>
    {source==='phosphor'&&<div><span>字重</span><ChoiceGroup label="图标字重" value={settings.weight} options={iconWeights.map(weight=>({id:weight,label:({thin:'纤细',light:'轻细',regular:'标准',bold:'加粗',fill:'填充',duotone:'双色'} as const)[weight]}))} onChange={value=>update('weight',value)}/></div>}
    {(source==='tabler'||source==='remix')&&<div><span>形态</span><ChoiceGroup label="图标形态" value={settings.appearance} options={[{id:'line',label:'线性'},{id:'fill',label:'填充'}]} onChange={value=>update('appearance',value)}/></div>}
    {(source==='lucide'||source==='tabler')&&<div><span>描边</span><ChoiceGroup label="图标描边" value={String(settings.strokeWidth)} options={[1,1.5,2,2.5,3].map(width=>({id:String(width),label:String(width)}))} onChange={value=>update('strokeWidth',Number(value))}/></div>}
    {source==='lucide'&&<div><span>缩放</span><ChoiceGroup label="描边缩放" value={settings.fixedStroke?'fixed':'scale'} options={[{id:'scale',label:'随尺寸'},{id:'fixed',label:'固定描边'}]} onChange={value=>update('fixedStroke',value==='fixed')}/></div>}
    {source!=='lucide'&&<div><span>选中</span><ChoiceGroup label="图标选中反馈" value={settings.selection} options={[{id:'native',label:'原生变体'},{id:'color',label:'色彩'}]} onChange={value=>update('selection',value)}/></div>}
    <div><span>色彩</span><ChoiceGroup label="图标选中色彩" value={settings.accent} options={[{id:'neutral',label:'墨色'},{id:'blue',label:'蓝色'},{id:'clay',label:'陶色'}]} onChange={value=>update('accent',value)}/></div>
    <div><span>动态</span><ChoiceGroup label="图标动态" value={settings.animate?'spring':'none'} options={[{id:'spring',label:'弹簧'},{id:'none',label:'静态'}]} onChange={value=>update('animate',value==='spring')}/></div>
    <button type="button" className="icon-restore" onClick={()=>onChange({...iconDefaults})}>还原图标参数</button>
  </div>;
}

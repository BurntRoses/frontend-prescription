import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {resolveTableParameters,type TableParameters} from './model';
export function TableControls({parameters,onChange}:{parameters:TableParameters;onChange:(value:TableParameters)=>void}){
 const settings=resolveTableParameters(parameters),update=(key:string,value:string|boolean)=>onChange({...parameters,[key]:value});
 return <div className="table-controls">
  <div><span>行距</span><ChoiceGroup label="表格行距" value={settings.density} options={[{id:'compact',label:'紧凑'},{id:'comfortable',label:'舒展'}]} onChange={value=>update('density',value)}/></div>
  <div><span>选择</span><ChoiceGroup label="表格选择" value={settings.selection} options={[{id:'multiple',label:'多选'},{id:'single',label:'单选'},{id:'none',label:'关闭'}]} onChange={value=>update('selection',value)}/></div>
  <div><span>表头</span><ChoiceGroup label="表格表头" value={settings.sticky?'sticky':'flow'} options={[{id:'sticky',label:'固定'},{id:'flow',label:'随行'}]} onChange={value=>update('sticky',value==='sticky')}/></div>
  <div><span>字段</span><ChoiceGroup label="表格字段" value={settings.columns} options={[{id:'standard',label:'主要'},{id:'extended',label:'完整'}]} onChange={value=>update('columns',value)}/></div>
 </div>;
}

import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
export default function MantineSelection({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name,disabled}=props;
 const {value,setValue,checked,setChecked,options}=model;
 let node;
 switch(name){
 case 'Checkbox':node=<M.Stack><M.Checkbox checked={checked} onChange={e=>setChecked(e.currentTarget.checked)} label="同步设计令牌" disabled={disabled}/></M.Stack>;break;
 case 'Chip':node=<M.Chip checked={checked} onChange={setChecked} disabled={disabled}>同步设计令牌</M.Chip>;break;
 case 'Radio':node=<M.Radio.Group value={value} onChange={setValue}><M.Stack>{options.map(o=><M.Radio key={o.value} value={o.value} label={o.label} disabled={disabled}/>)}</M.Stack></M.Radio.Group>;break;
 case 'Switch':node=<M.Stack><M.Switch checked={checked} onChange={e=>setChecked(e.currentTarget.checked)} label="自动保存" disabled={disabled}/></M.Stack>;break;
 case 'Slider':case 'RangeSlider':node=<M.Stack><M.Text size="sm">间距</M.Text>{name==='RangeSlider'?<M.RangeSlider defaultValue={[20,65]} disabled={disabled}/>:<M.Slider defaultValue={48} marks={[{value:20,label:'紧凑'},{value:80,label:'舒展'}]} disabled={disabled}/>}</M.Stack>;break;
 case 'Rating':node=<M.Rating defaultValue={3.5} fractions={2} size="lg" readOnly={disabled}/>;break;
 case 'ColorPicker':node=<M.ColorPicker defaultValue="#228be6" format="hex" swatches={['#228be6','#12b886','#fab005','#fa5252','#7950f2']}/>;break;
 case 'ColorInput':node=<M.ColorInput label="强调色" defaultValue="#228be6"/>;break;
 case 'SegmentedControl':node=<M.SegmentedControl data={options} value={value} onChange={setValue} disabled={disabled}/>;break;
 case 'ColorSwatch':node=<M.Group>{['#228be6','#12b886','#fab005','#fa5252'].map(c=><M.ColorSwatch color={c} key={c} size={40}/>)}</M.Group>;break;
 case 'ThemeIcon':node=<M.Group>{['filled','light','outline'].map(v=><M.ThemeIcon key={v} size={40} variant={v}>✓</M.ThemeIcon>)}</M.Group>;break;
 default:node=null;
 }
 return node;
}

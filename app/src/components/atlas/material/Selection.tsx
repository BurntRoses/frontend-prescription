import * as M from '@mui/material';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
import {choices} from './model';
export default function MaterialSelection({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name,disabled,parameters}=props;
 const {value,setValue}=model;
 let node;
 switch(name){
 case 'Checkbox':node=<M.Stack><M.FormControlLabel control={<M.Checkbox defaultChecked disabled={disabled}/>} label="同步设计令牌"/></M.Stack>;break;
 case 'Radio Group':node=<M.RadioGroup value={value} onChange={e=>setValue(e.target.value)}>{choices.map(o=><M.FormControlLabel key={o.value} value={o.value} control={<M.Radio disabled={disabled}/>} label={o.label}/>)}</M.RadioGroup>;break;
 case 'Rating':node=<M.Rating defaultValue={3.5} precision={.5} size="large" disabled={disabled}/>;break;
 case 'Slider':node=<M.Slider defaultValue={48} valueLabelDisplay="auto" marks={[{value:0,label:'紧凑'},{value:50,label:'均衡'},{value:100,label:'舒展'}]} disabled={disabled}/>;break;
 case 'Switch':node=<M.Stack><M.FormControlLabel control={<M.Switch defaultChecked disabled={disabled}/>} label="自动保存"/></M.Stack>;break;
 case 'Toggle Button':node=<M.ToggleButtonGroup value={value} exclusive onChange={(_,v)=>{if(v)setValue(v);}}>{choices.map(o=><M.ToggleButton value={o.value} key={o.value}>{parameters?.comparison?(['甲','乙','丙'][choices.indexOf(o)]):o.label}</M.ToggleButton>)}</M.ToggleButtonGroup>;break;
 default:node=null;
 }
 return node;
}

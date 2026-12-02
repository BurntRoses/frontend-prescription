import * as M from '@mui/material';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
import {choices} from './model';
export default function MaterialFields({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name,disabled,invalid,variant}=props;
 const {selectId,value,setValue,text,setText}=model;
 const fieldVariant=variant==='filled'?'filled':variant==='standard'?'standard':'outlined';
 let node;
 switch(name){
 case 'Text Field':node=<M.TextField fullWidth label="项目名称" value={text} onChange={e=>setText(e.target.value)} variant={fieldVariant} size="small" disabled={disabled} error={invalid} helperText={invalid?'项目名称已存在':undefined}/>;break;
 case 'Autocomplete':node=<M.Autocomplete disabled={disabled} options={choices} fullWidth renderInput={params=><M.TextField {...params} variant={fieldVariant} error={invalid} helperText={invalid?'请选择已有组件':undefined} label="搜索组件" size="small"/>}/>;break;
 case 'Select':node=<M.FormControl disabled={disabled} error={invalid} variant={fieldVariant} size="small" fullWidth><M.InputLabel id={selectId+'-label'} htmlFor={selectId}>资源类型</M.InputLabel><M.Select id={selectId} labelId={selectId+'-label'} variant={fieldVariant} aria-describedby={invalid?selectId+'-error':undefined} label="资源类型" value={value} onChange={e=>setValue(e.target.value)} disabled={disabled}>{choices.map(o=><M.MenuItem value={o.value} key={o.value}>{o.label}</M.MenuItem>)}</M.Select>{invalid&&<M.FormHelperText id={selectId+'-error'}>请选择资源类型</M.FormHelperText>}</M.FormControl>;break;
 default:node=null;
 }
 return node;
}

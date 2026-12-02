import * as M from '@mantine/core';
import type {SpecimenProps} from '../types';
import type {MantineSample} from './model';
export default function MantineFields({model,...props}:SpecimenProps&{model:MantineSample}){
 const {name,disabled,invalid,parameters}=props;
 const {value,setValue,fieldVariant,field,choiceField,options}=model;
 let node;
 switch(name){
 case 'TextInput':case 'Input':node=<M.TextInput {...field} defaultValue="海岸观测计划"/>;break;
 case 'Textarea':node=<M.Textarea {...field} error={invalid?'说明包含未公开信息':undefined} autosize minRows={3} defaultValue="记录本次调整的颜色、间距与组件状态。"/>;break;
 case 'JsonInput':node=<M.JsonInput label="设计令牌" disabled={disabled} variant={fieldVariant} error={invalid?'JSON 格式有误':undefined} validationError="JSON 格式有误" defaultValue={'{\n  "radius": 8,\n  "spacing": 16\n}'} formatOnBlur autosize minRows={4}/>;break;
 case 'NumberInput':node=<M.NumberInput label="组件间距" defaultValue={16} min={4} max={48} step={4} suffix=" px" disabled={disabled} variant={fieldVariant} error={invalid?'间距应在 4–48 px 之间':undefined}/>;break;
 case 'PasswordInput':node=<M.PasswordInput label="访问密码" placeholder="输入密码" disabled={disabled} variant={fieldVariant} error={invalid?'密码至少包含 8 个字符':undefined}/>;break;
 case 'PinInput':node=<M.Input.Wrapper label="验证码" error={invalid?'请输入完整验证码':undefined}><M.PinInput length={6} type="number" ariaLabel="验证码" size={parameters?.thumbnail?'xs':'sm'} gap={parameters?.thumbnail?4:'sm'} disabled={disabled} error={invalid}/></M.Input.Wrapper>;break;
 case 'Select':node=<M.Select {...choiceField} label="资源类型" data={options} value={value} onChange={v=>setValue(v??'design')} searchable/>;break;
 case 'Autocomplete':node=<M.Autocomplete {...choiceField} label="搜索组件" data={options.map(o=>o.label)} placeholder="输入名称"/>;break;
 case 'MultiSelect':node=<M.MultiSelect {...choiceField} label="收录组件" data={options} defaultValue={['design','type']} searchable clearable/>;break;
 case 'TagsInput':node=<M.TagsInput {...choiceField} label="关键词" defaultValue={['排版','动态']} data={['排版','动态','材质','组件']} clearable/>;break;
 case 'FileInput':node=<M.FileInput label="上传资源" placeholder="选择文件" clearable/>;break;
 case 'Fieldset':node=<M.Fieldset legend="集合"><M.TextInput label="名称" defaultValue="海岸观测计划"/></M.Fieldset>;break;
 default:node=null;
 }
 return node;
}

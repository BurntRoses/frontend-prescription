import {useId,useRef,useState} from 'react';
import * as A from 'antd';
import type {SpecimenProps} from '../types';
const choices=[{value:'design',label:'设计系统'},{value:'motion',label:'动态语言'},{value:'type',label:'字体排版'}];
const tree=[{title:'设计资产',key:'root',value:'root',children:choices.map(o=>({title:o.label,key:o.value,value:o.value}))}];
export const fields:Record<string,{label:string;error:string}>={Input:{label:'项目名称',error:'项目名称已存在'},InputNumber:{label:'组件间距',error:'间距应在 4–64 px 之间'},Mentions:{label:'协作成员',error:'请选择协作成员'},AutoComplete:{label:'搜索组件',error:'请选择已有组件'},Select:{label:'资源类型',error:'请选择资源类型'},Cascader:{label:'资源路径',error:'请选择完整路径'},TreeSelect:{label:'资源目录',error:'请选择资源目录'}};

export {choices,tree};
export function useAntSample({disabled,invalid,variant='filled'}:SpecimenProps){
 const root=useRef<HTMLDivElement>(null),fieldId=useId();
 const [transfer,setTransfer]=useState<React.Key[]>(['design']);
 const [value,setValue]=useState('design'),[open,setOpen]=useState(false),[done,setDone]=useState(false),[tab,setTab]=useState('design');
 const [collection,setCollection]=useState('设计资源'),[draft,setDraft]=useState(collection),[archived,setArchived]=useState(false);
 const [message,context]=A.message.useMessage(),[notice,noticeContext]=A.notification.useNotification({getContainer:()=>root.current??document.body});
 const fieldVariant=(['outlined','filled','borderless','underlined'].includes(variant)?variant:'outlined') as 'outlined'|'filled'|'borderless'|'underlined';
 const fieldState={id:fieldId,disabled,status:invalid?'error' as const:undefined,variant:fieldVariant,'aria-invalid':invalid||undefined,'aria-describedby':invalid?fieldId+'-error':undefined};
 const button=<A.Button type="primary" disabled={disabled} onClick={()=>setDone(!done)}>{done?'已加入':'加入集合'}</A.Button>;
 const text=<A.Typography.Paragraph>12 个组件已归入集合。</A.Typography.Paragraph>;
 return {root,fieldId,transfer,setTransfer,value,setValue,open,setOpen,done,setDone,tab,setTab,collection,setCollection,draft,setDraft,archived,setArchived,message,context,notice,noticeContext,fieldVariant,fieldState,button,text};
}
export type AntSample=ReturnType<typeof useAntSample>;

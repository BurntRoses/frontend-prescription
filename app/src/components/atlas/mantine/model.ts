import {useState} from 'react';
import {useCopyFeedback} from '../control-examples/model';
import type {SpecimenProps} from '../types';
const options=[{value:'design',label:'设计系统'},{value:'motion',label:'动态语言'},{value:'type',label:'字体与排版'}];
export function useMantineSample({disabled,invalid,variant='filled'}:SpecimenProps){
 const [value,setValue]=useState('design'),[opened,setOpened]=useState(false),[page,setPage]=useState(2),[checked,setChecked]=useState(true);
 const [collection,setCollection]=useState('设计资源'),[draft,setDraft]=useState(collection),[archived,setArchived]=useState(false),[dismissed,setDismissed]=useState(false);
 const clipboard=useCopyFeedback();
 const fieldVariant=['default','filled','unstyled'].includes(variant)?variant:'default';
 const field={label:'项目名称',placeholder:'输入项目名称',disabled,variant:fieldVariant,error:invalid?'项目名称已存在':undefined};
 const choiceField={disabled,variant:fieldVariant,error:invalid?'请选择资源类型':undefined};
 const btnVariant=['filled','light','outline','subtle'].includes(variant)?variant:'filled';
 return {value,setValue,opened,setOpened,page,setPage,checked,setChecked,collection,setCollection,draft,setDraft,archived,setArchived,dismissed,setDismissed,clipboard,fieldVariant,field,choiceField,options,btnVariant};
}
export type MantineSample=ReturnType<typeof useMantineSample>;

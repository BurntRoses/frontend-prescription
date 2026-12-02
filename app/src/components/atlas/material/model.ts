import {useId,useRef,useState} from 'react';
export const choices=[{value:'design',label:'设计系统'},{value:'motion',label:'动态语言'},{value:'type',label:'字体排版'}];
export function useMaterialSample(){
 const root=useRef<HTMLDivElement>(null),selectId=useId();
 const [value,setValue]=useState('design'),[open,setOpen]=useState(false),[tab,setTab]=useState(0),[done,setDone]=useState(false),[page,setPage]=useState(2);
 const [text,setText]=useState('项目档案');
 const [collection,setCollection]=useState('设计资源'),[draft,setDraft]=useState(collection),[dismissed,setDismissed]=useState(false);

 return {root,selectId,value,setValue,open,setOpen,tab,setTab,done,setDone,page,setPage,text,setText,collection,setCollection,draft,setDraft,dismissed,setDismissed};
}
export type MaterialSample=ReturnType<typeof useMaterialSample>;

import {useState} from 'react';
import {useStoredDraft} from '../../../hooks/useStoredDraft';
export const systemAssets=[
 {id:'01',name:'秋季视觉手册',category:'品牌',updated:'11 月 06 日',owner:'林禾'},
 {id:'02',name:'产品组件规范',category:'组件',updated:'11 月 05 日',owner:'陈宁'},
 {id:'03',name:'图标与状态',category:'组件',updated:'11 月 04 日',owner:'许未'},
 {id:'04',name:'年度排版选集',category:'排版',updated:'11 月 03 日',owner:'周远'},
 {id:'05',name:'发布检查清单',category:'工程',updated:'11 月 02 日',owner:'宋青'},
 {id:'06',name:'动效交付记录',category:'动态',updated:'11 月 01 日',owner:'苏黎'},
];
export function useSystemModel(key:string){
 const [model,setModel]=useStoredDraft('localStorage',key,{saved:[] as string[],archived:[] as string[],name:'设计团队',email:'studio@example.com',notify:true,checks:{} as Record<string,boolean>});
 const [tab,setTab]=useState('library'),[query,setQuery]=useState(''),[filter,setFilter]=useState('all');
 const assets=systemAssets.filter(asset=>!model.archived.includes(asset.id)&&(filter==='all'||model.saved.includes(asset.id))&&(asset.name+asset.category).includes(query));
 return {model,patch:(patch:Partial<typeof model>)=>setModel((v:typeof model)=>({...v,...patch})),tab,setTab,query,setQuery,filter,setFilter,assets,toggle:(id:string)=>setModel((v:typeof model)=>({...v,saved:v.saved.includes(id)?v.saved.filter((x:string)=>x!==id):[...v.saved,id]}))};
}

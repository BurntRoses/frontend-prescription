import {useEffect,useState} from 'react';
import {useTableDraft} from './useTableDraft';
import {commitTableRows,projectTable,selectTableRows,type TableConfig,type TableDraft,type TableRow,type TableSettings} from './model';

export function useTableModel<T extends TableRow>(config:TableConfig<T>,settings:TableSettings,disabled=false) {
 const [draft,setDraft]=useTableDraft(config);
 const view=projectTable(draft,config);
 const selectedIds=settings.selection==='none'?[]:settings.selection==='single'?draft.selected.slice(-1):draft.selected;
 const selected=draft.rows.filter(row=>selectedIds.includes(row.id)&&config.selectable?.(row)!==false);
 const patch=(changes:Partial<TableDraft<T>>)=>setDraft(value=>({...value,...changes}));
 const toggle=(id:string,checked:boolean)=>{
  const row=draft.rows.find(row=>row.id===id);
  if(disabled||settings.selection==='none'||!row||config.selectable?.(row)===false)return;
  setDraft(value=>({...value,selected:settings.selection==='single'?(checked?[id]:[]):selectTableRows(value.selected,[id],checked)}));
 };
 const select=(ids:readonly string[],checked:boolean)=>{if(!disabled&&settings.selection==='multiple')setDraft(value=>({...value,selected:selectTableRows(value.selected,ids.filter(id=>value.rows.some(row=>row.id===id&&config.selectable?.(row)!==false)),checked)}));};
 const mutate=(rows:T[],label:string,clearSelection=false)=>{if(!disabled)setDraft(value=>{const next=commitTableRows(value,rows,label,config);return clearSelection?{...next,selected:[]}:next;});};
 const undo=()=>{if(!disabled)setDraft(value=>value.undo?{...value,rows:value.undo.rows,selected:value.undo.selected.filter(id=>value.undo!.rows.some(row=>row.id===id&&config.selectable?.(row)!==false)),undo:null}:value);};
 return {draft,view,selected,selectedIds,patch,toggle,select,mutate,undo,
  search:(query:string)=>patch({query,page:0}),filter:(key:string,values:string[])=>setDraft(value=>({...value,page:0,filters:{...value.filters,[key]:values}})),
  sort:(key:string)=>setDraft(value=>({...value,page:0,sort:{key,direction:value.sort.key===key&&value.sort.direction==='asc'?'desc':'asc'}})),
  reset:()=>patch({query:'',filters:{},page:0,sort:config.sort}),
  expand:(id:string)=>setDraft(value=>({...value,expanded:value.expanded.includes(id)?value.expanded.filter(value=>value!==id):[...value.expanded,id]}))};
}
export function useTableFeedback(){
 const [result,setResult]=useState<{text:string;until:number}|null>(null);
 useEffect(()=>{if(!result)return;const timer=setTimeout(()=>setResult(null),Math.max(0,result.until-Date.now()));return()=>clearTimeout(timer);},[result]);
 return {text:result&&result.until>Date.now()?result.text:'',done:(text:string)=>setResult({text,until:Date.now()+1600})};
}

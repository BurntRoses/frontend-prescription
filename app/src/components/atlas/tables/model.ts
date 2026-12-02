export type TableParameters=Record<string,string|number|boolean>;
export type TableSettings={density:'compact'|'comfortable';selection:'multiple'|'single'|'none';sticky:boolean;columns:'standard'|'extended'};
export function resolveTableParameters(parameters:TableParameters={}):TableSettings {
 return {density:parameters.density==='comfortable'?'comfortable':'compact',selection:parameters.selection==='single'||parameters.selection==='none'?parameters.selection:'multiple',sticky:parameters.sticky!==false,columns:parameters.columns==='extended'?'extended':'standard'};
}
export type TableRow={id:string;name:string;status:string};
export type Sort={key:string;direction:'asc'|'desc'};
export type TableDraft<T extends TableRow>={schema:1;rows:T[];query:string;filters:Record<string,string[]>;sort:Sort;page:number;pageSize:number;selected:string[];expanded:string[];undo:{rows:T[];selected:string[];label:string}|null};
export type TableConfig<T extends TableRow>={id:string;seed:readonly T[];sort:Sort;search:(row:T)=>string;filters:Record<string,readonly string[]>;sortValue:(row:T,key:string)=>string|number;sortKeys:readonly string[];isRow:(value:unknown)=>value is T;selectable?:(row:T)=>boolean};
export const tableStorageKey=(source:string)=>'prescription-table-v1:'+source;
export const tableResetEvent='prescription-table-reset';
export const resetTableDemo=(source:string)=>{try{localStorage.removeItem(tableStorageKey(source));}catch{}window.dispatchEvent(new CustomEvent(tableResetEvent,{detail:source}));};
const unique=(values:unknown,ids:Set<string>)=>Array.isArray(values)?[...new Set(values.filter((id):id is string=>typeof id==='string'&&ids.has(id)))]:[];
export function normalizeTableDraft<T extends TableRow>(saved:unknown,config:TableConfig<T>):TableDraft<T> {
 const initial:TableDraft<T>={schema:1,rows:[...config.seed],query:'',filters:{},sort:{...config.sort},page:0,pageSize:6,selected:[],expanded:[],undo:null};
 if(!saved||typeof saved!=='object')return initial;
 const value=saved as Partial<TableDraft<T>>;
 const validRows=(rows:unknown):rows is T[]=>Array.isArray(rows)&&rows.length<=1000&&rows.every(config.isRow)&&new Set(rows.map(row=>row.id)).size===rows.length;
 const rows=validRows(value.rows)?value.rows:initial.rows,ids=new Set(rows.map(row=>row.id)),eligible=new Set(rows.filter(row=>config.selectable?.(row)!==false).map(row=>row.id));
 const filters=Object.fromEntries(Object.entries(config.filters).map(([key,allowed])=>[key,Array.isArray(value.filters?.[key])?value.filters[key].filter(v=>allowed.includes(v)):[]]));
 return {...initial,rows,filters,query:typeof value.query==='string'?value.query.slice(0,160):'',
  sort:value.sort&&config.sortKeys.includes(value.sort.key)&&['asc','desc'].includes(value.sort.direction)?value.sort:initial.sort,
  page:Number.isInteger(value.page)&&Number(value.page)>=0?Number(value.page):0,pageSize:[6,12,24].includes(Number(value.pageSize))?Number(value.pageSize):6,
  selected:unique(value.selected,eligible),expanded:unique(value.expanded,ids),
  undo:value.undo&&validRows(value.undo.rows)&&typeof value.undo.label==='string'?{rows:value.undo.rows,selected:unique(value.undo.selected,new Set(value.undo.rows.map(row=>row.id))),label:value.undo.label}:null};
}
export function readTableDraft<T extends TableRow>(config:TableConfig<T>):TableDraft<T> {
 try{return normalizeTableDraft(JSON.parse(localStorage.getItem(tableStorageKey(config.id))??'null'),config);}catch{return normalizeTableDraft(null,config);}
}
const collator=new Intl.Collator('zh-CN',{numeric:true,sensitivity:'base'});
export function projectTable<T extends TableRow>(draft:TableDraft<T>,config:TableConfig<T>) {
 const query=draft.query.trim().toLocaleLowerCase();
 const filtered=draft.rows.filter(row=>(!query||config.search(row).toLocaleLowerCase().includes(query))&&Object.entries(draft.filters).every(([key,values])=>!values.length||values.includes(String((row as unknown as Record<string,unknown>)[key]))));
 filtered.sort((a,b)=>{const x=config.sortValue(a,draft.sort.key),y=config.sortValue(b,draft.sort.key),result=typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x),String(y));return result*(draft.sort.direction==='asc'?1:-1);});
 const pageCount=Math.max(1,Math.ceil(filtered.length/draft.pageSize)),page=Math.min(draft.page,pageCount-1),rows=filtered.slice(page*draft.pageSize,(page+1)*draft.pageSize);
 const selectable=rows.filter(row=>config.selectable?.(row)!==false),selected=selectable.filter(row=>draft.selected.includes(row.id));
 return {filtered,rows,page,pageCount,total:filtered.length,pageIds:selectable.map(row=>row.id),all:selectable.length>0&&selected.length===selectable.length,some:selected.length>0&&selected.length<selectable.length};
}
/** Selection changes target the visible IDs and preserve selections on other pages. */
export function selectTableRows(selected:readonly string[],ids:readonly string[],checked:boolean):string[]{return checked?[...new Set([...selected,...ids])]:selected.filter(id=>!ids.includes(id));}
export function commitTableRows<T extends TableRow>(draft:TableDraft<T>,rows:T[],label:string,config:TableConfig<T>):TableDraft<T>{
 const next=normalizeTableDraft({...draft,rows,undo:{rows:draft.rows,selected:draft.selected,label}},config);
 return {...next,page:projectTable(next,config).page};
}
export function tableCsv(headers:readonly string[],rows:readonly (readonly unknown[])[]):string {
 const cell=(value:unknown)=>{const text=String(value??'');return '"'+(/^[=+\-@\t\r]/.test(text)?"'"+text:text).replaceAll('"','""')+'"';};
 return '\uFEFF'+[headers,...rows].map(row=>row.map(cell).join(',')).join('\r\n');
}
export function downloadTableCsv(name:string,content:string){
 const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'})),anchor=document.createElement('a');anchor.href=url;anchor.download=name;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}

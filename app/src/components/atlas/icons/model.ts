import catalog from './catalog.json';

export const iconSources = [
  {id:'phosphor',label:'可变字重',package:'@phosphor-icons/react'},
  {id:'lucide',label:'圆角线性',package:'lucide-react'},
  {id:'tabler',label:'细线图标',package:'@tabler/icons-react'},
  {id:'remix',label:'线面双态',package:'@remixicon/react'},
] as const;
export type IconSource = typeof iconSources[number]['id'];
export type IconParameters = Record<string,string|number|boolean>;
export const iconWeights = ['thin','light','regular','bold','fill','duotone'] as const;
export type IconWeight = typeof iconWeights[number];
export type IconEntry = {id:string;label:string;group:string;aliases:string;names:Record<IconSource,string[]>};
export const iconCatalog:readonly IconEntry[] = catalog;
export const iconGroups = ['全部','常用','文件','协作','媒体','状态','交易'] as const;
export const iconColors = {neutral:'#343b40',blue:'#2865cc',clay:'#b35b3d'} as const;
export const iconDefaults = {size:24,strokeWidth:2,weight:'regular',appearance:'line',selection:'native',accent:'blue',animate:true,fixedStroke:false} as const;
export function iconSource(value:string):IconSource {
  return iconSources.some(source=>source.id===value)?value as IconSource:'phosphor';
}
export function resolveIconParameters(source:IconSource,parameters:IconParameters={}) {
  const size = [16,20,24,32].includes(Number(parameters.size))?Number(parameters.size):iconDefaults.size;
  const strokeWidth = [1,1.5,2,2.5,3].includes(Number(parameters.strokeWidth))?Number(parameters.strokeWidth):iconDefaults.strokeWidth;
  const weight = iconWeights.includes(parameters.weight as IconWeight)?parameters.weight as IconWeight:iconDefaults.weight;
  const accent = Object.hasOwn(iconColors,String(parameters.accent))?parameters.accent as keyof typeof iconColors:iconDefaults.accent;
  return {size,strokeWidth,weight,accent,color:iconColors[accent],
    appearance:parameters.appearance==='fill'&&source!=='lucide'&&source!=='phosphor'?'fill':'line',
    selection:parameters.selection==='color'||source==='lucide'?'color':'native',
    animate:parameters.animate!==false,fixedStroke:parameters.fixedStroke===true};
}
/** Only each family's published variants and props are used. */
export function iconUsage(source:IconSource,entry:IconEntry,parameters:IconParameters={},active=false) {
  const settings=resolveIconParameters(source,parameters);
  const filled=settings.appearance==='fill'||active&&settings.selection==='native';
  const name=entry.names[source][filled?1:0];
  const props:Record<string,string|number|boolean>={size:settings.size,color:active?settings.color:iconColors.neutral};
  if(source==='phosphor')props.weight=active&&settings.selection==='native'?'fill':settings.weight;
  if(source==='lucide'){props.fill='none';props.strokeWidth=settings.strokeWidth;props.absoluteStrokeWidth=settings.fixedStroke;}
  if(source==='tabler'&&!name.endsWith('Filled'))props.stroke=settings.strokeWidth;
  return {name,package:iconSources.find(item=>item.id===source)!.package,props,filled:name!==entry.names[source][0]||props.weight==='fill'};
}

export type IconDraft = {schema:2;selected:string[];current:string;query:string;group:string;weight:IconWeight};
export const iconStorageKey = (source:IconSource)=>'frontend-prescription-icon-library-v1:'+source;
export function normalizeIconDraft(saved:unknown):IconDraft {
  const initial:IconDraft={schema:2,selected:[],current:'heart',query:'',group:'全部',weight:'regular'};
  if(!saved||typeof saved!=='object')return initial;
  const value=saved as Record<string,unknown>;
  const ids=new Set(iconCatalog.map(entry=>entry.id));
  const selected=Array.isArray(value.selected)?[...new Set(value.selected.map(id=>typeof id==='number'&&Number.isInteger(id)?id>=0&&id<12?iconCatalog[id]?.id:undefined:id).filter((id):id is string=>typeof id==='string'&&ids.has(id)))]:[];
  return {...initial,selected,current:typeof value.current==='string'&&ids.has(value.current)?value.current:selected.at(-1)??initial.current,
    query:typeof value.query==='string'?value.query.slice(0,80):'',
    group:iconGroups.includes(value.group as typeof iconGroups[number])?String(value.group):initial.group,
    weight:iconWeights.includes(value.weight as IconWeight)?value.weight as IconWeight:initial.weight};
}
export function readIconDraft(source:IconSource):IconDraft {
  try{return normalizeIconDraft(JSON.parse(localStorage.getItem(iconStorageKey(source))??'null'));}catch{return normalizeIconDraft(null);}
}
export function filterIcons(query:string,group:string) {
  const tokens=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return iconCatalog.filter(entry=>(group==='全部'||entry.group===group)&&tokens.every(token=>(entry.label+' '+entry.aliases+' '+entry.id).toLocaleLowerCase().includes(token)));
}
export function iconGridTarget(index:number,key:string,columns:number,length:number,rtl=false) {
  if(!length)return -1;
  const horizontal=(key==='ArrowRight'?1:key==='ArrowLeft'?-1:0)*(rtl?-1:1);
  if(key==='Home')return 0;
  if(key==='End')return length-1;
  if(horizontal)return (index+horizontal+length)%length;
  if(key==='ArrowDown')return Math.min(length-1,index+columns);
  if(key==='ArrowUp')return Math.max(0,index-columns);
  return index;
}
/** Application usage, with the exact native name and resolved settings. */
export function iconReactCode(source:IconSource,ids:readonly string[],parameters:IconParameters={},active=true) {
  const entries=ids.map(id=>iconCatalog.find(entry=>entry.id===id)).filter((entry):entry is IconEntry=>!!entry);
  const usages=entries.map(entry=>({entry,...iconUsage(source,entry,parameters,active)}));
  const names=[...new Set(usages.map(usage=>usage.name))];
  const props=(values:Record<string,string|number|boolean>)=>Object.entries(values).map(([key,value])=>key+'={'+JSON.stringify(value)+'}').join(' ');
  return 'import {'+names.join(', ')+'} from '+JSON.stringify(iconSources.find(item=>item.id===source)!.package)+';\n\nexport function SelectedIcons() {\n  return <div style={{display:"flex",gap:16,alignItems:"center"}}>\n'+usages.map(({entry,name,props:values})=>'    <span role="img" aria-label='+JSON.stringify(entry.label)+'><'+name+' '+props(values)+' aria-hidden={true}/></span>').join('\n')+'\n  </div>;\n}\n';
}

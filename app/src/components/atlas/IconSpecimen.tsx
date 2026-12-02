import {useEffect,useMemo,useRef,useState,type KeyboardEvent,type CSSProperties} from 'react';
import {motion} from 'motion/react';
import {Check,CopySimple,Trash} from '@phosphor-icons/react';
import {useStoredJson} from '../../hooks/useStoredJson';
import {StudioSearch} from '../studio/StudioSearch';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {useCopyFeedback} from './control-examples/model';
import {useReducedPreference} from './useReducedPreference';
import {IconGlyph} from './icons/IconGlyph';
import {filterIcons,iconCatalog,iconGridTarget,iconGroups,iconReactCode,iconSource,iconStorageKey,readIconDraft,resolveIconParameters,type IconParameters,type IconSource} from './icons/model';
import css from '../../styles/icon-lab.css?inline';

export default function IconSpecimen({source,parameters={},reduced=false}:{source:string;parameters?:IconParameters;reduced?:boolean}) {
  const family=iconSource(source);
  if(parameters.thumbnail===true)return <div className="icon-thumbnail"><style>{css}</style>{iconCatalog.slice(0,12).map(entry=><span key={entry.id}><IconGlyph source={family} id={entry.id} parameters={parameters}/></span>)}</div>;
  return <IconLibrary key={family} source={family} parameters={parameters} reduced={reduced}/>;
}
function IconLibrary({source,parameters,reduced}:{source:IconSource;parameters:IconParameters;reduced:boolean}) {
  const [draft,setDraft]=useState(()=>readIconDraft(source)),[format,setFormat]=useState('React');
  const bank=useRef<HTMLDivElement>(null),grid=useRef<HTMLDivElement>(null),clipboard=useCopyFeedback();
  const systemReduced=useReducedPreference(),settings=resolveIconParameters(source,{weight:draft.weight,...parameters});
  const resolvedParameters=useMemo(()=>({weight:draft.weight,...parameters}),[draft.weight,parameters]);
  const quiet=reduced||systemReduced||!settings.animate;
  const visible=useMemo(()=>filterIcons(draft.query,draft.group),[draft.query,draft.group]);
  const current=iconCatalog.find(entry=>entry.id===draft.current)??iconCatalog[0];
  const focusId=visible.some(entry=>entry.id===draft.current)?draft.current:visible[0]?.id;
  const bankIds=[...new Set([...draft.selected,current.id])];
  const selected=draft.selected.includes(current.id);
  useEffect(()=>{
    const sync=()=>{const next=readIconDraft(source);setDraft(current=>JSON.stringify(current)===JSON.stringify(next)?current:next);};
    const receive=(event:StorageEvent)=>{if(event.storageArea===localStorage&&(event.key===iconStorageKey(source)||event.key===null))sync();};
    sync();window.addEventListener('storage',receive);
    return()=>window.removeEventListener('storage',receive);
  },[source]);
  useStoredJson('localStorage',iconStorageKey(source),draft);
  const toggle=(id:string)=>setDraft(value=>({...value,current:id,selected:value.selected.includes(id)?value.selected.filter(value=>value!==id):[...value.selected,id]}));
  const navigate=(event:KeyboardEvent<HTMLDivElement>)=>{
    if(event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    const button=event.target instanceof Element?event.target.closest<HTMLButtonElement>('button[data-icon-id]'):null;
    if(!button||!grid.current)return;
    const index=visible.findIndex(entry=>entry.id===button.dataset.iconId),style=getComputedStyle(grid.current);
    const next=iconGridTarget(index,event.key,style.gridTemplateColumns.split(' ').length,visible.length,style.direction==='rtl');
    event.preventDefault();event.stopPropagation();
    grid.current.querySelector<HTMLButtonElement>('[data-icon-id="'+visible[next]?.id+'"]')?.focus();
  };
  const copy=async()=>{
    if(format==='React')return clipboard.copy(iconReactCode(source,draft.selected,resolvedParameters));
    const svg=bank.current?.querySelector<SVGSVGElement>('[data-icon-key="'+current.id+'"] svg');
    if(!svg)return;
    const clone=svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('role','img');clone.setAttribute('aria-label',current.label);
    for(const attr of ['class','aria-hidden','focusable'])clone.removeAttribute(attr);
    return clipboard.copy(new XMLSerializer().serializeToString(clone));
  };
  return <div className="icon-library" data-source={source} data-reduced={quiet} style={{'--icon-accent':settings.color} as CSSProperties}>
    <style>{css}</style>
    <div className="icon-inspector"><strong>{current.label}</strong><div className="icon-state-pair">
      <div><IconGlyph source={source} id={current.id} parameters={resolvedParameters} size={48}/><span>默认</span></div>
      <div><motion.span initial={false} animate={{scale:selected&&!quiet?1.06:1}} transition={quiet?{duration:0}:{type:'spring',stiffness:460,damping:22}}><IconGlyph source={source} id={current.id} parameters={resolvedParameters} active size={48}/></motion.span><span>选中</span></div>
    </div></div>
    <StudioSearch label="搜索图标" value={draft.query} onChange={query=>setDraft(value=>({...value,query:query.slice(0,80)}))}/>
    <ChoiceGroup className="icon-group-options" label="图标分类" value={draft.group} options={iconGroups.map(group=>({id:group,label:group}))} onChange={group=>setDraft(value=>({...value,group}))}/>
    <div ref={grid} className="icon-palette" role="group" aria-label="图标选择" onKeyDown={navigate}>{visible.map(entry=>{
      const active=draft.selected.includes(entry.id);
      return <motion.button type="button" key={entry.id} className="icon-cell" data-icon-id={entry.id} aria-label={entry.label} aria-pressed={active} tabIndex={entry.id===focusId?0:-1} onFocus={()=>setDraft(value=>value.current===entry.id?value:{...value,current:entry.id})} onClick={()=>toggle(entry.id)} initial={false} whileTap={quiet?undefined:{scale:.9}} transition={quiet?{duration:0}:{type:'spring',stiffness:460,damping:24}}>
        <motion.span className="icon-cell-glyph" initial={false} animate={{scale:active&&!quiet?1.08:1}} transition={quiet?{duration:0}:{type:'spring',stiffness:460,damping:22}}><IconGlyph source={source} id={entry.id} parameters={resolvedParameters} active={active}/></motion.span><span className="icon-cell-label">{entry.label}</span>
      </motion.button>;
    })}</div>
    {!visible.length&&<div className="icon-empty" role="status">没有匹配的图标<button type="button" onClick={()=>setDraft(value=>({...value,query:'',group:'全部'}))}>查看全部</button></div>}
    <div className="icon-copy-bar"><div className="icon-selection-actions"><output aria-label="已选图标数量">已选 {draft.selected.length}</output><button type="button" aria-label="清空已选图标" disabled={!draft.selected.length} onClick={()=>setDraft(value=>({...value,selected:[]}))}><Trash size={17}/></button></div>
      <ChoiceGroup label="图标代码格式" value={format} options={[{id:'React',label:'React'},{id:'SVG',label:'SVG'}]} onChange={setFormat}/>
      <button type="button" className="icon-copy-button" disabled={format==='React'&&!draft.selected.length} aria-live="polite" aria-atomic="true" onClick={()=>void copy()}>{clipboard.copied?<Check size={17}/>:<CopySimple size={17}/>}<span>{clipboard.copied?'已复制':clipboard.error?'复制失败':format==='SVG'?'复制当前':'复制已选'}</span></button>
    </div>
    <div ref={bank} hidden aria-hidden="true" data-icon-bank>{bankIds.map(id=><span key={id} data-icon-key={id}><IconGlyph source={source} id={id} parameters={resolvedParameters} active={draft.selected.includes(id)}/></span>)}</div>
  </div>;
}

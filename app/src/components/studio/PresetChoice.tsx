import {ArrowClockwise,Check,CircleNotch,DownloadSimple} from '@phosphor-icons/react';
import type {ReactNode} from 'react';
import {useActionFeedback} from '../../hooks/useActionFeedback';
import {IconButton} from './ControlPrimitives';
import {CatalogStatus} from '../atlas/CatalogStatus';

type Props = {
  name:string;
  selected:boolean;
  onSelect:()=>void;
  detail?:string;
  description?:string;
  children:ReactNode;
};

export function PresetChoice({name,selected,onSelect,detail,description,children}:Props){
  return <button type="button" className="preset-choice catalog-state-card" data-included={selected} data-previewing={false} aria-label={name} aria-description={description} aria-pressed={selected} onClick={onSelect}>
    <span className="preset-choice-label"><span>{name}</span><CatalogStatus included={selected} previewing={false} showArrow={false}/></span>
    {children}
    {detail&&<small className="preset-tile-detail">{detail}</small>}
  </button>;
}

export function PresetExportButton({name,onExport}:{name:string;onExport:()=>void|Promise<void>}){
  const {state,run}=useActionFeedback();
  const label={idle:`导出${name}`,busy:`正在导出${name}`,done:`已导出${name}`,error:`导出失败，重试${name}`}[state];
  const Icon={idle:DownloadSimple,busy:CircleNotch,done:Check,error:ArrowClockwise}[state];
  return <IconButton className="preset-generate" label={label} disabled={state==='busy'} aria-busy={state==='busy'} aria-live="polite" onClick={()=>void run(onExport,'已导出')}>
    <Icon size={16} className={state==='busy'?'spin':undefined} aria-hidden="true"/>
  </IconButton>;
}

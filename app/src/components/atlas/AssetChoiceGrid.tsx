import type {ReactNode} from 'react';
import {CatalogStatus} from './CatalogStatus';
import {useRadioGroupNavigation} from '../studio/ChoiceGroup';
import './asset-flow.css';

type Option={id:string;label:string;shortLabel?:string;visual:ReactNode};
/** The hit surface is a sibling of the inert native sample, never a parent button. */
export function AssetChoiceGrid({label,value,preview,options,onChange}:{label:string;value:string|null;preview?:string;options:Option[];onChange:(id:string)=>void}){
 const navigation=useRadioGroupNavigation({value,onChange});
 const tabStop=value??preview??options[0]?.id;
 return <div role="radiogroup" aria-label={label} className="asset-choice-grid" onKeyDownCapture={navigation.onKeyDownCapture}>{options.map(option=>{
  const checked=option.id===value,previewing=option.id===preview;
  return <article className="asset-choice catalog-state-card" key={option.id} data-included={checked} data-previewing={previewing}>
   <div className="asset-choice-name" aria-hidden="true"><span>{option.shortLabel??option.label}</span><CatalogStatus included={checked} previewing={previewing} showArrow={false}/></div>
   <div className="asset-choice-visual" aria-hidden="true" inert>{option.visual}</div>
   <button type="button" role="radio" value={option.id} tabIndex={option.id===tabStop?0:-1} aria-checked={checked} aria-label={option.label}
    aria-description={previewing&&!checked?'正在预览，点击选用':undefined} title={option.label} onClick={()=>{if(!checked)onChange(option.id);}} className="asset-choice-hit"/>
  </article>;
 })}</div>;
}

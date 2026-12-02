import { TextAlignCenter, TextAlignLeft, Check, Keyboard, CursorClick } from '@phosphor-icons/react';
import {gridProfiles} from '../../data/grid-system';
import {spacingSystems} from '../../data/foundations';
const lines=<><i/><i/><i/></>;
export function FoundationOptionArt({kind,value}:{kind:string;value:string}){
 return <span className={'foundation-option-art art-'+kind} data-value={value} aria-hidden="true">
  {kind==='gridSystem'&&<svg viewBox="0 0 144 66" className="art-grid-system"><g fill="currentColor" opacity=".1">{Array.from({length:gridProfiles.find(p=>p.id===value)?.steps.at(-1)?.columns??12}).map((_,i,a)=>{const gap=2,w=(120-gap*(a.length-1))/a.length;return <rect key={i} x={12+i*(w+gap)} y="4" width={w} height="58"/>;})}</g><path d="M12 12h120M12 26h120" stroke="currentColor" opacity=".4"/>{value==='reading'?<><rect x="12" y="34" width="77" height="26" fill="currentColor" opacity=".7"/><rect x="94" y="34" width="38" height="18" fill="currentColor" opacity=".3"/></>:value==='editorial'?<><rect x="12" y="34" width="58" height="26" fill="currentColor" opacity=".7"/><path d="M76 37h56M76 45h56M76 53h36" stroke="currentColor"/></>:Array.from({length:value==='carbon'?4:3}).map((_,i,a)=><rect key={i} x={12+i*(124/a.length)} y="34" width={124/a.length-4} height="26" fill="currentColor" opacity={.7-i*.12}/>)}</svg>}
  {kind==='mediaRatio'&&<svg viewBox="0 0 144 66">{(()=>{const ratio=value==='auto'?1.5:Number(value.split('/')[0])/Number(value.split('/')[1]);const w=Math.min(100,50*ratio),h=w/ratio;return <><rect x={(144-w)/2} y={(66-h)/2} width={w} height={h} rx="2" fill="currentColor" opacity=".16"/><path d={`M${72-w*.32} ${33+h*.24} ${72-w*.1} ${33-h*.16} ${72+w*.08} ${33+h*.1} ${72+w*.22} ${33-h*.04} ${72+w*.34} ${33+h*.24}`} fill="none" stroke="currentColor" strokeWidth="1.5"/></>;})()}</svg>}
  {kind==='columnRatio'&&<span className="art-ratio" style={{gridTemplateColumns:value==='two-one'?'2fr 1fr':value==='three-two'?'3fr 2fr':'1.618fr 1fr'}}><i/><i/></span>}
  {kind==='grid'&&<span className="art-layout">{lines}</span>}
  {kind==='alignment'&&(value==='center'?<TextAlignCenter size={28}/>:<TextAlignLeft size={28}/>)}
  {kind==='contentWidth'&&<span className="art-width">{lines}</span>}
  {kind==='density'&&<span className="glyph-density">{lines}<i/></span>}
  {kind==='spacingSystem'&&<svg viewBox="0 0 144 66" className="art-spacing-system">{(spacingSystems.find(system=>system.id===value)??spacingSystems[0]).levels.balanced.map((size,index)=><g key={index}><path d={`M12 ${14+index*18}h112`} stroke="currentColor" opacity=".1"/><rect x="12" y={10+index*18} width={size*1.45} height="8" rx="1" fill="currentColor" opacity={.85-index*.2}/></g>)}</svg>}
  {kind==='typeScale'&&<span className="art-typescale"><strong>标题</strong><i/><i/></span>}
  {kind==='lineHeight'&&<span className="art-leading">{lines}<i/></span>}
  {kind==='lineLength'&&<span className="art-measure">{lines}</span>}
  {kind==='contrast'&&<span className="glyph-contrast"><strong>文字</strong><span>清晰可读</span></span>}
  {kind==='boundary'&&<span className="glyph-boundary"><i/><i/></span>}
  {kind==='geometry'&&<span className="art-radius"><i/></span>}
  {kind==='controlSize'&&<span className="art-control"><Check size={14}/><i/></span>}
  {kind==='buttonShape'&&<span className="art-button-shape">确认</span>}
  {kind==='navigationStyle'&&<span className="art-navigation"><b>概览</b><span>收藏</span></span>}
  {kind==='status'&&<span className="glyph-status">{value!=='quiet'&&<Check size={17}/>}已保存</span>}
  {kind==='focusStyle'&&<span className="art-focus"><i/></span>}
  {kind==='accessibility'&&<span className="art-access">{value==='ready'?<CursorClick size={26}/>:<Keyboard size={26}/>}<i/></span>}
 </span>;
}

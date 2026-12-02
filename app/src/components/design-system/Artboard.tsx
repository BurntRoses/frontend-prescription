import {useEffect,useState,type CSSProperties,type ReactNode} from 'react';
import {observeSize} from '../atlas/observers';

export type ArtboardSize={width:number;height:number;inset:number;format:'landscape'|'portrait'|'square'};
/** Artwork composes against its own slot, independently of the page viewport. */
export function Artboard({className,label,style,children}:{className:string;label:string;style?:CSSProperties;children:(size:ArtboardSize)=>ReactNode}){
 const [node,setNode]=useState<HTMLSpanElement|null>(null),[size,setSize]=useState({width:0,height:0});
 useEffect(()=>node?observeSize(node,entry=>{
  const width=Math.round(entry.contentRect.width),height=Math.round(entry.contentRect.height);
  if(width>0&&height>0)setSize(current=>current.width===width&&current.height===height?current:{width,height});
 }):undefined,[node]);
 const ratio=size.width/size.height;
 const format=ratio>1.8?'landscape':ratio<.85?'portrait':'square';
 const inset=Math.max(6,Math.min(28,Math.min(size.width,size.height)*.1));
 return <span ref={setNode} className={'ds-artboard '+className} role="img" aria-label={label} data-art-format={format} style={style}>
  {size.width>0&&children({...size,inset,format})}
 </span>;
}

/** Contain the complete scene, including its light/shadow margin. */
export function fitComposition(size:ArtboardSize,width:number,height:number):CSSProperties{
 const scale=Math.max(0,Math.min((size.width-size.inset*2)/width,(size.height-size.inset*2)/height));
 return {width,height,transform:`translate(-50%,-50%) scale(${scale})`};
}

export function RiverArtwork(){
 return <Artboard className="ds-editorial-visual" label="河岸与街区">{({width:w,height:h,inset:p,format})=>{
  const wide=format==='landscape';
  const textWidth=wide?w*.55-p:format==='square'?w*.48:w-p*2;
  const font=Math.min(54,textWidth/(wide?6.8:3.4),(h-p*2)*(wide?.48:.24));
  const path=wide
   ?`M ${w*.64} ${h*.3} C ${w*.6} ${h*.66}, ${w*.83} ${h*.33}, ${w-p*1.8} ${h*.74}`
   :format==='portrait'
    ?`M ${p*1.8} ${h*.56} C ${w*.78} ${h*.51}, ${w*.18} ${h*.8}, ${w-p*1.8} ${h*.84}`
    :`M ${w*.64} ${h*.2} C ${w*.46} ${h*.58}, ${w*.84} ${h*.42}, ${w-p*1.8} ${h*.82}`;
  const spacing=Math.min(w,h)*.045,stroke=Math.max(1,Math.min(2.5,Math.min(w,h)*.012));
  return <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
   <g className="ds-river-flow" data-art-subject="river" fill="none" stroke="currentColor" strokeLinecap="round">
    <path d={path} transform={`translate(0 ${-spacing})`} strokeWidth={stroke} opacity=".22"/>
    <path d={path} strokeWidth={stroke} opacity=".42"/>
    <path d={path} transform={`translate(0 ${spacing})`} strokeWidth={stroke} opacity=".65"/>
   </g>
   <g data-art-subject="label" fill="currentColor" fontFamily="Arial, sans-serif" fontWeight="650" fontSize={font} letterSpacing={-font*.055}>
    <text x={p} y={p+font}>{wide?'RIVER WALK':'RIVER'}</text>
    {!wide&&<text x={p} y={p+font*1.94}>WALK</text>}
   </g>
  </svg>;
 }}</Artboard>;
}

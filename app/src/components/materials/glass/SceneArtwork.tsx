import {useId} from 'react';
export type GlassBackground='contours'|'typography'|'spectrum';
export function SceneArtwork({width,height,background,crop,labels=true}:{width:number;height:number;background:GlassBackground;labels?:boolean;crop?:{x:number;y:number;width:number;height:number}}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');const w=width,h=height;
 const viewBox=crop?`${crop.x} ${crop.y} ${crop.width} ${crop.height}`:`0 0 ${w} ${h}`;
 return <svg className="glass-scene-artwork" width="100%" height="100%" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id={id+'-base'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#eff2ec"/><stop offset="1" stopColor="#d2e0d9"/></linearGradient><linearGradient id={id+'-warm'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffcf89"/><stop offset=".5" stopColor="#f18962"/><stop offset="1" stopColor="#a9514d"/></linearGradient><linearGradient id={id+'-cool'} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#285c61"/><stop offset=".48" stopColor="#78a6a1"/><stop offset="1" stopColor="#c9dfcc"/></linearGradient><linearGradient id={id+'-spectrum'}><stop stopColor="#8fa8b9"/><stop offset=".32" stopColor="#e6e5d5"/><stop offset=".52" stopColor="#efb98a"/><stop offset=".74" stopColor="#c26e64"/><stop offset="1" stopColor="#5a7775"/></linearGradient></defs>
  <rect width={w} height={h} fill={background==='spectrum'?`url(#${id}-spectrum)`:`url(#${id}-base)`}/>
  {background==='contours'?<>
   <path d={`M${-w*.25} ${h*1.3} C${w*.03} ${-h*.4} ${w*.67} ${h*.25} ${w*1.3} ${-h*.3}`} fill="none" stroke={`url(#${id}-cool)`} strokeWidth={w*.38}/>
   <path d={`M${-w*.28} ${h*1.44} C${w*.12} ${-h*.15} ${w*.56} ${h*.51} ${w*1.3} ${-h*.04}`} fill="none" stroke={`url(#${id}-warm)`} strokeWidth={w*.24}/>
   {Array.from({length:24},(_,i)=><path key={i} d={`M${-w*.28} ${h*(1.34+i*.009)} C${w*.12} ${h*(-.25+i*.009)} ${w*.56} ${h*(.41+i*.009)} ${w*1.3} ${h*(-.14+i*.009)}`} fill="none" stroke="#fff" strokeOpacity=".19" strokeWidth=".65"/>)}
   {labels&&<text x={w*.07} y={h*.17} fill="#25423e" fontSize={Math.max(20,w*.048)} fontFamily="system-ui,sans-serif" letterSpacing="-.035em" fontWeight="600">曲面与光线</text>}
  </>:background==='typography'?<>
   {Array.from({length:Math.ceil(w/34)},(_,i)=><line key={'v'+i} x1={i*34} y1="0" x2={i*34} y2={h} stroke="#527268" strokeOpacity=".16"/>)}
   {Array.from({length:Math.ceil(h/34)},(_,i)=><line key={'h'+i} x1="0" y1={i*34} x2={w} y2={i*34} stroke="#527268" strokeOpacity=".16"/>)}
   <circle cx={w*.79} cy={h*.33} r={w*.17} fill="#d88a61"/>
   {labels&&<text x={w*.065} y={h*.42} fill="#214e44" fontSize={w*.19} fontWeight="760" letterSpacing="-.07em" fontFamily="Arial, sans-serif">折射</text>}
   {labels&&<text x={w*.065} y={h*.65} fill="#214e44" fontSize={w*.17} fontWeight="760" letterSpacing="-.08em" fontFamily="Arial, sans-serif">文字与光</text>}
  </>:<>
   {Array.from({length:Math.ceil(w/14)},(_,i)=><rect key={i} x={i*14} width={i%5===0?3:1} height={h} fill="#fff" opacity={i%5===0?.48:.23}/>)}
   {labels&&<text x={w*.08} y={h*.24} fill="#203e3c" fontSize={w*.09} fontFamily="system-ui,sans-serif" fontWeight="650" letterSpacing="-.045em">光谱与秩序</text>}<circle cx={w*.77} cy={h*.67} r={w*.2} fill="#f5e8d4" opacity=".6"/>
   {Array.from({length:6},(_,i)=><line key={i} x1="0" y1={h*.45+i*18} x2={w} y2={h*.45+i*18} stroke="#243d3e" opacity=".3"/>)}
  </>}
 </svg>;
}

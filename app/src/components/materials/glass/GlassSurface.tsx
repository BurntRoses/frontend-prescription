import {useEffect,useId,useMemo,useRef,type CSSProperties,type ReactNode,type PointerEvent} from 'react';
import {opticalMaps,type GlassThicknessMode} from './optical-maps';
import {dispersionScales} from './optics';
import {SceneArtwork,type GlassBackground} from './SceneArtwork';
import {usePressFeedback} from '../../studio/usePressFeedback';

type Props={children:ReactNode;x:number;y:number;width:number;height:number;stageWidth:number;stageHeight:number;radius:number;strength:number;frost:number;thickness:number;thicknessMode?:GlassThicknessMode;tint:number;dispersion?:number;background:GlassBackground;material?:'regular'|'clear';appearance?:'light'|'dark';solid?:boolean;sceneSample?:boolean;backdrop?:ReactNode;reduced?:boolean};
/** Snell/Fresnel optics from sohumsuthar/liquid-glass; DOM controls stay above the material layers. */
export function GlassSurface({children,x,y,width,height,stageWidth,stageHeight,radius,strength,frost,thickness,thicknessMode,tint,dispersion=0,background,material='regular',appearance='light',solid=false,sceneSample=true,backdrop,reduced=false}:Props){
 const id='glass-refraction-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const w=Math.round(width),h=Math.round(height);
 const maps=useMemo(()=>solid||w<1||h<1?undefined:opticalMaps(w,h,radius,thickness,thicknessMode),[w,h,radius,thickness,thicknessMode,solid]);
 const opticalScale=(maps?.scale??0)*strength/38,channels=dispersionScales(dispersion*3),regular=material==='regular';
 const blur=frost*(regular?.8:.12),light=appearance==='light';
 // Regular confines backdrop luminance so mixed bright/dark photography cannot wash out labels.
 const slope=regular?(light?.7:.64):1,intercept=regular?(light?.24+tint/1500:.018+tint/3000):tint/5000;
 const opticalFilter=solid?'none':`url(#${id}) saturate(${regular?1.25:1.35})`;
 const darkInk=(solid||regular)&&light;
 // HIG clear material: white media controls with local dimming over bright content.
 const scrim=solid?'transparent':regular?'rgb(255 255 255 / .015)':`rgb(0 0 0 / ${light?.35:.08})`;
 const style={borderRadius:radius,'--glass-ink':darkInk?'#1d1d1f':'#f5f5f7','--glass-solid':light?'#f2f2f7':'#28282b','--glass-control-fill':darkInk?'#ffffff80':'#ffffff14','--glass-selected-fill':darkInk?'#ffffffb8':'#ffffff18','--glass-light':darkInk?'#ffffff24':'#ffffff12','--glass-press':darkInk?'#ffffff58':'#ffffff18','--glass-scrim':scrim,'--glass-pointer-x':'50%','--glass-pointer-y':'0%'} as CSSProperties;
 const pointer=useRef({x:50,y:0,frame:0}),surface=useRef<HTMLDivElement>(null);
 usePressFeedback(surface,reduced,solid,value=>{
  surface.current?.querySelectorAll<SVGFEDisplacementMapElement>('[data-optical-scale]').forEach(node=>node.setAttribute('scale',String(opticalScale*Number(node.dataset.opticalScale)*(1+value*.2))));
 });
 useEffect(()=>{
  const win=surface.current?.ownerDocument.defaultView??window;
  const release=()=>surface.current?.removeAttribute('data-pressed');
  win.addEventListener('blur',release);win.addEventListener('pointerup',release);win.addEventListener('pointercancel',release);
  return()=>{cancelAnimationFrame(pointer.current.frame);pointer.current.frame=0;win.removeEventListener('blur',release);win.removeEventListener('pointerup',release);win.removeEventListener('pointercancel',release);};
 },[]);
 const lightAt=(event:PointerEvent<HTMLDivElement>)=>{
  if(event.pointerType==='touch'||reduced||solid)return;
  const rect=event.currentTarget.getBoundingClientRect(),point=pointer.current;point.x=(event.clientX-rect.left)/rect.width*100;point.y=(event.clientY-rect.top)/rect.height*100;
  if(!point.frame)point.frame=requestAnimationFrame(()=>{point.frame=0;surface.current?.style.setProperty('--glass-pointer-x',point.x+'%');surface.current?.style.setProperty('--glass-pointer-y',point.y+'%');});
 };
 const release=()=>surface.current?.removeAttribute('data-pressed');
 return <div ref={surface} className="glass-native-surface" style={style} data-refraction={strength} data-material={material} data-appearance={appearance} data-solid={solid} data-reduced={reduced} onPointerMove={lightAt} onPointerDown={event=>{if(!solid&&event.target instanceof Element&&event.target.closest('button,input'))event.currentTarget.dataset.pressed='true';}} onPointerUp={release} onPointerCancel={release} onPointerLeave={()=>{release();cancelAnimationFrame(pointer.current.frame);pointer.current.frame=0;surface.current?.style.setProperty('--glass-pointer-x','50%');surface.current?.style.setProperty('--glass-pointer-y','0%');}}>
  {/* Filter the untrimmed scene inside the SVG, then clip the final material once.
      Filtering the outer SVG rasterized a cropped source and refracted transparent edges. */}
  {maps&&<svg className="glass-filter-defs" aria-hidden="true"><defs><filter id={id} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x={-72} y={-72} width={width+144} height={height+144} colorInterpolationFilters="sRGB">
   <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="softened"/>
   <feFlood floodColor="#808080" result="neutral"/><feImage href={maps.displacement} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="map"/><feComposite in="map" in2="neutral" operator="over" result="encoded"/>
   {/* Upstream encodes zero at 128 with a symmetric ±127 range. Decode to exact 0.5. */}
   <feComponentTransfer in="encoded" result="displacement"><feFuncR type="linear" slope={255/254} intercept={-1/254}/><feFuncG type="linear" slope={255/254} intercept={-1/254}/></feComponentTransfer>
   <feDisplacementMap data-optical-scale="1" in="SourceGraphic" in2="displacement" scale={opticalScale} xChannelSelector="R" yChannelSelector="G" result="refracted"/>
   {dispersion>0&&strength>0&&<>
    <feDisplacementMap data-optical-scale={channels.red} in="SourceGraphic" in2="displacement" scale={opticalScale*channels.red} xChannelSelector="R" yChannelSelector="G" result="redShift"/>
    <feDisplacementMap data-optical-scale={channels.blue} in="SourceGraphic" in2="displacement" scale={opticalScale*channels.blue} xChannelSelector="R" yChannelSelector="G" result="blueShift"/>
    <feColorMatrix in="redShift" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
    <feColorMatrix in="refracted" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
    <feColorMatrix in="blueShift" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
    <feBlend in="red" in2="green" mode="screen" result="redGreen"/><feBlend in="redGreen" in2="blue" mode="screen" result="spectral"/>
   </>}
   <feImage href={maps.rimMask} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="rimMask"/>
   <feComposite in={dispersion>0&&strength>0?'spectral':'refracted'} in2="rimMask" operator="in" result="sharpRim"/>
   <feComposite in="softened" in2="rimMask" operator="out" result="softInterior"/>
   <feComposite in="softInterior" in2="sharpRim" operator="arithmetic" k2="1" k3="1" result="material"/>
   <feComponentTransfer in="material"><feFuncR type="linear" slope={slope} intercept={intercept}/><feFuncG type="linear" slope={slope} intercept={intercept}/><feFuncB type="linear" slope={slope} intercept={intercept}/></feComponentTransfer>
  </filter></defs></svg>}
  {maps&&(backdrop||sceneSample)?<svg className="glass-refraction-sample" width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} aria-hidden="true"><g filter={`url(#${id})`}>{backdrop??<SceneArtwork width={stageWidth} height={stageHeight} background={background} crop={{x,y,width,height}}/>}</g></svg>:<div className="glass-native-backdrop" aria-hidden="true" style={{backdropFilter:opticalFilter,WebkitBackdropFilter:opticalFilter}}/>}
  <div className="glass-native-tint" aria-hidden="true"/>
  {!solid&&<><div className="glass-native-sheen" aria-hidden="true" style={{backgroundImage:maps?`url("${maps.reflection}")`:undefined}}/><div className="glass-native-light" aria-hidden="true"/></>}
  <div className="glass-native-content">{children}</div>
 </div>;
}

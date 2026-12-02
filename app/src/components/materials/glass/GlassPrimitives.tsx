import {forwardRef,useId,useRef,useState,useLayoutEffect,useEffect,type ComponentProps,type ReactNode} from 'react';
import {LayoutGroup,motion} from 'motion/react';
import * as Switch from '@radix-ui/react-switch';
import * as Slider from '@radix-ui/react-slider';
import * as Radio from '@radix-ui/react-radio-group';
import {MagnifyingGlass,X} from '@phosphor-icons/react';
import {glassTokens} from '../../../data/glass-settings';
import {GlassSurface} from './GlassSurface';
import {SelectionPill} from '../../studio/SelectionPill';
import {IconButton} from '../../studio/ControlPrimitives';

/** One optical layer per floating control group. Children never add glass. */
export function GlassLayer({className='',...props}:ComponentProps<typeof GlassSurface>&{className?:string}){
 return <div className={'lgs-lens '+className} style={{left:props.x,top:props.y,width:props.width,height:props.height,borderRadius:props.radius}}><GlassSurface {...props}/></div>;
}
export const GlassButton=forwardRef<HTMLButtonElement,ComponentProps<'button'>&{icon?:boolean;primary?:boolean;busy?:boolean}>(function GlassButton({className='',icon=false,primary=false,busy=false,disabled,children,...props},ref){
 if(icon)return <IconButton {...props} ref={ref} label={props['aria-label']??props.title??'操作'} disabled={disabled||busy} aria-busy={busy||undefined} className={'lgs-button lgs-icon '+className}>{children}</IconButton>;
 return <button {...props} ref={ref} type={props.type??'button'} disabled={disabled||busy} aria-busy={busy||undefined} className={'lgs-button '+(icon?'lgs-icon ':'')+(primary?'lgs-button-primary ':'')+className}>{busy?<span className="lgs-spinner" aria-hidden="true"/>:null}{children}</button>;
});
type Option={id:string;label:string;icon?:ReactNode};
export function GlassNavigation({items,value,onChange,reduced=false,label='导航'}:{items:Option[];value:string;onChange:(id:string)=>void;reduced?:boolean;label?:string}){
 const id=useId();return <LayoutGroup id={id}><nav aria-label={label}>{items.map(item=><motion.button key={item.id} type="button" aria-current={value===item.id?'page':undefined} aria-pressed={value===item.id} whileTap={reduced?undefined:{scaleX:1.025,scaleY:.95}} transition={reduced?{duration:0}:glassTokens.spring} onClick={()=>onChange(item.id)}>{value===item.id&&<SelectionPill className="lgs-nav-current" reduced={reduced}/>}<span className="lgs-nav-icon">{item.icon}</span><span>{item.label}</span></motion.button>)}</nav></LayoutGroup>;
}
export const GlassSearchField=forwardRef<HTMLInputElement,ComponentProps<'input'>&{onClear:()=>void}>(function GlassSearchField({onClear,...props},ref){
 return <div className="lgs-search-toolbar"><MagnifyingGlass size={21}/><input {...props} ref={ref} type="search"/><GlassButton icon aria-label="关闭搜索" onClick={onClear}><X size={20}/></GlassButton></div>;
});
export function GlassSegmented({label,items,value,onChange}:{label:string;items:Option[];value:string;onChange:(id:string)=>void}){
 const id=useId();return <LayoutGroup id={id}><Radio.Root className="lgs-segmented" aria-label={label} value={value} onValueChange={onChange} orientation="horizontal">{items.map(item=><Radio.Item className="lgs-segment" key={item.id} value={item.id}>{value===item.id&&<SelectionPill className="lgs-nav-current"/>}<span>{item.label}</span></Radio.Item>)}</Radio.Root></LayoutGroup>;
}
export function GlassSwitch({label,checked,onChange,disabled=false}:{label:string;checked:boolean;onChange:(value:boolean)=>void;disabled?:boolean}){
 const id=useId();return <div className="lgs-setting"><label htmlFor={id}>{label}</label><Switch.Root className="lgs-switch" id={id} checked={checked} onCheckedChange={onChange} disabled={disabled}><Switch.Thumb className="lgs-switch-thumb"/></Switch.Root></div>;
}
export function GlassSlider({label,value,onChange,image}:{label:string;value:number;onChange:(value:number)=>void;image?:string}){
 const root=useRef<HTMLDivElement>(null),thumb=useRef<HTMLSpanElement>(null),[lifted,setLifted]=useState(false);
 const [scene,setScene]=useState<{x:number;y:number;width:number;height:number;trackX:number;trackY:number;trackWidth:number;dark:boolean;solid:boolean;reduced:boolean}>();
 useEffect(()=>{const view=root.current?.ownerDocument.defaultView;if(!view)return;const release=()=>setLifted(false);view.addEventListener('pointerup',release);view.addEventListener('pointercancel',release);view.addEventListener('blur',release);return()=>{view.removeEventListener('pointerup',release);view.removeEventListener('pointercancel',release);view.removeEventListener('blur',release);};},[]);
 useLayoutEffect(()=>{
  if(!lifted)return;const node=root.current,knob=thumb.current,stage=node?.closest<HTMLElement>('.liquid-glass-system'),track=node?.querySelector('.lgs-slider-track');if(!node||!knob||!stage||!track)return;
  const bounds=stage.getBoundingClientRect(),scale=bounds.width/stage.offsetWidth,k=knob.getBoundingClientRect(),t=track.getBoundingClientRect();
  setScene({x:(k.left-bounds.left)/scale-13,y:(k.top-bounds.top)/scale-5,width:stage.offsetWidth,height:stage.offsetHeight,trackX:(t.left-k.left)/scale+13,trackY:(t.top-k.top)/scale+5,trackWidth:t.width/scale,dark:(node.closest<HTMLElement>('.glass-native-surface')?.dataset.appearance??stage.dataset.appearance)==='dark',solid:stage.dataset.solid==='true',reduced:stage.dataset.reduced==='true'});
 },[value,lifted]);
 return <div className="lgs-slider-field"><div><span>{label}</span><output>{value}%</output></div><Slider.Root ref={root} className="lgs-slider" data-lifted={lifted} aria-label={label} min={0} max={100} step={1} value={[value]} onValueChange={values=>onChange(values[0])} onPointerDownCapture={()=>setLifted(true)} onPointerUp={()=>setLifted(false)} onPointerCancel={()=>setLifted(false)}><Slider.Track className="lgs-slider-track"><Slider.Range className="lgs-slider-range"/></Slider.Track><Slider.Thumb ref={thumb} className="lgs-slider-thumb">{lifted&&scene&&image&&<span className="lgs-slider-optical"><GlassSurface x={scene.x} y={scene.y} width={52} height={36} stageWidth={scene.width} stageHeight={scene.height} radius={18} strength={58} frost={.1} thickness={12} tint={0} dispersion={.6} material="clear" appearance={scene.dark?'dark':'light'} solid={scene.solid} reduced={scene.reduced} background="contours" backdrop={<><image href={image} x={-scene.x} y={-scene.y} width={scene.width} height={scene.height} preserveAspectRatio="xMidYMid slice"/><rect x={scene.trackX} y={scene.trackY} width={scene.trackWidth} height={6} rx={3} fill="#77778060"/><rect x={scene.trackX} y={scene.trackY} width={scene.trackWidth*value/100} height={6} rx={3} fill={scene.dark?'#fff':'#1d1d1f'}/></>}><span/></GlassSurface></span>}</Slider.Thumb></Slider.Root></div>;
}

import {memo,useEffect,useRef,useState} from 'react';
import {observeSize,observeVisibility} from './observers';
import {type AtlasItem,specimenTokens,designFor} from '../../data/atlas';
import type {RecipeV2} from '../../data/catalog';
import {SpecimenRenderer} from './SpecimenRenderer';
import glassSystemThumbnail from '../../assets/visual-presets/glass-system.jpg';
export const ComponentThumbnail=memo(function ComponentThumbnail({item,variant,compact=false,sample=false,catalog=false,fitContent=false,parameters,state='default',recipe,prescription=false}:{item:AtlasItem;variant:string;compact?:boolean;sample?:boolean;catalog?:boolean;fitContent?:boolean;parameters?:Record<string,string|number|boolean>;state?:string;recipe?:RecipeV2;prescription?:boolean}){
 const root=useRef<HTMLDivElement>(null),content=useRef<HTMLDivElement>(null),[width,setWidth]=useState(240),[contentSize,setContentSize]=useState({width:0,height:0}),[visible,setVisible]=useState(false);
 const large=['table','chart','nodes','code','editor','date','spatial','motion','scroll','card','layout','typography'].includes(item.family);
 const field=['input','number','password','otp','select','combobox','tags','color'].includes(item.family);
 const multiline=field&&/textarea|json/i.test(item.name);
 const swatch=compact&&item.source==='paper-shaders';
 const nativeNavigation=compact&&['tabs','navigation','pagination','stepper','accordion','menu'].includes(item.family);
 const nativeFrame=sample&&['radix-themes','daisyui'].includes(item.source);
 // Framed button samples need a measured viewport before their first paint.
 const preloadFrame=fitContent&&nativeFrame;
 const canvasWidth=swatch||field||nativeNavigation||nativeFrame||catalog&&!large?width:large||item.source==='rdev-glass'?520:300,canvasHeight=swatch?76:field||compact?0:large?360:140,height=catalog&&item.family==='radio'?96:catalog||fitContent?64:sample?40:compact?(['tabs','navigation','pagination','stepper','accordion','menu'].includes(item.family)?64:76):multiline?156:large?190:108;
 // Fields use available width and original type size. Only complex compositions scale.
 let sampleWidth:number|string=canvasWidth;
 let scale=swatch||field&&item.source!=='mui'?1:sample&&large?Math.min(width/canvasWidth,1):Math.min(width/canvasWidth,height/Math.max(1,canvasHeight,contentSize.height),1);
 if(catalog)scale=Math.min(1,width/Math.max(1,canvasWidth),(height-4)/Math.max(1,contentSize.height));
 if(fitContent){
  // A control or a whole button group keeps its native size until the card needs a smaller preview.
  const availableWidth=Math.max(1,width-12);
  // The framed libraries' comparison button is 112px wide; the iframe needs an explicit viewport.
  sampleWidth=nativeFrame?Math.max(112,availableWidth):'max-content';
  scale=Math.min(1,availableWidth/Math.max(1,contentSize.width),(height-8)/Math.max(1,contentSize.height));
 }
 useEffect(()=>{if(!root.current)return;const resize=observeSize(root.current,entry=>setWidth(entry.contentRect.width));const visibility=observeVisibility(root.current,entry=>setVisible(entry.isIntersecting));return()=>{resize();visibility();};},[]);
 useEffect(()=>{if(content.current)return observeSize(content.current,entry=>{
  const {width,height}=entry.contentRect;
  setContentSize(current=>current.height===height&&current.width===width?current:{width,height});
 });},[]);
 if(compact&&item.source==='rdev-glass')return <div ref={root} className="component-thumbnail" style={{height}} aria-hidden="true"><img className="component-thumbnail-poster" src={glassSystemThumbnail} alt=""/></div>;
 return <div ref={root} className="component-thumbnail" data-family={item.family} data-field={field} data-sample={sample} data-catalog={catalog} style={{height}} aria-hidden="true" inert><div ref={content} className="component-thumbnail-content" style={{...specimenTokens(item.source,recipe,prescription),width:sampleWidth,minHeight:canvasHeight,transform:`translate(-50%,-50%) scale(${scale})`}}>{(visible||preloadFrame)&&<SpecimenRenderer item={item} variant={variant} reduced parameters={{...parameters,thumbnail:true,...(preloadFrame?{showFrameLoading:true}:{}),...(sample?{sample:true,comparison:true}:{})}} disabled={state==='disabled'} invalid={state==='error'} design={prescription&&recipe?designFor(recipe):undefined}/>}</div></div>;
});

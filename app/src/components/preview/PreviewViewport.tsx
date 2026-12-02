import {memo,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {WifiHigh,BatteryFull} from '@phosphor-icons/react';
import {previewViewport,type PreviewDevice} from '../../data/preview';
import type {WebsitePreset,WebsiteSettings} from '../../data/website-presets';
import {EmbeddedWebsiteFrame} from './EmbeddedWebsiteFrame';

const frameDocument='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>处方场景预览</title></head><body></body></html>';
type Props={device:PreviewDevice;orientation?:string;framed:boolean;title:string;website?:WebsitePreset;settings?:WebsiteSettings;compactDesktop?:boolean;fluid?:boolean;minDesktopWidth?:number;onBody:(body:HTMLElement|null)=>void};

/** Size changes scale the housing; the live scene keeps its own render lifecycle. */
export const PreviewViewport=memo(function PreviewViewport({device,orientation,framed,title,website,settings,compactDesktop,fluid,minDesktopWidth=0,onBody}:Props){
 const stage=useRef<HTMLDivElement>(null),iframe=useRef<HTMLIFrameElement>(null);
 const [size,setSize]=useState({width:340,height:600});
 const embedded=!!website&&!!settings;
 useEffect(()=>{
  if(embedded)return;
  const frame=iframe.current;
  if(!frame)return;
  const connect=()=>{
   const doc=frame.contentDocument;
   if(doc?.URL==='about:srcdoc'&&doc.body)onBody(doc.body);
  };
  frame.addEventListener('load',connect);
  // A retained pane can become visible after its iframe has already loaded.
  connect();
  return ()=>frame.removeEventListener('load',connect);
 },[embedded,onBody]);
 useLayoutEffect(()=>{
  const node=stage.current;
  if(!node)return;
  const resize=(width:number,height:number)=>{
   if(!width||!height)return;
   setSize(current=>current.width===width&&current.height===height?current:{width,height});
  };
  const css=getComputedStyle(node);
  resize(node.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),
    node.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom));
  const observer=new ResizeObserver(([{contentRect}])=>resize(contentRect.width,contentRect.height));
  observer.observe(node);
  return()=>observer.disconnect();
 },[]);
 const fitted=previewViewport(size.width,size.height,device,framed,orientation,compactDesktop);
 const availableWidth=Math.max(1,size.width-24),availableHeight=Math.max(1,size.height-24);
 const width=Math.max(availableWidth,minDesktopWidth),scale=availableWidth/width,height=availableHeight/scale;
 let viewport=fitted;
 if(fluid&&!framed&&device==='desktop'&&orientation!=='portrait'){
  viewport={...fitted,width,height,outerWidth:width,outerHeight:height,scale};
 }else if(fluid&&device==='phone'&&orientation!=='landscape'&&window.matchMedia('(max-width:600px) and (pointer:coarse)').matches){
  // On a real phone the preview uses the available screen. Scaling a virtual phone would shrink tap targets.
  const bezelWidth=fitted.outerWidth-fitted.width,bezelHeight=fitted.outerHeight-fitted.height;
  const phoneWidth=Math.max(1,Math.min(fitted.width,availableWidth-bezelWidth));
  const phoneHeight=Math.max(1,Math.min(fitted.height,availableHeight-bezelHeight));
  viewport={...fitted,width:phoneWidth,height:phoneHeight,outerWidth:phoneWidth+bezelWidth,outerHeight:phoneHeight+bezelHeight,scale:1};
 }
 return (
    <div className="preview-canvas" ref={stage} data-device={device} data-framed={framed}><div className="preview-device-bounds" style={{ width: viewport.outerWidth * viewport.scale, height: viewport.outerHeight * viewport.scale }}><div className={'preview-device-frame ' + (framed ? viewport.phone ? 'phone-frame' : 'monitor-frame' : 'unframed')} style={{ width: viewport.outerWidth, height: viewport.outerHeight, transform: `scale(${viewport.scale})` }}><div className="device-housing"><div className="preview-screen">
      <div className="phone-status" hidden={!viewport.phone || !framed}><span>9:41</span><i/><span><WifiHigh size={14}/><BatteryFull size={19}/></span></div>
      {website&&settings?<EmbeddedWebsiteFrame ref={iframe} preset={website} settings={settings} width={viewport.width} height={viewport.height}/>:<iframe key="scene" ref={iframe} title={title} srcDoc={frameDocument} style={{ width: viewport.width, height: viewport.height }}/>}
      <div className="phone-home" hidden={!viewport.phone || !framed}><span/></div>
    </div></div></div></div></div>
 );
});

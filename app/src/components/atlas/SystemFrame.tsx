import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {useSystemAssets} from './useSystemAssets';
import type {SpecimenProps} from './types';

export function systemFrameHeight(name:string,thumbnail=false,comparison=false,sample=false){
 if(sample)return 40;
 if(comparison||thumbnail&&name==='Tabs')return 64;
 if(!thumbnail&&name==='Select')return 320;
 if(!thumbnail&&['Dialog','Modal'].includes(name))return 420;
 if(name==='Card')return 270;
 if(['TextArea','Textarea','Tabs'].includes(name))return 170;
 if(['TextField','Input','Select'].includes(name))return 120;
 return 90;
}

export function SystemFrame({css,runtime,value,full=false,label,height=90}:{css:string;runtime:string;value:SpecimenProps;full?:boolean;label:string;height?:number}){
 const frame=useRef<HTMLIFrameElement>(null),token=useRef(crypto.randomUUID()),latest=useRef(value);latest.current=value;
 const active=useRef(false);
 const pendingRender=useRef<MutationObserver|null>(null),[renderedSource,setRenderedSource]=useState<string>();
 const showFrameLoading=value.parameters?.showFrameLoading===true;
 const send=()=>frame.current?.contentWindow?.postMessage({type:'system:update',token:token.current,value:latest.current},window.origin==='null'?'*':window.origin);
 const visibility=(visible:boolean)=>frame.current?.contentWindow?.postMessage({type:'system:visibility',token:token.current,visible},window.origin==='null'?'*':window.origin);
 useLayoutEffect(()=>{active.current=true;visibility(true);return()=>{active.current=false;visibility(false);};},[]);
 useEffect(send,[value]);
 const assets=useSystemAssets(css,runtime);
 const compactSample=value.parameters?.sample===true;
 const source=useMemo(()=>{
  if(!assets)return undefined;
  const style=(!full?'html,body,.system-native{background:transparent!important}.system-control{min-height:100vh;padding:4px;justify-content:center}':'')+(compactSample&&!full?'.system-control{padding:0;min-height:40px}.system-control label[for]:not(:has(input)){display:none}.system-control .rt-mt-2{margin-top:0}.system-control .system-stack:has(>input){font-size:0;gap:0}.system-control .system-stack>input{font-size:14px}':'');
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>组件体系样本</title><link rel="stylesheet" href="'+assets.stylesheet+'"><style>'+style.replace(/<\/style/gi,'<\\/style')+'</style></head><body><div id="sample"></div><script>window.__SYSTEM_FRAME_TOKEN__='+JSON.stringify(token.current)+';</script><script src="'+assets.script+'"></script></body></html>';
 },[assets,full,compactSample]);
 useEffect(()=>()=>pendingRender.current?.disconnect(),[source]);
 function frameLoaded(){
  send();visibility(active.current);
  if(!showFrameLoading||!source)return;
  pendingRender.current?.disconnect();
  const sample=frame.current?.contentDocument?.getElementById('sample');
  if(!sample)return;
  // The iframe load event precedes the library's first React commit.
  const finish=()=>{
   if(!sample.childElementCount)return;
   pendingRender.current?.disconnect();
   setRenderedSource(source);
  };
  pendingRender.current=new MutationObserver(finish);
  pendingRender.current.observe(sample,{childList:true});
  finish();
 }
 const loading=showFrameLoading&&(!source||renderedSource!==source);
 return <div className="native-specimen system-frame" data-full={full}>{loading&&<div className="atlas-loading system-frame-loading"><span/>载入组件</div>}<iframe ref={frame} title={label} srcDoc={source} onLoad={frameLoaded} style={{display:'block',border:0,width:'100%',height:full?'min(68vh,760px)':height,minHeight:full?480:height,background:'transparent'}}/></div>;
}

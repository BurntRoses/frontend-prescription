import {memo,forwardRef,useEffect,useImperativeHandle,useMemo,useRef,useState} from 'react';
import {loadEmbeddedWebsite,type EmbeddedWebsite} from '../../data/embedded-website';
import type {WebsitePreset,WebsiteSettings} from '../../data/website-presets';
import {syncWebsitePreview} from '../../data/website-preview';
import {downloadWebsite} from '../../data/downloads';

type Props={preset:WebsitePreset;settings:WebsiteSettings;width:number;height:number;title?:string;className?:string};
export const EmbeddedWebsiteFrame=memo(forwardRef<HTMLIFrameElement,Props>(function EmbeddedWebsiteFrame({preset,settings,width,height,title,className},forwarded){
 const frame=useRef<HTMLIFrameElement>(null),token=useRef(crypto.randomUUID()),currentSettings=useRef(settings);
 const [site,setSite]=useState<EmbeddedWebsite|null>(null),[route,setRoute]=useState('/'),[failure,setFailure]=useState(false);
 currentSettings.current=settings;
 useImperativeHandle(forwarded,()=>frame.current!,[]);
 useEffect(()=>{let cancelled=false;let loaded:EmbeddedWebsite|undefined;setSite(null);setFailure(false);loadEmbeddedWebsite(preset.id).then(value=>{loaded=value;if(cancelled)value.release();else setSite(value)}).catch(()=>{if(!cancelled)setFailure(true)});return()=>{cancelled=true;loaded?.release()}},[preset.id]);
 useEffect(()=>{setRoute((preset.variants.find(value=>value.id===settings.variantId)??preset.variants[0]).route)},[preset,settings.variantId]);
 useEffect(()=>{syncWebsitePreview(frame.current,settings)},[settings]);
 useEffect(()=>{const receive=(event:MessageEvent)=>{if(event.source!==frame.current?.contentWindow||event.data?.token!==token.current)return;if(event.data.type==='prescription:website:navigate'&&site?.hasRoute(event.data.route))setRoute(event.data.route);if(event.data.type==='prescription:website:ready')syncWebsitePreview(frame.current,currentSettings.current);if(event.data.type==='prescription:website:download')void downloadWebsite(currentSettings.current);};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)},[site]);
 const document=useMemo(()=>site?.document(route,token.current),[site,route]);
 return <iframe ref={frame} className={className} title={title??preset.name+'网站预览'} srcDoc={document??'<!doctype html><html lang="zh-CN"><body style="margin:0;background:#fff;font:16px system-ui;display:grid;place-items:center;height:100vh">'+(failure?'预览加载失败':'')+'</body></html>'} style={{width,height,border:0}} onLoad={()=>syncWebsitePreview(frame.current,currentSettings.current)}/>;
}));

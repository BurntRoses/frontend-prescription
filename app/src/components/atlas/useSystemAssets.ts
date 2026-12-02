import {useLayoutEffect,useState} from 'react';

type Assets={stylesheet:string;script:string};
const pool=new Map<string,Map<string,Assets>>();

/** Share styles and preserve iframe URLs across Activity suspension. HTTP uses native script assets. */
function sharedAssets(css:string,runtime:string){
 let styles=pool.get(runtime);
 if(!styles){styles=new Map();pool.set(runtime,styles);}
 let assets=styles.get(css);
 if(!assets){
  assets={
   stylesheet:URL.createObjectURL(new Blob([css],{type:'text/css'})),
   script:import.meta.env.MODE==='portable'?URL.createObjectURL(new Blob([runtime],{type:'text/javascript'})):new URL(runtime,document.baseURI).href,
  };
  styles.set(css,assets);
 }
 return assets;
}
window.addEventListener('pagehide',event=>{
 if(event.persisted)return;
 for(const styles of pool.values())for(const assets of styles.values()){
  URL.revokeObjectURL(assets.stylesheet);
  if(assets.script.startsWith('blob:'))URL.revokeObjectURL(assets.script);
 }
 pool.clear();
});

export function useSystemAssets(css:string,runtime:string){
 const [assets,setAssets]=useState<Assets>();
 useLayoutEffect(()=>{setAssets(sharedAssets(css,runtime));},[css,runtime]);
 return assets;
}

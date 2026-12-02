import {resolveFoundation} from './foundations';
import runtime from './component-runtime.json';
import index from './component-live.json';
import { createAtlasItems } from './atlas-model';
import { palettes, type RecipeV2 } from './catalog';
import type { CSSProperties } from 'react';
export * from './atlas-model';

/** Only implemented exhibits are loaded by the workbench. */
export const atlasItems = createAtlasItems(index, runtime);
const itemsById = new Map(atlasItems.map(item => [item.id, item]));
export const atlasItemFor = (id: string) => itemsById.get(id);

export const sourceTokens:Record<string,{accent:string;soft:string;radius:string;ink?:string}>={antd:{accent:'#1677ff',soft:'#e6f4ff',radius:'6px'},mantine:{accent:'#228be6',soft:'#e7f5ff',radius:'8px'},mui:{accent:'#1976d2',soft:'#e3f2fd',radius:'4px'},shadcn:{accent:'#18181b',soft:'#f4f4f5',radius:'8px'},park:{accent:'#7c3aed',soft:'#f3e8ff',radius:'6px'},baseui:{accent:'#245cff',soft:'#eef2ff',radius:'6px'},ark:{accent:'#0d9488',soft:'#e6f8f5',radius:'6px'},'react-aria':{accent:'#5746e8',soft:'#f0edff',radius:'6px'},headlessui:{accent:'#0891b2',soft:'#e0f7fa',radius:'8px'},magic:{accent:'#202020',soft:'#f4f4f4',radius:'12px'},aceternity:{accent:'#242424',soft:'#f1f1f1',radius:'16px'},radix:{accent:'#6e56cf',soft:'#f1eefe',radius:'6px'}};
export function readableAccent(hex:string){
 const value=hex.replace('#','');const channels=(value.length===3?value.split('').map(x=>x+x):[value.slice(0,2),value.slice(2,4),value.slice(4,6)]).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 const luminance=channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
 return (luminance+.05)/.05 >= 1.05/(luminance+.05)?'#111111':'#ffffff';
}
export function designFor(recipe:RecipeV2){
 const tokens=resolveFoundation(recipe);
 return {foreground:tokens.colors.onAccent,accent:tokens.colors.accent,radius:tokens.shape.radius,font:tokens.font};
}
const originalTokens=new Map<string,CSSProperties>();
export function specimenTokens(source:string,recipe?:RecipeV2,prescription=false):CSSProperties {
 if(!prescription){const cached=originalTokens.get(source);if(cached)return cached;}
 const project=prescription&&recipe;
 const palette=palettes.find(p=>p.id===recipe?.visual.palette)??palettes[0];const t=sourceTokens[source]??{accent:'#262626',soft:'#f0f0f0',radius:'10px'};
 const design=project?designFor(project):null;
 const tokens={'--demo-on-accent':design?.foreground??readableAccent(t.accent),'--demo-accent':design?.accent??t.accent,'--demo-soft':project?palette.colors[1]:t.soft,'--demo-radius':design?design.radius+'px':t.radius,fontFamily:design?.font??'-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'} as CSSProperties;
 if(!prescription)originalTokens.set(source,tokens);
 return tokens;
}

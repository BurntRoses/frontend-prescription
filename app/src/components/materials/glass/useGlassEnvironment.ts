import {useEffect,useState} from 'react';
import type {GlassParameters} from '../../../data/glass-settings';

const queries=['(prefers-reduced-motion: reduce)','(prefers-reduced-transparency: reduce)','(prefers-contrast: more)'];
const read=()=>queries.map(query=>window.matchMedia(query).matches);
export function useGlassEnvironment(parameters:GlassParameters|undefined,reduced:boolean){
 const [preferences,setPreferences]=useState(read);
 useEffect(()=>{const media=queries.map(query=>window.matchMedia(query));const update=()=>setPreferences(previous=>{const next=media.map(query=>query.matches);return next.every((value,index)=>value===previous[index])?previous:next;});media.forEach(query=>query.addEventListener('change',update));update();return()=>media.forEach(query=>query.removeEventListener('change',update));},[]);
 return {reduced:reduced||preferences[0],solid:parameters?.transparency==='solid'||preferences[1]||preferences[2],material:parameters?.material==='clear'?'clear' as const:'regular' as const,adaptive:!parameters?.appearance||parameters.appearance==='auto',appearance:parameters?.appearance==='dark'?'dark' as const:'light' as const,inputMode:String(parameters?.inputMode??'pointer')};
}

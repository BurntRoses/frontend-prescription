import {Suspense,useContext} from 'react';
import {SystemContext} from './SystemEffects';
import {GrainTexture} from './GrainTexture';
import {systemBackdropLayers} from './SystemBackdropLayers';

/** The media slot owns all paint. A shader never defines height or paints outside its slot. */
export function EffectMediaLayers({spatial=true,onlySpatial=false}:{spatial?:boolean;onlySpatial?:boolean}){
 const {spec}=useContext(SystemContext)!;
 const {background,surface,accent}=spec.tokens.colors;
 const grain=spec.effects.find(effect=>effect.id==='grain'&&effect.scopes.includes('background'));
 return <>
  {systemBackdropLayers.map(({id,render:Layer})=>{
   const effect=spec.effects.find(effect=>effect.id===id&&effect.scopes.some(scope=>scope==='background'||scope==='visual'));
   if(!effect||id==='spatial'&&!spatial||onlySpatial&&id!=='spatial'||id==='lightField'&&effect.amount===0)return null;
   const placement=id==='spatial'?'object':effect.scopes.includes('background')?(effect.scopes.includes('visual')?'combined':'background'):'visual';
   return <div className="ds-media-layer" key={id} data-placement={placement}>
    <Suspense fallback={null}><Layer {...effect} material={spec.rules.surface.material} reduced={spec.rules.motion.reduced} colors={{background,surface,accent}} placement={placement}/></Suspense>
   </div>;
  })}
  {!onlySpatial&&grain&&<div className="ds-media-layer" data-placement="texture"><GrainTexture effect={{...grain,enabled:true}}/></div>}
 </>;
}

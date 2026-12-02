import {useContext,type ReactNode} from 'react';
import {motion} from 'motion/react';
import {SystemContext} from './SystemEffects';
import type {PageOrganization} from '../../data/design-brief';

import {EffectMediaLayers} from './EffectMedia';
/** The same slots remain mounted while their spatial relationships change. */
export function OrganizationLayout({visual,main,aside,visualKind='landscape',className=''}:{visual:ReactNode;main:ReactNode;aside:ReactNode;visualKind?:'landscape'|'object'|'space';className?:string}){
 const {spec}=useContext(SystemContext)!;
 const spatial=spec.effects.some(effect=>effect.id==='spatial');
 const transition={duration:spec.rules.motion.reduced?0:.38,ease:[.16,1,.3,1] as const};
 return <div className={'ds-organization-layout '+className} data-organization={spec.rules.layout.organization} data-visual-kind={spatial?'space':visualKind}>
  <motion.div layout="position" initial={false} transition={transition} className="ds-organization-visual">{visual}<EffectMediaLayers/></motion.div>
  <motion.div layout="position" initial={false} transition={transition} className="ds-organization-main">{main}</motion.div>
  <motion.div layout="position" initial={false} transition={transition} className="ds-organization-aside">{aside}</motion.div>
 </div>;
}

const diagrams:Record<PageOrganization,number[][]>={
 work:[[0,0,140,6],[0,14,84,28],[0,48,84,28],[92,14,48,62]],
 balanced:[[0,0,140,6],[0,14,140,24],[0,44,66,32],[74,44,66,32]],
 reading:[[20,0,100,6],[20,14,100,16],[20,36,100,24],[20,66,100,10]],
 editorial:[[0,0,140,6],[0,14,84,62],[92,14,48,36],[92,56,48,20]],
};
/** Identical content marks make the option diagrams directly comparable. */
export function OrganizationDiagram({organization}:{organization:PageOrganization}){
 return <svg className="brief-organization-sample" viewBox="0 0 140 76" aria-hidden="true">{diagrams[organization].map(([x,y,width,height],index)=><g key={index}>
  <rect x={x} y={y} width={width} height={height} rx="2" className={'brief-organization-block block-'+index}/>
  {index===2&&[0,1,2].map(line=><rect key={line} x={x+6} y={y+5+line*5} width={Math.max(12,width-12-line*6)} height="2" fill="currentColor" opacity=".35"/>)}
  {index===3&&<><rect x={x+6} y={y+4} width={Math.min(24,width-12)} height="3" fill="currentColor" opacity=".4"/><rect x={x+6} y={y+10} width={Math.min(16,width-12)} height="3" fill="currentColor" opacity=".2"/></>}
 </g>)}</svg>;
}

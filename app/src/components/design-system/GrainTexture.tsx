import {useId,type CSSProperties} from 'react';
import type {EffectConfig} from '../../data/design-system';
/** Texture stays behind content; its scale is independent of component dimensions. */
export function GrainTexture({effect}:{effect:EffectConfig}){
 const id='ds-grain-'+useId().replace(/:/g,'');
 const fiber=effect.variant==='fiber',coarse=effect.variant==='coarse',frequency=(coarse?.22:fiber?.46:.78)*(1.5-(effect.scale??50)/100);
 return <span className="ds-grain-layer" style={{opacity:(effect.amount??40)/250} as CSSProperties} aria-hidden="true"><svg width="100%" height="100%"><defs><filter id={id} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={fiber?`${frequency*.08} ${frequency}`:frequency} numOctaves={fiber?3:2} stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="100%" height="100%" filter={`url(#${id})`}/></svg></span>;
}

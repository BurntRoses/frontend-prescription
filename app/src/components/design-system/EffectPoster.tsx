import {Suspense} from 'react';
import {revealSettings, type EffectColors} from '../../data/effect-runtime';
import type {EffectConfig, EffectId} from '../../data/effect-types';
import {GrainTexture} from './GrainTexture';
import {systemBackdropLayers} from './SystemBackdropLayers';

type PosterProps = {id: EffectId; config: EffectConfig; colors: EffectColors};

/** Render the candidate recipe at rest. Only the full-size preview accepts input or plays. */
export function EffectPoster({id, config, colors}: PosterProps) {
  if (id === 'grain') {
    return <div className="effect-poster effect-grain-poster" aria-hidden="true">
      <GrainTexture effect={config}/>
    </div>;
  }
  if (id === 'reveal') {
    const {from} = revealSettings(config);
    return <div className="effect-poster effect-motion-poster" aria-hidden="true" style={{color: colors.accent, background: colors.background}}>
      <svg viewBox="0 0 116 58" fill="none">
        {[.15, .55, 1].map((progress, index) => {
          const center = 19 + 39 * index;
          const y = 19 + from.y * (1 - progress);
          const scale = from.scale + (1 - from.scale) * progress;
          return <g key={index}>
            <rect x={center - 13} y="19" width="26" height="18" rx="4" stroke="currentColor" opacity=".3" strokeDasharray="2.5 2.5"/>
            <g transform={`translate(${center} ${y + 9}) scale(${scale})`} opacity={progress}>
              <rect x="-13" y="-9" width="26" height="18" rx="4" fill="currentColor"/>
              <path d="M-8 -2h13m-13 5h8" stroke={colors.surface} strokeWidth="1.6" strokeLinecap="round"/>
            </g>
          </g>;
        })}
      </svg>
    </div>;
  }
  const Layer = systemBackdropLayers.find(layer => layer.id === id)?.render;
  if (!Layer) return null;
  return <div className="effect-poster effect-render-poster" data-effect={id} aria-hidden="true" inert style={{background: colors.background}}>
    <Suspense fallback={null}>
      <Layer {...config} amount={config.amount ?? 40} material="matte" colors={colors} reduced neutral={false}/>
    </Suspense>
  </div>;
}

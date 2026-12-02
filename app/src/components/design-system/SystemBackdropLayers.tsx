import { lazy, type ComponentType } from 'react';
import type {EffectConfig} from '../../data/effect-types';
import type { EffectId } from '../../data/design-system';

export type SystemBackdropProps = Pick<EffectConfig,'roughness'|'ior'|'environment'> & {
  amount: number;
  variant?:string;shape?:'ring'|'knot'|'pebble';speed?:number;scale?:number;
  reduced: boolean;
  neutral?: boolean;
  placement?:'background'|'visual'|'combined'|'object';
  material: string;
  colors: { background: string; surface: string; accent: string };
};
export const systemBackdropModules = {
  lightField: './LightFieldLayer',
  spatial: './SpatialLayer',
} as const;
export const systemBackdropLayers: readonly {
  id: EffectId;
  render: ComponentType<SystemBackdropProps>;
}[] = [
  { id: 'lightField', render: lazy(() => import('./LightFieldLayer')) },
  { id: 'spatial', render: lazy(() => import('./SpatialLayer')) },
];

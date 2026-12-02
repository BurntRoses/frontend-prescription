import { inputFrameworks } from './input';
import { specialInputFrameworks } from './special-input';
import { actionFrameworks } from './actions';
import { overlayFrameworks } from './overlays';
import { collectionFrameworks } from './collections';
import { contentFrameworks } from './content';
import { effectFrameworks } from './effects';
import { systemFrameworks } from './system';
import { mediaFrameworks } from './media';
import { extendedFrameworks } from './extended';
export * from './model';
export { sharedContracts, contractsById } from './contracts';

/** Each task is described once. Libraries supply alternatives to the same task. */
export const resourceFrameworks = [
  ...contentFrameworks,
  ...inputFrameworks,
  ...specialInputFrameworks,
  ...actionFrameworks,
  ...overlayFrameworks,
  ...collectionFrameworks,
  ...effectFrameworks,
  ...systemFrameworks,
  ...mediaFrameworks,
  ...extendedFrameworks,
];
export const frameworksById = new Map(resourceFrameworks.map((framework) => [framework.id, framework]));

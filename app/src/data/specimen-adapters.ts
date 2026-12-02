import type { AtlasItem } from './atlas-model';
import runtime from './component-runtime.json';
import support from './specimen-adapters.config.json';

export type AdapterId = 'upstream'|'registry'|'fluid'|'mantine'|'ant'|'material'|'optical'|'glass'|'spatial'|'collection'|'scroll'|'icons'|'themes'|'daisy';
export type SpecimenAdapter = { id: AdapterId; signature: string; kind: 'upstream-source'|'native-library' };
export const sourceRuns = new Set(support.sourceRuns);
const exact = support.exact as Record<string, Omit<SpecimenAdapter, 'signature'>>;
const native = support.native as Record<string, AdapterId>;

/** Catalogue generation and rendering share the same explicit capability map. */
export function specimenAdapter(item: AtlasItem): SpecimenAdapter | null {
 if (exact[item.id]) return { ...exact[item.id], signature: item.id };
 if (sourceRuns.has(item.id)) return { id: 'upstream', signature: item.id, kind: 'upstream-source' };
 if ((runtime as Record<string, string[]>)[item.source]?.includes(item.name)) {
  return { id: native[item.source], signature: item.source + ':' + item.name, kind: item.source === 'shadcn' ? 'upstream-source' : 'native-library' };
 }
 if (support.icons.includes(item.source) && item.family === 'icons') return { id: 'icons', signature: item.source, kind: 'native-library' };
 return null;
}

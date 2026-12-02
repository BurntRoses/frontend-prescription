import index from './component-index.json';
import runtime from './component-runtime.json';
import audit from './source-audit.json';
import { createAtlasItems, type AtlasItem } from './atlas-model';
import { resourceEntries } from './registry';

/** Full research/source index. Loaded by source export, outside the live catalogue. */
export const sourceAtlasItems = createAtlasItems(index, runtime);
const bySource = new Map<string, AtlasItem[]>();
for (const item of sourceAtlasItems) {
 const group = bySource.get(item.source);
 if (group) group.push(item);
 else bySource.set(item.source, [item]);
}
export const atlasSources = resourceEntries
 .filter(source => bySource.has(source.id))
 .map(source => ({ ...source, items: bySource.get(source.id)!, audit: audit.find(entry => entry.id === source.id) }));

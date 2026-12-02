import type {RecipeV2} from './catalog';
import {directorySources, type SourceFile} from './source-directory';

// Local reader and archive keys stay in the workbench.
const links = (files: SourceFile[]) => files.map(({label, url}) => ({label, url}));

export function toggleReferenceSource(recipe: RecipeV2, id: string): RecipeV2 {
  const ids = recipe.referenceIds ?? recipe.sources;
  return {...recipe, referenceIds: ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]};
}

export function selectedReferenceSources(recipe: RecipeV2) {
  const ids = recipe.referenceIds ?? recipe.sources;
  return directorySources.filter(source => ids.includes(source.id)).map(source => ({
    id: source.id, name: source.name, repository: source.repository, license: source.license,
    use: source.description, licenses: links(source.licenses), revisions: links(source.revisions),
  }));
}
export function referencesMarkdown(sources: ReturnType<typeof selectedReferenceSources>) {
  if (!sources.length) return '';
  const rows = sources.map(source => {
    const provenance = [`[项目来源](${source.repository})`];
    if (source.licenses[0]) provenance.push(`[许可](${source.licenses[0].url})`);
    if (source.revisions[0]) provenance.push(`[收录版本](${source.revisions[0].url})`);
    return `- ${source.name}（${source.license}）。${source.use} ${provenance.join(' · ')}`;
  });
  return ['## 可选参考', '', ...rows].join('\n');
}

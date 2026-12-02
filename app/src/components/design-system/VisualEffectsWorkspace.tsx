import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import type { RecipeV2 } from '../../data/catalog';
import { migrateDesignLanguage, setDesignValue } from '../../data/design-system';
import { previewEffectVariant, type EffectCandidate } from '../../data/effect-presets';
import { effectPreview, type EffectScene } from '../../data/effect-preview';
import type { EffectId } from '../../data/effect-types';
import { resolveFoundation } from '../../data/foundations';
import type { StudioRoute } from '../../data/studio';
import { effectCategories, effectDirectory, findEffects, type EffectCategory, type EffectEntry } from '../../data/visual-effects-directory';
import { applyVisualPreset } from '../../data/visual-presets';
import { useComponentWorkspace } from '../atlas/ComponentWorkspaceContext';
import { CatalogStatus, catalogStatusText } from '../atlas/CatalogStatus';
import { usePreviewValue } from '../preview/PreviewState';
import { IconButton, SwitchControl } from '../studio/ControlPrimitives';
import { SegmentedControl } from '../studio/SegmentedControl';
import { StudioSearch } from '../studio/StudioSearch';
import { visualPresetThumbnail } from '../studio/VisualPresetLibrary';
import { EffectPoster } from './EffectPoster';
import { EffectsComposer } from './EffectsComposer';
import '../../styles/visual-effects-workspace.css';

type Props = {
  route: StudioRoute;
  recipe: RecipeV2;
  restoreVersion: number;
  setRecipe: Dispatch<SetStateAction<RecipeV2>>;
  onPreviewModeChange: (mode: 'standard' | 'source') => void;
};
const compactDirectory = '(max-width: 880px), (max-height: 800px)';
const shortDirectory = '(max-height: 620px)';
function observeDirectorySize(onResize: () => void) {
  const queries = [compactDirectory, shortDirectory].map(query => window.matchMedia(query));
  for (const media of queries) media.addEventListener('change', onResize);
  return () => {for (const media of queries) media.removeEventListener('change', onResize);};
}
function directoryPageSize() {
  if (window.matchMedia(shortDirectory).matches) return 2;
  return window.matchMedia(compactDirectory).matches ? 4 : 6;
}

export function VisualEffectsWorkspace(props: Props) {
  const target = props.route.mode === 'resources' ? props.route.tab : '';
  return <EffectDirectory key={target} {...props} target={target}/>;
}

function EffectDirectory({target, recipe, restoreVersion, setRecipe, onPreviewModeChange}: Props & {target: string}) {
  const workspace = useComponentWorkspace();
  const linked = effectDirectory.find(entry => entry.id === target);
  const [category, setCategory] = useState<EffectCategory>(() => linked?.category ?? effectCategories.find(item => item.id === target)?.id ?? 'all');
  const [query, setQuery] = useState('');
  const pageSize = useSyncExternalStore(observeDirectorySize, directoryPageSize, () => 6);
  const [selectedId, setSelectedId] = useState<string | null>(linked?.id ?? null);
  const entries = useMemo(() => findEffects(category, query), [category, query]);
  // The selection anchors its page when the window changes size or the inspector changes variant.
  const page = Math.max(0, Math.floor(entries.findIndex(entry => entry.id === selectedId) / pageSize));
  const shown = entries.slice(page * pageSize, (page + 1) * pageSize);
  const selected = effectDirectory.find(entry => entry.id === selectedId);
  const effects = useMemo(() => migrateDesignLanguage(recipe).effects!, [recipe]);
  const colors = useMemo(() => resolveFoundation(recipe).colors, [recipe]);
  const [candidate, setCandidate] = usePreviewValue<EffectCandidate | null>('system.effectCandidate', null);
  const [editor, setEditor] = usePreviewValue<EffectId>('system.effectEditor', 'grain');
  const [, setScene] = usePreviewValue<EffectScene>('system.effectScene', 'reading');
  const [, setView] = usePreviewValue('system.effectView', 'comparison');
  const [, setReplay] = usePreviewValue('system.effectReplay', 0);
  const totalPages = Math.ceil(entries.length / pageSize);
  const sourcePreset = selected?.kind === 'source' ? selected.preset : null;
  function isApplied(entry: EffectEntry) {
    if (entry.kind === 'source') {
      return !!recipe.components?.some(item => item.id === entry.preset.componentId && item.variant === entry.preset.variant);
    }
    return !!effects[entry.family]?.enabled && effects[entry.family]?.variant === entry.variant;
  }
  const sourceSelected = selected?.kind === 'source' && isApplied(selected);

  function open(entry: EffectEntry | undefined, trigger?: HTMLButtonElement) {
    setSelectedId(entry?.id ?? null);
    setCandidate(entry?.kind === 'standard' && !trigger && (!effects[entry.family]?.enabled || effects[entry.family]?.variant !== entry.variant)
      ? {family: entry.family, variant: entry.variant} : null);
    if (!entry) {
      workspace.exit();
      onPreviewModeChange('source');
      return;
    }
    onPreviewModeChange(entry.kind);
    if (entry.kind === 'source') {
      const {preset} = entry;
      const matches = (component: NonNullable<RecipeV2['components']>[number]) => component.id === preset.componentId && component.variant === preset.variant;
      const saved = recipe.components?.find(matches);
      const choice = saved?.parameters ? {...preset, parameters: saved.parameters} : preset;
      if (trigger && !saved) setRecipe(current => applyVisualPreset(current, choice));
      workspace.inspect(choice.componentId, false, choice.variant, choice.parameters);
    } else {
      workspace.exit();
      setScene(effectPreview[entry.family].scene);
      setEditor(entry.family);
      setView('comparison');
      if (trigger) {
        const {family, variant} = entry;
        setRecipe(current => {
          const previous = migrateDesignLanguage(current).effects![family]!;
          if (previous.enabled && previous.variant === variant) return current;
          return setDesignValue(current, `designLanguage.effects.${family}`, {...previewEffectVariant(family, previous, variant), enabled: true});
        });
        if (family === 'reveal') setReplay(value => value + 1);
      }
    }
    if (trigger) workspace.showPreviewPane?.(trigger);
  }

  function browse(nextCategory: EffectCategory, nextQuery: string, nextPage: number) {
    const next = findEffects(nextCategory, nextQuery).slice(nextPage * pageSize, (nextPage + 1) * pageSize);
    setCategory(nextCategory);
    setQuery(nextQuery);
    if (next.some(entry => entry.id === selectedId)) return;
    open(next[0]);
  }

  const lastRestore = useRef<number | null>(null);
  const syncSelection = useEffectEvent((initial: boolean) => {
    if (initial) {
      open(linked ?? shown.find(isApplied) ?? shown[0]);
      return;
    }
    // A restore can change the active variant without changing the user's search.
    const restoredVariant = selected && entries.find(entry => isApplied(entry) && (
      selected.kind === 'standard' && entry.kind === 'standard' ? selected.family === entry.family
      : selected.kind === 'source' && entry.kind === 'source' && selected.preset.componentId === entry.preset.componentId
    ));
    open(restoredVariant ?? selected ?? shown[0]);
  });
  useEffect(() => {
    if (lastRestore.current === restoreVersion) return;
    syncSelection(lastRestore.current === null);
    lastRestore.current = restoreVersion;
  }, [restoreVersion]);

  function follow(entry: EffectEntry) {
    if (entry.id === selectedId) return;
    // A parameter change in the live preview can select another variation outside this page.
    const currentFilter = entries.some(item => item.id === entry.id);
    if (!currentFilter) {setCategory(entry.category); setQuery('');}
    setSelectedId(entry.id);
  }
  const followInspector = useEffectEvent(() => {
    if (selected?.kind !== 'source') return;
    const match = effectDirectory.find(entry => entry.kind === 'source' && entry.preset.componentId === workspace.activeId && entry.preset.variant === workspace.variant);
    if (match) follow(match);
  });
  const followStandard = useEffectEvent(() => {
    if (selected?.kind !== 'standard' || candidate?.family === editor || editor === 'liquidGlass') return;
    const match = effectDirectory.find(entry => entry.kind === 'standard' && entry.family === editor && entry.variant === effects[editor]?.variant);
    if (match) follow(match);
  });
  useEffect(() => {followInspector();}, [workspace.activeId, workspace.variant]);
  const standardVariant = effects[editor]?.variant;
  useEffect(() => {followStandard();}, [editor, standardVariant]);

  return <div className="visual-effects-workspace">
    <SegmentedControl className="effect-use-filters" label="按效果用途筛选" value={category} options={effectCategories} onChange={id => browse(id, query, 0)}/>
    <div className="effect-directory-controls">
      <StudioSearch label="搜索视觉效果" placeholder={`搜索 ${entries.length} 款效果`} value={query} onChange={value => browse(category, value, 0)}/>
      <span className={totalPages > 1 ? 'effect-count-sr' : 'effect-count'} role="status">{entries.length} 款效果</span>
      {totalPages > 1 && <nav className="effect-directory-pager" aria-label="效果目录分页">
        <IconButton label="上一页效果" disabled={page === 0} onClick={() => browse(category, query, page - 1)}><CaretLeft size={15}/></IconButton>
        <span aria-live="polite" aria-label={`第 ${page + 1} 页，共 ${totalPages} 页`}>{page + 1} / {totalPages}</span>
        <IconButton label="下一页效果" disabled={page + 1 >= totalPages} onClick={() => browse(category, query, page + 1)}><CaretRight size={15}/></IconButton>
      </nav>}
    </div>
    {entries.length > 0 ? <div className="effect-directory-grid" role="group" aria-label="视觉效果选项">
      {shown.map(entry => {
        const inPrescription = isApplied(entry);
        const active = selectedId === entry.id;
        const state = catalogStatusText(inPrescription, active);
        return <div className="effect-directory-slot" data-group={entry.group} key={entry.id}>
          <button type="button" className="effect-directory-choice visual-preset-tile catalog-state-card" data-preset-id={entry.id} data-included={inPrescription} data-previewing={active} aria-label={entry.name}
            title={`${entry.name} · ${entry.source}　${entry.detail}`} aria-description={[entry.use, entry.source, entry.detail, state].filter(Boolean).join('，')} aria-pressed={inPrescription} aria-current={active ? 'true' : undefined}
            onClick={event => open(entry, event.currentTarget)}>
            {entry.kind === 'source'
              ? <img className="visual-preset-image" src={visualPresetThumbnail(entry.preset)} alt="" draggable={false} decoding="async"/>
              : <span className="effect-directory-reserved" aria-hidden="true"/>}
            <span className="effect-choice-caption"><strong>{entry.name}</strong><CatalogStatus included={inPrescription} previewing={active} showArrow={false}/></span>
            <small>{entry.use}</small>
          </button>
          {entry.kind === 'standard' && <div className="effect-directory-render" aria-hidden="true" inert>
            <EffectPoster id={entry.family} config={previewEffectVariant(entry.family, effects[entry.family]!, entry.variant)} colors={colors}/>
          </div>}
        </div>;
      })}
    </div> : <p className="effect-directory-empty" role="status">没有匹配的效果</p>}
    {sourcePreset && <div className="effect-source-inclusion">
      <strong>{sourcePreset.name}</strong>
      <SwitchControl label="用于页面" aria-label={'启用'+sourcePreset.name} checked={!!sourceSelected} onChange={enabled => setRecipe(current => enabled
        ? applyVisualPreset(current, sourcePreset)
        : {...current, components: current.components?.filter(item => item.id !== sourcePreset.componentId || item.variant !== sourcePreset.variant)})}/>
    </div>}
    {selected?.kind === 'standard' && <EffectsComposer recipe={recipe} setRecipe={setRecipe}/>}
  </div>;
}

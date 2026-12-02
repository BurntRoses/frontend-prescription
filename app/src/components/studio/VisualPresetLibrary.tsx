import {CatalogStatus, catalogStatusText} from '../atlas/CatalogStatus';
import type {Dispatch, SetStateAction} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {applyVisualPreset, visualPresetSections, type VisualPreset, type VisualPresetSection} from '../../data/visual-presets';
import {useComponentWorkspace} from '../atlas/ComponentWorkspaceContext';
import '../../styles/visual-presets.css';

const thumbnails = import.meta.glob('../../assets/visual-presets/*.jpg', {
  query: '?url', import: 'default', eager: true,
}) as Record<string, string>;

export function visualPresetThumbnail(preset: VisualPreset) {
  return thumbnails[`../../assets/visual-presets/${preset.id}.jpg`];
}

type LibraryProps = {
  recipe: RecipeV2;
  appliedRecipe: RecipeV2;
  setRecipe: Dispatch<SetStateAction<RecipeV2>>;
  onInspect: (preset: VisualPreset) => void;
  section?: VisualPresetSection;
  entries: VisualPreset[];
};

export function VisualPresetLibrary({recipe, appliedRecipe, setRecipe, onInspect, section, entries}: LibraryProps) {
  const workspace = useComponentWorkspace();

  function familySamples(presets: VisualPreset[]) {
    const groups = new Set(presets.map(preset => preset.group));
    return Array.from(groups, group => {
      const variants = presets.filter(preset => preset.group === group);
      const family = variants[0];
      const saved = recipe.components?.find(component => component.id === family.componentId);
      const applied = appliedRecipe.components?.find(component => component.id === family.componentId);
      return <section key={group} className="visual-effect-family" aria-label={family.groupLabel} data-effect-family={group}>
        <h3>{family.groupLabel}</h3>
        <div className="effect-variant-strip" role="group" aria-label={family.groupLabel+'样式'}>
          {variants.map(preset => {
            const selected = saved?.variant === preset.variant;
            const inPrescription = applied?.variant === preset.variant;
            const previewed = workspace.activeId === preset.componentId && workspace.variant === preset.variant;
            return <button type="button" className="visual-preset-tile catalog-state-card" data-included={inPrescription} data-previewing={previewed} key={preset.id} data-preset-id={preset.id}
              aria-label={preset.name} aria-pressed={inPrescription} aria-current={previewed ? 'true' : undefined}
              aria-description={catalogStatusText(inPrescription,previewed)}
              title={preset.source.originalName} onClick={event => {
                // Reopening a selected variation keeps the parameters adjusted in its inspector.
                const previous = selected ? saved : inPrescription ? applied : undefined;
                const choice = previous?.parameters ? {...preset, parameters: previous.parameters} : preset;
                if (!selected) setRecipe(current => applyVisualPreset(current, choice));
                onInspect(choice);
                workspace.showPreviewPane?.(event.currentTarget);
              }}>
              <img className="visual-preset-image" src={visualPresetThumbnail(preset)}
                loading="lazy" decoding="async" alt="" draggable={false}/>
              <span className="visual-preset-name"><span>{preset.name}</span>
                <CatalogStatus included={inPrescription} previewing={previewed} showArrow={false}/>
              </span>
            </button>;
          })}
        </div>
      </section>;
    });
  }

  if (section) return <div className="visual-preset-library">{familySamples(entries)}</div>;
  return <div className="visual-preset-library">{visualPresetSections.map(category => {
    const options = entries.filter(preset => preset.section === category.id);
    return options.length > 0 && <section className="visual-preset-group" key={category.id} aria-label={category.label}>
      <h2>{category.label}</h2>{familySamples(options)}
    </section>;
  })}</div>;
}

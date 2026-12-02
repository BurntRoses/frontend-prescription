import {useEffect, useId, type Dispatch, type SetStateAction} from 'react';
import {ArrowCounterClockwise, CaretDown, Check, Minus} from '@phosphor-icons/react';
import * as Checkbox from '@radix-ui/react-checkbox';
import type {RecipeV2} from '../../data/catalog';
import {directionFor, type DesignBrief} from '../../data/design-brief';
import {setDesignValue} from '../../data/design-system';
import {foundationPasses, foundationPassIds, normalizeFoundationPasses} from '../../data/foundation-process';
import {usePreviewValue} from '../preview/PreviewState';
import {IconButton} from '../studio/ControlPrimitives';

export function FoundationCheck({recipe, setRecipe}: {recipe: RecipeV2; setRecipe: Dispatch<SetStateAction<RecipeV2>>}) {
  const direction = directionFor(recipe).id;
  const [inspected, setInspected] = usePreviewValue<DesignBrief['emphasis'] | null>('system.inspectFoundations', null);
  const [, setReplay] = usePreviewValue('system.foundationReplay', 0);
  const panelId = useId();
  const open = inspected === direction;
  const selected = normalizeFoundationPasses(recipe.designBrief?.foundationRules);
  const all = selected.length === foundationPasses.length;

  // Returning to a direction starts with its finished page. The chosen checks stay in the prescription.
  useEffect(() => () => setInspected(previous => previous === direction ? null : previous), [direction, setInspected]);

  return <section className="brief-section brief-foundation-choices">
    <button className="foundation-check-trigger" type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setInspected(open ? null : direction)}>
      <strong>基础校对</strong><CaretDown size={16} aria-hidden="true"/>
    </button>
    <div hidden={!open} id={panelId} className="foundation-check-panel">
      <div className="foundation-check-actions">
        <Checkbox.Root className="foundation-select-all" aria-label="全选预览对照项"
          checked={all || (selected.length ? 'indeterminate' : false)}
          onCheckedChange={() => setRecipe(current => setDesignValue(current, 'designBrief.foundationRules', all ? [] : foundationPassIds))}>
          <span className="foundation-check-mark" aria-hidden="true"><Checkbox.Indicator>{all ? <Check size={13} weight="bold"/> : <Minus size={13}/>}</Checkbox.Indicator></span>
          全选
        </Checkbox.Root>
        <IconButton label="重播预览对照" disabled={!selected.length} onClick={() => setReplay(value => value + 1)}><ArrowCounterClockwise size={16}/></IconButton>
      </div>
      <div className="brief-foundation-choice-grid">
        {foundationPasses.map(pass => <Checkbox.Root key={pass.id} className="brief-foundation-choice" checked={selected.includes(pass.id)}
          onCheckedChange={checked => setRecipe(current => {
            const previous = normalizeFoundationPasses(current.designBrief?.foundationRules);
            const next = foundationPassIds.filter(id => id === pass.id ? checked === true : previous.includes(id));
            return setDesignValue(current, 'designBrief.foundationRules', next);
          })}>
          {pass.label}
          <span className="foundation-check-mark" aria-hidden="true"><Checkbox.Indicator><Check size={13} weight="bold"/></Checkbox.Indicator></span>
        </Checkbox.Root>)}
      </div>
    </div>
  </section>;
}

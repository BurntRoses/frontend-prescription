import type {SpecimenProps} from '../types';
import {useStoredDraft} from '../../../hooks/useStoredDraft';
import {scrollVariants, resolveScrollVariant, type ScrollParameters} from '../../../data/scroll-presets';
import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {ScrollControls} from './ScrollControls';
import ScrollSpecimen from '../ScrollSpecimen';
import css from '../../../styles/scroll-lab.css?inline';

type Draft = {variant: string; settings: Record<string, ScrollParameters>};
export default function ScrollPlayground({variant = 'reveal', parameters = {}, reduced = false}: SpecimenProps) {
  const initial = resolveScrollVariant(variant);
  const [draft, setDraft] = useStoredDraft<Draft>('localStorage', 'prescription-scroll-v1:' + initial + ':' + JSON.stringify(parameters), {variant: initial, settings: {[initial]: parameters}});
  const selected = resolveScrollVariant(draft.variant), current = draft.settings[selected] ?? {};
  return <div className="scroll-playground"><style>{css}</style><main><ScrollSpecimen name="Scroll Animation" variant={selected} parameters={current} reduced={reduced}/></main>
    <aside><h1>滚动叙事</h1><ChoiceGroup label="滚动方式" value={selected} options={scrollVariants} onChange={value => setDraft(draft => ({...draft, variant: value}))}/>
      <ScrollControls variant={selected} parameters={current} onChange={parameters => setDraft(draft => ({...draft, settings: {...draft.settings, [selected]: parameters}}))}/>
    </aside>
  </div>;
}

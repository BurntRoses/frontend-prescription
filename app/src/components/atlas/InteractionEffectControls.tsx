import { Slider } from '../upstream/shadcn/ui/slider';
import { interactionKnobs, interactionValues } from './upstream/interaction-settings';

type Parameters = Record<string, string | number | boolean>;
export function InteractionEffectControls({name, parameters, onChange}: {name: string; parameters: Parameters; onChange: (settings: Parameters) => void}) {
  const values = interactionValues(name, parameters);
  return <div className="material-parameters">{interactionKnobs[name]?.map(({key, label, min, max, step, unit}) =>
    <div className="material-parameter" key={key}>
      <span>{label}</span>
      <div className="upstream-shadcn upstream-component material-slider"><Slider aria-label={label} min={min} max={max} step={step}
        value={[values[key]]} onValueChange={([value]) => onChange({...parameters, [key]: value})}/></div>
      <output>{values[key]}{unit ? ` ${unit}` : ''}</output>
    </div>)}</div>;
}

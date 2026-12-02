import {Disclosure} from '../../studio/Disclosure';
import {IconButton} from '../../studio/ControlPrimitives';
import {Pause, Play, RotateCcw} from 'lucide-react';
import {ChoiceGroup} from '../../studio/ChoiceGroup';
import {Slider} from '../../upstream/shadcn/ui/slider';
import {resolveScrollParameters, resolveScrollVariant, type ScrollParameters} from '../../../data/scroll-presets';

export function ScrollControls({variant, parameters, onChange}: {variant: string; parameters: ScrollParameters; onChange: (parameters: ScrollParameters) => void}) {
  const settings = resolveScrollParameters(parameters), selected = resolveScrollVariant(variant);
  const update = (key: string, value: string | number | boolean) => onChange({...parameters, [key]: value});
  const range = (label: string, key: 'intensity' | 'speed', min: number, max: number, step: number) => <div className="material-parameter">
    <span>{label}</span><div className="upstream-shadcn upstream-component material-slider"><Slider aria-label={label} min={min} max={max} step={step} value={[settings[key]]} onValueChange={value => update(key, value[0])}/></div><output>{settings[key].toLocaleString('zh-CN', {maximumFractionDigits: 1})}</output></div>;
  return <div className="material-parameters scroll-controls">
    <div className="material-parameter"><span>配色</span><ChoiceGroup label="展页配色" value={settings.appearance} options={[{id: 'paper', label: '纸白'}, {id: 'ink', label: '墨黑'}]} onChange={value => update('appearance', value)}/></div>
    <div className="material-parameter"><span>篇幅</span><ChoiceGroup label="展页篇幅" value={String(parameters.length ?? 'standard')} options={[{id: 'compact', label: '紧凑'}, {id: 'standard', label: '标准'}, {id: 'extended', label: '舒展'}]} onChange={value => update('length', value)}/></div>
    <Disclosure className="material-details" title="细节">
      {(selected === 'reveal' || selected === 'parallax') && range('幅度', 'intensity', 0, 2, .1)}
      {selected === 'velocity' && range('流速', 'speed', 1, 20, 1)}
      {selected === 'reading' && <label className="scroll-text-edit">正文<textarea aria-label="阅读正文" maxLength={400} value={settings.text} onChange={event => update('text', event.target.value)}/></label>}
      <button type="button" className="material-defaults" onClick={() => onChange({})}><RotateCcw size={15}/>还原滚动参数</button>
    </Disclosure>
    {selected === 'velocity' && <div className="material-playback"><IconButton label={settings.running ? '暂停排印' : '播放排印'} aria-pressed={settings.running} onClick={() => update('running', !settings.running)}>{settings.running ? <Pause size={16}/> : <Play size={16}/>}</IconButton></div>}
  </div>;
}

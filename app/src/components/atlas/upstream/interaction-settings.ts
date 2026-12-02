type Knob = {key: string; label: string; min: number; max: number; step: number; initial: number; unit?: string};
export const interactionKnobs: Record<string, Knob[]> = {
  'Blur Fade': [
    {key: 'duration', label: '入场时长', min: .15, max: 1.5, step: .05, initial: .7, unit: 's'},
    {key: 'blur', label: '起始模糊', min: 0, max: 16, step: 1, initial: 8, unit: 'px'},
  ],
  'Number Ticker': [
    {key: 'decimalPlaces', label: '小数位数', min: 0, max: 2, step: 1, initial: 2},
    {key: 'delay', label: '开始延迟', min: 0, max: 1, step: .05, initial: 0, unit: 's'},
  ],
  Magnetic: [
    {key: 'intensity', label: '吸附强度', min: 0, max: 1, step: .05, initial: .6},
    {key: 'range', label: '感应半径', min: 50, max: 200, step: 5, initial: 140, unit: 'px'},
  ],
};
export function interactionValues(name: string, parameters: Record<string, unknown> = {}): Record<string, number> {
  return Object.fromEntries((interactionKnobs[name] ?? []).map(({key, min, max, step, initial}) => {
    const value = Number(parameters[key] ?? initial);
    const clamped = Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : initial;
    return [key, Number((min + Math.round((clamped - min) / step) * step).toFixed(3))];
  }));
}

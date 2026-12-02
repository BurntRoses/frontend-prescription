import {useRef} from 'react';
import type {SpecimenProps} from './types';
import {useReducedPreference} from './useReducedPreference';
import {resolveScrollParameters, resolveScrollVariant} from '../../data/scroll-presets';
import {ScrollStage} from './scroll/ScrollStage';
import css from '../../styles/scroll-lab.css?inline';

export default function ScrollSpecimen({reduced = false, variant = 'reveal', parameters = {}}: SpecimenProps) {
  const systemReduced = useReducedPreference();
  const positions = useRef(new Map<string, number>());
  const selected = resolveScrollVariant(variant);
  return <div className="scroll-lab" style={parameters.thumbnail?{height:360}:undefined} data-variant={selected} data-appearance={resolveScrollParameters(parameters).appearance}>
    <style>{css}</style>
    <ScrollStage key={selected} variant={selected} parameters={parameters} reduced={reduced || systemReduced} positions={positions.current}/>
  </div>;
}

import {useState} from 'react';
import {BookmarkSimple, ArrowCounterClockwise} from '@phosphor-icons/react';
import {NumberTicker} from './upstream/NumberTicker';
import {BlurFade} from './upstream/BlurFade';
import {RippleButton} from './upstream/RippleButton';
import {ShimmerButton} from './upstream/ShimmerButton';
import {InteractiveHoverButton} from './upstream/InteractiveHoverButton';
import {Magnetic} from './upstream/Magnetic';
import {interactionValues} from './upstream/interaction-settings';
import type {SpecimenProps} from './types';
import './interaction-effects.css';

export default function UpstreamSpecimen({name, reduced, disabled, parameters}: SpecimenProps) {
  const [value, setValue] = useState(128), [replay, setReplay] = useState(0), [selected, setSelected] = useState(false);
  const settings = interactionValues(name, parameters);
  if (['Ripple Button','Shimmer Button','Interactive Hover Button'].includes(name)) {
    const Component = name === 'Ripple Button' ? RippleButton : name === 'Shimmer Button' ? ShimmerButton : InteractiveHoverButton;
    return <div className="native-specimen upstream-shadcn upstream-component magic-button-specimen" data-reduced={reduced}>
      <Component disabled={disabled} aria-pressed={selected} onClick={() => setSelected(!selected)}>{selected ? '已选择' : '选择效果'}</Component>
    </div>;
  }
  if (name === 'Number Ticker') return <div className="upstream-specimen demo-stack micro-ticker">
    <span className="demo-label">账户余额</span>
    <span className="micro-amount"><small>¥</small>{reduced ? <strong className="upstream-number">{value.toFixed(settings.decimalPlaces)}</strong>
      : <NumberTicker key={`${settings.decimalPlaces}-${settings.delay}`} value={value} delay={settings.delay} decimalPlaces={settings.decimalPlaces} className="upstream-number"/>}</span>
    <button type="button" className="demo-text-button" disabled={disabled} onClick={() => setValue(amount => amount + 12)}>入账 ¥12</button>
  </div>;
  if (name === 'Blur Fade') {
    const note = <><h3>借阅须知</h3><p>每次可借 3 册，借期 30 天。</p></>;
    return <div className="upstream-specimen demo-stack micro-blur">
      {reduced ? <div>{note}</div> : <BlurFade key={`${replay}-${settings.duration}-${settings.blur}`} duration={settings.duration} blur={`${settings.blur}px`} offset={16}>{note}</BlurFade>}
      <button type="button" className="demo-text-button" disabled={disabled || reduced} onClick={() => setReplay(count => count + 1)}><ArrowCounterClockwise size={15}/>{reduced ? '已减少动态' : '重播入场'}</button>
    </div>;
  }
  const face = <span className="micro-magnetic-face" aria-hidden="true"><BookmarkSimple size={28} weight={selected ? 'fill' : 'regular'}/></span>;
  return <div className="upstream-specimen upstream-magnetic"><div className="micro-magnetic-target" data-selected={selected}>
    {reduced ? face : <Magnetic actionArea="parent" intensity={settings.intensity} range={settings.range}>{face}</Magnetic>}
    <button className="micro-magnetic-trigger" type="button" aria-label="收藏" aria-pressed={selected} disabled={disabled} onClick={() => setSelected(!selected)}/>
  </div></div>;
}

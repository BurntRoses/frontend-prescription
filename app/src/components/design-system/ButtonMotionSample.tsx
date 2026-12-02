import {useContext, useMemo, useRef, useState} from 'react';
import {ArrowCounterClockwise, BookmarkSimple} from '@phosphor-icons/react';
import {buttonPressLabels, buttonReleaseCurve} from '../../data/button-motion';
import {collectionWorks} from '../../data/effect-collection';
import {SystemContext, Surface} from './SystemEffects';
import {SystemButton} from './SystemPrimitives';
import type {ButtonTimeline} from './useButtonTimeline';

const axisWidth = 310;
const displayScale = (value: number) => (value * 100).toFixed(1) + '%';

export function ButtonMotionSample() {
  const {spec} = useContext(SystemContext)!;
  const {button, reduced} = spec.rules.motion;
  const curve = useMemo(() => buttonReleaseCurve(button), [button]);
  const [saved, setSaved] = useState(false);
  const [holding, setHolding] = useState(false);
  const [frame, setFrame] = useState<{ms: number; curve: typeof curve} | null>(null);
  const timeline = useRef<ButtonTimeline>(null);
  const maxMs = Math.max(100, Math.ceil(curve.end.ms / 100) * 100);
  const x = (ms: number) => 47 + ms / maxMs * axisWidth;
  const y = (scale: number) => 58 + (1 - scale) * 2100;
  const path = curve.points.filter(point => point.ms % 4 === 0 || point === curve.end || point === curve.peak)
    .map((point, index) => `${index ? 'L' : 'M'} ${x(point.ms).toFixed(2)} ${y(point.scale).toFixed(2)}`).join(' ');
  const live = frame?.curve===curve ? curve.points[Math.min(frame.ms, curve.end.ms)] : curve.end;
  if (button.mode === 'surface') {
    const work = collectionWorks[0];
    return <article className="ds-rule-scene ds-motion-lab">
      <header><h1>{buttonPressLabels.surface}</h1><p>按住「收藏」看底色变化，松开后查看收藏状态。</p></header>
      <Surface className="ds-press-record">
        <div className="ds-press-work"><img src={work.image} alt=""/></div>
        <div className="ds-press-body"><small>馆藏 {work.number}</small><h2>{work.title}</h2><p>{work.period} · {work.material}</p>
          <div className="ds-press-actions">
            <SystemButton aria-label="收藏" aria-pressed={saved} alternateLabel="已收藏" onAction={()=>setSaved(value=>!value)} success={saved?'已取消收藏':'已收藏'}
              onPointerDown={event=>{if(event.button===0)setHolding(true);}} onPointerUp={()=>setHolding(false)} onPointerCancel={()=>setHolding(false)} onPointerLeave={()=>setHolding(false)}
              onKeyDown={event=>{if(event.key===' '||event.key==='Enter')setHolding(true);}} onKeyUp={()=>setHolding(false)} onBlur={()=>setHolding(false)}>
              <BookmarkSimple weight={saved?'fill':'regular'}/>{holding?'按住中':saved?'已收藏':'收藏'}
            </SystemButton>
          </div>
        </div>
      </Surface>
    </article>;
  }
  return <article className="ds-rule-scene ds-motion-lab">
    <header><h1>{buttonPressLabels[button.mode]}</h1><p>{reduced?'已启用减少动态。拖动时间轴可查看原设定的尺寸变化。':button.mode==='spring'?'按住「收藏」再松开，观察按钮越过原尺寸后归位。':'按住「收藏」再松开，观察按钮平滑回到原尺寸。'}</p></header>
    <Surface className="ds-motion-demo">
      <div className="ds-motion-target">
        <span className="ds-motion-outline" aria-hidden="true"/>
        <SystemButton aria-label="收藏" aria-pressed={saved} alternateLabel="已收藏" timelineRef={timeline} onMotionFrame={value=>setFrame({ms:value.ms,curve})} onAction={()=>setSaved(value=>!value)} success={saved?'已取消收藏':'已收藏'}>
          <BookmarkSimple weight={saved?'fill':'regular'}/>{saved?'已收藏':'收藏'}
        </SystemButton>
        <span className="ds-motion-value" aria-hidden="true">{displayScale(reduced ? 1 : live.scale)}</span>
      </div>
      <figure className="ds-motion-figure">
        <svg viewBox="0 0 382 166" role="img" aria-label={`松手时尺寸 ${displayScale(button.pressScale)}，峰值 ${displayScale(curve.peak.scale)}，${curve.end.ms} 毫秒归位`}>
          <text x="8" y="19">尺寸 (%)</text>
          <path className="ds-motion-grid" d="M47 37V128H357M47 79H357M47 100H357M47 121H357"/>
          <path className="ds-motion-baseline" d="M47 58H357"/>
          <text x="8" y="62">100</text><text x="14" y="125">97</text>
          <text x="47" y="145">0</text><text x="357" y="145" textAnchor="end">{maxMs}</text><text x="202" y="162" textAnchor="middle">松手后时间 (ms)</text>
          <path className="ds-motion-curve" d={path + ` L ${x(maxMs)} ${y(1)}`}/>
          {button.mode==='spring'&&<circle className="ds-motion-peak" cx={x(curve.peak.ms)} cy={y(curve.peak.scale)} r="3"/>}
          <path className="ds-motion-cursor" d={`M${x(live.ms)} 37V128`}/>
          <circle className="ds-motion-dot" cx={x(live.ms)} cy={y(live.scale)} r="4"/>
        </svg>
        <figcaption><span>按下 <strong>{displayScale(button.pressScale)}</strong></span><span>峰值 <strong>{displayScale(curve.peak.scale)}</strong></span><span>归位 <strong>{curve.end.ms} ms</strong></span></figcaption>
        <div className="ds-motion-play">
          <button type="button" disabled={reduced||!curve.end.ms} onClick={()=>timeline.current?.play()}><ArrowCounterClockwise size={16}/>重播</button>
          <input type="range" aria-label="逐帧查看回弹" aria-valuetext={`${live.ms} 毫秒，尺寸 ${displayScale(live.scale)}`} min={0} max={curve.end.ms || 1} value={live.ms} disabled={!curve.end.ms} onChange={event=>timeline.current?.seek(Number(event.currentTarget.value))}/>
          <output>{live.ms} ms</output>
        </div>
      </figure>
    </Surface>
  </article>;
}

import {cubicBezier, spring} from 'motion';
import type {ButtonRelease} from './effect-types';

export type {ButtonRelease} from './effect-types';
export const buttonPressScale = .97;
export const buttonPressLabels = {surface: '表面变色', smooth: '缩放归位', spring: '弹簧回弹'} as const;

export function buttonPressMode(press?: string, release: ButtonRelease = 'spring'): keyof typeof buttonPressLabels {
  return press === 'compress' ? release : 'surface';
}

export function buttonMotionSpec(press: string, release: ButtonRelease, strength: number) {
  const mode = buttonPressMode(press, release);
  return {
    mode,
    pressScale: mode === 'surface' ? 1 : buttonPressScale,
    durationMs: mode === 'smooth' ? 140 : 0,
    spring: mode === 'spring' ? {stiffness: 420, damping: 34 - strength * .16, mass: 1, restDelta: .001, restSpeed: .01} : null,
  };
}

export function buttonReleaseCurve(spec: ReturnType<typeof buttonMotionSpec>) {
  const points = [{ms: 0, scale: spec.pressScale}];
  if (spec.spring) {
    const generator = spring({keyframes: [spec.pressScale, 1], ...spec.spring});
    for (let ms = 1; ms <= 1000; ms++) {
      const frame = generator.next(ms);
      points.push({ms, scale: frame.done ? 1 : frame.value});
      if (frame.done) break;
    }
  } else if (spec.durationMs) {
    const ease = cubicBezier(.2, .8, .2, 1);
    for (let ms = 1; ms <= spec.durationMs; ms++) {
      points.push({ms, scale: spec.pressScale + (1 - spec.pressScale) * ease(ms / spec.durationMs)});
    }
  }
  const end = points[points.length - 1];
  const peak = points.reduce((highest, point) => point.scale > highest.scale ? point : highest);
  return {points, end, peak};
}

export function buttonMotionInstructions(spec: ReturnType<typeof buttonMotionSpec>) {
  if (spec.mode === 'surface') return '按钮按住时改变表面状态，松手恢复尺寸和表面。验收时按住与松开各一次，检查控件尺寸保持稳定。';
  const release = spec.spring
    ? `松手后使用弹簧越过原尺寸再归位。参考刚度 ${spec.spring.stiffness}、阻尼 ${Number(spec.spring.damping.toFixed(2))}、质量 ${spec.spring.mass}。`
    : `松手后用 cubic-bezier(.2,.8,.2,1) 在 ${spec.durationMs} ms 内平滑归位，尺寸始终不超过原值。`;
  return `用于有明确按压反馈的操作按钮。按住缩至 ${spec.pressScale * 100}%。${release}启用减少动态时立即显示操作结果。用鼠标、空格键和连续按压检查反馈及归位。`;
}

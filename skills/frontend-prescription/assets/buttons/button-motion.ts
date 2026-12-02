import {cubicBezier, spring} from 'motion';

export type ButtonRelease = 'smooth' | 'spring';
export const buttonPressScale = .97;

export function buttonMotionSpec(press: 'surface' | 'compress', release: ButtonRelease, strength: number) {
  const mode = press === 'compress' ? release : 'surface';
  const boundedStrength = Number.isFinite(strength) ? Math.max(0, Math.min(100, strength)) : 50;
  return {
    mode,
    pressScale: mode === 'surface' ? 1 : buttonPressScale,
    durationMs: mode === 'smooth' ? 140 : 0,
    spring: mode === 'spring' ? {stiffness: 420, damping: 34 - boundedStrength * .16, mass: 1, restDelta: .001, restSpeed: .01} : null,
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

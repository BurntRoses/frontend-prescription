import {useEffect, useImperativeHandle, useMemo, useRef, type Ref} from 'react';
import {useMotionValue} from 'motion/react';
import {buttonReleaseCurve, type buttonMotionSpec} from './button-motion';

export type ButtonTimeline = {play: () => void; seek: (ms: number) => void};
export type ButtonFrame = {ms: number; scale: number};

export function useButtonTimeline(spec: ReturnType<typeof buttonMotionSpec>, reduced: boolean, ref?: Ref<ButtonTimeline>, onFrame?: (value: ButtonFrame) => void) {
  const scale = useMotionValue(1);
  const curve = useMemo(() => buttonReleaseCurve(spec), [spec]);
  const animation = useRef(0);
  const pressed = useRef(false);
  const stop = () => {
    cancelAnimationFrame(animation.current);
    animation.current = 0;
  };
  const seek = (ms: number) => {
    const point = curve.points[Math.max(0, Math.min(Math.round(ms), curve.end.ms))];
    scale.set(reduced ? 1 : point.scale);
    onFrame?.(reduced ? {ms: point.ms, scale: 1} : point);
  };
  const play = () => {
    stop();
    const started = performance.now();
    if (reduced || !curve.end.ms) {
      seek(curve.end.ms);
      return;
    }
    seek(0);
    const advance = (now: number) => {
      const ms = now - started;
      seek(ms);
      animation.current = ms < curve.end.ms ? requestAnimationFrame(advance) : 0;
    };
    animation.current = requestAnimationFrame(advance);
  };
  const press = () => {
    pressed.current = true;
    stop();
    seek(0);
  };
  const release = () => {
    if (!pressed.current) return;
    pressed.current = false;
    play();
  };
  useImperativeHandle(ref, () => ({play, seek: ms => {stop(); seek(ms);}}));
  useEffect(() => {
    pressed.current = false;
    scale.set(1);
    return () => cancelAnimationFrame(animation.current);
  }, [curve, reduced, scale]);
  return {scale, press, release};
}

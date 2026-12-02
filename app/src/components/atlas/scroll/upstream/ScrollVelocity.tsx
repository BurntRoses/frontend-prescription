// Adapted from Magic UI ScrollVelocityRow (MIT). Original and license: src/vendor/scroll/.
import {useEffect, useRef, useState, type RefObject} from 'react';
import {motion, useAnimationFrame, useMotionValue, useSpring, useTransform, useVelocity, type MotionValue} from 'motion/react';
import {observeSize} from '../../observers';

export const wrap = (min: number, max: number, value: number) => {
  const range = max - min;
  return ((value - min) % range + range) % range + min;
};

function VelocityDriver({position, width, factor, speed, direction}: {
  position: MotionValue<number>; width: MotionValue<number>; factor: MotionValue<number>; speed: number; direction: number;
}) {
  const travel = useRef(direction);
  useEffect(() => {travel.current = direction;}, [direction]);
  useAnimationFrame((_, delta) => {
    const unit = width.get();
    if (unit <= 0) return;
    const velocity = factor.get();
    if (Math.abs(velocity) > .1) travel.current = direction * (velocity < 0 ? -1 : 1);
    const distance = travel.current * unit * speed / 100 * (1 + Math.min(5, Math.abs(velocity))) * Math.min(delta, 64) / 1000;
    position.set(position.get() + distance);
  });
  return null;
}

export function ScrollVelocity({text, scrollY, container, speed, direction, running, reduced, outline = false}: {
  text: string; scrollY: MotionValue<number>; container: RefObject<HTMLDivElement | null>;
  speed: number; direction: number; running: boolean; reduced: boolean; outline?: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null), block = useRef<HTMLSpanElement>(null);
  const [copies, setCopies] = useState(3), [visible, setVisible] = useState(false), [pageVisible, setPageVisible] = useState(true);
  const position = useMotionValue(0), width = useMotionValue(0);
  const velocity = useVelocity(scrollY), smooth = useSpring(velocity, {damping: 50, stiffness: 400});
  const factor = useTransform(smooth, value => Math.sign(value) * Math.min(5, Math.abs(value) / 1000 * 5));
  const x = useTransform([position, width], values => -wrap(0, Number(values[1]) || 1, Number(values[0])));
  useEffect(() => {
    const node = viewport.current, unit = block.current;
    if (!node || !unit) return;
    const measure = () => {
      const size = unit.getBoundingClientRect().width;
      width.set(size);
      const count = size > 0 ? Math.max(3, Math.ceil(node.clientWidth / size) + 2) : 3;
      setCopies(previous => previous === count ? previous : count);
    };
    const cleanups = [observeSize(node, measure), observeSize(unit, measure)];
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {root: container.current});
    observer.observe(node);
    const visibility = () => setPageVisible(document.visibilityState !== 'hidden');
    visibility(); document.addEventListener('visibilitychange', visibility); measure();
    return () => {cleanups.forEach(cleanup => cleanup()); observer.disconnect(); document.removeEventListener('visibilitychange', visibility);};
  }, [container, text, width]);
  return <div className="scroll-velocity-row" ref={viewport} data-outline={outline} data-running={running && visible && pageVisible && !reduced}>
    {running && visible && pageVisible && !reduced && <VelocityDriver position={position} width={width} factor={factor} speed={speed} direction={direction}/>}
    <motion.div className="scroll-velocity-track" style={{x: reduced ? 0 : x}}>{Array.from({length: copies}, (_, index) =>
      <span ref={index === 0 ? block : undefined} key={index} aria-hidden={index !== 0}>{text}<i aria-hidden="true">·</i></span>)}</motion.div>
  </div>;
}

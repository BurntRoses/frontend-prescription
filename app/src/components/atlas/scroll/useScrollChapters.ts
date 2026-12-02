import {useLayoutEffect, useRef, useState, type RefObject} from 'react';
import {useMotionValue} from 'motion/react';
import {observeSize} from '../observers';

/** One local scroll source; React only commits when the active chapter changes. */
export function useScrollChapters(container: RefObject<HTMLDivElement | null>, positions: Map<string, number>, variant: string) {
  const progress = useMotionValue(0), scrollY = useMotionValue(0);
  const [active, setActive] = useState(0);
  const targets = useRef<number[]>([]);
  const cancelRestore = useRef(() => {});
  useLayoutEffect(() => {
    const node = container.current;
    if (!node) return;
    let frame = 0, restoreFrame = 0, restoring = true, stableFrames = 0, lastSize = '';
    const restoredPosition = positions.get(variant) ?? 0;
    const sections = Array.from(node.querySelectorAll<HTMLElement>('[data-scroll-chapter]'));
    const measure = () => {
      const top = node.getBoundingClientRect().top + node.clientTop;
      targets.current = sections.map(section => section.getBoundingClientRect().top - top + node.scrollTop);
    };
    const update = () => {
      frame = 0;
      if (!node.clientHeight || restoring) return;
      const max = Math.max(0, node.scrollHeight - node.clientHeight), position = node.scrollTop;
      positions.set(variant, position); scrollY.set(position); progress.set(max > 0 ? position / max : 0);
      let current = 0;
      if (max > 1 && max - position <= 2) current = sections.length - 1;
      else targets.current.forEach((top, index) => {if (top <= position + node.clientHeight * .4) current = index;});
      setActive(value => value === current ? value : current);
    };
    const schedule = () => {if (!frame) frame = requestAnimationFrame(update);};
    // Activity reattaches effects while the split spring is still changing the
    // viewport. Restore after its content dimensions settle; user input wins.
    const restore = () => {
      restoreFrame = 0;
      if (!node.clientHeight) return;
      const size = [node.clientWidth, node.clientHeight, node.scrollHeight].join(':');
      stableFrames = size === lastSize ? stableFrames + 1 : 0;
      lastSize = size;
      node.scrollTop = restoredPosition;
      if (stableFrames >= 2 && node.scrollHeight > node.clientHeight) {
        restoring = false; measure(); update();
      } else restoreFrame = requestAnimationFrame(restore);
    };
    const resize = () => {
      measure();
      if (restoring) {if (!restoreFrame) restoreFrame = requestAnimationFrame(restore);}
      else schedule();
    };
    const interact = () => {
      if (!restoring) return;
      restoring = false; cancelAnimationFrame(restoreFrame); restoreFrame = 0; measure(); schedule();
    };
    cancelRestore.current = interact;
    resize();
    const cleanups = [observeSize(node, resize), ...sections.map(section => observeSize(section, resize))];
    node.addEventListener('scroll', schedule, {passive: true});
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) node.addEventListener(event, interact, {passive: true});
    return () => {
      cancelAnimationFrame(frame); cancelAnimationFrame(restoreFrame);
      if (node.clientHeight > 0 && !restoring) positions.set(variant, node.scrollTop);
      cleanups.forEach(cleanup => cleanup()); node.removeEventListener('scroll', schedule);
      for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) node.removeEventListener(event, interact);
    };
  }, [container, positions, progress, scrollY, variant]);
  return {progress, scrollY, active, jump(index: number, reduced: boolean) {
    const node = container.current;
    if (!node) return;
    cancelRestore.current();
    node.scrollTo({top: Math.min(targets.current[index] ?? 0, node.scrollHeight - node.clientHeight), behavior: reduced ? 'instant' : 'smooth'});
  }};
}

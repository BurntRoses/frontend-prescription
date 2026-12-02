// Adapted from Motion-Primitives ScrollProgress (MIT). Original and license: src/vendor/scroll/.
import type {MotionValue} from 'motion/react';
import {motion, useSpring} from 'motion/react';

export function ScrollProgress({progress, reduced}: {progress: MotionValue<number>; reduced: boolean}) {
  const spring = useSpring(progress, {stiffness: 200, damping: 50, restDelta: .001});
  return <motion.div className="scroll-progress" aria-hidden="true" style={{scaleX: reduced ? progress : spring}}/>;
}

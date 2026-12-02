// Adapted from Motion-Primitives InView (MIT). Original and license: src/vendor/scroll/.
import {useRef, type ReactNode, type RefObject} from 'react';
import {motion, useInView} from 'motion/react';

export function InView({children, root, reduced, distance = 32, className}: {
  children: ReactNode; root: RefObject<HTMLDivElement | null>; reduced: boolean; distance?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, {root, amount: .18, once: false});
  return <motion.div ref={ref} className={className} initial={false}
    animate={{opacity: reduced || visible ? 1 : 0, y: reduced || visible ? 0 : distance}}
    transition={reduced ? {duration: 0} : {type: 'spring', stiffness: 115, damping: 24}}>{children}</motion.div>;
}

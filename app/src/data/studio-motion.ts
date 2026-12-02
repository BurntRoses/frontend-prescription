/** Tool motion is stable across recipes; specimen motion follows its own recipe. */
export const studioMotion = {
  panel: { stiffness: 310, damping: 38, mass: .8 },
  transition: { type: 'spring' as const, stiffness: 430, damping: 34 },
  selection: { type: 'spring' as const, stiffness: 380, damping: 34 },
  enter: { duration: .22, ease: [.22, 1, .36, 1] as const },
  disclosure: { type: 'spring' as const, stiffness: 360, damping: 38, mass: .8 },
};

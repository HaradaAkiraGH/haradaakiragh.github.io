import { createContext, useContext } from 'react';
import type { Transition } from 'framer-motion';

export const MotionPreference = createContext(false);
export const useMotionDisabled = () => useContext(MotionPreference);

export const easeOut = [0.22, 1, 0.36, 1] as const;
export const enter = { duration: 0.19, ease: easeOut } satisfies Transition;
export const slide = { type: 'spring', stiffness: 540, damping: 38, mass: 0.72 } satisfies Transition;
export const pop = {
  type: 'spring', stiffness: 460, damping: 32, mass: 0.68,
  opacity: { duration: 0.14, ease: easeOut },
} satisfies Transition;

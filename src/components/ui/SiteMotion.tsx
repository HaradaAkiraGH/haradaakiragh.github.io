import { useSyncExternalStore, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useMatch } from 'react-router-dom';
import { MOTION_CHANGE, isMotionDisabled } from '../../hooks/useSettings';
import { MotionPreference } from '../../utils/motion';

const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribe(update: () => void) {
  window.addEventListener(MOTION_CHANGE, update);
  preference.addEventListener('change', update);
  return () => {
    window.removeEventListener(MOTION_CHANGE, update);
    preference.removeEventListener('change', update);
  };
}

function getMode() {
  if (isMotionDisabled()) return 'always';
  return preference.matches ? 'system' : 'full';
}

export function SiteMotion({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, getMode);
  if (useMatch('/login')) return children;

  const disabled = mode !== 'full';
  return (
    <MotionPreference.Provider value={disabled}>
      <MotionConfig reducedMotion={mode === 'always' ? 'always' : 'user'} skipAnimations={disabled}>
        {children}
      </MotionConfig>
    </MotionPreference.Provider>
  );
}

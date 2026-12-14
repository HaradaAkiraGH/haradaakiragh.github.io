import { motion } from 'framer-motion';
import { slide, useMotionDisabled } from '../../utils/motion';

// Each control owns its layoutId. Only the selected option mounts a motion element.
export function ActivePill({ id }: { id: string }) {
  const className = 'pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-ivory';
  if (useMotionDisabled()) return <span aria-hidden="true" className={className} />;

  return (
    <motion.span aria-hidden="true" layoutId={id} initial={false}
      transition={slide} className={className} />
  );
}

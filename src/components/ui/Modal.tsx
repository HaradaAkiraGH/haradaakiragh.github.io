import { motion } from 'framer-motion';
import { enter, pop, useMotionDisabled } from '../../utils/motion';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

// Нативный диалог изолирует фокус и возвращает его кнопке открытия.
export function Modal({ label, onClose, className, children }: {
  label: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}) {
  const disabled = useMotionDisabled();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    const htmlOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.overflow = bodyOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="fixed inset-0 [&:not([open])]:hidden m-0 p-0 border-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-ivory backdrop:bg-transparent"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
    >
      <motion.div
        initial={disabled ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={enter}
        className={`fixed inset-0 overflow-y-auto overscroll-contain ${className}`}
        onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      >
        {children}
      </motion.div>
    </dialog>
  );
}

export function ModalPanel({ className, children }: { className: string; children: ReactNode }) {
  const disabled = useMotionDisabled();
  return (
    <motion.div
      className={className}
      initial={disabled ? false : { opacity: 0, scale: 0.975, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={pop}
    >
      {children}
    </motion.div>
  );
}

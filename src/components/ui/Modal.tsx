import { useLayoutEffect, useRef, type ReactNode } from 'react';

// Нативный диалог изолирует фокус и возвращает его кнопке открытия.
export function Modal({ label, onClose, className, children }: {
  label: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none text-ivory backdrop:bg-transparent ${className}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {children}
    </dialog>
  );
}

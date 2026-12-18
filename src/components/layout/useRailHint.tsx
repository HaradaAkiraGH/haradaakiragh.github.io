import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';

type RailEvent = FocusEvent<HTMLElement> | PointerEvent<HTMLElement>;

export function useRailHint(collapsed: boolean) {
  const [hint, setHint] = useState<{ text: string; top: number; left: number } | null>(null);
  const clear = () => setHint(null);
  function show(e: RailEvent) {
    if (!collapsed || ('pointerType' in e && e.pointerType === 'touch')) return;
    const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('[data-rail-label]') : null;
    if (!link?.dataset.railLabel) return clear();
    const rect = link.getBoundingClientRect();
    const text = link.dataset.railLabel;
    const top = rect.top + rect.height / 2;
    const left = rect.right + 18;
    setHint(prev => prev?.text === text && prev.top === top && prev.left === left ? prev : { text, top, left });
  }
  return {
    handlers: { onFocus: show, onBlur: clear, onPointerOver: show, onPointerLeave: clear, onScroll: clear,
      onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Escape') clear(); } },
    hintElement: collapsed && hint ? createPortal(
      <span className="stellar-rail-hint" style={{ top: hint.top, left: hint.left }} aria-hidden="true">{hint.text}</span>,
      document.body,
    ) : null,
  };
}

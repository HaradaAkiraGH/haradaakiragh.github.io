import type { ElementType } from '../data/types';

export const ECHO_ELEMENTS: readonly ElementType[] = ['Glacio', 'Fusion', 'Electro', 'Aero', 'Spectro', 'Havoc'];
export const GENERIC_ELEMENT = 'Element DMG 30%';
export const elementMain = (element: string) => `${element} DMG 30%`;

export function mainElement(main: string) {
  return ECHO_ELEMENTS.find(element => main === elementMain(element));
}

/** Older snapshots stored only a matching-element sentinel; the owning character supplies its element. */
export function resolveEchoMain(main: string, cost: 1 | 3 | 4, element: string) {
  if (cost === 1 && main === 'DEF 22.8%') return 'DEF 18%';
  return cost === 3 && main === GENERIC_ELEMENT ? elementMain(element) : main;
}

import type { BestiaryEntry } from '../../utils/api';

interface PropRow {
  k: string;
  v: string;
}

export interface FormState {
  id: number | null;
  category: string;
  name: string;
  rarity: string;
  description: string;
  image: string;
  tags: string;
  props: PropRow[];
}

export const EMPTY_FORM: FormState = {
  id: null,
  category: 'Материалы',
  name: '',
  rarity: '4',
  description: '',
  image: '',
  tags: '',
  props: [{ k: 'Источник', v: '' }],
};

export const entryToForm = (e: BestiaryEntry): FormState => ({
  id: e.id,
  category: e.category,
  name: e.name,
  rarity: e.rarity === null ? '' : String(e.rarity),
  description: e.description,
  image: e.image ?? '',
  tags: e.tags,
  props: Object.entries(e.props ?? {}).map(([k, v]) => ({ k, v: String(v) })),
});

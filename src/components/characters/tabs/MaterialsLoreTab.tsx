import { BookOpen, Gem } from 'lucide-react';
import type { Character, MaterialCategory } from '../../../data/types';

type Material = MaterialCategory & { name?: string; count?: number };

export function MaterialsLoreTab({ character }: { character: Character }) {
  const lore = typeof character.lore === 'string' ? character.lore.trim() : '';
  const groups = Array.isArray(character.materials) ? character.materials : [];
  const materials = groups.flatMap((category: Material) =>
    category.items?.map(item => ({ ...item, type: category.type })) ??
    [{ type: category.type, name: category.name, quantity: category.count, location: '' }],
  );

  return (
    <div className="space-y-4 animate-fade-in">
      <section className="spec-panel space-y-4">
        <h2 className="flex items-center gap-2 font-bold"><BookOpen size={20} />Биография и лор</h2>
        <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-gray-200">
          {lore || `В архиве пока нет биографии ${character.name}.`}
        </p>
      </section>
      <section className="spec-panel space-y-4">
        <h2 className="flex items-center gap-2 font-bold"><Gem size={20} />Вознесение до 90 уровня и Форте 10</h2>
        {!materials.length && <p className="text-sm text-gray-300">Нет данных</p>}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {materials.map((item, index) => (
            <div key={index} className="guide-item flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-gray-300">{item.type || 'Ресурс'}</span>
                <h3 className="font-bold">{item.name}</h3>
                {item.location && <p className="text-xs text-gray-300">{item.location}</p>}
              </div>
              {item.quantity != null && <span className="mechanic">×{item.quantity}</span>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

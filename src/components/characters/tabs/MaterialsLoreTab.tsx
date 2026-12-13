import { characterTitle } from '../../../utils/characterTitle';
import { BookOpen, Gem } from 'lucide-react';
import type { Character } from '../../../data/types';

export function MaterialsLoreTab({ character }: { character: Character }) {
  const charAny = character as any;

  const title = characterTitle(character.title);
  // Материалы
  const materialsList: any[] = Array.isArray(charAny.materials)
    ? charAny.materials
    : [];

  const loreText =
    typeof charAny.lore === 'string' && charAny.lore.trim().length > 0
      ? charAny.lore.trim()
      : '';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-panel p-6 space-y-4">
        <h2 className="text-xl font-black text-white flex items-center gap-2">
          <BookOpen size={20} className="text-accent-light" />
          <span>Биография и Лор резонатора</span>
        </h2>
        <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-line bg-[#090a10]/85 p-5 rounded-2xl border border-white/10">
          {loreText ||
            `Архивная запись Соларис-3 о резонаторе ${character.name}${title ? ` (${title})` : ''}. Ты можешь дополнить биографию в панели администратора.`}
        </p>
      </div>

      {materialsList.length > 0 && (
        <div className="glass-panel p-6 space-y-4">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Gem size={20} className="text-accent-light" />
            <span>Ресурсы для полного вознесения (Lv. 90 и Форте 10)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {materialsList.map((m: any, idx: number) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#090a10]/90 border border-white/10 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-accent-light block">
                    {m.type || 'Ресурс'}
                  </span>
                  <span className="text-sm font-extrabold text-white mt-0.5 block">
                    {m.name}
                  </span>
                </div>
                {m.count && (
                  <span className="px-3 py-1 rounded-xl bg-white/[0.07] text-xs font-black text-amber-300">
                    ×{m.count}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

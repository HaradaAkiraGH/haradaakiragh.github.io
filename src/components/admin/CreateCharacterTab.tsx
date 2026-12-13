import { UserPlus, Sparkles } from 'lucide-react';
import { ELEMENTS, WEAPON_LABELS } from '../../utils/constants';
import type { ElementType, WeaponType, CharacterRole } from '../../data/types';
import { PrydwenTier } from '../../data/prydwenMeta';
import { CharacterCard } from '../characters/CharacterCard';
import { slugifyName } from '../../utils/adminCharacterDraft';
import { ROLES, PRYDWEN_TIERS, inputCls, labelCls } from './editorOptions';
import { ArtSlotUploader } from './ArtSlotUploader';
import type { CreationModel } from '../../hooks/admin/useCharacterCreation';

export function CreateCharacterTab({
  newChar,
  setNewChar,
  newCardUrl,
  setNewCardUrl,
  newIconUrl,
  setNewIconUrl,
  newSplashUrl,
  setNewSplashUrl,
  newTransforms,
  setNewTransforms,
  autoSlug,
  setAutoSlug,
  handleNewCharNameChange,
  handleCreateNewCharacter,
  previewNewChar,
  busy,
}: CreationModel & { busy: boolean }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr,340px] gap-6 items-start">
      <div className="glass-panel p-6 sm:p-7 space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <UserPlus size={20} className="text-accent-light" />
              <span>Добавить нового резонатора в базу сайта</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Настрой 3 формата картинок с перетаскиванием ракурса, тиры T0–T3 и биографию
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block">
            <span className={labelCls}>Имя персонажа (EN / RU)</span>
            <input
              type="text"
              value={newChar.name}
              onChange={(e) => handleNewCharNameChange(e.target.value)}
              placeholder="Например: Phrolova / Фролова"
              className={inputCls}
            />
          </label>

          <label className="block">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
                URL ID (slug)
              </span>
              <label className="flex items-center gap-1 text-[10px] text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSlug}
                  onChange={(e) => setAutoSlug(e.target.checked)}
                />
                <span>Авто</span>
              </label>
            </div>
            <input
              type="text"
              value={newChar.id}
              onChange={(e) => {
                setAutoSlug(false);
                setNewChar({ ...newChar, id: slugifyName(e.target.value) });
              }}
              placeholder="phrolova-alter"
              className={`${inputCls} font-mono`}
            />
          </label>

          <label className="block">
            <span className={labelCls}>Титул (Подзаголовок)</span>
            <input
              type="text"
              value={newChar.title}
              onChange={(e) => setNewChar({ ...newChar, title: e.target.value })}
              placeholder="Дирижёр Алого Реквиема"
              className={inputCls}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className={labelCls}>Стихия</span>
            <select
              value={newChar.element}
              onChange={(e) =>
                setNewChar({ ...newChar, element: e.target.value as ElementType })
              }
              className={inputCls}
            >
              {(Object.keys(ELEMENTS) as ElementType[]).map((el) => (
                <option key={el} value={el}>
                  {ELEMENTS[el].label} ({el})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>Оружие</span>
            <select
              value={newChar.weapon}
              onChange={(e) =>
                setNewChar({ ...newChar, weapon: e.target.value as WeaponType })
              }
              className={inputCls}
            >
              {(Object.keys(WEAPON_LABELS) as WeaponType[]).map((w) => (
                <option key={w} value={w}>
                  {WEAPON_LABELS[w]} ({w})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>Редкость</span>
            <select
              value={newChar.rarity}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  rarity: Number(e.target.value) as 4 | 5,
                })
              }
              className={inputCls}
            >
              <option value={5}>5★ (Легендарный)</option>
              <option value={4}>4★ (Эпический)</option>
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>Боевая роль</span>
            <select
              value={newChar.role}
              onChange={(e) =>
                setNewChar({ ...newChar, role: e.target.value as CharacterRole })
              }
              className={inputCls}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ArtSlotUploader
          cardUrl={newCardUrl}
          iconUrl={newIconUrl}
          splashUrl={newSplashUrl}
          transforms={newTransforms}
          onChangeCard={setNewCardUrl}
          onChangeIcon={setNewIconUrl}
          onChangeSplash={setNewSplashUrl}
          onChangeTransforms={setNewTransforms}
        />

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          <label className="block">
            <span className={labelCls}>Мета ToA (T0–T3)</span>
            <select
              value={newChar.prydwenMeta?.toa ?? 'T0'}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  prydwenMeta: {
                    ...newChar.prydwenMeta,
                    toa: e.target.value as PrydwenTier,
                  },
                })
              }
              className={inputCls}
            >
              {PRYDWEN_TIERS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>Мета Wastes (T0–T3)</span>
            <select
              value={newChar.prydwenMeta?.wastes ?? 'T0'}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  prydwenMeta: {
                    ...newChar.prydwenMeta,
                    wastes: e.target.value as PrydwenTier,
                  },
                })
              }
              className={inputCls}
            >
              {PRYDWEN_TIERS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>HP (Ур. 90)</span>
            <input
              type="number"
              value={newChar.stats.hp}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  stats: { ...newChar.stats, hp: Number(e.target.value) },
                })
              }
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>ATK (Ур. 90)</span>
            <input
              type="number"
              value={newChar.stats.atk}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  stats: { ...newChar.stats, atk: Number(e.target.value) },
                })
              }
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>DEF (Ур. 90)</span>
            <input
              type="number"
              value={newChar.stats.def}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  stats: { ...newChar.stats, def: Number(e.target.value) },
                })
              }
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>Патч / Дата</span>
            <input
              type="text"
              value={newChar.releaseDate ?? ''}
              onChange={(e) =>
                setNewChar({ ...newChar, releaseDate: e.target.value })
              }
              placeholder="2026-10 (3.7)"
              className={inputCls}
            />
          </label>
        </div>

        <label className="block">
          <span className={labelCls}>Лор и биография резонатора</span>
          <textarea
            rows={4}
            value={newChar.lore}
            onChange={(e) => setNewChar({ ...newChar, lore: e.target.value })}
            className={inputCls}
          />
        </label>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={handleCreateNewCharacter}
            disabled={busy}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#caa07d] via-[#e5c5a8] to-[#f7ece6] text-[#09090b] text-sm font-black shadow-lg hover:brightness-105 transition-all disabled:opacity-50 cursor-pointer"
          >
            <UserPlus size={17} />
            <span>{busy ? 'Создание карточки...' : 'Создать карточку персонажа'}</span>
          </button>
        </div>
      </div>

      <div className="glass-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-accent-light flex items-center gap-1.5">
            <Sparkles size={14} />
            <span>Живое превью карточки</span>
          </span>
          <span className="text-[11px] font-mono text-gray-400">
            /characters/{previewNewChar.id}
          </span>
        </div>

        <div className="max-w-[250px] mx-auto">
          <CharacterCard character={previewNewChar} artwork={{
            card: newCardUrl, icon: newIconUrl, splash: newSplashUrl, transforms: newTransforms,
          }} />
        </div>
      </div>
    </div>
  );
}

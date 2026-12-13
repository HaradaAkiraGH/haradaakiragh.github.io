import type { Dispatch, SetStateAction } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Tag, Trash2, X } from 'lucide-react';
import type { BestiaryEntry } from '../../utils/api';
import { BestiaryItemIcon } from './BestiaryItemIcon';
import { entryToForm, type FormState } from './entryForm';

interface Props {
  detail: BestiaryEntry | null;
  setDetail: (entry: BestiaryEntry | null) => void;
  form: FormState | null;
  setForm: Dispatch<SetStateAction<FormState | null>>;
  isAdmin: boolean;
  busy: boolean;
  msg: string | null;
  removeEntry: (id: number) => void;
  saveForm: () => void;
}

const inputClass =
  'w-full bg-bg-secondary border border-glass-border rounded-xl px-3.5 py-2.5 text-sm text-ivory focus-ring';
const labelClass = 'block text-xs font-bold text-gray-300 mb-1.5';

export function BestiaryDialogs({
  detail, setDetail, form, setForm, isAdmin, busy, msg, removeEntry, saveForm,
}: Props) {
  const setProp = (i: number, patch: Partial<FormState['props'][number]>) =>
    setForm((f) =>
      f ? { ...f, props: f.props.map((p, j) => (j === i ? { ...p, ...patch } : p)) } : f,
    );

  return (
    <>
      {/* ==================== ПОРТАЛ МОДАЛКИ ПРОСМОТРА (100% ЭКРАНА СВЕРХУ ДОНИЗУ) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {detail && (
              <div
                style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
                className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
                onClick={() => setDetail(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-panel w-full max-w-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto space-y-5"
                >
                  <div className="flex items-start gap-4">
                    <BestiaryItemIcon entry={detail} size="lg" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="px-2.5 py-0.5 rounded-lg bg-accent/20 border border-accent/40 text-accent-light text-[11px] font-extrabold uppercase tracking-wider">
                          {detail.category}
                        </span>
                        {detail.rarity !== null && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black">
                            {'★'.repeat(detail.rarity)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                        {detail.name}
                      </h3>
                      {detail.tags && (
                        <p className="flex items-center gap-1.5 text-xs text-gray-400 mt-1.5">
                          <Tag size={12} className="text-accent-light shrink-0" />
                          <span>{detail.tags}</span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Закрыть описание предмета"
                      onClick={() => setDetail(null)}
                      className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {detail.description && (
                    <p className="text-sm text-gray-200 leading-relaxed bg-white/[0.03] border border-white/10 rounded-2xl p-4">
                      {detail.description}
                    </p>
                  )}

                  {Object.keys(detail.props ?? {}).length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.entries(detail.props).map(([k, v]) => (
                        <div
                          key={k}
                          className="p-3.5 rounded-2xl bg-[#090a10]/80 border border-white/10"
                        >
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {k}
                          </span>
                          <span className="block text-sm font-bold text-ivory mt-1">
                            {String(v)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isAdmin && (
                    <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setForm(entryToForm(detail));
                          setDetail(null);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-ivory"
                      >
                        <Pencil size={14} />
                        <span>Изменить</span>
                      </button>
                      {detail.id < 9000 && (
                        <button
                          type="button"
                          onClick={() => removeEntry(detail.id)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-bold text-rose-300"
                        >
                          <Trash2 size={14} />
                          <span>Удалить</span>
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* ==================== ПОРТАЛ МОДАЛКИ РЕДАКТИРОВАНИЯ ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {form && (
              <div
                style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
                className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
                onClick={() => setForm(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-panel w-full max-w-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <h3 className="text-lg font-extrabold text-white">
                      {form.id === null ? 'Новая запись Бестиария' : 'Редактировать запись'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setForm(null)}
                      className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {msg && (
                    <p className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
                      {msg}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className={labelClass}>Категория</span>
                      <input
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>Название</span>
                      <input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className={labelClass}>Редкость</span>
                      <select
                        value={form.rarity}
                        onChange={(e) => setForm({ ...form, rarity: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">Без редкости</option>
                        <option value="2">2★ (Зелёный)</option>
                        <option value="3">3★ (Синий)</option>
                        <option value="4">4★ (Фиолетовый)</option>
                        <option value="5">5★ (Золотой)</option>
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>URL иконки / картинки</span>
                      <input
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className={labelClass}>Описание</span>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className={inputClass}
                    />
                  </label>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={labelClass}>Характеристики</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, props: [...form.props, { k: '', v: '' }] })
                        }
                        className="text-xs font-bold text-accent-light hover:underline"
                      >
                        + Добавить свойство
                      </button>
                    </div>
                    {form.props.map((p, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          value={p.k}
                          onChange={(e) => setProp(idx, { k: e.target.value })}
                          placeholder="Свойство"
                          className={inputClass}
                        />
                        <input
                          value={p.v}
                          onChange={(e) => setProp(idx, { v: e.target.value })}
                          placeholder="Значение"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              props: form.props.filter((_, j) => j !== idx),
                            })
                          }
                          className="p-2 text-gray-500 hover:text-rose-400"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <label className="block">
                    <span className={labelClass}>Теги</span>
                    <input
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className={inputClass}
                    />
                  </label>

                  <div className="flex justify-end gap-2.5 pt-3">
                    <button
                      type="button"
                      onClick={() => setForm(null)}
                      className="px-4 py-2 rounded-xl bg-white/5 text-xs font-bold text-gray-300"
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={saveForm}
                      disabled={busy}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-extrabold"
                    >
                      {busy ? 'Сохранение...' : 'Сохранить'}
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

import { Newspaper, Trash2, BookOpen } from 'lucide-react';
import { inputCls } from './editorOptions';
import type { CmsModel } from '../../hooks/admin/useAdminCms';

export function CmsTab({
  newsList,
  guidesList,
  editingNews,
  setEditingNews,
  newNews,
  setNewNews,
  editingGuide,
  setEditingGuide,
  newGuide,
  setNewGuide,
  handleAddNews,
  handleDeleteNews,
  handleAddGuide,
  handleDeleteGuide,
}: CmsModel) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start animate-fade-in">
      <div className="glass-panel p-6 space-y-4">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <Newspaper size={18} className="text-accent-light" />
          <span>Новости ({newsList.length})</span>
        </h3>

        <p className="text-xs text-gray-300">Материалы этой формы видны в этом браузере.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={newNews.title}
            onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
            aria-label="Заголовок новости" placeholder="Заголовок новости"
            className={inputCls}
          />
          <select
            value={newNews.category}
            onChange={(e) =>
              setNewNews({ ...newNews, category: e.target.value as any })
            }
            className={inputCls}
          >
            <option value="Обновление">Обновление</option>
            <option value="Баннер">Баннер</option>
            <option value="Ивент">Ивент</option>
            <option value="Система">Система</option>
          </select>
        </div>

        <textarea
          rows={3}
          value={newNews.summary}
          onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
          aria-label="Краткий текст новости" placeholder="Краткий текст новости..."
          className={inputCls}
        />

        <button
          type="button"
          onClick={handleAddNews}
          className="ui-primary min-h-10 px-5 text-xs cursor-pointer"
        >
          {editingNews ? 'Сохранить изменения' : 'Опубликовать новость'}
        </button>
        {editingNews && <button type="button" className="text-sm text-gray-200" onClick={() => {
          setEditingNews(null);
          setNewNews({ ...newNews, title: '', summary: '' });
        }}>Отменить</button>}

        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          {newsList.map((n) => (
            <div
              key={n.id}
              className="p-3 rounded-xl bg-black/40 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{n.title}</p>
                <p className="text-[10px] text-gray-400">
                  {n.category} · {n.date}
                </p>
              </div>
              <button type="button" className="text-xs text-accent-light"
                onClick={() => {
                  setEditingNews(n.id);
                  setNewNews(n);
                }}>
                Изменить
              </button>
              <button
                type="button"
                aria-label="Удалить новость"
                disabled={editingNews === n.id}
                onClick={() => handleDeleteNews(n.id)}
                className="p-1.5 text-gray-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel p-6 space-y-4">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <BookOpen size={18} className="text-accent-light" />
          <span>Гайды ({guidesList.length})</span>
        </h3>

        <p className="text-xs text-gray-300">Материалы этой формы видны в этом браузере.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={newGuide.title}
            onChange={(e) => setNewGuide({ ...newGuide, title: e.target.value })}
            aria-label="Название гайда" placeholder="Название гайда"
            className={inputCls}
          />
          <select
            value={newGuide.category}
            onChange={(e) =>
              setNewGuide({ ...newGuide, category: e.target.value as any })
            }
            className={inputCls}
          >
            <option value="Новичкам">Новичкам</option>
            <option value="Боевая механика">Боевая механика</option>
            <option value="Эхо и Билды">Эхо и Билды</option>
            <option value="Эндгейм">Эндгейм</option>
          </select>
        </div>

        <textarea
          rows={3}
          value={newGuide.content}
          onChange={(e) => setNewGuide({ ...newGuide, content: e.target.value })}
          aria-label="Содержание и ключевые советы гайда" placeholder="Содержание и ключевые советы гайда..."
          className={inputCls}
        />

        <button
          type="button"
          onClick={handleAddGuide}
          className="ui-primary min-h-10 px-5 text-xs cursor-pointer"
        >
          {editingGuide ? 'Сохранить изменения' : 'Опубликовать гайд'}
        </button>
        {editingGuide && <button type="button" className="text-sm text-gray-200" onClick={() => {
          setEditingGuide(null);
          setNewGuide({ ...newGuide, title: '', content: '' });
        }}>Отменить</button>}

        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          {guidesList.map((g) => (
            <div
              key={g.id}
              className="p-3 rounded-xl bg-black/40 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{g.title}</p>
                <p className="text-[10px] text-gray-400">
                  {g.category} · Автор: {g.author}
                </p>
              </div>
              <button type="button" className="text-xs text-accent-light"
                onClick={() => {
                  setEditingGuide(g.id);
                  setNewGuide(g);
                }}>
                Изменить
              </button>
              <button
                type="button"
                aria-label="Удалить гайд"
                disabled={editingGuide === g.id}
                onClick={() => handleDeleteGuide(g.id)}
                className="p-1.5 text-gray-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useRef, useState, type ChangeEvent } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
// Настройки: палитра, внешний вид, данные и аккаунт (выход через auth-контекст)
import { useNavigate } from 'react-router-dom';
import { Palette, Database, LogOut, Download, Upload, RotateCcw, Trash2, Brush } from 'lucide-react';
import { useSettings, applyReduceMotion } from '../hooks/useSettings';
import { PALETTES, applyPalette, PaletteId } from '../utils/palette';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const Toggle = ({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={() => onChange(!on)}
    className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl bg-bg-secondary/90 border border-glass-border hover:border-[rgb(var(--rim)/35%)] transition-colors focus-ring text-left"
  >
    <span className="min-w-0">
      <span className="block text-sm font-semibold text-ivory">{label}</span>
      <span className="block text-xs text-gray-300 mt-0.5">{hint}</span>
    </span>
    <span className={`relative w-11 h-6 shrink-0 rounded-full border transition-colors ${on ? 'bg-ivory border-ivory' : 'bg-bg border-glass-border'}`}>
      <span className={`absolute top-[2px] left-0 w-4 h-4 my-[1px] rounded-full shadow transition-transform duration-200 ${on ? 'translate-x-[23px] bg-bg' : 'translate-x-[3px] bg-gray-400'}`} />
    </span>
  </button>
);

const ActionButton = ({ icon: Icon, label, onClick, danger }: { icon: any; label: string; onClick: () => void; danger?: boolean }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-3 p-4 rounded-2xl border transition-colors focus-ring text-left ${
      danger
        ? 'bg-rose-500/10 border-rose-500/25 text-rose-300 hover:bg-rose-500/20'
        : 'bg-bg-secondary/90 border-glass-border text-ivory hover:border-[rgb(var(--rim)/35%)]'
    }`}
  >
    <Icon size={18} className="shrink-0" />
    <span className="text-sm font-medium">{label}</span>
  </button>
);

export const SettingsPage = () => {
  useDocumentMeta({
    title: 'Настройки',
    description: 'Палитра интерфейса, анимации и резервная копия локальных данных Stellar Wiki.',
  });

  const [settings, setSettings] = useSettings();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  const set = (patch: Partial<typeof settings>) => setSettings({ ...settings, ...patch });

  const exportBackup = () => {
    const data = {
      profile: localStorage.getItem('ww_profile'),
      profileCustom: localStorage.getItem('ww_profile_custom_v2'),
      mapCollected: localStorage.getItem('ww_map_collected'),
      settings: localStorage.getItem('ww_settings'),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wuwa-wiki-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
      const entries: Array<[string, unknown]> = [
        ['ww_profile', parsed.profile],
        ['ww_profile_custom_v2', parsed.profileCustom],
        ['ww_map_collected', parsed.mapCollected],
        ['ww_settings', parsed.settings],
      ];
      let restored = 0;
      for (const [key, val] of entries) {
        if (typeof val === 'string' && val.trim()) {
          localStorage.setItem(key, val);
          restored += 1;
        }
      }
      if (!restored) {
        setBackupNotice('В файле не найдено данных профиля или карты.');
        return;
      }
      window.location.reload();
    } catch {
      setBackupNotice('Не удалось прочитать файл бэкапа (нужен JSON от Stellar Wiki).');
    }
  };

  const resetMap = () => {
    if (window.confirm('Сбросить весь прогресс карты (отметки «собрано»)?')) {
      localStorage.removeItem('ww_map_collected');
      window.location.reload();
    }
  };

  const resetProfile = () => {
    if (window.confirm('Сбросить профиль и ростер до значений по умолчанию?')) {
      localStorage.removeItem('ww_profile');
      window.location.reload();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-3xl pb-8">
      <div className="glass-panel p-5 sm:p-6 space-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0b892]">
          <Palette size={13} aria-hidden="true" /> Параметры терминала
        </span>
        <PageHeader title="Настройки" description="Всё хранится локально в твоём браузере" />
      </div>

      <section className="glass-panel p-5 sm:p-6 space-y-3">
        <h3 className="flex items-center gap-2 ui-label uppercase">
          <Brush size={15} className="text-[#e0b892]" /> Палитра акцента
        </h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {(Object.keys(PALETTES) as PaletteId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => { set({ palette: id }); applyPalette(id); }}
              className={`p-4 rounded-2xl border flex items-center gap-3 transition-colors focus-ring ${
                settings.palette === id
                  ? 'border-ivory/70 bg-white/[0.08]'
                  : 'bg-bg-secondary/90 border-glass-border hover:border-[rgb(var(--rim)/35%)]'
              }`}
              aria-pressed={settings.palette === id}
            >
              <span
                className="w-8 h-8 rounded-full border border-white/20 shrink-0"
                style={{ background: `linear-gradient(135deg, ${PALETTES[id].swatch}, #0d0d0f)` }}
              />
              <span className="text-sm font-semibold text-ivory text-left">{PALETTES[id].label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="glass-panel p-5 sm:p-6 space-y-3">
        <h3 className="flex items-center gap-2 ui-label uppercase">
          <Palette size={15} className="text-[#e0b892]" /> Внешний вид
        </h3>
        <Toggle
          on={settings.reduceMotion}
          onChange={(v) => { set({ reduceMotion: v }); applyReduceMotion(v); }}
          label="Уменьшить анимации"
          hint="Останавливает движение звёзд и световых волн, отключает переходы"
        />
        <Toggle
          on={settings.showMetaBadge}
          onChange={(v) => set({ showMetaBadge: v })}
          label="Бейдж тира T0–T3 на карточках"
          hint="Показывать актуальный ранг тир-листа в каталоге персонажей"
        />
      </section>

      <section className="glass-panel p-5 sm:p-6 space-y-3">
        <h3 className="flex items-center gap-2 ui-label uppercase">
          <Database size={15} className="text-[#e0b892]" /> Данные и аккаунт
        </h3>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportBackup}
          hidden
        />
        {backupNotice && (
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2">
            {backupNotice}
          </p>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          <ActionButton icon={Download} label="Скачать бэкап прогресса" onClick={exportBackup} />
          <ActionButton icon={Upload} label="Восстановить из бэкапа" onClick={() => importInputRef.current?.click()} />
          <ActionButton icon={RotateCcw} label="Сбросить прогресс карты" onClick={resetMap} />
          <ActionButton icon={Trash2} label="Сбросить профиль и ростер" onClick={resetProfile} danger />
          <ActionButton icon={LogOut} label="Выйти из аккаунта" onClick={handleLogout} danger />
        </div>
      </section>
    </div>
  );
};
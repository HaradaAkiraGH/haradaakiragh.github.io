import { useRef, useState, type ChangeEvent } from 'react';
import { Download, FolderArchive, Upload } from 'lucide-react';
import { makeBackup, inspectBackup, restoreBackup, type BackupEntry } from '../../utils/localBackup';

export function BackupPanel() {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<BackupEntry[] | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const save = () => {
    try {
      const snapshot = makeBackup(localStorage);
      const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
      const anchor = document.createElement('a');
      anchor.download = 'wuwa-wiki-backup.json';
      anchor.href = url;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice('Файл подготовлен к скачиванию.');
    } catch { setNotice('Браузер не разрешил экспорт данных.'); }
  };
  const open = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPreview(null); setNotice(''); setBusy(true);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Файл больше 20 МБ. Выберите бэкап Stellar Wiki.');
      setPreview(inspectBackup(await file.text()));
    } catch (error) {
      setNotice(error instanceof SyntaxError ? 'Файл не является корректным JSON.' : error instanceof Error ? error.message : 'Не удалось прочитать файл.');
    } finally { setBusy(false); }
  };
  const apply = () => {
    if (!preview) return;
    try { restoreBackup(preview, localStorage); window.location.reload(); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Не удалось восстановить файл.'); }
  };
  return <section className="glass-panel p-5 sm:p-6 space-y-4" aria-labelledby="backup-heading">
    <div><p className="flex items-center gap-2 ui-label text-accent-light"><FolderArchive size={16}/>Локальная копия</p>
      <h2 id="backup-heading" className="mt-2 text-xl font-bold text-ivory">Экспорт и восстановление бэкапа</h2>
      <p className="text-sm text-gray-300 mt-2">Профиль, его оформление, отметки карты и настройки сохраняются в JSON. Данные входа в файл не попадают.</p></div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="ui-primary focus-ring" onClick={save}><Download size={16}/> Скачать бэкап прогресса</button>
      <button type="button" className="ui-secondary focus-ring" onClick={() => input.current?.click()} disabled={busy}><Upload size={16}/> Восстановить из бэкапа</button>
    </div>
    <input ref={input} type="file" aria-label="Файл бэкапа Stellar Wiki" accept="application/json,.json" hidden onChange={open}/>
    {preview && <div className="rounded-xl border border-accent/35 bg-bg-secondary p-4 space-y-3">
      <h3 className="font-semibold">Проверить перед восстановлением</h3>
      <p className="text-sm text-gray-300">Будут заменены только перечисленные разделы: {preview.map(e => e.label).join(', ')}.</p>
      <div className="flex flex-wrap gap-2"><button type="button" className="ui-primary focus-ring" onClick={apply}>Применить и перезагрузить</button>
        <button type="button" className="ui-secondary focus-ring" onClick={() => {setPreview(null); setNotice('Восстановление отменено.');}}>Отмена</button></div>
    </div>}
    {notice && <p role="status" className="text-sm text-ivory">{notice}</p>}
  </section>;
}

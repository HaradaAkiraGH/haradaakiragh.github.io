# HANDOFF.md — Фикс радио, бэкапа и запуск `stellarwiki.ru` (17.12.2026)

17 декабря 2026 года · Antigravity · После `9d35dae`

## Что сделано (17.12.2026)
- **Solaris-3 Radio (`Sidebar.tsx`)**:
  - Убран `autoPlay` с `<audio>`, разделены эффекты громкости/mute и автозапуска (`[bgmEnabled]`), жесты внутри `[data-radio-controls]` исключены из capture-разблокировки.
  - Починены Пауза, Mute (восстанавливает `15%`, если громкость была `0%`) и ползунок (`<= 0` синхронно включает `muted`).
- **Настройки и перенос профиля (`SettingsPage.tsx`)**:
  - В `exportBackup()` включён `profileCustom` (`ww_profile_custom_v2`), добавлена кнопка **«Восстановить из бэкапа»** (импорт JSON с проверкой формата).
  - Важно: аватар, баннер, титул, `UID/UL` и карта (`ww_profile_custom_v2`, `ww_profile`, `ww_map_collected`, `ww_settings`) живут в `localStorage` домена (`haradaakiragh.github.io` vs `stellarwiki.ru`); сервер Supabase хранит только аккаунт, `22/61` ростер, крутки и правки бестиария/героев.

## Предыдущий этап (15.12.2026, база `5e759d7` → `9d35dae`)
- **Домен `stellarwiki.ru`**: подключён HTTPS + CNAME на GitHub Pages, CORS в `supabase/functions/auth-api/index.ts`, `server/index.ts` и `buildCard.ts`.
- **Витрина, навигация и скролл (`HeroSpotlight`, `Layout`, `Modal`, `Sidebar`, `BestiaryPage`, `AdminPage`)**: фиксированная высота баннеров, RAF-автопрокрутка, `scrollTo(0, 0)` по маршруту, отмена полосы сверху, плавное сворачивание сайдбара.
- **Мета, Новости, Калькулятор Эхо (`MetaPage`, `NewsPage`, `DamageCalculator`, `SubstatRow`)**: группировка команд по тирам, Фаза II 3.8 + декабрьские новости 4.0, Crit DMG `266%`, ручной ввод сабстатов со снапом к роллам.

## Проверки
- `npx oxlint src`: `0` ошибок, `0` предупреждений. `npm run build`: `0` ошибок.
- Все файлы `< 360` строк (`Sidebar.tsx` — 352, `SettingsPage.tsx` — 203); `/login` и `public/` не изменялись.

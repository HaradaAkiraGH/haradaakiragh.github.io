# STATE.md — Паспорт проекта Stellar Wiki (`wuwa-wiki`)

> Держи этот файл коротким (до ~60 строк). Обновляй только при изменении архитектуры, модулей или известных блокеров.

## Стек и команды
- **Frontend:** React 19, Vite 8, TypeScript, Tailwind CSS 3, React Router 7, Framer Motion, Leaflet / React-Leaflet, Lucide React, Zod.
- **Backend / Auth:** локальный Express + libSQL (`server/index.ts`, `server/db.ts`), а также Supabase Edge Function (`supabase/functions/auth-api/index.ts`).
- **Сборка и линтер (обязательны после задач):**
  - `npm run build` (`tsc -b && vite build`)
  - `npx oxlint src`
  - Dev: `npm run dev` (фронт), `npm run server` (API), `npm run dev:all` (всё сразу).

## Структура проекта
- `src/App.tsx` — роутинг с `AuthProvider` и `Guard` (`/login`, `/build/:code`, `/home`, `/characters`, `/characters/:id`, `/trainer/:teamId`, `/pulls`, `/bestiary`, `/admin`, `/calculator`, `/map`, `/meta`, `/profile`, `/settings`, `/news`, `/guides`).
- `src/pages/` — страницы приложения.
- `src/components/` — `AuthProvider.tsx`, `admin/`, `auth/`, `bestiary/`, `calculator/`, `characters/`, `home/`, `layout/`, `map/`, `profile/`, `pulls/`, `ui/`.
- `src/data/` — статические каталоги и данные (`characters.ts`, `characterDetails.ts`, `prydwenMeta.ts`, `map.ts`, `materialsCatalog.ts`, `teams.ts`, `teamRotations.ts`, `guides.ts`, `news.ts`, `lore.ts`, `overrides.ts` и др.).
- `src/hooks/` — `useAuth.ts`, `admin/`, `useSettings.ts`, `useLocalStorage.ts`, `useDocumentMeta.ts`, `useBestiaryEntries.ts`, `useBestiaryCatalog.ts`.
- `src/utils/` — API, расчёт урона, крутки, палитры, аудио и общие утилиты.
- Вне репозитория (`../`): лежат папки `../полезные файлы для сайта/` и `../референс/`.

## Текущие локальные модули
- Пресеты обоев и обсерватория: `utils/wallpaper.ts`, `components/layout/BackgroundFX.tsx`.
- Эхо: `utils/echoRolls.ts`, `utils/echoElements.ts`, `utils/echoDamageScenario.ts`.
- Бэкап настроек: `components/settings/BackupPanel.tsx`, `utils/localBackup.ts`.
- Справочные статы и шкалы навыков 3.8.9: `data/resonatorReference.ts`.
- Материалы: `data/materialsCatalogData.ts`; Leaflet — отдельный ленивый чанк.
- Доменная и локальная браузерная проверка: `scripts/domain-checks.mjs`, `scripts/qa/`.

## Ограничения
- Подробные правила кода и ограничения (`git push` / деплой) — в `AGENTS.md`.

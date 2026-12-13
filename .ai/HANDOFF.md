# HANDOFF.md — Stellar Wiki

- 14 декабря 2026 года · Codex + Antigravity · Волна 2.4 «Профиль, контент и админка» завершена (закрыты все этапы 2.1–2.4).
- ProfileOverview и ProfilePage объединены на нейтральных дефолтах в `utils/profileOverview.ts` (убраны чужой UID/ник/часы/предустановленная витрина при чистой сессии). `ProfilePage.tsx` сокращён до 23 строк, модули вынесены в `components/profile/*` и `utils/profileImage.ts`.
- `CharacterCard` учитывает `showMetaBadge` из `useSettings`. В `AuthProvider` и `LoginPage` флажок «Запомнить меня» переключает хранение между `localStorage` и `sessionStorage`.
- Маршрут `/admin` защищён компонентом `AdminRoute` в `App.tsx` (проверка `user?.role === 'admin'` до отрисовки редактора).
- Локальные публикации `adminCmsStorage` подключены к `NewsPage`, `GuidesPage` и `AdminPage` через `utils/publications.ts`. Завершённые баннеры перенесены в «Архив баннеров» с пустым состоянием для «Активные баннеры».
- Повышен контраст мелких подписей и страницы 404 (`SettingsPage`, `NewsPage`, `TeamRotationTrainer`, `NotFoundPage`). Видеофон и его слои не изменялись.
- Проверено Antigravity перед коммитом: `npm run build` (`vite v8.3.3`) — 0 ошибок, `npx oxlint src` по 97 файлам — 0 ошибок и 0 предупреждений, `git diff --check` без замечаний. Playwright-проверка Codex (1440×900 и 375×812) пройдена на тестовых ответах API без ошибок консоли и переполнения.
- При желании следующим этапом можно вынести декомпозицию `pages/AdminPage.tsx`, `pages/LoginPage.tsx` и `components/characters/CharacterTabs.tsx`.
- Публикация через `.github/workflows/deploy.yml` по SHA коммита `main`.

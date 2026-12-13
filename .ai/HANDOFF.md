# HANDOFF.md — Stellar Wiki

- 14 декабря 2026 года · Codex · 2.1 завершена. Следующая задача — 2.2 «Энциклопедия» из TASKS.md.
- AUDIT_REPORT.md содержит результаты проверки 17 страниц, подтверждённые дефекты и размеры крупных файлов. В TASKS.md выделены три волны.
- В index.html, src/index.css, tailwind.config.js и src/assets/fonts подключены локальные Inter и Manrope с кириллицей и латиницей. Лицензии в public/licenses.
- В components/ui и layout добавлены Modal, PageHeader, SegmentedTabs, обновлены поиск и меню. В сетках CharacterCard и BestiaryPage убрано повторное размытие.
- Вынесены AuthProvider, useBestiaryEntries, characterTier, editorDraft и mapCoordinates. Предпросмотр в админке использует переданные арты. STATE.md отражает перенос провайдера.
- npm run build прошёл. npx oxlint src завершился с 0 ошибками и 0 предупреждениями.
- Playwright в Chrome на 1440×900 и 375×812 прошёл 9 ключевых маршрутов повторно. Консоль чистая, ширина документа в пределах экрана, оба видео воспроизводятся. Сессия и личные данные тестовые.
- В 2.2 начать с сортировки тиров, пустых данных и прямых ссылок бестиария. В 2.3 учесть 404 карты на Pages. В 2.4 проверить роль для /admin и чтение публикаций CMS.
- Публикация фронтенда через .github/workflows/deploy.yml при push в main. Статус привязан к SHA в GitHub Actions.

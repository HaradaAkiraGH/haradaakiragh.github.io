# Локальная приёмка Stellar Wiki

Сценарии поднимают Vite preview на свободном порту 127.0.0.1. Они не обращаются к продакшену и не требуют реального аккаунта. Демо-вход проходит через форму приложения. Для теста панели администратора API подменяется **только в браузерном контексте Playwright**, данные синтетические. Тайлы карты тоже тестовые: это проверка поведения интерфейса, не доступности CDN. В отдельном негативном сценарии тайлы сначала возвращают 503, затем загружаются после «Повторить».

Выполняйте из корня проекта в PowerShell. Нужны Node 22.12+ и Chromium/Chrome:
```powershell
npm ci
Remove-Item Env:VITE_API_URL -ErrorAction SilentlyContinue
npm run build
# Инструменты QA устанавливаются в отдельную папку, без изменения зависимостей проекта.
$qa = Join-Path $env:TEMP "stellar-playwright"
npm install --prefix $qa playwright-core@1.66.1
$env:PLAYWRIGHT_MODULE = Join-Path $qa "node_modules/playwright-core/index.mjs"
$env:CHROMIUM = "C:\Program Files\Google\Chrome\Application\chrome.exe" # свой путь к Chrome/Chromium
$env:QA_OUTPUT = Join-Path $env:TEMP "stellar-qa-results"
# Необязательно: тестовый продакшен-билд для локальной админской фикстуры.
$env:VITE_API_URL = "/__qa"
$env:QA_ADMIN_DIST = Join-Path $env:TEMP "stellar-qa-admin"
npx --no-install vite build --outDir $env:QA_ADMIN_DIST
Remove-Item Env:VITE_API_URL
# QA_BASELINE_DIST можно задать равным пути к dist отдельной исходной сборки до изменений.
node scripts/qa/acceptance.mjs
node scripts/qa/edge-cases.mjs
```

JSON-отчёты и опциональные снимки страницы входа сохраняются в QA_OUTPUT. Переменная QA_BASE_REF задаёт исходный git-коммит для сверки пяти защищённых файлов; по умолчанию HEAD. Для сравнения геометрии входа требуются обе сборки. Разный хеш скриншота отмечается отдельно: у страницы есть видео и анимация. Значения времени кадра относятся только к измеренной браузерной сессии. Изолированные UI-тесты не проверяют реальную авторизацию, удалённое сохранение, содержимое внешних тайлов или точность игровых формул.

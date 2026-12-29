# Веб-приложение для учёта бездомных собак в приюте

Структура репозитория

|Папка|Используемые технологии|
|:---|:---|
|client|TypeScript, React, Vite, ESLint, Prettier|
|server|Node.js, Express, node-postgres, ESLint, Prettier|
|database|PostgreSQL|

## Инструкции по запуску

Требования: Node.js, npm, PostgreSQL, созданная база данных.

**Backend**

Перейти в папку сервера
```
cd server
npm install
```

Создать файл .env
```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=(название базы данных)
DB_USER=(имя пользователя)
DB_PASSWORD=(пароль, если нет оставить пустым)
```

Запустить сервер
```
npm run dev
```

Backend будет доступен по адресу `http://localhost:3000`.

**Frontend**

Открыть второй терминал и запустить
```
cd client
npm install
npm run dev
```

Frontend будет доступен по адресу `http://localhost:5173`.

## Команды

`npm run build` — сборка проекта

`npm run lint` — проверка кода ESLint

`npm run format:check` — проверка форматирования без изменения

`npm run format` — форматирование Prettier
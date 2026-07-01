# Сократитель ссылок

Простой сервис коротких ссылок с кириллическими адресами и QR-кодами.

## Запуск

```bash
npm install
cd client && npm install && cd ..
npm run dev      # разработка
npm run build    # сборка
npm start        # продакшен
```

Откройте http://localhost:3000 (или http://localhost:5173 в режиме dev).

## Как работает

1. Вставьте длинную ссылку на главной странице
2. При желании укажите свой короткий адрес (`столовая`, `меню`)
3. Получите короткую ссылку и QR-код
4. Переход по короткой ссылке — мгновенный редирект на исходный URL

## Примеры

```
http://localhost:3000/столовая  →  https://example.com/menu
http://localhost:3000/расписание  →  https://conf2026.ru/schedule
```

## API

```bash
POST /api/shorten
Content-Type: application/json

{ "url": "https://example.com/long/path", "slug": "столовая" }
```

Ответ:

```json
{
  "slug": "столовая",
  "target_url": "https://example.com/long/path",
  "short_url": "http://localhost:3000/столовая",
  "qr_code_base64": "..."
}
```

## Технологии

Node.js, Express, SQLite (better-sqlite3), React, qrcode — всё локально, без CDN.

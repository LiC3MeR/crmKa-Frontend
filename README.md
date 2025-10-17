# Bot Constructor 🤖

Современный блочный конструктор для создания чат-ботов с функцией real-time коллаборации, авторизацией и интеграцией с Telegram.

## 🚀 Особенности

### Frontend
- **Визуальный редактор** - Создавайте ботов с помощью блоков и стрелок
- **Real-time коллаборация** - Работайте вместе с коллегами и видьте их курсоры в реальном времени (как в Figma)
- **Типы блоков**:
  - 🟢 **Точка входа** - Начальный блок с приветствием
  - 🔵 **Сообщение** - Блок с текстом/аудио сообщением
  - 🟣 **Действие** - Блок с действиями (завершение звонка, перевод на оператора и т.д.)
- **Интенты с отдельными стрелками** - Каждый интент имеет свою точку соединения
- **Загрузка аудио** - Добавляйте аудио файлы к сообщениям
- **Современный UI** - Красивый темный интерфейс с градиентами

### Backend
- **JWT Авторизация** - Безопасная регистрация и вход
- **SQLite Database** - Хранение пользователей и ботов
- **RESTful API** - Полный CRUD для ботов
- **WebSocket Gateway** - Real-time коллаборация
- **Telegram Integration** - Тестирование и деплой ботов в Telegram

## 🛠 Технологии

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: Tailwind CSS
- **Flow Editor**: React Flow
- **State Management**: Zustand
- **Real-time**: Socket.io (WebSocket)
- **Backend**: NestJS + TypeScript
- **Database**: SQLite + TypeORM
- **Auth**: JWT + Passport
- **Bot Platform**: Telegram Bot API (Telegraf)

## 📦 Установка и Запуск

### ⚡ Быстрый старт (см. QUICKSTART.md)

```bash
# 1. Установка
npm install
cd backend && npm install && cd ..

# 2. Настройка
cd backend && cp .env.example .env
# Отредактируйте backend/.env (добавьте JWT_SECRET)

# 3. Запуск Backend (терминал 1)
cd backend && npm run start:dev

# 4. Запуск Frontend (терминал 2)
npm run dev:client
```

Откройте: http://localhost:8000

### 📝 Подробная документация

- **QUICKSTART.md** - Быстрый старт за 5 минут
- **ARCHITECTURE.md** - Полная архитектура
- **DEPLOYMENT.md** - Production деплой
- **backend/README.md** - API документация

## 📡 API Endpoints

Backend API доступен на `http://localhost:8001`

- **Auth**: `/auth/register`, `/auth/login`, `/auth/me`
- **Bots**: `/bots` (CRUD операции)
- **Telegram**: `/telegram/:botId/start`, `/telegram/:botId/stop`, `/telegram/:botId/test`
- **WebSocket**: Подключение на `ws://localhost:8001`

## 🎨 Как использовать

1. **Добавьте блоки** - Используйте кнопки на панели инструментов для добавления блоков
2. **Настройте блоки** - Кликните на блок чтобы открыть модальное окно с настройками
3. **Соедините блоки** - Перетащите стрелку от одного блока к другому
4. **Добавьте интенты** - В настройках блока добавьте ключевые слова для перехода
5. **Загрузите аудио** - Добавьте аудио файлы для приветствий и сообщений

## 👥 Коллаборация

Откройте приложение в нескольких вкладках/браузерах чтобы протестировать функцию совместной работы:
- Видьте курсоры других пользователей в реальном времени
- Все изменения синхронизируются моментально
- В правом верхнем углу отображаются активные пользователи

## 🏗 Структура проекта

```
bot_creator/
├── src/
│   ├── components/
│   │   ├── nodes/          # Кастомные компоненты блоков
│   │   ├── FlowEditor.tsx  # Главный редактор
│   │   ├── Toolbar.tsx     # Панель инструментов
│   │   ├── UserCursors.tsx # Курсоры пользователей
│   │   └── NodeConfigModal.tsx # Модальное окно настроек
│   ├── hooks/
│   │   └── useCollaboration.ts # Логика real-time коллаборации
│   ├── store/
│   │   └── useFlowStore.ts # State management
│   └── App.tsx
├── server/
│   └── index.js           # WebSocket сервер
└── package.json
```

## 📝 License

MIT



# Bot Constructor - Архитектура проекта

## 📁 Структура проекта

```
bot_creator/
├── src/                          # Frontend (React + TypeScript)
│   ├── components/
│   │   ├── nodes/               # Custom node components
│   │   │   ├── EntryNode.tsx   # Точка входа с интентами
│   │   │   ├── MessageNode.tsx # Сообщение с интентами
│   │   │   └── ActionNode.tsx  # Действие
│   │   ├── FlowEditor.tsx      # React Flow editor + WebSocket cursors
│   │   ├── Toolbar.tsx         # Панель инструментов
│   │   └── NodeConfigModal.tsx # Модальное окно настройки блоков
│   ├── hooks/
│   │   └── useCollaboration.ts # WebSocket integration
│   ├── store/
│   │   └── useFlowStore.ts     # Zustand state management
│   └── App.tsx
│
├── backend/                      # Backend (NestJS + TypeScript)
│   └── src/
│       ├── auth/                # JWT авторизация
│       │   ├── entities/
│       │   │   └── user.entity.ts
│       │   ├── strategies/
│       │   │   ├── jwt.strategy.ts
│       │   │   └── local.strategy.ts
│       │   ├── guards/
│       │   │   └── jwt-auth.guard.ts
│       │   ├── auth.service.ts
│       │   └── auth.controller.ts
│       │
│       ├── bots/                # CRUD для ботов
│       │   ├── entities/
│       │   │   └── bot.entity.ts
│       │   ├── dto/
│       │   │   ├── create-bot.dto.ts
│       │   │   └── update-bot.dto.ts
│       │   ├── bots.service.ts
│       │   └── bots.controller.ts
│       │
│       ├── collaboration/       # WebSocket Gateway
│       │   ├── collaboration.gateway.ts
│       │   └── collaboration.module.ts
│       │
│       ├── telegram/            # Telegram Bot integration
│       │   ├── telegram.service.ts
│       │   └── telegram.controller.ts
│       │
│       ├── app.module.ts
│       └── main.ts
│
└── server/                       # Old Express server (deprecated)
    └── index.js
```

## 🔄 Потоки данных

### 1. Авторизация

```
User → Frontend → POST /auth/register
                → Backend validates & hashes password
                → Saves to SQLite
                ← Returns user data

User → Frontend → POST /auth/login
                → Backend validates credentials
                → Generates JWT token
                ← Returns token + user data

Frontend stores JWT in localStorage
All protected requests include: Authorization: Bearer <token>
```

### 2. Работа с ботами

```
GET /bots → Returns all user's bots
POST /bots → Create new bot (saves flowData as JSON)
GET /bots/:id → Get bot with parsed flowData
PATCH /bots/:id → Update bot
DELETE /bots/:id → Delete bot
```

### 3. Real-time коллаборация

```
WebSocket Connection → ws://localhost:8001

Client connects
   ↓
Server generates color & name
   ↓
Server sends: init { userId, users, flowState }
   ↓
Client emits: cursor-move { x, y }
   ↓
Server broadcasts: cursor-update to other clients
   ↓
Client emits: nodes-change / edges-change
   ↓
Server broadcasts updates to other clients
```

### 4. Telegram интеграция

```
POST /telegram/:botId/test
   → Service simulates bot response based on flowData
   ← Returns simulated response

POST /telegram/:botId/start
   → Service creates Telegraf instance
   → Parses flowData & sets up handlers
   → Launches bot
   ← Bot is live on Telegram

POST /telegram/:botId/stop
   → Service stops Telegraf instance
   ← Bot is offline
```

## 🗄️ База данных (SQLite)

### Users Table
```sql
- id: UUID (PK)
- email: VARCHAR (UNIQUE)
- password: VARCHAR (hashed)
- name: VARCHAR
- createdAt: TIMESTAMP
- updatedAt: TIMESTAMP
```

### Bots Table
```sql
- id: UUID (PK)
- name: VARCHAR
- description: TEXT
- flowData: TEXT (JSON string)
- telegramBotToken: VARCHAR
- isActive: BOOLEAN
- userId: UUID (FK → users.id)
- createdAt: TIMESTAMP
- updatedAt: TIMESTAMP
```

## 🎨 Frontend компоненты

### FlowEditor
- Использует React Flow для визуального редактора
- Управляет WebSocket соединением
- Отображает курсоры других пользователей в координатах Flow
- Обрабатывает перемещение блоков и соединений

### Custom Nodes
- **EntryNode**: Зеленый блок с интентами, каждый интент имеет свой Handle
- **MessageNode**: Синий блок с сообщением и интентами
- **ActionNode**: Фиолетовый блок для действий

### NodeConfigModal
- Модальное окно для настройки блоков
- Добавление/удаление интентов
- Загрузка аудио файлов
- Выбор типов действий

## 🔐 Безопасность

- **Пароли**: Хэшируются с помощью bcrypt (10 rounds)
- **JWT**: Токены подписываются секретным ключом
- **Авторизация**: Все эндпоинты защищены JwtAuthGuard
- **Валидация**: class-validator для всех DTO
- **CORS**: Настроен для фронтенда

## 🚀 Deployment

### Frontend
```bash
npm run build
# Deploy dist/ to static hosting (Vercel, Netlify, etc.)
```

### Backend
```bash
cd backend
npm run build
npm run start:prod
# Deploy to VPS/Cloud (PM2, Docker, etc.)
```

### Environment Variables (Production)
- `JWT_SECRET`: Strong random string
- `DATABASE_PATH`: Path to SQLite file
- `TELEGRAM_BOT_TOKEN`: From @BotFather
- `CORS_ORIGIN`: Frontend domain
- `NODE_ENV`: production

## 📊 Мониторинг

- Логи NestJS в консоль/файл
- SQLite database size
- Active WebSocket connections
- Active Telegram bots

## 🔮 Будущие улучшения

- [ ] PostgreSQL вместо SQLite для production
- [ ] Redis для WebSocket state
- [ ] Roles & permissions (admin/user)
- [ ] Bot analytics
- [ ] Multi-platform support (WhatsApp, VK, etc.)
- [ ] AI-powered intent recognition
- [ ] Visual bot testing interface
- [ ] Bot templates library


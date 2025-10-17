# 🚀 Deployment Guide - Bot Constructor

## Подготовка к запуску

### 1. Установка зависимостей

#### Frontend
```bash
npm install
```

#### Backend
```bash
cd backend
npm install
```

### 2. Конфигурация Backend

Создайте `.env` файл в папке `backend/`:

```bash
cd backend
cp .env.example .env
```

Отредактируйте `.env`:
```env
PORT=8001
DATABASE_PATH=./database.sqlite
JWT_SECRET=ваш-супер-секретный-ключ-минимум-32-символа
JWT_EXPIRATION=7d
TELEGRAM_BOT_TOKEN=ваш-токен-от-@BotFather
CORS_ORIGIN=http://localhost:8000
NODE_ENV=development
```

**Важно:**
- `JWT_SECRET` - сгенерируйте безопасный ключ (можно использовать: `openssl rand -base64 32`)
- `TELEGRAM_BOT_TOKEN` - получите от @BotFather в Telegram

### 3. Запуск в режиме разработки

#### Вариант 1: Старый сервер (только UI)
```bash
# В корневой папке
npm run dev
```
Открыть: http://localhost:8000

#### Вариант 2: С новым NestJS backend (полная функциональность)

**Терминал 1 - Frontend:**
```bash
npm run dev:client
```

**Терминал 2 - Backend:**
```bash
cd backend
npm run start:dev
```

Frontend: http://localhost:8000  
Backend API: http://localhost:8001

## 📝 Первый запуск

1. Откройте http://localhost:8000
2. Нажмите "Зарегистрироваться"
3. Создайте аккаунт
4. Создайте первого бота
5. Начните строить flow!

## 🔧 Production Deployment

### Frontend (Static Hosting)

#### Vercel / Netlify
```bash
npm run build
# Deploy папку dist/
```

**Environment Variables:**
- `VITE_API_URL`: URL вашего backend API

#### Обновить API URL
```typescript
// src/services/api.ts
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';
```

### Backend (VPS / Cloud)

#### 1. Подготовка сервера
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y nodejs npm nginx certbot python3-certbot-nginx

# Install PM2
sudo npm install -g pm2
```

#### 2. Деплой backend
```bash
cd backend

# Production build
npm run build

# Start with PM2
pm2 start dist/main.js --name bot-constructor-api

# Auto-restart on boot
pm2 startup
pm2 save
```

#### 3. Nginx конфигурация

`/etc/nginx/sites-available/bot-constructor`:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/bot-constructor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# SSL с Let's Encrypt
sudo certbot --nginx -d api.yourdomain.com
```

#### 4. Production Environment Variables

`backend/.env`:
```env
PORT=8001
NODE_ENV=production
DATABASE_PATH=/var/lib/bot-constructor/database.sqlite
JWT_SECRET=your-super-long-and-secure-secret-key-here
JWT_EXPIRATION=7d
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
CORS_ORIGIN=https://yourdomain.com
```

### Docker (Опционально)

#### Backend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/dist ./dist
EXPOSE 8001
CMD ["node", "dist/main"]
```

#### Docker Compose
```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "8001:8001"
    environment:
      - NODE_ENV=production
      - DATABASE_PATH=/data/database.sqlite
    volumes:
      - ./data:/data
    env_file:
      - backend/.env
```

## 📊 Мониторинг

### PM2 Logs
```bash
pm2 logs bot-constructor-api
pm2 monit
```

### Database Backup
```bash
# Автоматический backup SQLite
crontab -e

# Каждый день в 3 AM
0 3 * * * cp /var/lib/bot-constructor/database.sqlite /backups/db-$(date +\%Y\%m\%d).sqlite
```

## 🔒 Безопасность

1. **Firewall:**
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

2. **Rate Limiting** - добавьте в NestJS:
```typescript
// main.ts
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use(limiter);
```

3. **Helmet** для безопасности заголовков:
```bash
npm install helmet
```

```typescript
import helmet from 'helmet';
app.use(helmet());
```

## 📈 Масштабирование

### PostgreSQL вместо SQLite

1. Установить PostgreSQL:
```bash
sudo apt install postgresql
```

2. Обновить TypeORM config:
```typescript
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'botconstructor',
  password: 'password',
  database: 'botconstructor',
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: false, // Use migrations!
})
```

### Redis для WebSocket (multi-instance)
```bash
npm install @socket.io/redis-adapter redis
```

## 🆘 Troubleshooting

### Backend не запускается
```bash
# Проверьте логи
pm2 logs bot-constructor-api

# Проверьте порт
netstat -tulpn | grep 8001
```

### Database ошибки
```bash
# Права на файл
chmod 644 database.sqlite
chown www-data:www-data database.sqlite

# Пересоздать БД
rm database.sqlite
npm run start:dev  # TypeORM создаст заново
```

### WebSocket не работает
- Проверьте CORS_ORIGIN в .env
- Проверьте Nginx config для /socket.io/
- Проверьте firewall

## 📞 Support

При возникновении проблем проверьте:
1. Логи PM2: `pm2 logs`
2. Nginx логи: `/var/log/nginx/error.log`
3. Database permissions
4. Environment variables


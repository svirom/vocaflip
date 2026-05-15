# Vocaflip — Project Context

## Про проєкт
SaaS застосунок для вивчення іноземних мов через фліп-картки (flashcards).
Аналог Anki/Quizlet але з власною базою і шерингом деків.

## Стек
- **Фронтенд:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Бекенд:** Laravel (PHP 8.3, REST API)
- **База даних:** PostgreSQL 16
- **Кешування:** Redis
- **Веб-сервер:** Nginx
- **Середовище:** Docker + WSL2 (Windows)
- **Авторизація:** Laravel Breeze + Sanctum
- **Підписки:** Laravel Cashier + Stripe

## Локальне середовище
- OS: Windows + WSL2 (Ubuntu)
- Проєкт знаходиться в: `~/PROJECTS/vocaflip/`
- Backend: `~/PROJECTS/vocaflip/backend/` (Laravel)
- Frontend: `~/PROJECTS/vocaflip/frontend/` (Next.js)
- Docker конфіг: `~/PROJECTS/vocaflip/docker-compose.yml`

## Docker сервіси
| Сервіс | Контейнер | Порт |
|--------|-----------|------|
| Laravel (PHP-FPM) | vocaflip_app | - |
| Nginx | vocaflip_nginx | 8000:80 |
| PostgreSQL | vocaflip_postgres | 5432:5432 |
| Redis | vocaflip_redis | - |
| Next.js | vocaflip_frontend | 3000:3000 |

## Запуск проєкту
```bash
cd ~/PROJECTS/vocaflip
docker compose up
```

## Корисні команди
```bash
# Запустити міграції
docker exec vocaflip_app php artisan migrate

# Зайти в контейнер
docker exec -it vocaflip_app sh

# Переглянути логи
docker compose logs -f app

# Зупинити контейнери
docker compose down
```

## Схема бази даних

### users
- id (uuid, PK)
- email (varchar, unique)
- name (varchar)
- password (varchar, hashed)
- plan (enum: free/pro)
- native_lang (varchar: uk, en…)
- created_at (timestamp)

### subscriptions
- id (uuid, PK)
- user_id (uuid, FK)
- stripe_id (varchar)
- status (enum: active/canceled)
- plan (varchar: monthly/yearly)
- ends_at (timestamp)

### decks
- id (uuid, PK)
- user_id (uuid, FK) — власник
- title (varchar)
- description (text, nullable)
- lang_from (varchar) — мова оригіналу, напр. en
- lang_to (varchar) — мова перекладу, напр. uk
- is_public (boolean) — публічний шеринг
- cloned_from (uuid, nullable) — звідки клонований
- created_at (timestamp)

### cards
- id (uuid, PK)
- deck_id (uuid, FK)
- front (varchar) — слово/фраза
- back (varchar) — переклад
- example (text, nullable) — приклад речення
- pronunciation (varchar, nullable) — транскрипція
- difficulty (enum: A1/A2/B1/B2/C1/C2, nullable)
- created_at (timestamp)

### card_progress
- id (uuid, PK)
- user_id (uuid, FK)
- card_id (uuid, FK)
- unique(user_id, card_id)
- ease_factor (float, default: 2.5) — SM-2 алгоритм
- interval (int, default: 1) — днів до наступного повторення
- repetitions (int, default: 0)
- next_review (date, nullable)
- last_reviewed (timestamp, nullable)

### tags
- id (uuid, PK)
- user_id (uuid, nullable, FK) — null якщо системний тег
- name (varchar)
- color (varchar) — #hex
- is_system (boolean) — глобальний тег від автора

### card_tags (pivot)
- card_id (uuid, FK)
- tag_id (uuid, FK)
- unique(card_id, tag_id)

## Зв'язки
- users → decks (1 до багатьох)
- decks → cards (1 до багатьох)
- cards ↔ tags (many-to-many через card_tags)
- users + cards → card_progress (1 запис на пару)
- users → subscriptions (1 до 1)

## Функціонал

### Free tier
- Власні деки та картки
- Класичні фліп-картки (показ/переворот)
- Введення перекладу вручну
- Теги/категорії для фільтрації
- Публічні деки — шеринг і клонування

### Paid tier (Pro)
- Dictionary API — автоматичний переклад і приклади
- Spaced repetition (SM-2 алгоритм)
- Більше деків і карток

## Алгоритм навчання
SM-2 (Spaced Repetition) — той самий що використовує Anki.
Поля в card_progress: ease_factor, interval, repetitions, next_review.
Запит карток для навчання: `WHERE next_review <= today AND user_id = ?`

## Монетизація
- Free: базовий функціонал
- Pro: $X/місяць або $X/рік через Stripe
- Laravel Cashier для управління підписками

## Що зроблено
- [x] Визначено стек
- [x] Спроєктовано схему БД
- [x] Встановлено WSL2 + Docker Desktop
- [x] Встановлено PHP 8.3, Composer, Node.js в WSL2
- [x] Створено Laravel проєкт в backend/
- [x] Створено Next.js проєкт в frontend/
- [x] Налаштовано docker-compose.yml
- [x] Всі 5 контейнерів запущені і працюють
- [x] Laravel підключено до PostgreSQL
- [x] Базові міграції Laravel застосовані

## Що далі
- [ ] Знайти UI дизайн / референс (shadcn/ui)
- [ ] Встановити Laravel Breeze для авторизації
- [ ] Написати міграції для наших таблиць
- [ ] Перші API endpoints (decks, cards)
- [ ] Next.js layout і навігація
- [ ] Сторінка деків
- [ ] Сторінка навчання (фліп-картки)
- [ ] SM-2 алгоритм
- [ ] Stripe підписки

## Як використовувати цей файл
Вставляй вміст цього файлу на початку нового чату з Claude
щоб продовжити розробку з повним контекстом проєкту.

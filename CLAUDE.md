# Vocaflip — Project Context

## Про проєкт
SaaS застосунок для вивчення іноземних мов через фліп-картки (flashcards).
Аналог Anki/Quizlet але з власною базою і шерингом деків.

## Стек
- **Фронтенд:** Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui)
- **Бекенд:** Laravel (PHP 8.3, REST API)
- **База даних:** PostgreSQL 16
- **Кешування:** Redis
- **Веб-сервер:** Nginx
- **Середовище:** Docker + WSL2 (Windows)
- **Авторизація:** Laravel Breeze + Sanctum
- **Підписки:** Laravel Cashier + Stripe

## Локальне середовище
- OS: Windows + WSL2 (Ubuntu)
- Проєкт: `~/PROJECTS/vocaflip/`
- Backend: `~/PROJECTS/vocaflip/backend/` (Laravel)
- Frontend: `~/PROJECTS/vocaflip/frontend/` (Next.js)
- Docker конфіг: `~/PROJECTS/vocaflip/docker-compose.yml`

## Docker сервіси
| Сервіс | Контейнер | Порт |
|--------|-----------|------|
| Laravel (PHP-FPM) | vocaflip_app | — |
| Nginx | vocaflip_nginx | 8000:80 |
| PostgreSQL | vocaflip_postgres | 5432:5432 |
| Redis | vocaflip_redis | — |
| Next.js | vocaflip_frontend | 3000:3000 |

## Запуск
```bash
docker compose up
```

## Корисні команди
```bash
docker exec vocaflip_app php artisan migrate
docker exec -it vocaflip_app sh
docker compose logs -f app
docker compose down
```

## Схема бази даних

### users
- id (uuid, PK), email (unique), name, password (hashed)
- plan (enum: free/pro), native_lang (uk/en…), created_at

### subscriptions
- id (uuid), user_id (FK), stripe_id, status (active/canceled)
- plan (monthly/yearly), ends_at

### decks
- id (uuid), user_id (FK), title, description (nullable)
- lang_from, lang_to, is_public (boolean), cloned_from (uuid, nullable), created_at

### cards
- id (uuid), deck_id (FK), front, back
- alternatives (json, nullable) — масив синонімів: `["виглядати", "погляд"]`
- example (nullable), pronunciation (nullable)
- difficulty (enum: A1/A2/B1/B2/C1/C2, nullable), created_at

### card_progress
- id (uuid), user_id (FK), card_id (FK), unique(user_id, card_id)
- ease_factor (float, default 2.5), interval (int, default 1), repetitions (int, default 0)
- next_review (date), last_reviewed (timestamp)

### tags
- id (uuid), user_id (nullable FK — null якщо системний), name, color (#hex), is_system (boolean)

### card_tags (pivot)
- card_id (FK), tag_id (FK), unique(card_id, tag_id)

## Зв'язки
- users → decks (1:N) → cards (1:N)
- cards ↔ tags (M:N через card_tags)
- users + cards → card_progress (1 запис на пару)
- users → subscriptions (1:1)

## Алгоритм SM-2
Поля: ease_factor, interval, repetitions, next_review.
Запит карток: `WHERE next_review <= today AND user_id = ?`

## Функціонал

### Free tier
- Власні деки та картки
- Фліп-картки (показ/переворот) та введення перекладу вручну
- Теги/категорії
- Публічні деки — шеринг і клонування

### Pro tier
- Dictionary API — автоматичний переклад і приклади
- Spaced repetition (SM-2)
- Більше деків і карток

## Монетизація
- Pro: $X/місяць або $X/рік через Stripe + Laravel Cashier

## Статус

### Зроблено
- [x] Стек і схема БД визначені
- [x] WSL2 + Docker Desktop
- [x] Laravel + Next.js проєкти створені
- [x] docker-compose.yml налаштовано, всі 5 контейнерів працюють
- [x] Laravel підключено до PostgreSQL, базові міграції застосовані
- [x] Дизайн і UI концепцію узгоджено
- [x] Структуру навігації і компонентів узгоджено
- [x] Встановлено shadcn/ui (Nova preset, Radix)
- [x] Підключено Plus Jakarta Sans через next/font/google
- [x] globals.css — палітра Vocaflip в @theme, shadcn змінні в :root
- [x] Структура папок frontend: components/layout/, components/ui/
- [x] app/layout.tsx — кореневий layout з html, body, шрифтом
- [x] app/(dashboard)/layout.tsx — DashboardLayout із Sidebar і BottomNav
- [x] app/(auth)/ — Route Group для сторінок авторизації (без sidebar)
- [x] Sidebar.tsx — навігація з usePathname, активний стан
- [x] BottomNav.tsx — мобільна навігація з safe-area-inset-bottom
- [x] app/(dashboard)/decks/page.tsx — заглушка сторінки деків

### Що далі
- [ ] StatCard, ProgressBar, TagPill — мікрокомпоненти
- [ ] DeckCard компонент
- [ ] Page `/decks` — повна верстка
- [ ] DeckForm + Page `/decks/new`
- [ ] CardListItem + CardForm
- [ ] Page `/decks/[id]`
- [ ] FlipCard + SM2Buttons + StudyInput
- [ ] Page `/study/[deckId]`
- [ ] TodayPanel (desktop)
- [ ] PublicDeckCard + Page `/public`
- [ ] Dark mode setup
- [ ] Laravel Breeze для авторизації
- [ ] Auth pages (login/register)
- [ ] Міграції для кастомних таблиць
- [ ] API endpoints (decks, cards)
- [ ] SM-2 алгоритм
- [ ] Stripe підписки

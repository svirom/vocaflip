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
- back (varchar) — основний переклад
- alternatives (json, nullable) — масив синонімів/додаткових перекладів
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

## Навігація (узгоджена)

### Потоки переходів
- `/decks` — тап на картку деку → `/decks/[id]`
- `/decks` — кнопка "Вчити →" на картці деку → `/study/[deckId]`
- `/decks/[id]` — кнопка "Вчити →" у хедері → `/study/[deckId]`
- `/decks/[id]` — тап на рядок картки → `CardForm` (edit mode)
- `/decks/[id]` — кнопка "+ Додати картку" → `CardForm` (create mode)
- `/study/[deckId]` — рендерить `FlipCard` або `StudyInput` залежно від режиму

### Важливо: DeckCard має два тапабельних елементи
```tsx
// Вся картка — тап → /decks/[id]
// Кнопка "Вчити →" — тап → /study/[deckId], потребує e.stopPropagation()
<div onClick={() => router.push(`/decks/${deck.id}`)}>
  ...
  <button onClick={(e) => { e.stopPropagation(); router.push(`/study/${deck.id}`) }}>
    Вчити →
  </button>
</div>
```

## Дизайн

### Стиль
- Мінімалістичний модерн — чисто, багато повітря, без зайвого
- Підтримка світлої і темної теми (shadcn/ui + Tailwind)
- Акцентний колір: зелений #1D9E75
- Заокруглені кути, тонкі бордери (0.5px)
- Без градієнтів і тіней — плоский стиль

### Кольорова палітра (CSS змінні)
```css
:root {
  /* Акцент — зелений */
  --green:       #1D9E75;
  --green-light: #E1F5EE;
  --green-mid:   #9FE1CB;
  --green-dark:  #085041;

  /* Рівень / теги */
  --purple-light: #EEEDFE;
  --purple-mid:   #7F77DD;
  --purple-dark:  #3C3489;

  /* Попередження / amber */
  --amber-light: #FAEEDA;
  --amber-mid:   #EF9F27;
  --amber-dark:  #633806;

  /* Coral (мови, акцент 2) */
  --coral-light: #FAECE7;
  --coral-mid:   #D85A30;

  /* Blue (нові картки) */
  --blue-light: #E6F1FB;
  --blue-mid:   #378ADD;
  --blue-dark:  #0C447C;

  /* Помилка / деструктивне */
  --red-light: #FCEBEB;
  --red-mid:   #E24B4A;
  --red-dark:  #A32D2D;

  /* Фон і текст */
  --bg:      #f8f8f6;   /* сторінка */
  --bg2:     #ffffff;   /* картки, панелі */
  --border:  rgba(0,0,0,0.10);
  --border2: rgba(0,0,0,0.06);
  --text:    #1a1a18;
  --text2:   #6b6b67;
  --text3:   #a0a09b;

  /* Радіуси */
  --radius:    12px;
  --radius-sm: 8px;
}
```

### Використання кольорів по контексту
- **Зелений** — основна дія, прогрес, вивчено, вірна відповідь, теги активні
- **Purple** — рівень складності (A1–C2), diff-pills
- **Amber** — попередження, прогрес "в процесі", серія днів 🔥, нотатки
- **Red** — помилка, невірна відповідь, кнопка "Видалити"
- **Blue** — нові картки в TodayPanel (`badge-new`)
- **Coral** — додаткові мовні бейджики (JA, ES тощо)

### Бейджики мов у PublicDeckCard
Колір бейджика залежить від мови `lang_from`:
- EN → green-light / green-dark
- DE → purple-light / purple-dark
- FR → amber-light / amber-dark
- JA → coral-light / coral-mid
- ES → blue-light / blue-dark
- Інші → bg / text2 (нейтральний)

### UI бібліотека
shadcn/ui — компоненти копіюються в проєкт і стають власним кодом.
Команда встановлення компонента: `npx shadcn@latest add <component>`
Компоненти живуть в `frontend/components/ui/`

### Адаптивність — мобілка vs десктоп
| Елемент | Мобілка | Десктоп |
|---------|---------|---------|
| Навігація | Bottom bar (4 іконки) | Sidebar зліва (180px) |
| Деки | Список з прогрес-баром | Список + панель "Сьогодні" |
| Список карток деку | Full screen список | Таблиця + права панель edit |
| Навчання | Картка по центру екрану | Картка max-width 520px по центру |
| Створення деку | Full screen форма | Модальне вікно поверх затемненого фону |
| Додавання картки | Full screen форма | Права панель (260px) |
| Публічні деки | Список з пошуком | Grid 3 колонки |

Tailwind breakpoint: `md:` (768px+) — основний переломний момент.
```jsx
<aside className="hidden md:flex ...">  // sidebar — тільки десктоп
<nav className="flex md:hidden ...">    // bottom nav — тільки мобілка
```

### Екрани (узгоджені скетчі)

**1. Список деків — `/decks`**
- Статистика вгорі (3 картки): "сьогодні" / "вивчено" / "серія 🔥"
- Кожен дек: emoji-іконка у кольоровому квадраті + назва + мета (к-сть карток, мови EN→UK)
- Другий рядок деку: прогрес-бар (колір залежить від % — зелений/amber/coral) + відсоток + кнопка "Вчити →"
- Тап на картку деку (не на кнопку) → перехід на `/decks/[id]`
- Кнопка "+ Новий дек" внизу списку
- Десктоп: права панель "Сьогодні" (200px) зі списком карток на повторення + кнопка "Почати сесію →"

**2. Список карток деку — `/decks/[id]`**
- Хедер: emoji + назва деку + мови + к-сть карток + прогрес-бар + кнопка "Вчити →"
- Мобілка: список рядків (front + back + синоніми + теги + progress-dot) → тап → edit
- Десктоп: таблиця з колонками Слово / Переклад / Теги / Рівень; тап → права панель edit (260px)
- Виділений рядок на десктопі підсвічується зеленим (`green-light`)
- `CardForm` edit має кнопку "Видалити картку" (червона, деструктивна)

**3. Навчання — фліп-картка — `/study/[deckId]?mode=flip`**
- Прогрес-бар вгорі + лічильник "12 / 34"
- Теги картки як пілюлі
- Картка по центру: слово (великий шрифт) + транскрипція + приклад речення (курсив)
- Підказка "Торкнись щоб побачити переклад" / "Клікни" (desktop)
- Після перевороту: основний переклад (велика зелена пілюля) + синоніми (менші сірі пілюлі)
- SM-2 кнопки з'являються після перевороту: Важко / Ок / Легко (з кількістю днів)
- Десктоп: контент max-width 520px, центрується; перемикач режиму у topbar

**4. Навчання — введення перекладу — `/study/[deckId]?mode=input`**
Три стани:
- **Idle:** поле пусте + кнопка "Перевірити" неактивна (сірий фон) + "Пропустити →"
- **Вірно:** поле зеленіє (green-light бордер + green-dark текст) + блок "Правильно!" + всі варіанти як пілюлі (відповідь юзера — зелена з ✓, решта — білі) + SM-2 кнопки
- **Невірно:** поле червоніє (red border) + блок "Не зовсім..." + варіанти (відповідь юзера — закреслена червона, правильні — білі) + SM-2 кнопки

**5. Створення деку — `/decks/new`**
- Назва (обов'язково), опис (необов'язково)
- Вибір мов: [мова від] → [мова до] (grid 1fr auto 1fr)
- Toggle: "Публічний дек" (увімкнено за замовч.) — "Інші зможуть клонувати"
- Toggle: "Spaced repetition" (вимкнено для free) — "SM-2 алгоритм · Pro"
- Кнопка "Створити дек"
- Десктоп: модальне вікно з затемненим фоном, кнопки "Скасувати" + "Створити дек"

**6. Додавання/редагування картки — `CardForm`**
- Живий preview картки вгорі (front + транскрипція + роздільник + back)
- Плашка Dictionary API (тільки Pro, зелений фон): "Dictionary API знайшов переклад · Pro ✓"
- Поля розміщені попарно у grid 1fr 1fr: Слово | Транскрипція
- Переклади — пілюлі з × для видалення + кнопка "+ додати"
- Підказка під полем: "Будь-який варіант вважається правильним"
- Рівень A1–C2 — горизонтальний ряд пілюль (active: purple-light/purple-dark)
- Теги — пілюлі з кольором + "+ тег" з dashed border
- Create mode: кнопка "Зберегти і додати ще"
- Edit mode: "Зберегти зміни" (зелена) + "Видалити картку" (red-light, red-dark border)
- Десктоп: права панель 260px з тими самими полями + footer з кнопками

**7. Публічні деки — `/public`**
- Пошук + фільтри по мові (таблетки: Всі / EN / DE / FR / B1-B2)
- Мобілка: вертикальний список карток
- Десктоп: grid 3 колонки
- Кожна картка: назва + бейджик мови (колір по мові) + автор + к-сть карток + рейтинг ★ + к-сть клонів + кнопка "Клонувати"

### Прогрес-дот картки у `/decks/[id]`
Маленький кольоровий кружечок зліва від кожного рядка картки:
| Колір | Стан | Умова |
|-------|------|-------|
| `--green` | Вивчено | `interval ≥ 7` |
| `--amber-mid` | В процесі | `interval 2–6` |
| `--red-mid` | Складна | `ease_factor < 2.0` |
| `--border2` (сірий) | Нова | `repetitions = 0` |

### TodayPanel (desktop, `/decks`)
- Заголовок "Сьогодні" + посилання "47 карток"
- Список слів: progress-dot + слово + бейджик (повтор: amber / нове: blue)
- Кнопка "Почати сесію →" (зелена, внизу панелі)
- Ширина: 200px, border-left

### Переклади (синоніми)
Поле `back` — основний переклад.
Поле `alternatives` (JSON) — масив додаткових варіантів: `["виглядати", "погляд"]`
При перевірці вручну: будь-який з варіантів вважається правильним.
Після відповіді: показуємо всі варіанти, відповідь юзера підсвічена.
На back стороні flip-картки: основний переклад як велика зелена пілюля, синоніми як менші сірі пілюлі.

## Структура фронтенду (Trello-картки)

### 🏗️ Layout
- **AppShell** — sidebar (desktop) + bottom nav (mobile), адаптивність
- **Dark mode setup** — Tailwind dark mode + CSS vars

### 📄 Pages
- **`/decks`** — список деків + статистика + TodayPanel (desktop)
- **`/decks/[id]`** — список карток деку + deck header + CardForm
- **`/decks/new`** — створення деку (або модалка на desktop)
- **`/study/[deckId]`** — сесія навчання, рендерить FlipCard або StudyInput
- **`/public`** — публічні деки з пошуком і фільтрами
- **`/login`** + **`/register`** — авторизація (стилізація Breeze)

### 🧩 Components
- **`DeckCard`** — картка деку з прогрес-баром; два тапабельних елементи: вся картка → `/decks/[id]`, кнопка "Вчити →" → `/study/[deckId]` (e.stopPropagation)
- **`DeckForm`** — форма створення/редагування деку
- **`CardListItem`** — рядок картки у списку `/decks/[id]`: front + back + синоніми + теги + рівень
- **`CardForm`** — форма додавання/редагування картки з preview; create mode: "Зберегти і додати ще", edit mode: "Зберегти зміни" + "Видалити картку"
- **`FlipCard`** — фліп-картка; front: слово + транскрипція + приклад; back: основний переклад (велика пілюля) + синоніми (менші пілюлі)
- **`StudyInput`** — введення перекладу, 3 стани: idle / correct / wrong
- **`SM2Buttons`** — кнопки Важко / Ок / Легко з днями; використовується в FlipCard і StudyInput
- **`TodayPanel`** — права панель desktop на `/decks`: список карток на сьогодні + кнопка "Почати сесію"
- **`StatCard`** — картка статистики (всього / сьогодні / прогрес / серія)
- **`ProgressBar`** — прогрес-бар деку
- **`TagPill`** — тег як пілюля
- **`PublicDeckCard`** — картка публічного деку з кнопкою "Клонувати"
- **`LanguageSelector`** — вибір мови від/до (у формі деку)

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
- [x] Узгоджено дизайн і UI концепцію
- [x] Узгоджено структуру навігації і компонентів
- [x] Встановлено shadcn/ui (Nova preset, Radix)
- [x] Підключено Plus Jakarta Sans через next/font/google
- [x] Налаштовано globals.css — палітра Vocaflip в @theme, shadcn змінні в :root
- [x] Структура папок frontend: components/layout/, components/ui/
- [x] app/layout.tsx — кореневий layout з html, body, шрифтом
- [x] app/(dashboard)/layout.tsx — DashboardLayout із Sidebar і BottomNav
- [x] app/(auth)/ — Route Group для сторінок авторизації (без sidebar)
- [x] components/layout/Sidebar.tsx — навігація з usePathname, активний стан
- [x] components/layout/BottomNav.tsx — мобільна навігація з safe-area-inset-bottom
- [x] app/(dashboard)/decks/page.tsx — заглушка сторінки деків

## Що далі
- [ ] StatCard — картка статистики (всього / сьогодні / прогрес / серія)
- [ ] ProgressBar — прогрес-бар деку
- [ ] TagPill — тег як пілюля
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
- [ ] Встановити Laravel Breeze для авторизації
- [ ] Auth pages (login/register)
- [ ] Написати міграції для наших таблиць
- [ ] Перші API endpoints (decks, cards)
- [ ] SM-2 алгоритм
- [ ] Stripe підписки

## Як використовувати цей файл
Вставляй вміст цього файлу на початку нового чату з Claude
щоб продовжити розробку з повним контекстом проєкту.

# Vocaflip Frontend

## UI бібліотека
shadcn/ui — компоненти копіюються в проєкт (`frontend/components/ui/`).
Встановлення: `npx shadcn@latest add <component>`

## Дизайн

### Стиль
- Мінімалістичний модерн — чисто, багато повітря, без зайвого
- Підтримка світлої і темної теми (shadcn/ui + Tailwind)
- Акцентний колір: зелений #1D9E75
- Заокруглені кути, тонкі бордери (0.5px)
- Без градієнтів і тіней — плоский стиль

### CSS змінні
```css
:root {
  --green:        #1D9E75;
  --green-light:  #E1F5EE;
  --green-mid:    #9FE1CB;
  --green-dark:   #085041;

  --purple-light: #EEEDFE;
  --purple-mid:   #7F77DD;
  --purple-dark:  #3C3489;

  --amber-light:  #FAEEDA;
  --amber-mid:    #EF9F27;
  --amber-dark:   #633806;

  --coral-light:  #FAECE7;
  --coral-mid:    #D85A30;

  --blue-light:   #E6F1FB;
  --blue-mid:     #378ADD;
  --blue-dark:    #0C447C;

  --red-light:    #FCEBEB;
  --red-mid:      #E24B4A;
  --red-dark:     #A32D2D;

  --bg:      #f8f8f6;
  --bg2:     #ffffff;
  --border:  rgba(0,0,0,0.10);
  --border2: rgba(0,0,0,0.06);
  --text:    #1a1a18;
  --text2:   #6b6b67;
  --text3:   #a0a09b;

  --radius:    12px;
  --radius-sm: 8px;
}
```

### Використання кольорів
- **Зелений** — основна дія, прогрес, вивчено, вірна відповідь, активні теги
- **Purple** — рівень складності (A1–C2), diff-pills
- **Amber** — попередження, прогрес "в процесі", серія днів 🔥
- **Red** — помилка, невірна відповідь, кнопка "Видалити"
- **Blue** — нові картки в TodayPanel (badge-new)
- **Coral** — мовні бейджики (JA, ES тощо)

### Бейджики мов (PublicDeckCard)
| Мова | Колір |
|------|-------|
| EN | green-light / green-dark |
| DE | purple-light / purple-dark |
| FR | amber-light / amber-dark |
| JA | coral-light / coral-mid |
| ES | blue-light / blue-dark |
| Інші | bg / text2 |

## Адаптивність
Breakpoint: `md:` (768px+) — основний переломний момент.

```jsx
<aside className="hidden md:flex ...">  // sidebar — тільки десктоп
<nav className="flex md:hidden ...">    // bottom nav — тільки мобілка
```

| Елемент | Мобілка | Десктоп |
|---------|---------|---------|
| Навігація | Bottom bar (4 іконки) | Sidebar зліва (180px) |
| Деки | Список з прогрес-баром | Список + TodayPanel (200px) |
| Список карток деку | Full screen список | Таблиця + права панель edit (260px) |
| Навчання | Картка по центру | max-width 520px по центру |
| Створення деку | Full screen форма | Модальне вікно |
| Додавання картки | Full screen форма | Права панель (260px) |
| Публічні деки | Список з пошуком | Grid 3 колонки |

## Навігація

### Маршрути
- `/decks` — список деків
- `/decks/[id]` — список карток деку
- `/decks/new` — створення деку
- `/study/[deckId]?mode=flip|input` — сесія навчання
- `/public` — публічні деки
- `/login`, `/register` — авторизація

### Потоки переходів
- `/decks` → тап на картку деку → `/decks/[id]`
- `/decks` → кнопка "Вчити →" → `/study/[deckId]`
- `/decks/[id]` → кнопка "Вчити →" → `/study/[deckId]`
- `/decks/[id]` → тап на рядок картки → `CardForm` (edit)
- `/decks/[id]` → "+ Додати картку" → `CardForm` (create)

### DeckCard — два тапабельних елементи
```tsx
// Вся картка → /decks/[id]
// Кнопка "Вчити →" → /study/[deckId] (потребує e.stopPropagation)
<div onClick={() => router.push(`/decks/${deck.id}`)}>
  <button onClick={(e) => { e.stopPropagation(); router.push(`/study/${deck.id}`) }}>
    Вчити →
  </button>
</div>
```

## Компоненти

| Компонент | Опис |
|-----------|------|
| **AppShell** | sidebar (desktop) + bottom nav (mobile) |
| **DeckCard** | картка деку з прогрес-баром; два тапабельних елементи |
| **DeckForm** | форма створення/редагування деку |
| **CardListItem** | рядок картки: front + back + синоніми + теги + рівень + progress-dot |
| **CardForm** | форма картки з live preview; create: "Зберегти і додати ще"; edit: "Зберегти зміни" + "Видалити картку" |
| **FlipCard** | front: слово + транскрипція + приклад; back: переклад (велика зелена пілюля) + синоніми (сірі пілюлі) |
| **StudyInput** | введення перекладу; 3 стани: idle / correct / wrong |
| **SM2Buttons** | Важко / Ок / Легко з кількістю днів; використовується в FlipCard і StudyInput |
| **TodayPanel** | desktop, `/decks`: список карток на сьогодні + "Почати сесію →"; ширина 200px |
| **StatCard** | картка статистики (всього / сьогодні / прогрес / серія) |
| **ProgressBar** | прогрес-бар деку |
| **TagPill** | тег як пілюля з кольором |
| **PublicDeckCard** | картка публічного деку з кнопкою "Клонувати" |
| **LanguageSelector** | вибір мови від/до (у формі деку) |

## Екрани

### `/decks` — список деків
- Статистика вгорі (3 StatCard): сьогодні / вивчено / серія 🔥
- Кожен DeckCard: emoji + назва + мети (к-сть карток, EN→UK) + ProgressBar + % + кнопка "Вчити →"
- Кнопка "+ Новий дек" внизу
- Desktop: права панель TodayPanel (200px, border-left)

### `/decks/[id]` — список карток деку
- Хедер: emoji + назва + мови + к-сть карток + ProgressBar + "Вчити →"
- Mobile: список CardListItem → тап → edit
- Desktop: таблиця (Слово / Переклад / Теги / Рівень) → тап → права панель CardForm (260px)
- Виділений рядок підсвічується green-light

### Progress-dot у CardListItem
| Колір | Стан | Умова |
|-------|------|-------|
| --green | Вивчено | interval ≥ 7 |
| --amber-mid | В процесі | interval 2–6 |
| --red-mid | Складна | ease_factor < 2.0 |
| --border2 (сірий) | Нова | repetitions = 0 |

### `/study/[deckId]?mode=flip` — фліп-картка
- ProgressBar + лічильник "12 / 34"
- Теги картки як пілюлі
- Картка: слово (великий шрифт) + транскрипція + приклад (курсив)
- Підказка "Торкнись щоб побачити переклад"
- Після перевороту: переклад (велика зелена пілюля) + синоніми (менші сірі) + SM2Buttons
- Desktop: max-width 520px, перемикач режиму у topbar

### `/study/[deckId]?mode=input` — введення
- **Idle:** поле пусте, "Перевірити" неактивна (сірий) + "Пропустити →"
- **Вірно:** поле зеленіє (green-light border, green-dark text) + "Правильно!" + варіанти-пілюлі (відповідь юзера — зелена ✓, решта — білі) + SM2Buttons
- **Невірно:** поле червоніє + "Не зовсім..." + варіанти (відповідь — закреслена червона, правильні — білі) + SM2Buttons

### `/decks/new` — створення деку
- Назва (обов'язково), опис (необов'язково)
- LanguageSelector: [мова від] → [мова до] (grid 1fr auto 1fr)
- Toggle "Публічний дек" (увімкнено за замовч.)
- Toggle "Spaced repetition" (вимкнено для free — "SM-2 · Pro")
- Desktop: модальне вікно з затемненим фоном + "Скасувати" / "Створити дек"

### CardForm — додавання/редагування картки
- Live preview картки вгорі (front + транскрипція + роздільник + back)
- Плашка Dictionary API (тільки Pro, green bg): "Dictionary API знайшов переклад · Pro ✓"
- Grid 1fr 1fr: Слово | Транскрипція
- Переклади — пілюлі з × + "+ додати"; підказка: "Будь-який варіант вважається правильним"
- Рівень A1–C2 — горизонтальний ряд пілюль (active: purple-light / purple-dark)
- Теги — пілюлі з кольором + "+ тег" з dashed border
- Create mode: "Зберегти і додати ще"
- Edit mode: "Зберегти зміни" (green) + "Видалити картку" (red-light, red-dark border)
- Desktop: права панель 260px

### `/public` — публічні деки
- Пошук + фільтри по мові (таблетки: Всі / EN / DE / FR / B1-B2)
- Mobile: вертикальний список; Desktop: grid 3 колонки
- PublicDeckCard: назва + мовний бейджик + автор + к-сть карток + рейтинг ★ + к-сть клонів + "Клонувати"

## Синоніми (alternatives)
`back` — основний переклад. `alternatives` (JSON) — масив додаткових варіантів.
При перевірці: будь-який варіант = правильна відповідь.
На back стороні FlipCard: основний — велика зелена пілюля, синоніми — менші сірі пілюлі.

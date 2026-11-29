# Лабораторна робота №2: HTML + CSS (без фреймворків)

Відкрийте `index.html` у браузері (подвійний клік), жодного встановлення не треба.

## Де виконано кожну вимогу

| Вимога | Де |
|---|---|
| 3–4 сторінки з навігацією гіперпосиланнями | `index.html`, `calendar.html`, `pomodoro.html`, `achievements.html` (меню в шапці) |
| Таблиця `<table>` | `calendar.html`: календар місяця |
| Форма `<form>` | `index.html` (вхід), `calendar.html` (нове завдання), `pomodoro.html` (налаштування) |
| 3 типи елементів вводу | `calendar.html`: `<input>` (text, date, checkbox), `<select>`, `<textarea>`; `pomodoro.html`: number, range |
| 2 різні списки | `<ol>` (`index.html`), `<ul>` (завдання на `calendar.html`), `<dl>` (легенда іконок на `calendar.html`) |
| 3 плаваючі елементи з різним позиціонуванням | `.float-left` (зірочка, `index.html`), `.float-right` (порада дня, `calendar.html`), `.float-fixed` (кнопка «Нагору»: `position: fixed`), `.float-abs` (лампочка: `position: absolute`) |
| 5 графічних елементів | `img/`: logo, mascot, bulb, 5 іконок календаря, star, карта; плюс вбудований `<svg>` у `pomodoro.html` |
| Карта посилань | `achievements.html`: `<map name="trail">` з `circle` і `rect` |
| Зовнішній файл стилів | `css/styles.css` |
| Селектори класу, id, псевдоелемента, псевдокласу | `.card`; `#main`; `h2::before`, `.clearfix::after`; `a:hover`, `td:nth-child` |
| Комбінатор | `.main-nav > ul > li`, `h2 + p` |
| Селектор за атрибутом | `input[type="email"]`, `a[href^="http"]`, `a[aria-current="page"]` |
| Вирівнювання лише через box model | `styles.css`: width, margin, padding, float, `margin: 0 auto` |

## Бонуси
- **ARIA / доступність:** `aria-label`, `aria-labelledby`, `aria-current`, `role="img"`, посилання «Перейти до змісту», `alt` у всіх зображень.
- **Адаптивність:** медіа-запити в кінці `styles.css`.
- **CSS-анімація:** `@keyframes bounce` (зірочка) і `wiggle` (кнопки).
- **Flexbox і grid:** окремо в `css/bonus.css` (лише `achievements.html`), щоб основне вирівнювання лишилось на box model.

## Примітки
- Кнопки таймера й форми поки лише розмітка: оживуть у лабі 3 (JS).
- Форми надсилаються методом GET на ту саму або наступну сторінку (демонстрація без сервера).

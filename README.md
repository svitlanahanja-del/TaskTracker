# Task tracker для дітей


## Для запуску потрібен Node.js 18+


```bash
# 1) API
cd server
npm install
npm start          # http://localhost:3001

# 2) Клієнт
cd client
npm install
npm run dev        # http://localhost:5173
```

Відкрий http://localhost:5173 і зареєструйся. 

## Що вже працює
- Реєстрація/вхід (пароль хешується bcrypt, сесія — JWT в httpOnly cookie)
- Календар місяця з іконками, що зафарбовуються по мірі виконання
- Сторінка дня: додати / відмітити / видалити завдання
- Pomodoro (15/5 хв, можна змінювати час) + браузерне сповіщення
- Віджет погоди на 5 днів (Open-Meteo, лоадер, обробка помилок, Geolocation)
- Карта досягнень (проста версія) і адмін-таблиця користувачів

## Де що для лабораторних
| Лаба | Файли |

| 2 (HTML/CSS без фреймворків) | окремі статичні сторінки за макетами; `styles.css`  |

| 3 (JS і DOM) | логіка «додати завдання / зафарбувати іконку»  на чистому JS |

| 4 (React + AJAX) | `client/src/components/Weather.jsx` |

| 5 (сервер, вхід) | `server/index.js` — `/api/auth/*`, `data.json` |

| 6 (REST + роутинг) | `server/index.js` — `/api/tasks`, `/api/stats`, `/api/admin/*`; `client/src/App.jsx` — React Router |

## Що можна доробити
1. Лаба 2: сторінка «Карта досягнень» як зображення з `<map>/<area>`.
2. Екран «Мій герой» (аватар).
3. Налаштування (шестерня).
4. Замінити емодзі в `ProgressIcon.jsx` на SVG.
5. Нагадування про завдання (зараз сповіщення лише в Pomodoro).
6. Swagger для API.

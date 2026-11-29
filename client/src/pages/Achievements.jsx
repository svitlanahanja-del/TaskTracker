import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Заготовка. Для лаби 2 тут можна зробити зображення-карту (<img usemap> + <map><area>),
// де кожна "зупинка" на стежці — клікабельна зона.
const MILESTONES = [
  { id: 'first', title: 'Перше завдання', check: (s) => s.totalDone >= 1 },
  { id: 'ten', title: '10 завдань', check: (s) => s.totalDone >= 10 },
  { id: 'day', title: 'Перший ідеальний день', check: (s) => s.fullDays >= 1 },
  { id: 'week', title: '7 ідеальних днів', check: (s) => s.fullDays >= 7 },
  { id: 'hundred', title: '100 завдань', check: (s) => s.totalDone >= 100 },
];

export default function Achievements() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/api/stats').then(setStats).catch((e) => setError(e.message)); }, []);

  return (
    <>
      <header className="page-head"><h2>Карта досягнень</h2></header>
      {error && <p className="error" role="alert">{error}</p>}
      {stats && (
        <ol className="path">
          {MILESTONES.map((m) => (
            <li key={m.id} className={m.check(stats) ? 'unlocked' : 'locked'}>
              <span className="stop">{m.check(stats) ? '🏆' : '🔒'}</span> {m.title}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

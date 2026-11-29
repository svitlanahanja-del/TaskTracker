import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { toISO, monthKey, MONTHS, WEEKDAYS, pad } from '../dates.js';
import ProgressIcon from '../components/ProgressIcon.jsx';
import Weather from '../components/Weather.jsx';

export default function Calendar() {
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api(`/api/tasks?month=${monthKey(cursor)}`).then(setTasks).catch((e) => setError(e.message));
  }, [cursor]);

  // { '2027-02-03': {total, done} }
  const byDay = useMemo(() => {
    const m = {};
    for (const t of tasks) {
      m[t.date] ??= { total: 0, done: 0 };
      m[t.date].total++;
      if (t.done) m[t.date].done++;
    }
    return m;
  }, [tasks]);

  const y = cursor.getFullYear();
  const mo = cursor.getMonth();
  const offset = (new Date(y, mo, 1).getDay() + 6) % 7; // тиждень з понеділка
  const daysInMonth = new Date(y, mo + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const today = toISO(new Date());
  const shift = (n) => setCursor(new Date(y, mo + n, 1));

  return (
    <>
      <header className="page-head">
        <h2>{MONTHS[mo]} {y}</h2>
        <Link className="btn" to={`/day/${today}`}>+ Додати завдання</Link>
      </header>
      <Weather />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="cal-wrap">
        <button className="arrow" onClick={() => shift(-1)} aria-label="Попередній місяць">‹</button>
        <table className="calendar">
          <thead>
            <tr>{WEEKDAYS.map((d) => <th key={d} scope="col">{d}</th>)}</tr>
          </thead>
          <tbody>
            {weeks.map((week, i) => (
              <tr key={i}>
                {week.map((day, j) => {
                  if (!day) return <td key={j} className="empty" />;
                  const iso = `${y}-${pad(mo + 1)}-${pad(day)}`;
                  const s = byDay[iso];
                  return (
                    <td key={j} className={iso === today ? 'today' : ''}>
                      <Link to={`/day/${iso}`} aria-label={`${day} ${MONTHS[mo]}`}>
                        <span className="day-num">{day}</span>
                        {s && <ProgressIcon total={s.total} done={s.done} size={34} />}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <button className="arrow" onClick={() => shift(1)} aria-label="Наступний місяць">›</button>
      </div>
    </>
  );
}

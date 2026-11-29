import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import ProgressIcon from '../components/ProgressIcon.jsx';

export default function Day() {
  const { date } = useParams();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/api/tasks?date=${date}`).then(setTasks).catch((e) => setError(e.message));
  }, [date]);

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      const t = await api('/api/tasks', { method: 'POST', body: { title, date } });
      setTasks((prev) => [...prev, t]);
      setTitle('');
    } catch (err) { setError(err.message); }
  }

  async function toggle(t) {
    try {
      const upd = await api(`/api/tasks/${t.id}`, { method: 'PATCH', body: { done: !t.done } });
      setTasks((prev) => prev.map((x) => (x.id === t.id ? upd : x)));
    } catch (err) { setError(err.message); }
  }

  async function remove(t) {
    try {
      await api(`/api/tasks/${t.id}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((x) => x.id !== t.id));
    } catch (err) { setError(err.message); }
  }

  const done = tasks.filter((t) => t.done).length;

  return (
    <>
      <header className="page-head">
        <h2>{new Date(date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}</h2>
        <Link className="link" to="/calendar">← До календаря</Link>
      </header>

      <div className="day-hero">
        {tasks.length > 0
          ? <ProgressIcon total={tasks.length} done={done} size={120} />
          : <p className="muted">Додай перше завдання на цей день</p>}
        {tasks.length > 0 && <p className="muted">{done} із {tasks.length}</p>}
      </div>

      <form className="add-form" onSubmit={add}>
        <input
          type="text" value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="Що треба зробити?" maxLength={100} aria-label="Назва завдання"
        />
        <button className="btn">Додати</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <ul className="task-list">
        {tasks.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
              <span>{t.title}</span>
            </label>
            <button className="icon-btn" onClick={() => remove(t)} aria-label={`Видалити «${t.title}»`}>🗑️</button>
          </li>
        ))}
      </ul>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import Login from './pages/Login.jsx';
import Calendar from './pages/Calendar.jsx';
import Day from './pages/Day.jsx';
import Pomodoro from './pages/Pomodoro.jsx';
import Achievements from './pages/Achievements.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = ще перевіряємо, null = не увійшов
  const navigate = useNavigate();

  useEffect(() => {
    api('/api/auth/me').then(setUser).catch(() => setUser(null));
  }, []);

  if (user === undefined) return <p className="center muted">Завантаження…</p>;

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login onAuth={(u) => { setUser(u); navigate('/calendar'); }} />} />
      </Routes>
    );
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <div className="layout">
      <aside className="sidebar">
      <h1 className="logo">
        <img src="/logo.svg" alt="" width="36" height="36" />
        Task tracker
      </h1>
        <nav aria-label="Основна навігація">
          <NavLink to="/calendar">📅 Календар</NavLink>
          <NavLink to="/pomodoro">🍅 Pomodoro</NavLink>
          <NavLink to="/achievements">🗺️ Карта досягнень</NavLink>
          {user.role === 'admin' && <NavLink to="/admin">🛠️ Адмін</NavLink>}
        </nav>
        <div className="sidebar-foot">
          <span className="muted">{user.email}</span>
          <button className="btn btn-small" onClick={logout}>Вийти</button>
        </div>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/day/:date" element={<Day />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/achievements" element={<Achievements />} />
          {user.role === 'admin' && <Route path="/admin" element={<Admin />} />}
          <Route path="*" element={<Navigate to="/calendar" replace />} />
        </Routes>
      </main>
    </div>
  );
}

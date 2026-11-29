import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/api/admin/users').then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function remove(u) {
    if (!confirm(`Видалити ${u.email}?`)) return;
    try { await api(`/api/admin/users/${u.id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError(e.message); }
  }

  return (
    <>
      <header className="page-head"><h2>Користувачі</h2></header>
      {error && <p className="error" role="alert">{error}</p>}
      <table className="plain">
        <thead><tr><th>Email</th><th>Роль</th><th>Завдань</th><th /></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.email}</td><td>{u.role}</td><td>{u.tasks}</td>
              <td><button className="btn btn-small btn-ghost" onClick={() => remove(u)}>Видалити</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

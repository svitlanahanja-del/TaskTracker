import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await api(`/api/auth/${mode}`, { method: 'POST', body: { email, password } });
      onAuth(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <h1 className="logo logo-corner">
        <img src="/logo.svg" alt="" width="36" height="36" />
        Task tracker
      </h1>
      <form className="card login-card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Вхід' : 'Реєстрація'}</h2>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Пароль
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{mode === 'login' ? 'Увійти' : 'Зареєструватися'}</button>
        <button
          type="button"
          className="link"
          onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
        >
          {mode === 'login' ? 'Немає акаунта? Зареєструватися' : 'Уже є акаунт? Увійти'}
        </button>
      </form>
    </div>
  );
}

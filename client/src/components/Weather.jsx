// Лаба 4: віджет погоди на кілька днів. Open-Meteo (без ключа), fetch, лоадер, помилки, Geolocation.
import { useEffect, useState, useCallback } from 'react';

const KYIV = { latitude: 50.45, longitude: 30.52 };
const ICONS = (c) =>
  c === 0 ? '☀️' : c <= 3 ? '⛅' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : '⛈️';
const DAY = new Intl.DateTimeFormat('uk-UA', { weekday: 'short' });

export default function Weather() {
  const [state, setState] = useState({ status: 'loading', days: [], error: '' });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: '' })); // блокуємо повторні запити
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000); // таймаут
    try {
      const pos = await new Promise((resolve) => {
        if (!navigator.geolocation) return resolve(KYIV);
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
          () => resolve(KYIV), // відмова користувача -> Київ
          { timeout: 4000 }
        );
      });
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${pos.latitude}&longitude=${pos.longitude}` +
        `&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`Сервер погоди відповів ${res.status}`);
      const { daily } = await res.json();
      const days = daily.time.map((t, i) => ({
        date: new Date(t),
        code: daily.weathercode[i],
        max: Math.round(daily.temperature_2m_max[i]),
        min: Math.round(daily.temperature_2m_min[i]),
      }));
      setState({ status: 'ok', days, error: '' });
    } catch (e) {
      const msg = e.name === 'AbortError' ? 'Сервер погоди не відповів вчасно' : e.message;
      setState({ status: 'error', days: [], error: msg });
    } finally {
      clearTimeout(timer);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <section className="weather" aria-label="Погода на кілька днів">
      {state.status === 'loading' && <p className="muted">Завантажуємо погоду…</p>}
      {state.status === 'error' && <p className="error" role="alert">{state.error}</p>}
      {state.status === 'ok' && (
        <ul className="weather-days">
          {state.days.map((d) => (
            <li key={d.date.toISOString()}>
              <span>{DAY.format(d.date)}</span>
              <span className="weather-ico">{ICONS(d.code)}</span>
              <span>{d.max}° / {d.min}°</span>
            </li>
          ))}
        </ul>
      )}
      <button className="btn btn-small" onClick={load} disabled={state.status === 'loading'}>
        Оновити
      </button>
    </section>
  );
}

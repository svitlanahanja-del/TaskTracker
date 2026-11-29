import { useEffect, useRef, useState } from 'react';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Pomodoro() {
  const [workMin, setWorkMin] = useState(15); // для дітей коротше, ніж класичні 25/5
  const [breakMin, setBreakMin] = useState(5);
  const [phase, setPhase] = useState('work'); // 'work' | 'break'
  const [left, setLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  // лічильник рахуємо від кінцевого часу, щоб не "відставав" у фоновій вкладці
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) finish();
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase]);

  function finish() {
    const next = phase === 'work' ? 'break' : 'work';
    notify(phase === 'work' ? 'Час відпочити! 🌈' : 'Повертаємось до справ! 💪');
    setPhase(next);
    const secs = (next === 'work' ? workMin : breakMin) * 60;
    setLeft(secs);
    endAt.current = Date.now() + secs * 1000; // одразу стартує наступна фаза
  }

  function notify(text) {
    if ('Notification' in window && Notification.permission === 'granted') new Notification('Task tracker', { body: text });
  }

  async function start() {
    if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
    endAt.current = Date.now() + left * 1000;
    setRunning(true);
  }
  const pause = () => setRunning(false);
  function reset() {
    setRunning(false); setPhase('work'); setLeft(workMin * 60);
  }

  const total = (phase === 'work' ? workMin : breakMin) * 60;
  const progress = ((total - left) / total) * 100;

  return (
    <>
      <header className="page-head"><h2>Pomodoro</h2></header>
      <div className="pomodoro">
        <div className="ring" style={{ '--p': `${progress}%` }} role="timer" aria-live="off">
          <div className="ring-inner">
            <span className="phase">{phase === 'work' ? 'Працюємо' : 'Відпочиваємо'}</span>
            <span className="time">{fmt(left)}</span>
          </div>
        </div>
        <div className="row">
          {running ? <button className="btn" onClick={pause}>Пауза</button> : <button className="btn" onClick={start}>Старт</button>}
          <button className="btn btn-ghost" onClick={reset}>Скинути</button>
        </div>
        <div className="row">
          <label>Робота, хв
            <input type="number" min="1" max="60" value={workMin} disabled={running}
              onChange={(e) => { const v = +e.target.value || 1; setWorkMin(v); if (phase === 'work') setLeft(v * 60); }} />
          </label>
          <label>Відпочинок, хв
            <input type="number" min="1" max="30" value={breakMin} disabled={running}
              onChange={(e) => { const v = +e.target.value || 1; setBreakMin(v); if (phase === 'break') setLeft(v * 60); }} />
          </label>
        </div>
      </div>
    </>
  );
}

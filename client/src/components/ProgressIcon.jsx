// Іконка дня: кількість завдань = який символ, виконання = наскільки він "зафарбований".
// Два шари: сірий контур і кольоровий, обрізаний знизу вгору через clip-path.
// Пізніше емодзі можна замінити на SVG (Lucide, SVG Repo).
const GLYPHS = ['✅', '❤️', '🔥', '🎀', '⭐', '❄️', '🌈'];

export default function ProgressIcon({ total, done, size = 32 }) {
  if (!total) return null;
  const glyph = total <= 7 ? GLYPHS[total - 1] : '☀️';
  const pct = Math.round((done / total) * 100);
  return (
    <span
      className="pi"
      style={{ fontSize: size }}
      role="img"
      aria-label={`Виконано ${done} із ${total}`}
    >
      <span className="pi-base" aria-hidden="true">{glyph}</span>
      <span className="pi-fill" aria-hidden="true" style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }}>
        {glyph}
      </span>
      {total > 7 && <b className="pi-num" aria-hidden="true">{total}</b>}
    </span>
  );
}

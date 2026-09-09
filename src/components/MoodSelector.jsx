import { moods } from '../data/moods.js';

export default function MoodSelector({ selected, onSelect }) {
  return (
    <div className="page-enter">
      <h2 style={{ marginBottom: '1.25rem', fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
        How are you feeling?
      </h2>
      <div className="mood-grid stagger-children">
        {moods.map((m) => (
          <div
            key={m.id}
            className={`mood-card ${selected?.id === m.id ? 'selected' : ''}`}
            style={{ background: m.gradient }}
            onClick={() => onSelect(m)}
          >
            <span className="emoji">{m.emoji}</span>
            <span className="label">{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

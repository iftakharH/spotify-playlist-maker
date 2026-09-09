import { useEffect, useRef } from 'react';
import { Wand2 } from 'lucide-react';

export default function ConfigBar({ count, setCount, name, setName, onCreate, disabled }) {
  const rangeRef = useRef(null);

  useEffect(() => {
    if (rangeRef.current) {
      const percent = ((count - 10) / (50 - 10)) * 100;
      rangeRef.current.style.background = `linear-gradient(90deg, var(--accent) ${percent}%, var(--border) ${percent}%)`;
    }
  }, [count]);

  return (
    <div className="card config-bar page-enter">
      <div className="config-row">
        <label>Tracks</label>
        <input
          ref={rangeRef}
          type="range"
          min={10}
          max={50}
          step={10}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
        />
        <span className="config-value">{count}</span>
      </div>
      <div className="config-row">
        <label>Playlist Name</label>
        <input
          type="text"
          className="text-input"
          placeholder="My Mood Playlist"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ flex: 1 }}
        />
      </div>
      <button className="btn btn-primary" onClick={onCreate} disabled={disabled}>
        <Wand2 size={18} />
        {disabled ? 'Building...' : 'Create Playlist'}
      </button>
    </div>
  );
}

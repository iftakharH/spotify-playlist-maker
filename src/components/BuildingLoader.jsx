import { Sparkles } from 'lucide-react';

export default function BuildingLoader({ mood }) {
  return (
    <div className="loader-wrap page-enter">
      <div className="equalizer">
        <div className="bar" />
        <div className="bar" />
        <div className="bar" />
        <div className="bar" />
        <div className="bar" />
      </div>
      <h2 style={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>
        <Sparkles size={22} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8, color: 'var(--accent)' }} />
        Curating your {mood.label} vibe
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>Searching tracks and building your playlist</p>
    </div>
  );
}

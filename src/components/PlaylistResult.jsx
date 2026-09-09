import { ExternalLink, Copy, Check, RotateCcw, Music } from 'lucide-react';
import { useState } from 'react';

export default function PlaylistResult({ playlist, tracks, onReset }) {
  const [copied, setCopied] = useState(false);

  const playlistUrl =
    playlist.external_urls?.spotify || `https://open.spotify.com/playlist/${playlist.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(playlistUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const arts = tracks.slice(0, 4).map((t) => t.album?.images?.[0]?.url).filter(Boolean);
  while (arts.length < 4) arts.push('');

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <div className="result-header">
          <div className="art-grid">
            {arts.map((src, i) =>
              src ? (
                <img key={i} src={src} alt="" />
              ) : (
                <div
                  key={i}
                  style={{ background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Music size={22} color="var(--text-muted)" />
                </div>
              )
            )}
          </div>
          <div className="result-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Music size={20} style={{ color: 'var(--accent)' }} />
              <h2>{playlist.name}</h2>
            </div>
            <p>{tracks.length} tracks created for you</p>
            <div className="actions">
              <a href={playlistUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                <ExternalLink size={18} />
                Open in Spotify
              </a>
              <button className="btn btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <button className="btn btn-secondary" onClick={onReset}>
                <RotateCcw size={18} />
                Make Another
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.01em' }}>Tracks</h3>
        <div className="track-list">
          {tracks.map((t, i) => (
            <div className="track-item" key={t.id}>
              <span className="track-number">{i + 1}</span>
              {t.album?.images?.[2]?.url || t.album?.images?.[0]?.url ? (
                <img src={t.album.images[2].url || t.album.images[0].url} alt={t.name} />
              ) : (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    background: 'var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Music size={18} color="var(--text-muted)" />
                </div>
              )}
              <div className="track-meta">
                <div className="title">{t.name}</div>
                <div className="artist">{(t.artists || []).map((a) => a.name).join(', ')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

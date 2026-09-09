import { useState, useEffect, useRef } from 'react';
import { Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from './theme.jsx';
import {
  getAccessToken,
  exchangeCodeForToken,
  redirectToAuth,
  clearAuth,
} from './auth/spotifyAuth.js';
import { getMe, searchTracks, createPlaylist, addTracksToPlaylist } from './api/spotify.js';
import LoginScreen from './components/LoginScreen.jsx';
import MoodSelector from './components/MoodSelector.jsx';
import ConfigBar from './components/ConfigBar.jsx';
import BuildingLoader from './components/BuildingLoader.jsx';
import PlaylistResult from './components/PlaylistResult.jsx';

export default function App() {
  const { theme, toggle } = useTheme();
  const [screen, setScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [mood, setMood] = useState(null);
  const [trackCount, setTrackCount] = useState(20);
  const [playlistName, setPlaylistName] = useState('');
  const [result, setResult] = useState(null);
  const [resultTracks, setResultTracks] = useState([]);
  const [error, setError] = useState('');
  const exchangingRef = useRef(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    const authError = url.searchParams.get('error');

    if (authError) {
      setError(`Spotify authorization was declined (${authError}).`);
      return;
    }

    if (code && !getAccessToken()) {
      window.history.replaceState({}, document.title, url.pathname);
      if (exchangingRef.current) return;
      exchangingRef.current = true;

      exchangeCodeForToken(code)
        .then(() => {
          sessionStorage.removeItem('spotify_login_retries');
          initUser();
        })
        .catch((e) => {
          clearAuth();
          const stale = /verifier|already used|exchange failed/i.test(String(e.message));
          const retries = Number(sessionStorage.getItem('spotify_login_retries') || '0');
          if (stale && retries < 1) {
            sessionStorage.setItem('spotify_login_retries', '1');
            redirectToAuth();
            return;
          }
          sessionStorage.removeItem('spotify_login_retries');
          setError('Login session was interrupted. Please connect again.');
          setScreen('login');
          exchangingRef.current = false;
        });
    } else if (code && getAccessToken()) {
      window.history.replaceState({}, document.title, url.pathname);
      initUser();
    } else if (getAccessToken()) {
      initUser();
    }
  }, []);

  async function initUser() {
    try {
      const me = await getMe();
      setUser(me);
      setScreen('mood');
    } catch (e) {
      clearAuth();
      setError('Session expired. Please log in again.');
      setScreen('login');
    }
  }

  function handleLogout() {
    clearAuth();
    setUser(null);
    setMood(null);
    setResult(null);
    setResultTracks([]);
    setScreen('login');
  }

  function handleMoodSelect(m) {
    setMood(m);
    const defaultName = `${m.label} Vibes · ${new Date().toLocaleDateString()}`;
    setPlaylistName(defaultName);
    setScreen('config');
  }

  async function buildPlaylist() {
    if (!mood || !user) return;
    setScreen('building');
    setError('');

    try {
      const PAGE = 10;
      const seen = new Set();
      const pool = [];

      searchLoop:
      for (const q of mood.queries) {
        for (let offset = 0; offset < 20; offset += PAGE) {
          let data;
          try {
            data = await searchTracks(q, PAGE, offset);
          } catch {
            break;
          }
          const items = data.tracks?.items || [];
          for (const t of items) {
            if (t?.id && t?.uri && !seen.has(t.id)) {
              seen.add(t.id);
              pool.push(t);
            }
          }
          if (items.length < PAGE) break;
          if (pool.length >= trackCount) break searchLoop;
          await new Promise((r) => setTimeout(r, 150));
        }
        if (pool.length >= trackCount) break;
        await new Promise((r) => setTimeout(r, 150));
      }

      if (pool.length === 0) {
        throw new Error('No tracks found for this mood. Please try another one.');
      }

      const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, trackCount);

      const playlist = await createPlaylist(
        playlistName || `${mood.label} Vibes`,
        `Curated by Mood Playlist Maker for ${mood.label} vibes.`
      );

      await addTracksToPlaylist(playlist.id, selected.map((t) => t.uri));

      setResult(playlist);
      setResultTracks(selected);
      setScreen('result');
    } catch (e) {
      setError(e.message);
      setScreen('config');
    }
  }

  function handleReset() {
    setMood(null);
    setResult(null);
    setResultTracks([]);
    setTrackCount(20);
    setPlaylistName('');
    setScreen('mood');
  }

  return (
    <div className="app">
      <div className="bg-blobs">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>
      <div className="noise" />

      <div className="topbar">
        <div className="logo">MoodPlaylist</div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {user && (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>
              {user.display_name || user.id}
            </span>
          )}
          <button className="icon-btn" onClick={toggle} title="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user && (
            <button className="icon-btn" onClick={handleLogout} title="Log out">
              <LogOut size={18} />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="container">
          <div className="card page-enter" style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.25)' }}>
            <p style={{ color: '#ef4444', fontWeight: 600 }}>{error}</p>
            <button
              className="btn btn-secondary"
              style={{ marginTop: '0.75rem' }}
              onClick={() => setError('')}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="container">
        {screen === 'login' && <LoginScreen />}

        {screen === 'mood' && (
          <MoodSelector selected={mood} onSelect={handleMoodSelect} />
        )}

        {screen === 'config' && mood && (
          <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
                {mood.emoji} {mood.label}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
                Fine-tune your playlist and hit create.
              </p>
            </div>
            <ConfigBar
              count={trackCount}
              setCount={setTrackCount}
              name={playlistName}
              setName={setPlaylistName}
              onCreate={buildPlaylist}
              disabled={false}
            />
          </div>
        )}

        {screen === 'building' && mood && <BuildingLoader mood={mood} />}

        {screen === 'result' && result && (
          <PlaylistResult playlist={result} tracks={resultTracks} onReset={handleReset} />
        )}
      </div>
    </div>
  );
}

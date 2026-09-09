import { Music2 } from 'lucide-react';
import { redirectToAuth } from '../auth/spotifyAuth.js';

export default function LoginScreen() {
  return (
    <div className="login-center page-enter">
      <div className="login-icon-wrap">
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 26,
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-hover) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Music2 size={42} color="#fff" strokeWidth={1.5} />
        </div>
      </div>
      <h1>Turn your mood into a playlist</h1>
      <p>
        Pick a vibe, choose how many tracks, name your playlist, and we’ll build it on your Spotify account in seconds.
      </p>
      <button className="btn btn-primary" onClick={redirectToAuth}>
        Connect with Spotify
      </button>
    </div>
  );
}

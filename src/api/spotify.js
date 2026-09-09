import { ensureToken } from '../auth/spotifyAuth.js';

const API_BASE = 'https://api.spotify.com/v1';

async function api(path, options = {}) {
  const token = await ensureToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Spotify API error ${res.status} on ${path}: ${err}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export function getMe() {
  return api('/me');
}

export function searchTracks(query, limit = 10, offset = 0) {
  const q = encodeURIComponent(query);
  return api(`/search?q=${q}&type=track&limit=${Math.min(limit, 10)}&offset=${offset}`);
}

export function createPlaylist(name, description = '') {
  return api('/me/playlists', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, public: true }),
  });
}

export async function addTracksToPlaylist(playlistId, uris) {
  const CHUNK = 10;
  let last = null;
  for (let i = 0; i < uris.length; i += CHUNK) {
    const chunk = uris.slice(i, i + CHUNK);
    last = await api(`/playlists/${playlistId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uris: chunk }),
    });
    if (i + CHUNK < uris.length) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  return last;
}

# Mood Playlist Maker

A minimal, modern React app that turns your mood into a Spotify playlist. Choose a vibe, set the track count, name your playlist, and it builds a real playlist in your Spotify account.

## Features

- **Real Spotify integration** — creates playlists directly in your account
- **16 moods** with curated search vibes
- **Light & dark theme** with glassmorphism UI and animated background blobs
- **Custom track count** (10–50) and playlist naming
- **Album art grid** and shareable link after creation
- **Self-healing login** — stale or interrupted logins recover automatically
- **Deploy-ready** — works locally and on Vercel/Netlify

## Setup

1. **Create a Spotify app**
   - Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   - Create an app
   - Under **Settings → Redirect URIs**, add BOTH local origins:
     - `http://127.0.0.1:5173`
     - `http://localhost:5173`
   - Under **User Management**, add the email of your Spotify account (required while the app is in development mode)
   - Copy the **Client ID**

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Set `VITE_SPOTIFY_CLIENT_ID` in `.env`.

3. **Install & run**
   ```bash
   npm install
   npm run dev
   ```
   Open `http://127.0.0.1:5173` (or `http://localhost:5173` — both work).

## How the redirect URI works

The app always redirects back to the **exact origin you are browsing** (`window.location.origin`). This guarantees the PKCE verifier stored in `localStorage` is always available on callback — no "No code verifier found" errors. You only need to make sure the origin you browse is registered in your Spotify Dashboard.

## Client ID & secret

- **Client ID** is a public identifier — safe to ship in the app (that's how PKCE is designed).
- **Client secret** is never used by this app (PKCE doesn't need it) and must never be exposed in frontend code. If you keep a local copy, the `.env` file stores it without the `VITE_` prefix so Vite never includes it in the browser bundle. The file is gitignored.

## Deploy

Build with:
```bash
npm run build
```

Serve the `dist/` folder. Add your production URL (e.g. `https://your-app.vercel.app`) to the Spotify Dashboard Redirect URIs — the app automatically uses it since it matches your browsing origin.

## Tech Stack

- React + Vite
- Spotify Web API (OAuth 2.0 + PKCE)
- Plain CSS with CSS variables
- Lucide icons

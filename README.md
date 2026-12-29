# Lumen — Listening Room

A cinematic listening room for generative ambient sessions, curated mixes and late-night radio.
Built with React 19, TypeScript, Vite and Tailwind CSS v4.

The app includes a complete **login system** (sign in, sign up, password recovery, session
persistence, guarded routes, account settings) plus a working listening room whose audio is
synthesised live in the browser with the Web Audio API — no audio files, no backend.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # type-check + production build
npm run preview  # serve the production build
npm run lint     # eslint
```

### Demo account

Seeded automatically on first load:

| Email           | Password    |
| --------------- | ----------- |
| `demo@lumen.fm` | `lumen1234` |

The login screen also has a **“Continue with the demo account”** button, or you can create a real
account from `/signup` — accounts live in the browser, so anything works.

## The login system

| Route              | Access           | What it does                                                        |
| ------------------ | ---------------- | ------------------------------------------------------------------- |
| `/login`           | Signed-out only  | Email + password, remember-me, show/hide password, demo shortcut     |
| `/signup`          | Signed-out only  | Name, email, password + confirmation, strength meter, terms consent |
| `/forgot-password` | Signed-out only  | Simulated reset email with a success state                          |
| `/account`         | Signed-in only   | Rename, change password, delete account, session details            |
| everything else    | Signed-in only   | Home, Explore, Radio, Library, Liked                                |

Behaviour worth knowing:

- **Guarded routes.** `RequireAuth` blocks the room and redirects to `/login`, remembering the page
  you wanted; after signing in you land back on it. `GuestOnly` sends signed-in listeners away from
  the auth screens.
- **Sessions.** “Keep me signed in” stores the session in `localStorage` for 30 days; without it the
  session lives in `sessionStorage` and expires after 12 hours (or when the tab closes).
- **Passwords.** Every account gets a random 16-byte salt and a PBKDF2-SHA-256 digest with 120,000
  iterations. Verification is a constant-time comparison. Plain-text passwords are never stored or
  logged.
- **Per-account library.** Likes and listening history are namespaced by user id; the player is
  remounted when the account changes, which reloads that listener’s data and tears down any audio
  from the previous session.
- **Account management.** Rename yourself, change your password (requires the current one), or
  delete the account and all of its library data.
- **Cross-tab sync.** Signing out in one tab signs out the others via the `storage` event.
- **Demo login errors.** Invalid credentials return a deliberately generic message, and the form
  reports inline field errors with `aria-invalid` / `aria-describedby`.

### ⚠️ Prototype security model

There is no server in this repository. Auth state, hashes and sessions are kept in browser storage,
so this is a UX-complete demonstration, **not** production authentication: any script on the page
can read `localStorage`, and hashes can be attacked offline.

For production, keep the same screens and move the trust boundary to a backend:

1. Hash with Argon2id/bcrypt server-side; never ship password material to the client.
2. Use short-lived, `HttpOnly`, `Secure`, `SameSite` session cookies or rotating refresh tokens.
3. Add rate limiting, lockouts and bot protection on login; verify emails on signup.
4. Send single-use, expiring reset tokens by email; never reveal whether an email exists.
5. Serve over HTTPS with a strict CSP; add CSRF protection for cookie-based sessions.

The forgot-password screen intentionally explains that no email is sent in this prototype.

## The listening room

- **Home** — greeting, featured session, continue-listening rail, tonight’s sessions, curated mixes,
  radio teaser.
- **Explore** — URL-driven search plus mood filters over the 14-session catalogue.
- **Radio** — four generative channels with live now-playing state.
- **Library** — liked sessions, recent history, curated playlists and listening stats.
- **Liked** — the full liked collection, with play-all.
- **Player bar** — waveform scrubbing, previous/next, shuffle, repeat (off / all / one), volume,
  mute, like, and a live spectrum visualiser.

Keyboard shortcuts: `Space` play/pause, `←`/`→` scrub 10s, `M` mute, `L` like.

### How the audio works

`src/lib/audio.ts` is a small generative engine. Each session maps to a preset (root note, scale,
waveform, filter colour, density, reverb, noise). Voices bloom on a timer through gain envelopes,
filters and a generated convolution reverb; a drone and filtered noise bed sit underneath. Playback
is real-time synthesis, so sessions never sound exactly the same twice.

## Project structure

```
src/
  App.tsx                  routes, auth provider, keyed player provider
  index.css                Tailwind v4 theme, form fields, animations
  components/
    auth/                  AuthShell, Field, FormAlert
    AppLayout.tsx          sidebar + topbar + player shell
    PlayerBar.tsx          transport, waveform, volume, visualiser
    SessionCard.tsx        catalogue cards with play/like state
    ProtectedRoute.tsx     RequireAuth / GuestOnly
    ...
  data/catalog.ts          sessions, playlists, stations, presets metadata
  lib/
    auth.tsx               AuthProvider: signup/login/logout, sessions, account edits
    crypto.ts              PBKDF2 hashing, salt generation, strength meter
    player.tsx             playback state, queue, likes, history
    audio.ts               Web Audio generative engine
    storage.ts             safe localStorage helpers
  pages/                   Login, Signup, ForgotPassword, Home, Explore, Radio,
                           Library, Liked, Account, NotFound
public/
  hero.jpg, login.jpg      generated artwork
  favicon.svg
```

## Notes and limitations

- Audio starts after a user gesture, as required by browser autoplay policies.
- The catalogue, artwork treatments and curator names are fictional.
- Email changes and real password-reset delivery are out of scope for a backend-less prototype.
- Fonts (Instrument Serif, Inter) load from Google Fonts with system fallbacks.

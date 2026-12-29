# Lumen — Listening Room

A cinematic listening room for generative ambient sessions, curated mixes and late-night radio.
Built with React 19, TypeScript, Vite and Tailwind CSS v4.

The app pairs a working **two-step login system** — password, then a six-digit one-time code —
with a listening room whose audio is synthesised live in the browser using the Web Audio API. There
are no audio files and no backend.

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

Signing in is two steps. After the password, a six-digit code appears in the **Prototype inbox** panel
on the verification screen — enter it to finish. (This build has no mail service, so the code is
shown instead of emailed.) You can also create your own account from `/signup`; the same inbox panel
provides the verification code.

## Sign-in and security

```
password ──▶ six-digit email code ──▶ session created
```

| Route              | Access          | What it does                                                              |
| ------------------ | --------------- | ------------------------------------------------------------------------- |
| `/login`           | Signed out only | Email + password, remember-me, then a one-time code                       |
| `/signup`          | Signed out only | Creates an unverified account, then verifies the email with a code        |
| `/forgot-password` | Signed out only | OTP-verified password reset (no email link needed)                        |
| `/account`         | Signed in only  | Rename, change password, delete account, inspect the current session      |
| everything else    | Signed in only  | Home, Explore, Radio, Library, Liked                                      |

### Two-step verification (OTP)

- **Codes** are six digits generated with `crypto.getRandomValues` and rejection sampling, so every
  digit is uniformly distributed.
- **At rest** only a salted PBKDF2-SHA-256 hash of the code is kept; the plaintext exists just long
  enough to paint the prototype inbox. The pending challenge lives in memory only, so a page reload
  discards it and the password step has to be passed again.
- **Single use, short lived.** Codes expire after 5 minutes, allow 5 attempts, and are invalidated as
  soon as they succeed or a new code is issued.
- **Resend limits.** A new code can be requested after a 30-second cooldown, up to four times per
  challenge; each resend resets the attempt counter but invalidates the previous code.
- **Signup requires verification.** The account is written as `verified: false` and no session is
  issued until the email code is accepted.
- **Reset is code-verified.** `/forgot-password` issues a code before letting the listener choose a
  new password. Completing the reset bumps the account’s password version and clears existing
  sessions. The flow behaves identically for unknown addresses, so it cannot be used to enumerate
  registered emails.
- **Demo inbox.** Because there is no mail provider, the code is displayed in a clearly labelled
  panel. In production the same step sends the code to the address and never renders it.

### Other protections

| Control                      | Behaviour                                                                 |
| ---------------------------- | ------------------------------------------------------------------------- |
| Password storage             | Random 16-byte salt, PBKDF2-SHA-256, 120,000 iterations, constant-time check |
| Password policy              | 8–128 characters; blocks common passwords, and names/email inside passwords |
| Credential lockout           | 5 failed passwords → 60-second lockout with a countdown                     |
| Error messages               | Password failures return one generic message (no account enumeration)      |
| Session storage              | Remembered for 30 days in `localStorage`, otherwise 12 hours in `sessionStorage` |
| Session versioning           | Password change/reset bumps a version; stale sessions fail their restore check |
| OTP attempts                 | 5 per code, then “start over” — a new password attempt is required         |
| Library isolation            | Likes/history are namespaced per account; the player remounts on account change |
| Cross-tab sync               | Signing out in one tab signs out the others via the `storage` event        |
| Accessibility                | Labelled fields, `aria-invalid`/`aria-describedby`, focus styles, live errors |

### ⚠️ Prototype security model

There is no server in this repository. Accounts, hashes, throttles and sessions live in browser
storage, so this is a UX-complete demonstration, **not** production authentication: any script on the
page can read `localStorage`, and client-side rate limits can be bypassed.

For production, keep these screens and move the trust boundary to a backend:

1. Verify passwords and OTPs server-side; use Argon2id/bcrypt for passwords and store only hashed codes.
2. Email the codes from the server, with per-account and per-IP rate limits, lockouts and bot checks.
3. Issue short-lived `HttpOnly`, `Secure`, `SameSite` session cookies or rotating refresh tokens.
4. Add email-verification tokens, CSRF protection, audit logging and alerting on failed sign-ins.
5. Serve over HTTPS with a strict CSP, and never ship the demo-inbox behaviour to production.

The forgot-password screen intentionally explains that codes are shown locally in this build.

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
  data/catalog.ts          sessions, playlists, stations, preset metadata
  lib/
    auth.tsx               signup/login, OTP verification, sessions, resets, account edits
    otp.ts                 code generation, expiry/resend limits, challenge model
    crypto.ts              PBKDF2 hashing, salts, password policy, strength meter
    player.tsx             playback state, queue, likes, history
    audio.ts               Web Audio generative engine
    storage.ts             safe localStorage helpers
  components/
    auth/                  AuthShell, Field, FormAlert, OtpChallenge
    AppLayout.tsx          sidebar + topbar + player shell
    PlayerBar.tsx          transport, waveform, volume, visualiser
    SessionCard.tsx        catalogue cards with play/like state
    ProtectedRoute.tsx     RequireAuth / GuestOnly
    ...
  pages/                   Login, Signup, ForgotPassword, Home, Explore, Radio,
                           Library, Liked, Account, NotFound
public/
  hero.jpg, login.jpg      generated artwork
  favicon.svg
```

## Notes and limitations

- Audio starts after a user gesture, as required by browser autoplay policies.
- Codes are surfaced in a prototype inbox; wire `/src/lib/auth.tsx` to your mail provider to send them.
- Email changes and server-side audit logging are out of scope for a backend-less prototype.
- The catalogue, artwork treatments and curator names are fictional.
- Fonts (Instrument Serif, Inter) load from Google Fonts with system fallbacks.

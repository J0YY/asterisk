## Asterisk — Whispers & Footnotes

Leave gentle, emotional footnotes anywhere on the web. Select text on any page to add a private whisper or share into toggleable spaces (partner pods, friend groups, collectives). Spaces support modes: Ghost (quiet), Ping (notify), Chain (narrative threads). Designed local‑first with optional sync, end‑to‑end encryption for shared content, and graceful offline.

### Why Asterisk?
- **Local‑first by default**: Your notes live on your device; nothing is uploaded unless you choose to share.
- **E2EE shared spaces**: When shared, content is encrypted on device. The server only stores ciphertext and anchoring metadata.
- **Feels small and personal**: Emojis, tags, and tone summaries support quick, emotional annotation without heavy UX.
- **Resilient anchoring**: Robust W3C selector bundle with fallback heuristics keeps notes attached even as pages change.

---

## Architecture Overview

Monorepo (pnpm + Turbo) with shared TypeScript packages:

```
asterisk/
  apps/
    extension/        # Chrome MV3 (Vite + crxjs + React)
    web/              # Next.js 14 App Router dashboard + APIs
  packages/
    shared/           # Types, zod schemas, selectors, flags, env, AI interfaces
    crypto/           # E2EE helpers: x25519/ed25519, XChaCha20‑Poly1305, URL hashing
    ui/               # Design system (Tailwind) + React components
```

### Tooling
- TypeScript strict + path aliases
- ESLint + Prettier
- Vitest (unit), Playwright (e2e, later)
- Tailwind + Radix‑ish primitives in `packages/ui`
- Commit hooks (lint‑staged), Conventional Commits with Changesets

---

## Data & Security Model (Local‑First + E2EE)

### Principles
- Default private: A note is local unless explicitly shared.
- E2EE for shared spaces: server stores ciphertext + anchoring metadata only.
- Device keypair per user: X25519 for ECDH + Ed25519 for signatures.
- Per‑space symmetric key: XChaCha20‑Poly1305 (fallback AES‑GCM via WebCrypto).
- Optional passphrase to encrypt device private key at rest.

### Crypto Package
Provided by `@asterisk/crypto`:
- `generateDeviceKeypair()` / `exportKeypair()` / `importKeypair()`
- `deriveSharedKey(peerPubKey)`
- `encryptJSON(obj, key)` / `decryptJSON(buf, key)`
- `hashUrl(url)` with app salt

### Server Schema (Supabase)
- Profiles mirror Supabase auth users with device public key.
- Spaces and memberships store per‑member `enc_space_key` blobs (E2EE; server never sees plaintext keys).
- Annotations: plaintext `url` and W3C selectors (needed to re‑anchor); encrypted payload contains text, emojis, tags, tone summary, mode, chain, timestamps.

RLS policies ensure members see only data from their spaces or their own private content.

---

## Extension (MV3) — Surfaces & Flows

### Surfaces
- Background service worker: context menus, commands, alarms, sync, notifications
- Content script: selection observer, selector capture, overlay manager
- Popup: quick feed, timeline stub, space switcher (later)
- Options: onboarding, device pairing, AI provider settings

### Selection → “Add Asterisk”
1) Trigger via context menu or keyboard (`Cmd/Ctrl+Shift+*`).
2) Capture a selector bundle:
   - TextQuoteSelector (exact, prefix, suffix)
   - TextPositionSelector (start, end)
   - CSS path fallback
3) Open Composer Popover near selection with fields:
   - Free text, emoji, tags
   - Mode: Private / Space (Ghost 👻 / Ping 🟣 / Chain 🔗)
   - Optional AI: tone summary, reflection prompt, tags
4) Save:
   - Private → IndexedDB plaintext
   - Shared → encrypt payload, queue for sync, optional notifications on Ping

### Whispers Overlay
- Toggle On/Off/Auto. Tiny ✳ markers show at anchors; hover/focus reveals card with author, space badge, time, content, and chain nav.
- Ghost: no notifications; Ping: inserts notification rows for peers; Chain: builds linked narratives.

### Timeline & Playback (Popup)
- Local + synced annotations with a time slider; click opens page and scrolls to anchor.

### Chain Links
- Composer can start/append chains; overlay shows “Part n/m” with prev/next.

### Spaces & Invites
- Create spaces (Partner, Friends, Collective). Generate invite codes; accept in popup. On accept, server returns per‑member `enc_space_key`.

---

## Local‑First Storage & Sync

### IndexedDB (Dexie)
Tables in the extension:
- `annotations`: all local notes (plaintext private; ciphertext blobs for shared)
- `pending`: outbox queue (create/update/delete)
- `keys`: device keypair and cached per‑space keys
- `settings`: whispers toggle, AI provider, flags

### Sync Engine
- On alarm or regain connectivity:
  1) Push pending ops → web API (or Supabase RPC)
  2) Pull changes since last cursor
  3) For shared rows, decrypt with cached space key; request `enc_space_key` if missing
- Conflict: last‑write‑wins by `updated_at` (annotation notes are fine with LWW)

### Device Pairing (No OAuth inside Extension)
- Web authenticates via Supabase; generates a 6‑digit pairing code.
- Extension exchanges code for a device‑scoped token (JWT) and stores it locally.
- Token is used for authenticated web API calls with RLS.

---

## AI Integration (Optional)
Abstracted in `packages/shared/ai.ts` with providers `openai` and `ollamaLocal`:
- `summarizeTone(text, note?)` returns a one‑sentence tone summary and 3 short tags.
- `suggestTags(text)` returns concise tags.
- `reflectionPrompt(text, persona?)` returns a single thoughtful question.

Server routes proxy and rate‑limit usage. This keeps API keys server‑side and allows per‑user quotas.

---

## Web App (Next.js 14) — Pages & API

### Pages
- `/` Dashboard: recent annotations, spaces, inbox (pings)
- `/spaces` Manage spaces, generate invites, members
- `/timeline` Global timeline with filters
- `/pair` Device pairing
- `/settings` Profile, privacy, AI provider, export/delete

### API Routes
- `POST /api/pair/create` — issue a pairing code
- `POST /api/pair/exchange` — exchange code for a device token
- `POST /api/ai/summarize` — tone summary/tags (proxy)
- `POST /api/ai/tags` — tag suggestions (proxy)
- `POST /api/notify/ping` — insert notifications
- `GET  /api/space/key?spaceId=` — return `enc_space_key` for the caller

### Server Utilities
- Supabase server client with RLS
- Rate limiting helper (per user/day)
- `requireDeviceToken()` middleware for device‑scoped endpoints

---

## Selector Strategy (Resilient Anchoring)
`toSelectors(range)` builds TextQuote + TextPosition + CSS path bundle.
`resolveOnPage(bundle)` re‑anchors with tolerance:
- Try CSS path + text position first
- Fallback: quote search with context windows (prefix/suffix)
- Break ties by DOM proximity to saved path

Unit tests validate capture + resolve on synthetic DOM.

---

## Feature Flags
Declared in `packages/shared/flags.ts`:
- `AI_ENABLED`, `PUSH_ENABLED`, `E2EE_REQUIRED_FOR_SHARED`, `ALLOW_ALL_URLS`, `CLOUDLESS_MODE`
Flags are read from env and can be overridden at runtime (e.g., Options page).

---

## Testing & CI
- Unit: Vitest (crypto round‑trip, selector serialization/resolve, reducers)
- E2E: Playwright (launch Chromium with extension; annotate; verify overlay)
- CI: GitHub Actions runs lint, typecheck, build, tests; extension pack on release

---

## Development

### Prereqs
- Node 20 (`.nvmrc`), pnpm 9

### Install
```bash
pnpm install
```

### Dev
```bash
pnpm dev
# web: Next.js dev server
# extension: Vite + crxjs (MV3)
```

### Build
```bash
pnpm build
```

### Tests
```bash
pnpm test
```

### Package extension
```bash
pnpm pack:ext
```

### Environment
Copy `.env.example` → `.env` (web server side only):
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
OLLAMA_BASE_URL=
APP_URL_HASH_SALT=change_me
```

---

## Acceptance Criteria (excerpt)
- Context menu and shortcut both open composer near selection
- Private save persists to IndexedDB and renders overlay markers on revisit
- Partner space in Ping mode creates notifications for other members
- Ghost notes sync without notifications; Chain creates navigable links
- Timeline filters by date range and space; playback scrubs visibility
- E2EE: shared ciphertext decrypts locally; server never sees plaintext
- AI buttons work when enabled and degrade gracefully when disabled
- Offline writes sync later without data loss

---

## Roadmap / Stretch Goals
- Presence (opt‑in, privacy‑respecting)
- Domain‑scoped spaces
- Fuzzy replay against updated pages
- Export (Markdown/PDF) for timelines
- Mobile‑friendly reader mode

---

## Repository
The canonical repository is hosted on GitHub: [J0YY/asterisk](https://github.com/J0YY/asterisk.git)



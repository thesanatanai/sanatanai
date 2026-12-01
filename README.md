<p align="center">
  <img src="public/logo.png" width="160" alt="Sanatan AI logo" />
</p>

<h1 align="center">Sanatan AI</h1>

<p align="center">
  <strong>The Soul of Intelligence</strong><br />
  A bilingual (English and हिन्दी), dharma-focused conversational AI.
</p>

<p align="center">
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#sign-in-and-navigation">Sign-in and navigation</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#project-layout">Layout</a> ·
  <a href="#tests-and-checks">Tests</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#desktop-companion">Desktop</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6" />
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-enforced-f69220" />
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-green" />
</p>

---

Sanatan AI is a conversational assistant for Sanatan Dharma and general questions, answering in Hindi and English. This repository is the **web product**: the public bilingual site, the chat application, the installable PWA, and a Tauri desktop shell.

Everything that holds state or talks to a model lives in the separate **[Sanatan AI API](https://github.com/thesanatanai/sanatanai-api)**: sign-in, profiles and memories, saved chats, and the Gemini conversation with its tools. This app only renders, and calls that API.

> AI output is informational and can be wrong. It is not a substitute for qualified spiritual, medical, legal or financial advice.

## Features

| Area | What it does |
| --- | --- |
| **Chat** | Persistent conversations, streamed answers (server-sent events), file and image attachments, prompt enhancement, voice input, and an optional *Deep Think* mode that asks the model to reason harder. |
| **Sign-in** | Google sign-in and one-time email codes. Both are verified and issued by the API. |
| **Personalisation** | Display name, preferred language (`en` / `hi`), theme (light, dark or automatic), a custom persona, and AI-managed memories that you can review and delete. |
| **Public site** | Bilingual landing page at `/` and `/hi`, with story, features, a chat demo, a calendar showcase, FAQ, terms and privacy pages, and structured data for search. |
| **Installable PWA** | Web app manifest, a service worker, static asset caching and an offline fallback page. |
| **Desktop** | A small Tauri 2 shell that opens the hosted site and shows an offline screen when there is no connection. |

## How it works

```mermaid
flowchart LR
  subgraph Browser
    Site["Public site<br/>/ · /hi · /privacy · /terms"]
    App["Chat app<br/>/app"]
    Mem[("In-memory<br/>access token")]
  end

  subgraph Site server [Next.js on the site host]
    Proxy["proxy.ts<br/>reads the refresh cookie<br/>and routes visitors"]
    Shell["Static /app shell"]
  end

  subgraph API [Sanatan AI API · separate service]
    Auth["Sign-in, sessions,<br/>refresh tokens"]
    Data["Profile, memories,<br/>chats"]
    AI["Gemini + web search,<br/>page reading, Panchanga"]
    DB[("MongoDB<br/>or memory store")]
  end

  Site --> Proxy
  App --> Proxy
  Proxy --> Shell
  Shell -. "ensureAccessToken, then calls" .-> Auth
  Shell -. "Bearer token" .-> Data
  Shell -. "Bearer token, SSE" .-> AI
  Auth --- DB
  Data --- DB
  AI --- DB
  Browser --- Mem
```

- The **site server** does almost nothing per request. Its proxy only checks whether a refresh cookie is present, to decide where a visitor goes. It never calls the API and never spends a refresh token.
- The **browser** is where the session lives. It renews the session, keeps the short-lived access token in memory, and calls the API directly with it.
- The **API** is the only place that checks identity and stores data. The proxy's decisions are convenience, not security.

## Sign-in and navigation

### Which page a visitor sees

`src/proxy.ts` runs before these routes, and only reads cookies:

| Visitor | `/`, `/hi`, `/welcome` | `/app` |
| --- | --- | --- |
| Has a `refresh_token` cookie | Redirected to `/app` | Served |
| No session | Served (`/welcome` is the sign-in page) | Redirected to `/welcome?logout=true` |
| Any visit to `/welcome?logout=true` | Served, and the session is ended on the API | — |

`/welcome` is the only way in. The `?logout=true` form is also how a stale session is cleared: the page calls `POST /v1/auth/logout` and the API revokes it.

### Signing in

1. **Terms** (`/welcome`). The visitor picks English or हिन्दी and agrees to the terms. The choice is stored in `localStorage`.
2. **Google** or **email code** (`src/app/(root)/welcome/Auth.tsx`):
   - Google returns an ID token, which `handleLogin` sends to `POST /v1/auth/google`.
   - Email asks for an address, then `POST /v1/auth/otp/request`, then `POST /v1/auth/otp/verify` with the six-digit code.
3. The API sets the **refresh cookie** (HttpOnly, shared with the site's domain) and answers with `{ accessToken, expiresIn, user }`. The page keeps the access token in memory.
4. The browser moves to `/app`.

### Opening the chat

`/app` is a static shell, so the server never sees the user's data:

1. The proxy sees the refresh cookie and lets the page through.
2. `ChatStoreProvider` shows the loading screen. It calls `ensureAccessToken()`, which asks the API to renew the session (`POST /v1/auth/refresh`, no body, cookie only). The new access token stays in memory.
3. It loads the profile (`GET /v1/me`), the chat list (`GET /v1/chats`) and the most recently used chat (`GET /v1/chats/:id`).
4. The stores are filled and the chat appears.

### Keeping the session alive

- A **renewal** is a single request, shared by every call and every tab (`navigator.locks`), so a refresh token is only ever spent once.
- An API call answered `401` renews once and retries once. A renewal that loses a race with another tab (`refresh_race`) waits and tries again with the newer cookie.
- The session ends only when the API refuses the refresh token for good (`invalid_refresh_token` or `refresh_reused`). Network errors, `5xx` and `429` never sign the user out.

### Sending a message

`useSendMessage` → `sendMessage` → `streamReply` → `POST /v1/chats/:id/messages` with `Accept: text/event-stream`. Each `text` event is appended to the visible reply as it arrives. The server saves the finished conversation itself, so the client never sends the history back. Stopping a reply aborts the request, and the API stops the model call.

### Pages and routes

| Route | Purpose |
| --- | --- |
| `/` | English public site (`src/app/(main)/(en)`) |
| `/hi` | Hindi public site |
| `/home`, `/home/hi` | Same sites, with the `/home/` prefix, used for the alternate links |
| `/welcome` | Terms, language and sign-in |
| `/app` | Chat application |
| `/privacy`, `/privacy/hi`, `/terms`, `/terms/hi` | Legal pages |
| `/sw.js`, `/manifest.webmanifest`, `/offline.html` | PWA service worker, manifest and offline fallback |
| `/robots.txt`, `/sitemap.xml` | Crawling and search metadata |

## Run it locally

### Requirements

- **Node.js 20.9 or newer** (a Next.js 16 requirement).
- **pnpm.** The `preinstall` script refuses npm and yarn.
- A running **Sanatan AI API**. The API README has a no-database, no-keys setup (`STORE=memory`, `MAILER=console`).

### Start the site

```bash
git clone https://github.com/thesanatanai/sanatanai.git
cd sanatanai
pnpm install --frozen-lockfile
cp .env.example .env.local     # then set the values below
pnpm dev                       # http://localhost:3000
```

Set these in `.env.local`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | The API's origin as the browser reaches it. It is built into the code, so set it **before** `pnpm build`. Defaults to `http://localhost:8080`. |
| `NEXT_PUBLIC_OAUTH_CLIENT_ID` | For Google sign-in | Google OAuth web client ID. It must match the API's `GOOGLE_CLIENT_ID`. |
| `GA_ID` | No | Google Analytics measurement ID. |
| `API_INTERNAL_URL` | No | Reserved for a server-side API address. The current code does not call the API from the server, so you can leave it unset. |

Keep the API's `CORS_ORIGINS` including `http://localhost:3000`. Cookies are shared across ports on `localhost`, so sign-in works in local development without any cookie domain.

## Configuration

Browser-facing values are compiled into the build. Changing them needs a rebuild, not just a restart.

**Content-Security-Policy.** `next.config.ts` builds the CSP from `NEXT_PUBLIC_API_URL`, so the browser may only call that origin. It also allows Google sign-in, Google Analytics and Tag Manager. Development adds `'unsafe-eval'`; production adds `upgrade-insecure-requests` and HSTS.

**Browser storage.** Only these values go to `localStorage`, and none are secrets:

| Key | Holds |
| --- | --- |
| `theme` | Light, dark or automatic |
| `persona` | The custom persona the user wrote in Settings |
| `termsAgreed` | The terms have been accepted |

The access token is **never** stored in `localStorage`, `sessionStorage` or a cookie. The refresh token is an HttpOnly cookie that scripts cannot read.

## Project layout

```text
src/
├── app/
│   ├── (main)/                 Public site: Landing, sections, content (en, hi), SEO metadata
│   ├── (root)/                 App shell and sign-in
│   │   ├── app/                /app: ChatStoreProvider, static shell
│   │   ├── welcome/            /welcome: terms, Google, email code, handleLogin
│   │   ├── AppBootstrap.tsx    Theme, language and service worker start-up
│   │   └── globals.css
│   ├── layout.tsx              Root layout, fonts, analytics
│   ├── manifest.ts · robots.ts · sitemap.ts
│   ├── privacy/ · terms/       Legal pages (en and hi)
│   └── error.tsx · loading.tsx · not-found.jsx
├── components/                 Chat UI, menu bar, settings, memories, notifications, Lordicon
├── stores/                     Zustand: appStore, authStore, chatStore (and updater)
├── utils/
│   ├── api.ts                  API client: bearer calls, shared renewal, sign-in, chats, streaming
│   ├── apiUrl.ts               API origin for the browser (and an optional server override)
│   ├── authCookies.ts          Name of the refresh cookie and the "is there a session?" check
│   ├── sse.ts                  Server-sent event parser
│   ├── message.tsx             Streams one reply into the UI
│   ├── useSendMessage.ts       Builds the outgoing message, attachments included
│   ├── useFileManager.tsx      Attachments
│   ├── session.ts              Picks the most recently used chat
│   ├── i18n.tsx                English and Hindi strings
│   └── md.tsx · remark.ts      Markdown and math rendering
├── proxy.ts                    Routes visitors by cookie presence (runs before pages)
├── css/                        Feature styles
public/                         Logo, icons (see below), screenshots, demo video, service worker, offline page
tests/                          unit · dom · smoke (see Tests)
desktop/                        Tauri 2 desktop shell
```

`public/icons/` holds Lordicon animation files, which are **not in git** (`.gitignore`). Copy them in from your own Lordicon licence before a build that needs them.

## Tech stack

- **App:** Next.js 16 (App Router, Turbopack), React 19 with the React Compiler, TypeScript, Tailwind CSS 4.
- **State:** Zustand, one store per concern (see the table below).
- **Chat rendering:** Streamdown, KaTeX, Mermaid and code highlighting.
- **Public site motion:** GSAP, Lenis and three.js.
- **Validation:** Zod.
- **Tests:** Vitest, Testing Library, jsdom.

| Store | Owns |
| --- | --- |
| `authStore` | The in-memory access token. Nothing else. |
| `appStore` | Theme, language, the user profile (name, email, picture, locale), notifications and loading state |
| `chatStore` | Chat list, the open chat and its messages, persona, Deep Think, settings and sidebar state |

Components read only the fields they need through selectors, so they re-render only when those change.

## Tests and checks

The suite needs no API, database, credentials or network. Every API request is faked.

```bash
pnpm lint                  # ESLint
pnpm typecheck             # next typegen + tsc --noEmit
pnpm test:unit             # unit and component tests
pnpm test:coverage         # with coverage thresholds
pnpm build && pnpm test:smoke   # HTTP checks against a production build
pnpm test                  # lint, typecheck, unit tests and build
```

| Folder | Environment | What it covers |
| --- | --- | --- |
| `tests/unit/` | Node | API client, cookies, proxy routing, SSE parsing, i18n, content, SEO, dependency rules |
| `tests/dom/` | jsdom | Components, hooks, stores, the chat page and the sign-in flow |
| `tests/smoke/` | Node | HTTP behaviour of `next start`: routing, redirects and cookies |

Known bugs are tracked as `it.fails` tests, so CI stays green while the bug exists and turns red as soon as it is fixed. See [tests/README.md](tests/README.md) for conventions.

CI (`.github/workflows/ci.yml`) runs lint, typecheck and coverage on every pull request. CodeQL runs separately.

## Deployment

Deploy the site and the API as **two services**. The site is Vercel-compatible.

### Order of operations

1. **Deploy the API first** with the production settings in its README (`COOKIE_DOMAIN`, `CORS_ORIGINS`, `NODE_ENV=production`, MongoDB).
2. **Set `NEXT_PUBLIC_API_URL`** to the API's public origin in the site's hosting project, then **build** the site.
3. **Check the cookie** from a terminal:

   ```bash
   curl -si -X POST https://api.example.com/v1/auth/refresh | grep -i set-cookie
   ```

   A rejected request still clears the cookie, so you should see `Domain=example.com`, `HttpOnly`, `Secure` and `SameSite=Lax`.

### Domain arrangement

The site and the API must be **same-site**, so the refresh cookie reaches both:

- Site `https://example.com`, API `https://api.example.com`, and `COOKIE_DOMAIN=example.com` on the API.
- `CORS_ORIGINS` on the API lists the site origin exactly: `https://example.com`, with no trailing slash and no `*`.
- Unrelated domains need `COOKIE_SAMESITE=none` on the API, which requires secure cookies, or the API must sit behind a rewrite on the site's own origin.

### Streaming

Chat replies are long-lived streams. The host must not buffer responses or cut connections after a short time limit. The API sends keep-alive comments every 15 seconds.

### Troubleshooting

| Symptom | Usual cause |
| --- | --- |
| Sign-in works, then you land on `/welcome?logout=true` | The refresh cookie is not visible to the site. Check `COOKIE_DOMAIN` on the API, and that the site and API share a parent domain. |
| Sign-in request blocked in the browser console (CORS or CSP) | The site origin is missing from the API's `CORS_ORIGINS`, or `NEXT_PUBLIC_API_URL` was not set when the site was built. |
| Site calls `localhost:8080` in production | `NEXT_PUBLIC_API_URL` was missing at build time. Set it and rebuild. |
| Google sign-in fails | `NEXT_PUBLIC_OAUTH_CLIENT_ID` does not match the API's `GOOGLE_CLIENT_ID`, or the site origin is not allowed in the Google OAuth client. |

## Desktop companion

The desktop app is a small Tauri 2 shell in `desktop/`. It does not bundle the web app or any data. When online it opens `https://sanatan.shivam.click`; when offline it shows its own screen.

```bash
cd desktop
npm ci
npm run tauri dev       # development
npm run tauri build     # distributable
```

Install the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/) first.

## Privacy and limitations

- Conversations, memories and profile data are stored by the API. Depending on the features used, requests can be processed by MongoDB, Google Gemini, Tavily and the hosting providers.
- Attachments are sent inline with each message, so they count against the API's body limit and the model's limits.
- Offline mode serves a fallback page and cached static files. It does not provide offline chat.
- The persona, theme and terms choice are kept in the browser, not with the account.
- The API is built for this first-party app and its signed-in users, not as a public developer API.

## Contributing

Focused issues and pull requests are welcome.

- Use pnpm, and run `pnpm lint`, `pnpm typecheck` and `pnpm test:unit` before opening a pull request.
- Do not commit `.env` files, credentials or the Lordicon files in `public/icons/`.
- This project uses Next.js 16, whose APIs differ from older releases. Read the guides in `node_modules/next/dist/docs/` before changing framework-level code.

## Licence

MIT. See [LICENSE](LICENSE).

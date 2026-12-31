<p align="center"><img alt="Sanatan AI logo" src="public/logo.png" width="200"></p>

<h1 align="center">Sanatan AI</h1>

<h2 align="center">The Soul of Intelligence</h2>
<p align="center">A bilingual (English and हिन्दी), dharma-focused conversational AI.</p>

<div align="center">

<p>
  <a href="#how-it-works">How it works</a> ·
  <a href="#sign-in-and-navigation">Sign-in and navigation</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#project-layout">Layout</a> ·
  <a href="#tests-and-checks">Tests</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#desktop-companion">Desktop</a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-black" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-149eca" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/node-%E2%89%A5%2020.9-339933" alt="Node 20.9 or newer">
  <img src="https://img.shields.io/badge/pnpm-enforced-f69220" alt="pnpm enforced">
  <img src="https://img.shields.io/badge/version-3.1.0-blue" alt="Version 3.1.0">
  <a href="https://github.com/thesanatanai/sanatanai/actions/workflows/codeql.yml">
    <img src="https://github.com/thesanatanai/sanatanai/actions/workflows/codeql.yml/badge.svg" alt="CodeQL">
  </a>
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT">
</p>

<p>
  <a href="https://sanatan.shivam.click"><strong>Live site</strong></a> ·
  <a href="https://github.com/thesanatanai/sanatanai-api">API repository</a> ·
  <a href="https://calendar.shivam.click">Sanatan Calendar</a> ·
  <a href="https://shivamsharma999.github.io/gita">Bhagavad Gita</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

</div>

---

**Full table of contents**

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [The Sanatan AI ecosystem](#the-sanatan-ai-ecosystem)
- [How it works](#how-it-works)
- [Sign-in and navigation](#sign-in-and-navigation)
  - [Which page a visitor sees](#which-page-a-visitor-sees)
  - [Signing in](#signing-in)
  - [Opening the chat](#opening-the-chat)
  - [Keeping the session alive](#keeping-the-session-alive)
  - [Sending a message](#sending-a-message)
  - [Pages and routes](#pages-and-routes)
  - [The API contract this app uses](#the-api-contract-this-app-uses)
- [Rich responses in chat](#rich-responses-in-chat)
- [Run it locally](#run-it-locally)
- [Configuration](#configuration)
- [Security model](#security-model)
- [Project layout](#project-layout)
- [Tech stack](#tech-stack)
- [Tests and checks](#tests-and-checks)
- [Deployment](#deployment)
- [Installable web app](#installable-web-app)
- [Desktop companion](#desktop-companion)
- [Android app](#android-app)
- [Status and roadmap](#status-and-roadmap)
- [Privacy and limitations](#privacy-and-limitations)
- [Contributing](#contributing)
- [Licence](#licence)

## Overview

Sanatan AI is a conversational assistant for Sanatan Dharma and general questions, answering in Hindi and English. This repository is the **web product**: the public bilingual site, the chat application, the installable PWA, and a Tauri desktop shell. A separate native [Android app](#android-app) lives in its own repository.

Everything that holds state or talks to a model lives in the separate **[Sanatan AI API](https://github.com/thesanatanai/sanatanai-api)**: sign-in, profiles and memories, saved chats, and the Gemini conversation with its tools. This app only renders, and calls that API.

> [!NOTE]
> AI output is informational and can be wrong. It is not a substitute for qualified spiritual, medical, legal or financial advice.

## Features

| Area | What it does |
| --- | --- |
| **Chat** | Persistent conversations, answers streamed word by word (server-sent events), up to three file or image attachments per message, prompt enhancement, voice input, read-aloud, and an optional *Deep Think* mode that asks the model to reason harder. Chats get an automatic title after the first message and are grouped by recency in the sidebar. |
| **Rich responses** | Markdown with syntax-highlighted code, KaTeX maths, interactive Mermaid diagrams, and custom blocks for shlokas, timelines, badges, meters and follow-up buttons. See [Rich responses in chat](#rich-responses-in-chat). |
| **Sign-in** | Google sign-in (with One Tap) and one-time six-digit email codes. Both are verified and issued by the API. |
| **Export / import** | A chat can be saved as `<chat name>.sanatan` (zipped JSON, with its attachments) from Settings or the chat menu, and imported as a new chat, here or in the Android app. |
| **Personalisation** | Display name, preferred language (`en` / `hi`), theme (light, dark or automatic), a custom instruction for the AI, and AI-managed memories that you can review and delete. Log out of this device or of all devices from Settings. Logging out of all devices and deleting the account first ask you to verify with Google or with a code emailed for that one action. (The desktop app offers the code only.) |
| **Public site** | A scroll-driven bilingual landing page at `/` and `/hi` with a three.js mandala, story, features, demo video, calendar showcase, FAQ, terms and privacy pages, and structured data for search. |
| **Installable PWA** | Web app manifest with shortcuts, a service worker, cached static assets and an offline fallback page. |
| **Open in app** | On Android browsers a floating *Open in app* button opens the native app. If it is not installed, the browser goes to `/get-app`, which redirects to the latest stable APK from GitHub Releases. The button is hidden when the site is installed as a PWA, and can be dismissed. |
| **Desktop** | A small Tauri 2 shell that opens the hosted site and shows its own offline screen when there is no connection. |
| **Android** | A native Kotlin and Jetpack Compose app (separate repository) that talks to the same API directly. See [Android app](#android-app). |

## Screenshots

![Sanatan AI conversation view on desktop](public/desktop.png)

![Sanatan AI chat history on desktop](public/desktop2.png) ![Sanatan AI in Hindi on a phone](public/mobile.png) ![Sanatan AI on a phone](public/mobile2.png)

## The Sanatan AI ecosystem

| Project | What it is | Where |
| --- | --- | --- |
| **sanatanai** (this repo) | The web product: public site, chat app, PWA and desktop shell. | [thesanatanai/sanatanai](https://github.com/thesanatanai/sanatanai) · [sanatan.shivam.click](https://sanatan.shivam.click) |
| **sanatan-android** | The native Android app (Kotlin, Jetpack Compose, Material 3, English and Hindi). It signs in and streams chat replies straight from the API, and updates itself from GitHub Releases. | [thesanatanai/sanatan-android](https://github.com/thesanatanai/sanatan-android) |
| **sanatanai-api** | The backend: sign-in and sessions, profiles and memories, chats, and the Gemini conversation with web search, page reading and Panchanga tools. Express 5, TypeScript, MongoDB or an in-memory store. | [thesanatanai/sanatanai-api](https://github.com/thesanatanai/sanatanai-api) |
| **Sanatan Calendar** | A daily Panchang and festival calendar (tithi, nakshatra, sunrise and sunset, Rahu Kalam, Choghadiya). Linked from the chat sidebar and the public site. | [calendar.shivam.click](https://calendar.shivam.click) |
| **Bhagavad Gita viewer** | All 18 chapters with audio recitation and search. Linked from the chat sidebar and the public site. | [shivamsharma999.github.io/gita](https://shivamsharma999.github.io/gita) |

## How it works

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    Site["Public site<br/>/ · /hi · /privacy · /terms"]
    Welcome["Sign-in<br/>/welcome"]
    App["Chat app<br/>/app/[id]"]
    Mem[("In-memory<br/>access token")]
  end

  subgraph SiteServer["Next.js on the site host"]
    Proxy["proxy.ts<br/>reads the refresh cookie<br/>and routes visitors"]
    Shell["Static pages and<br/>the /app shell"]
  end

  subgraph API["Sanatan AI API · separate service"]
    Auth["Sign-in, sessions,<br/>refresh tokens"]
    Data["Profile, memories,<br/>chats"]
    AI["Gemini and web search,<br/>page reading, Panchanga"]
    DB[("MongoDB<br/>or memory store")]
  end

  Site --> Proxy
  Welcome --> Proxy
  App --> Proxy
  Proxy --> Shell
  App --- Mem
  App -. "1 · renew the session" .-> Auth
  App -. "2 · Bearer token" .-> Data
  App -. "3 · Bearer token, SSE" .-> AI
  Auth --- DB
  Data --- DB
  AI --- DB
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

```mermaid
sequenceDiagram
  autonumber
  participant V as Visitor
  participant W as /welcome
  participant A as Sanatan AI API
  V->>W: Pick a language, agree to the terms
  alt Google
    W->>A: POST /v1/auth/google with the ID token and locale
  else Email code
    W->>A: POST /v1/auth/otp/request
    A-->>V: Six-digit code by email
    W->>A: POST /v1/auth/otp/verify with the code and locale
  end
  A-->>W: Access token in the body, refresh token in an HttpOnly cookie
  W->>V: Navigate to /app
```

1. **Terms** (`/welcome`). The visitor picks English or हिन्दी and agrees to the terms. The language is sent to the API as `locale` when signing in; the agreement is recorded as `termsAgreed` in `localStorage`.
2. **Google** or **email code** (`src/app/(root)/welcome/Auth.tsx`):
   - Google returns an ID token, which `handleLogin` sends to `POST /v1/auth/google`.
   - Email is checked in the browser, then `POST /v1/auth/otp/request`, then `POST /v1/auth/otp/verify` with the six-digit code. A countdown (120 seconds, or the server's `newIn`) gates re-sending, and the server's own message is shown for a wrong code, an expired code or a lockout.
   - Inside the desktop shell the Google button is hidden and only the email code is offered.
3. The API sets the **refresh cookie** (HttpOnly, shared with the site's domain) and answers with `{ accessToken, expiresIn, user }`. The page keeps the access token in memory.
4. The browser moves to `/app`.

### Opening the chat

`/app` is a static shell, so the server never sees the user's data:

1. The proxy sees the refresh cookie and lets the page through.
2. `ChatStoreProvider` shows the loading screen. It calls `ensureAccessToken()`, which asks the API to renew the session (`POST /v1/auth/refresh`, no body, cookie only). The new access token stays in memory.
3. It loads the profile (`GET /v1/me`), the chat list (`GET /v1/chats`) and the chat named in the address, or the most recently used one (`GET /v1/chats/:id`).
4. The stores are filled and the chat appears. A failure is thrown during render, so the app's error screen (logout, reload, report by email) takes over.

Every chat has its own address, `/app/[id]`. The page itself is `src/app/(root)/app/layout.tsx`, so choosing a chat only rewrites the address with the History API (`src/utils/chatRoute.ts`): nothing is navigated or reloaded. `ChatRoute` follows Back and Forward, and replaces the address when the app changes chat by itself (for example after the open chat is deleted).

### Keeping the session alive

- A **renewal** is a single request, shared by every call in the page and by every tab (`navigator.locks`), so a refresh token is only ever spent once.
- An API call answered `401` renews once and retries once. A renewal that loses a race with another tab (`refresh_race`) waits 400 ms and tries again with the newer cookie.
- The session ends only when the API definitively refuses the refresh token (HTTP `400` or `401`, other than `refresh_race`). The user is then sent to `/welcome?logout=true`. Network errors, `5xx` and `429` never sign the user out.

### Sending a message

```mermaid
sequenceDiagram
  participant UI as Chat UI
  participant C as API client
  participant A as Sanatan AI API
  UI->>UI: Show the user message and an empty streaming reply
  UI->>C: sendMessage with text and attachments
  C->>A: POST /v1/chats/:id/messages, Accept text/event-stream
  loop until the reply ends
    A-->>C: text event
    C-->>UI: append to the visible reply
  end
  A-->>C: done event
```

`useSendMessage` → `sendMessage` → `streamReply` → `POST /v1/chats/:id/messages` with `Accept: text/event-stream`. Each `text` event is appended to the visible reply as it arrives. The thinking level is `high` when Deep Think is on and `medium` otherwise. The custom instruction from Settings, if any, is sent as `persona` (up to 2000 characters). The server saves the finished conversation itself, so the client never sends the history back. Starting a new message aborts any reply still streaming, and the first message of a chat also asks the API for a title (`POST /v1/chats/:id/title`).

### Pages and routes

| Route | Purpose |
| --- | --- |
| `/` | English public site (`src/app/(main)/(en)`) |
| `/hi` | Hindi public site |
| `/home`, `/home/hi` | The same sites under a `/home` prefix. The proxy does not redirect these, so signed-in visitors can still read the public site; the PWA's *Home* shortcut points here |
| `/welcome` | Terms, language and sign-in |
| `/app`, `/app/[id]` | Chat application: the latest chat, or the chat with that id (not indexed: `robots.txt` disallows it) |
| `/privacy`, `/privacy/hi`, `/terms`, `/terms/hi` | Legal pages |
| `/sw.js`, `/manifest.webmanifest`, `/offline.html` | PWA service worker, manifest and offline fallback |
| `/robots.txt`, `/sitemap.xml` | Crawling and search metadata |

### The API contract this app uses

All paths are relative to `NEXT_PUBLIC_API_URL`. The API's own README is the source of truth for behaviour and limits.

| Area | Calls |
| --- | --- |
| Sign-in (send cookies) | `POST /v1/auth/google` · `POST /v1/auth/otp/request` · `POST /v1/auth/otp/verify` · `POST /v1/auth/refresh` · `POST /v1/auth/logout` · `POST /v1/auth/logout-all` (bearer token, no cookies) |
| Profile | `GET /v1/me` · `PATCH /v1/me` (name and language only) · `GET /v1/me/memories` · `DELETE /v1/me/memories` |
| Chats | `GET /v1/chats` · `POST /v1/chats` · `GET`, `PATCH`, `DELETE /v1/chats/:id` · `GET /v1/chats/:id/export` · `POST /v1/chats/import` · `POST /v1/chats/:id/title` |
| AI | `POST /v1/chats/:id/messages` (server-sent events) · `POST /v1/enhance` |

Only the sign-in calls use cookies. Every other call carries the in-memory access token as `Authorization: Bearer` and no cookies.

## Rich responses in chat

Replies are rendered with [Streamdown](https://github.com/vercel/streamdown), which handles half-written Markdown while a reply is still arriving. On top of standard Markdown the chat understands:

| Feature | Notes |
| --- | --- |
| Code | Syntax highlighting through `@streamdown/code`, with a light and a dark theme that follow the app theme. |
| Maths | KaTeX, including single-dollar inline maths. |
| Diagrams | Mermaid, themed to match the app. |
| `<gita>` | A shloka card with `<h1>` (reference), `<h2>` (verse) and `<meaning>`. Line breaks are kept, and the meaning may be left out. |
| `<canvas>` | A canvas-style block for longer writing. |
| `<timeline>` | A vertical timeline of `<event>` elements, each with `<time>`, `<h2>` and `<p>`, shown in the order written. It grows as the reply streams. |
| `<badge type="…">` | A small status badge. |
| `<meter …>` | A gauge with `min`, `max`, `low`, `high`, `optimum` and `value`. |
| `<chat-btn>` | A follow-up button. Clicking it sends its text as the next message, leaving any typed draft and attachments in place. Disabled while a reply is being written. |

The text inside `<gita>` and `<timeline>` is plain text, not Markdown; `src/utils/blocks.ts` puts each of these blocks on its own lines so the HTML parser reads it whole. A small remark plugin (`src/utils/remark.ts`) lifts a paragraph made only of `<canvas>` blocks out of its `<p>`. Only the listed tags and attributes are allowed through. The model is guided by the API to use them.

## Run it locally

### Requirements

- **Node.js 20.9 or newer** (a Next.js 16 requirement). The API needs Node 22 or 24.
- **pnpm.** The `preinstall` script refuses npm and yarn.
- A running **Sanatan AI API**. Its README has a no-database, no-email setup (`STORE=memory`, `MAILER=console`).

### Start the API (first time only)

```bash
git clone https://github.com/thesanatanai/sanatanai-api.git
cd sanatanai-api
pnpm install
cp .env.example .env     # then edit it, see below
pnpm dev                 # http://localhost:8080
```

For a first look with no database and no email, the API's `.env` can hold `STORE=memory`, `MAILER=console` (sign-in codes are printed in its log), a `JWT_SECRET` of at least 32 characters, `GOOGLE_CLIENT_ID`, `GENAI` and `TAVILY_API`, plus `CORS_ORIGINS=http://localhost:3000`. Chat replies need a real Gemini key.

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
| `GA_ID` | Recommended for forks | Google Analytics measurement ID. **If unset, the project's own property is used**, so set your own (or a throwaway value) in a fork. |
| `API_INTERNAL_URL` | No | Reserved for a server-side API address. The current code does not call the API from the server, so leave it unset. |

Keep the API's `CORS_ORIGINS` including `http://localhost:3000`. Cookies are shared across ports on `localhost`, so sign-in works in local development without any cookie domain.

## Configuration

Browser-facing values are compiled into the build. Changing them needs a rebuild, not just a restart.

**Framework flags.** `next.config.ts` turns on the React Compiler, Cache Components and partial prefetching, and uses Turbopack with the Tailwind loader.

**Content-Security-Policy.** `next.config.ts` builds the CSP from `NEXT_PUBLIC_API_URL`, so the browser may only call that origin. It also allows Google sign-in (the `accounts.google.com/gsi/` frame), Google Analytics and Tag Manager. Development adds `'unsafe-eval'`; production adds `upgrade-insecure-requests` and HSTS (two years, subdomains included, no `preload`).

**Other response headers.** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` with `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` that allows only the microphone (for voice input), and `Cross-Origin-Opener-Policy: same-origin-allow-popups` so the Google sign-in pop-up keeps working. `X-Powered-By` is removed.

**Browser storage.** Only these values go to `localStorage`, and none are secrets:

| Key | Holds |
| --- | --- |
| `theme` | Light, dark or automatic |
| `persona` | The custom instruction the user wrote in Settings. Removed on sign-out |
| `termsAgreed` | The terms have been accepted |
| `openInAppDismissed` | The *Open in app* button was dismissed |

**IndexedDB** (`sanatan-cache`, `src/utils/chatCache.ts`) holds a copy of the chat names, the chats that were opened (with attachments) and the AI memories, keyed by user id and cleared on sign-out. The first chat on screen always comes from the API. Opening another chat from the menu shows the stored copy at once and updates it from the API; sending and deleting are paused until that succeeds. The memories panel works the same way.

The access token is **never** stored in `localStorage`, `sessionStorage` or a cookie. The refresh token is an HttpOnly cookie that scripts cannot read.

**Android app links.** `/.well-known/assetlinks.json` lists the Android app's release signing key (built in) plus any extra SHA-256 fingerprints in `ANDROID_CERT_SHA256` (comma-separated; add the Play App Signing key if the app is on Google Play). It is read at build time, so rebuild after changing it. The *Open in app* button works even without link verification. `/get-app` uses `GITHUB_TOKEN` if set, to avoid GitHub's request limit; it is optional.

**Attachments.** At most three files per message, each up to about 4 MB, sent inline as base64. A file is accepted when its extension is on the supported list (a long list of code, text, document, image, audio and video formats) or when it is plain text; anything else is refused with a notification.

## Security model

| Concern | How it is handled |
| --- | --- |
| Token storage | The access token lives only in page memory. The refresh token is an HttpOnly cookie the page cannot read. |
| Cross-site request forgery | Normal API calls send a bearer token and **no cookies** (`credentials: "omit"`), so another site cannot ride the session. Only sign-in, renewal and sign-out send cookies. |
| Refresh-token reuse | A refresh token works once. Renewals are serialised across tabs and calls, so the page never replays a used token. A lost race is retried instead of ending the session. |
| Trust in the proxy | The proxy only checks that a cookie exists, to choose a page. The site holds no signing secret, and the API enforces every real request. |
| Browser hardening | A strict CSP limited to the API origin and Google, plus the headers listed in [Configuration](#configuration). |
| Dependencies and code | CodeQL runs on every push and pull request to the main branches and weekly, and Dependabot proposes updates. CI also runs an informational `pnpm audit`. |
| Secrets | None live in this repo. Only `NEXT_PUBLIC_*` values reach the browser, and they are public by design. |

Please report security problems privately, by email to [great.sanatan.ai@gmail.com](mailto:great.sanatan.ai@gmail.com), rather than in a public issue.

## Project layout

```text
src/
├── app/
│   ├── (main)/                 Public site: Landing, sections, content (en, hi), SEO metadata
│   │   ├── components/         Hero, Story, Features, Marquee, VideoStage, Inside, Cta, Family, Stack, Faq, MandalaScene, JsonLd
│   │   └── lib/                content/ (en, hi), metadata, constants
│   ├── (root)/                 App shell and sign-in
│   │   ├── app/                /app and /app/[id]: the chat layout (static shell), ChatStoreProvider
│   │   ├── welcome/            /welcome: terms, Google, email code, handleLogin
│   │   ├── AppBootstrap.tsx    Theme, language and service worker start-up
│   │   └── globals.css
│   ├── layout.tsx              Root layout, fonts, analytics
│   ├── manifest.ts · robots.ts · sitemap.ts
│   ├── privacy/ · terms/       Legal pages (en and hi)
│   └── error.tsx · loading.tsx · not-found.jsx
├── components/                 Chat UI, menu bar, settings, memories, notifications, Lordicon, particles
├── stores/                     Zustand: appStore, authStore, chatStore (and updater)
├── utils/
│   ├── api.ts                  API client: bearer calls, shared renewal, sign-in, chats, streaming
│   ├── apiUrl.ts               API origin for the browser (and an optional server override)
│   ├── authCookies.ts          Name of the refresh cookie and the "is there a session?" check
│   ├── sse.ts                  Server-sent event parser
│   ├── message.tsx             Streams one reply into the UI
│   ├── useSendMessage.ts       Builds the outgoing message, attachments included
│   ├── useFileManager.tsx      Attachments and voice input
│   ├── chatActions.ts          Create, load, delete and update chats and messages
│   ├── session.ts              Picks the most recently used chat
│   ├── i18n.tsx                English and Hindi strings
│   └── md.tsx · remark.ts      Markdown, maths and the custom chat blocks (timeline.ts guards timeline JSON)
├── proxy.ts                    Routes visitors by cookie presence (runs before pages)
└── css/                        Feature styles
public/                         Logo, icons (see below), screenshots, demo video, service worker, offline page
tests/                          unit · dom · smoke (see Tests)
desktop/                        Tauri 2 desktop shell
.github/                        CI, CodeQL and Dependabot configuration
```

`public/icons/` holds Lordicon animation files, which are **not in git** (`.gitignore`). Copy them in from your own Lordicon licence before a build that needs them; without them the animated icons have nothing to load.

### State

One [Zustand](https://github.com/pmndrs/zustand) store per concern. Components read only the fields they need through selectors, so they re-render only when those change.

| Store | Owns |
| --- | --- |
| `authStore` | The in-memory access token. Nothing else. |
| `appStore` | Theme, language, the user profile (name, email, picture, locale), notifications, confirmations and loading state |
| `chatStore` | Chat list, the open chat and its messages, persona, Deep Think, settings and sidebar state |

## Tech stack

| Layer | Choice |
| --- | --- |
| **App** | Next.js 16 (App Router, Turbopack), React 19 with the React Compiler, TypeScript (strict), Tailwind CSS 4 |
| **State** | Zustand, one store per concern |
| **Chat rendering** | Streamdown with its code, maths and Mermaid plugins; KaTeX; Mermaid |
| **Public site motion** | GSAP (ScrollTrigger, SplitText), Lenis smooth scrolling and three.js, with `prefers-reduced-motion` respected |
| **Auth in the browser** | `@react-oauth/google` for Google sign-in; email codes through the API |
| **Voice** | `react-speech-recognition` for input (`en-IN` or `hi-IN`) and the browser's speech synthesis for read-aloud |
| **Icons and type** | Lordicon animated icons, lucide-react, Poppins (Fontsource) and The Seasons (local) |
| **Tests** | Vitest, Testing Library, jsdom |
| **Desktop** | Tauri 2 (Rust) |
| **Hosting** | Vercel-compatible |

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
| `tests/smoke/` | Node | HTTP behaviour of `next start`: routing, redirects and cookies. Set `SMOKE_BASE_URL` to point it at an already running server |

**Coverage thresholds** are enforced. The API client (`src/utils/api.ts`) and the stream parser (`src/utils/sse.ts`) are held to at least 95 % statements, lines and functions and 90 % branches; the rest of the code has a lower floor that catches large regressions. Raise the floor as tests are added, never lower it to make a build pass. The marketing components (three.js, GSAP) are covered by the smoke tests instead.

Known bugs are tracked as `it.fails` tests, so CI stays green while the bug exists and turns red as soon as it is fixed. See [tests/README.md](tests/README.md) for conventions.

### Continuous integration

| Workflow | Runs | What it does |
| --- | --- | --- |
| **CI** (`ci.yml`) | Pull requests, manual runs and reuse from other workflows | Lint and types, unit tests with coverage (summary and report uploaded), production build and smoke test, an informational dependency audit, and a single **CI passed** gate for branch protection |
| **CodeQL** (`codeql.yml`) | Pushes and pull requests to `main` or `master`, and weekly | JavaScript and TypeScript code scanning |
| **Desktop release** (`desktop-release.yml`) | Pushes to `main` that change `desktop/`, and manual runs (optionally as a pre-release) | Builds the Windows installers, adds the latest Android APK and publishes them as a GitHub release |
| **Sync** (`sync-to-sanatanai.yml`) | Pushes to `main`, pull request and release changes, and manual runs | Copies `main`, open pull requests (not those from forks or Dependabot) and releases to [thesanatanai/sanatanai](https://github.com/thesanatanai/sanatanai). Needs the `SYNC_TOKEN` secret with write access to its contents, workflows and pull requests |
| **Dependabot** | Weekly for the web app (grouped minor and patch updates); monthly for GitHub Actions, the desktop npm packages and the Rust crates | Dependency update pull requests |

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

### Hosting details

- **Streaming.** Chat replies are long-lived streams. The host must not buffer responses or cut connections after a short time limit. The API sends keep-alive comments every 15 seconds.
- **Service worker caching.** `vercel.json` serves `/sw.js` with `no-cache, no-store, must-revalidate`, so a new worker is picked up on the next visit.
- **Desktop folder.** `.vercelignore` excludes `desktop/` from site deployments.
- **Legacy headers.** `vercel.json` still carries CORS headers for `/api/*`, left over from when this app had its own API routes. The app no longer ships any, so these have no effect.
- **Sitemap and robots.** `sitemap.ts` and `robots.ts` contain the production hostname; change them for a different domain.

### Troubleshooting

| Symptom | Usual cause |
| --- | --- |
| Sign-in works, then you land on `/welcome?logout=true` | The refresh cookie is not visible to the site. Check `COOKIE_DOMAIN` on the API, and that the site and API share a parent domain. |
| Sign-in request blocked in the browser console (CORS or CSP) | The site origin is missing from the API's `CORS_ORIGINS`, or `NEXT_PUBLIC_API_URL` was not set when the site was built. |
| Site calls `localhost:8080` in production | `NEXT_PUBLIC_API_URL` was missing at build time. Set it and rebuild. |
| Google sign-in fails | `NEXT_PUBLIC_OAUTH_CLIENT_ID` does not match the API's `GOOGLE_CLIENT_ID`, or the site origin is not allowed in the Google OAuth client. |
| Replies arrive all at once, or stop part-way | A proxy or host is buffering the stream or enforcing a short timeout. |

## Installable web app

Sanatan AI installs from the browser as a standalone app.

- **Manifest** (`src/app/manifest.ts`): standalone display, black theme colour, the 192 and 512 pixel icons, desktop and phone screenshots, and shortcuts for *Chat*, *Home*, *Privacy Policy*, *Terms & Conditions* and *Logout*.
- **Service worker** (`public/sw.js`): pre-caches `/offline.html`, the manifest and the favicon; serves images, fonts and icons cache-first; and shows the offline page when a page navigation fails. It is registered when the chat app or the sign-in page opens.
- **Theme colour** follows the light or dark theme, so the browser bar matches on phones.

Offline mode is a fallback page and cached static files. It does not provide offline chat.

## Desktop companion

The desktop app is a small Tauri 2 shell in `desktop/` (product name *Sanatan AI*, identifier `com.sanatanai.app`). It does not bundle the web app or any data. When online it opens `https://sanatan.shivam.click`; when offline it shows its own screen with a *Try Again* button. Inside the shell, sign-in uses the email code only.

```bash
cd desktop
npm ci
npm run tauri dev       # development
npm run tauri build     # distributable
```

Install the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/) first. The bundle is configured for Windows installers (NSIS and WiX, with a silent WebView2 bootstrapper), and the public site presents the desktop app as a Windows companion.

## Android app

Sanatan AI also has a native Android app, developed in its own repository: **[thesanatanai/sanatan-android](https://github.com/thesanatanai/sanatan-android)**. It is not part of this codebase, and the desktop shell above no longer includes any Android or mobile build.

It is written in Kotlin with Jetpack Compose (Material 3) and is **not** a web view. It signs in and streams chat replies by talking to the [Sanatan AI API](https://github.com/thesanatanai/sanatanai-api) directly, using the API's bearer-token mode for apps.

| | |
| --- | --- |
| Package | `com.sanatanai.main` |
| Min / target SDK | 26 (Android 8.0) / 36 |
| Languages | English and Hindi |
| Licence | MIT |

What it offers:

- **Sign-in** with an email code or Google. The refresh token is stored encrypted with a key held in the Android Keystore.
- **Chat** with streamed replies and a Stop button, *Deep Think*, prompt enhancement, voice input and up to three attachments.
- **Chat history** grouped by day, with rename and delete.
- **Rich replies**: Markdown, Mermaid diagrams drawn on the device, and the same shloka, timeline, badge, meter and follow-up blocks as the website.
- **Settings** for name, language, theme, AI memories and update preferences.
- **Automatic updates** from the latest stable GitHub release, checked against a SHA-256 hash and the app's own signing key.

Installable APKs are published on the [Releases page](https://github.com/thesanatanai/sanatan-android/releases). The Android repository's README covers building from source, configuration and release publishing.

## Status and roadmap

Current release: **3.1.0** (see the [changelog](CHANGELOG.md)).

Settings and chat controls that are visible in the interface but not finished yet:

- **Search in chat** is a placeholder.

Cleanup candidates: `zod`, `js-cookie` and `@next/third-parties` are still declared in `package.json` but nothing in `src/` imports them since the move to the separate API.

## Privacy and limitations

- Conversations, memories and profile data are stored by the API. Depending on the features used, requests can be processed by MongoDB, Google Gemini, Tavily and the hosting providers.
- Attachments are sent inline with each message, so they count against the API's body limit and the model's limits.
- Google Analytics is loaded on every page, using the `GA_ID` you configure.
- Offline mode serves a fallback page and cached static files. It does not provide offline chat.
- Theme and terms choice are kept in the browser, not with the account. Only the name and language are saved to the profile.
- The API is built for this first-party app and its signed-in users, not as a public developer API.

## Contributing

Focused issues and pull requests are welcome.

- Use pnpm, and run `pnpm lint`, `pnpm typecheck` and `pnpm test:unit` before opening a pull request. CI runs the same checks, plus the build and smoke tests.
- Do not commit `.env` files, credentials or the Lordicon files in `public/icons/`.
- Add or update tests with your change, and keep the API client and stream parser above their coverage thresholds.
- This project uses Next.js 16, whose APIs differ from older releases. Read the guides in `node_modules/next/dist/docs/` before changing framework-level code. `AGENTS.md` carries the same note for coding assistants.
- Describe user-visible changes in [CHANGELOG.md](CHANGELOG.md).

Sanatan AI is created and operated by [Shivam Sharma](https://shivam.click). Questions and requests: [great.sanatan.ai@gmail.com](mailto:great.sanatan.ai@gmail.com).

## Licence

MIT. See [LICENSE](LICENSE).

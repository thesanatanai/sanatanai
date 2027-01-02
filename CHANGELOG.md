# 4.0.0
- **Redesigned from scratch**, minimal, in the Android app's warm palette (saffron to sindoor gradients, dark and ivory light): landing page, chat, menus, dialogs, sign-in, terms, privacy, account deletion, error, 404, loading and offline pages. Animated icons are unchanged.
- The particle background is replaced by a still glow. Fonts are Manrope and Noto Devanagari, served by the site; Poppins is removed.
- Fix: narrow replies no longer shrink code blocks and tables, and wide diagrams stay inside the reply.
- Fix: the fallback profile picture now loads on chat addresses.

# 3.1.0
- `<gita>` and `<timeline>` are now plain HTML elements (`<h1>`, `<h2>`, `<meaning>`, `<event>`, `<time>`, `<p>`) instead of bracket groups and JSON. Replies saved in the old format show as plain text inside the card. Needs the matching `sanatanai-api`; deploy this first.
- Fix: tapping a follow-up button while a reply is being written no longer breaks both replies and hides Stop; the buttons are disabled until it ends. A follow-up no longer sends the attached files or clears the typed draft.
- Fix: timelines containing quotes, backslashes or `<` are no longer cut off or altered, they appear while the reply streams, and a single event has no loose line.
- Fix: a failed or cancelled Google sign-in no longer leaves the loading overlay on screen.
- Fix: signing out now removes the custom instruction from the browser.
- **Verification** with Google or an emailed code before logging out of all devices or deleting the account. A code works only for what it was asked for. Needs the matching `sanatanai-api`; deploy that first.
- Next.js 16.5, KaTeX 0.19.4 and Mermaid 12 (now also the copy that draws diagrams in chat).
- **Stop** button while a reply is being written. What has arrived is kept.
- **Rename chats** from the pencil on each chat row.
- **Share a shloka** as an image from its card.
- **Delete account** in Settings, and a public page at `/delete-account`. Needs a `sanatanai-api` with `DELETE /v1/me`; deploy that first.

# 3.0.0
- **Search in Chat** in the chat menu now works: every match is highlighted, with a match count, next and previous (also Enter and Shift+Enter) and scrolling to the current match.
- The **sync to `thesanatanai/sanatanai`** now also mirrors open pull requests and releases. `SYNC_TOKEN` needs *Pull requests: write* there as well.
- **Confirmation before destructive actions.** Deleting a chat, message or memory and logging out (one device, all devices, or from the error page) now ask first. `confirmation()` (`src/components/Confirmation.tsx`) can be called from anywhere on the client, has `info`, `success` and `danger` types, and resolves to `true` only when confirmed. The logout buttons are red.
- **Custom instruction is now used.** The instruction written in Settings is sent with each message (up to 2000 characters). Needs a `sanatanai-api` that accepts `persona`.
- **Logout** and **Logout from all devices** buttons in Settings. The unfinished *Delete All Messages* button is removed.
- Fix: attaching several files at once keeps all of them, a removed file can be picked again, upper-case extensions are accepted and duplicate files are refused.
- Fix: Enter no longer sends while an IME is composing.
- The privacy text (English and Hindi) lists more of the data collected, who receives it and the choices available.
- **Export and import chats.** *Export current Chat* (Settings and the chat menu) saves the chat, attachments included, as `<chat name>.sanatan` (zipped JSON); *Import a Chat* adds such a file as a new chat and opens it. The same files work in the Android app. Needs `sanatanai-api` with `GET /v1/chats/:id/export` and `POST /v1/chats/import`.
- Fix: the shine on Settings cards no longer catches taps meant for the buttons under it.
- **Every chat has its own address, `/app/[id]`.** Choosing a chat updates the address without reloading; Back and Forward move between chats, and reloading or sharing the address opens the same chat. *Open in app* passes the open chat to the Android app.
- **Chats open from the browser's copy.** Chat names, opened chats and memories are stored in IndexedDB. A chat picked from the menu appears at once and is then updated from the API; sending and deleting wait for the update. Signing out clears the copy.
- A reply that is still being written no longer overwrites messages in another chat the user switched to.
- New **Desktop release** workflow: Windows installers plus the latest Android APK.
- **Open in app.** Android browsers show a floating *Open in app* button (`src/components/OpenInApp.tsx`, mounted in the root layout). It opens the native app through an `intent:` link; if the app is missing, the browser goes to the new `/get-app` route, which redirects to the latest stable APK of `thesanatanai/sanatan-android`. The button is hidden in an installed PWA and can be dismissed (`openInAppDismissed` in `localStorage`).
- New `/.well-known/assetlinks.json` route, filled with the release key's fingerprint and `ANDROID_CERT_SHA256`, so Android can verify that the app may open `sanatan.shivam.click` links.

# 2.4.4
- The site now uses the separate `sanatanai-api` backend (`NEXT_PUBLIC_API_URL`, and optionally `API_INTERNAL_URL` for the server) instead of this app's own `/api/*` routes. Replies now arrive as server-sent events.
- **The access token is only in memory, never in a cookie.** The API sets a single HttpOnly `refresh_token` cookie. A page that has just loaded has no access token, so `ChatStoreProvider` first calls `ensureAccessToken()` (`src/utils/api.ts`), a bodiless `POST /v1/auth/refresh` that uses the refresh cookie, and keeps the result in a Zustand store (`src/stores/authStore.ts`). Calls send it as a bearer token without cookies. Nothing is stored in `localStorage`.
- **Fix: signing in on production ended with `/welcome?logout=true`.** The site's server used to spend the one-time refresh token while rendering `/app`, but a Server Component cannot set cookies, so the browser kept a used token and its next renewal made the API revoke the whole session as a reuse attack. Now only the browser renews a session. `/app` is a static shell (`src/app/(root)/app/page.tsx`) and `src/utils/serverData.ts` and the `/token` route are removed.
- `src/proxy.ts` only reads the refresh cookie: it sends visitors without a session from `/app` to sign-in and signed-in visitors from `/`, `/hi` and `/welcome` to the app. It never calls the API, which checks every call.
- New `src/utils/api.ts` (API client: in-memory bearer token, one shared renewal for all calls and tabs, retry after 401, a lost renewal race is retried, end of session when the refresh token is refused) and `src/utils/sse.ts` (event-stream reader).
- `/welcome?logout=true` now really signs out (the session is revoked on the server).
- Only the name and language can be saved to the profile; email and picture come from sign-in.
- The Content Security Policy allows the API's origin in `connect-src`.
- Existing sessions (the old `token` cookie) end: everybody signs in once more.
- The old `src/app/api/**` routes are kept but unused by the browser, to be removed later.
- Tests: new API client, event-stream and sign-in tests; the store, page and smoke tests follow the new flow.

# 4.2.3
- Migrated client state management from React Context to Zustand. `AllContext` and `PageContext` are replaced by two stores in `src/stores/`: `appStore` (theme, user profile, notifications) and `chatStore` (chats, messages, settings panel, Deep Think, persona).
- Components read what they need with selectors, so they re-render only when that value changes. Chat actions (`createNewChat`, `deleteChat`, `deleteMessage`, ...) no longer take setter arguments.
- `AppBootstrap` runs start-up and the `/app` loading screen; `ChatStoreProvider` fills the chat store with the server's data once, and the store keeps its state when Next.js hides and re-shows the page.
- `setSession` moved to `src/utils/session.ts` so server components do not import the store.
- A theme the user picks in Settings is no longer overridden when the system theme changes later.
- Tests: the chat action tests now match the `/api/chats/:id` routes the client calls; added store, provider and full chat page tests.
- Migrated from npm to pnpm

# V-2.4.2
- Implemented Email component for OTP handling with countdown timer.
- Refactored Auth component to remove inline Email logic and use the new Email component.
- Updated API routes for OTP requests to handle resend logic and response messages.
- Added new translations for OTP messages in i18n.
- Enhanced CSS styles for buttons and typography.
- Introduced overrides in package.json for dependency management.

# V-2.4.1
- Fixed: deleting one saved memory wiped all of them (API), and the Memory panel then showed only the deleted item.
- Fixed: the Deep Think setting never reached Gemini (request shape and enum casing now match the server schema).
- Fixed: shloka (`<gita>`) blocks render both inline and in their own paragraph.
- Fixed: a failed chat-title request no longer puts the raw error in the sidebar.
- Fixed: `<badge type="error|neutral">` keeps its `type`, so it is styled.
- Fixed: the server HTML declares a language (`<html lang="en">`), and the Hindi page switches it to `hi` before first paint.
- Pinned TypeScript to 5.x: `typescript-eslint` does not support TypeScript 7 yet, which broke `npm run lint`.

# V-2.4.0
- Added a Vitest test suite (unit, API route, component and HTTP smoke tests) with enforced coverage thresholds for server code.
- Added GitHub Actions CI (lint, types, tests, build, smoke tests), CodeQL and Dependabot.
- `npm test` now also runs the type check and the unit tests.
- Test files are type-checked by `next build`, so the build now also catches type errors in tests.
- Introduce more custom components like Timeline, meter, badge, etc. for bot

# V-2.3.6
- Refined web search, page extraction, and memory tools with validation and bounded results.
- Improved saved-memory management in Settings and strengthened memory persistence.
- Updated chat API methods and validation, OTP expiry storage, and user profile defaults.
- Added PWA shortcuts and improved legal pages, font loading, Markdown rendering, and UI styling.

# V-2.3.5
- Optimized terms and privacy page and simplified styles.
- Enhanced proxy handling and navigation.
- Boosted security in OTPs.
- Used app language in speech recognition.
- Move react-speech-recognition to dependencies from devDependencies.

# V-2.3.4
- Removed demo link from Header component.
- Updated Hero component styles for better responsiveness and opacity handling.
- Removed demo ID from VideoStage component.
- Simplified Page component structure by removing unnecessary fragments.
- Adjusted Google authentication component to use updated notification hook.
- Fixed typo in handleLogin function parameter name.
- Enhanced error response utility functions for better type handling.
- Deleted unused LegalPage.module.css and migrated styles to legalPage.css.
- Updated LegalPage component to use new CSS classes.
- Refactored Lordicon component for better performance.
- Improved MenuBar component to utilize language localization.
- Adjusted Notification component to simplify notification handling.
- Updated Particles component to use memoization for performance.
- Refactored Settings component to align with updated notification hook.
- Enhanced enhancePrompt utility for better error handling.
- Updated Markdown utility to improve line splitting logic.
- Refactored useFileManager utility to align with updated notification hook.
- Added FooterClient component for better footer management.

# V-2.3.3
- Updated @google/genai to version 2.30.0 and other dependencies for better performance and features.
- Removed deprecated postcss.config.mjs file and replaced it with @tailwindcss/turbopack.
- Fixed typos in push.cmd for better clarity.
- Refactored chatActions.ts to use "server-only" import and improved loadChat function.
- Enhanced styles.css and globals.css for better font handling.
- Updated PageContext.tsx to manage chat sessions more effectively.
- Improved error handling in user route and added email verification in user creation.
- Refactored utility functions for better file type handling and removed unnecessary code.
- Added Google Analytics integration through a new Analytics component.

# V-2.3.2
- Deduplicated `Lordicon` and `useRefManager`.
- Optimized site performance and compressed media files.
- Early redirect unsigned user
- Adjust feature component animations and remove unused GSAP code

# V-2.3.1
- Implemented chat button working
- Enhanced gita block
- Refined styles of code block and mermaid

# V-2.3.0
- Added Streamdown and its related plugins for enhanced markdown support.
- Removed the custom Mermaid component and replaced it with Streamdown's mermaid integration.
- Updated package.json to include new Streamdown dependencies.
- Modified global styles to accommodate new Streamdown components.
- Refactored markdown processing to utilize Streamdown's capabilities.
- Adjusted CSS for button styling and removed unused styles.

# V-2.2.4
- Improve OTP handling and brute-force protection
- Optimized chat indexing and database queries
- Improved SEO by adding Sanatan AI on top.

# V-2.2.3
- Replaced `data-label` attributes with `aria-label` for better accessibility in various components and styles.
- Updated service worker management to use `void` for asynchronous calls.
- Corrected spelling of "preferredLocale" in multiple files.
- Enhanced error handling and validation using Zod in user-related API routes.
- Improved user experience by ensuring proper redirects and cookie management.
- Removed deprecated validation logic and replaced it with Zod schemas for cleaner code.
- Fixed minor typos and improved comments for clarity.

# V-2.2.2
- Introduced new mail html for better mail reputation.
- Fixed overflow issue on mobile screens.
- Move globals to (root) folder.

# V-2.2.1
- Fixed sitemap issue
- Made welcome page mobile friendly
- Moved i18n.tsx and scene-store.ts in constants.ts
- Removed unused site.ts

# V-2.1.1
- Introduced a desktop-friendly showcase homepage for Sanatan AI, in order to maintain better SEO.

# V-1.0.0 - 1.1.1
The evolution of Sanatan AI from **v1.0.0 through v1.1.1** represents a transformation from a foundational application into a highly refined, feature-rich platform. Early releases (v1.0.0–v1.0.11) established core Next.js capabilities, legal compliance, text-to-speech support, and a Sanatan Calendar, alongside a domain migration and UI streamlining. Recent updates (v1.1.0–v1.1.1) brought significant refinement to the system by integrating real-time Panchanga data into system prompts, adding Zod API validation, introducing a Memory view component, expanding search visibility with `sitemap` and `robots.txt` support, and refactoring core messaging and prompt-enhancement pipelines for higher reliability.
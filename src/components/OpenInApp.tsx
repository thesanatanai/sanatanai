"use client";

import { Suspense, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/stores/appStore";
import { isAppPath } from "@/utils/chatRoute";

/** The Android app's package id. Must match `applicationId` in thesanatanai/sanatan-android. */
const ANDROID_PACKAGE = "com.sanatanai.main";
const DISMISS_KEY = "openInAppDismissed";
const DISMISS_EVENT = "open-in-app-dismissed";
/** Ways an installed web app (PWA) can be shown. In any of them the person already has the app. */
const INSTALLED_DISPLAY_MODES = ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"];

const text = {
  en: { open: "Open in app", close: "Dismiss", label: "Open Sanatan AI in the Android app" },
  hi: { open: "ऐप में खोलें", close: "बंद करें", label: "सनातन AI को Android ऐप में खोलें" },
} as const;

function isInstalledWebApp(): boolean {
  if ((navigator as Navigator & { standalone?: boolean }).standalone) return true;
  // A trusted web activity reports where it was launched from.
  if (document.referrer.startsWith("android-app://")) return true;
  return INSTALLED_DISPLAY_MODES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);
}

function isDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/** Only phones and tablets running Android, in a normal browser tab, which have not dismissed the button. */
function shouldShow(): boolean {
  return /Android/i.test(navigator.userAgent) && !isInstalledWebApp() && !isDismissed();
}

function subscribe(onChange: () => void) {
  const queries = INSTALLED_DISPLAY_MODES.map((mode) => window.matchMedia(`(display-mode: ${mode})`));
  queries.forEach((q) => q.addEventListener("change", onChange));
  window.addEventListener(DISMISS_EVENT, onChange);
  return () => {
    queries.forEach((q) => q.removeEventListener("change", onChange));
    window.removeEventListener(DISMISS_EVENT, onChange);
  };
}

/**
 * Opens the page in the Android app. The `intent:` link names the app's package, so it works whether
 * or not Android has verified the site's App Links. When the app is not installed Chrome goes to the
 * fallback address instead, `/get-app`, which sends the browser to the latest APK.
 */
function openInApp() {
  const fallback = `${location.origin}/get-app`;
  // From a chat, the app opens that same chat.
  const path = isAppPath(location.pathname) ? location.pathname : "/app";
  location.href =
    `intent://${location.host}${path}#Intent;scheme=https;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

function dismiss() {
  try {
    localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    /* Storage can be blocked. The button then simply comes back on the next visit. */
  }
  window.dispatchEvent(new Event(DISMISS_EVENT));
}

function Button() {
  const visible = useSyncExternalStore(subscribe, shouldShow, () => false);
  const pathname = usePathname();
  const storedLanguage = useAppStore((s) => s.language);
  if (!visible) return null;

  const hindiPage = /(^|\/)hi(\/|$)/.test(pathname);
  const t = text[hindiPage || (pathname.startsWith("/app") && storedLanguage === "hi") ? "hi" : "en"];

  return (
    <div
      role="region"
      aria-label={t.label}
      style={{
        position: "fixed",
        left: "50%",
        // On the chat page it sits above the message box, not on it.
        bottom: `calc(env(safe-area-inset-bottom, 0px) + ${pathname.startsWith("/app") ? 88 : 16}px)`,
        transform: "translateX(-50%)",
        zIndex: 2147483000,
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: 4,
        borderRadius: 999,
        background: "rgba(22,16,12,0.94)",
        border: "1px solid rgba(255,255,255,0.18)",
        boxShadow: "0 6px 24px rgba(0,0,0,0.45)",
        backdropFilter: "blur(8px)",
      }}
    >
      <button
        type="button"
        onClick={openInApp}
        style={{
          minHeight: 40,
          padding: "0 18px",
          borderRadius: 999,
          border: 0,
          background: "linear-gradient(135deg,#c2610a,#8a3b24)",
          color: "#fff",
          font: "600 14px system-ui, sans-serif",
          cursor: "pointer",
        }}
      >
        {t.open}
      </button>
      <button
        type="button"
        aria-label={t.close}
        onClick={dismiss}
        style={{
          width: 40,
          height: 40,
          borderRadius: 999,
          border: 0,
          background: "transparent",
          color: "rgba(255,255,255,0.75)",
          font: "400 20px/1 system-ui, sans-serif",
          cursor: "pointer",
        }}
      >
        ×
      </button>
    </div>
  );
}

/** A floating "Open in app" button for Android browsers. Hidden once the site is installed as a PWA. */
export default function OpenInApp() {
  return (
    <Suspense fallback={null}>
      <Button />
    </Suspense>
  );
}

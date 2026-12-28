import { create } from "zustand";
import { isAppPath } from "@/utils/chatRoute";
import { logger } from "@/utils/utils";
import { ApiError, endSession, getProfile, updateProfile, type ApiUser } from "@/utils/api";
import { resolve, type Updater } from "./updater";
import { optimistic } from "@/utils/optimistic";
import type { locales } from "@/utils/i18n";

export type Locale = "en" | "hi";
export type ThemeChoice = theme | "auto";
export type NotificationType = "info" | "success" | "error";

/** Names of the profile fields as the API (`/v1/me`) knows them. */
export type ProfileField = "name" | "email" | "picture" | "preferredLocale";

export interface NotificationState {
  message: string;
  type: NotificationType;
  isOpen: boolean;
  isLang: boolean;
  vars: Record<string, string>;
}

export interface NotificationProps<K> {
  language?: K;
  vars?: Record<string, string>;
  type?: NotificationType;
}

export type TranslationKey = keyof typeof locales.en;
export type ConfirmationType = "info" | "success" | "danger";

/** Every text can be a translation key or plain text. */
export interface ConfirmationOptions {
  type?: ConfirmationType;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Fills `{name}` placeholders in the title and the message. */
  vars?: Record<string, string>;
}

export interface ConfirmationState extends ConfirmationOptions {
  message: string;
  type: ConfirmationType;
  resolve: (confirmed: boolean) => void;
}

interface AppState {
  /** The theme that is actually shown (`auto` resolved to light or dark). */
  theme: theme;
  /** The theme the user picked, which may be `auto`. */
  mainTheme: ThemeChoice;
  language: Locale;
  name: string;
  email: string;
  picture: string;
  /** True once the profile has been loaded from the server. */
  fetched: boolean;
  notification: NotificationState;
  /** The question waiting for an answer, or null. */
  confirmation: ConfirmationState | null;

  /** Shows a theme and updates the browser's theme colour, without saving a choice. */
  applyTheme: (value: theme) => void;
  setMainTheme: (value: Updater<ThemeChoice>) => void;
  /** Restores the saved theme choice and applies it. Call once when the app starts. */
  initTheme: () => void;
  setLanguage: (value: Updater<Locale>, onDb?: boolean) => void;
  setName: (value: Updater<string>, onDb?: boolean) => void;
  setEmail: (value: Updater<string>, onDb?: boolean) => void;
  setPicture: (value: Updater<string>, onDb?: boolean) => void;
  setFetched: (value: boolean) => void;
  /** Loads the signed-in user's profile from the server. */
  /** Takes the user as the server loaded it. Nothing is saved back. */
  hydrateProfile: (user: ApiUser) => void;
  /** Loads the user from the API in the browser, for when the server could not. */
  loadProfile: () => Promise<ApiUser | undefined>;
  setNotification: (patch: Partial<NotificationState>) => void;
  notify: (message: string, props?: NotificationProps<boolean>) => void;
  /** Opens the confirmation dialog. A question still open is answered "no". */
  ask: (message: string, options?: ConfirmationOptions) => Promise<boolean>;
  answer: (confirmed: boolean) => void;
}

//#region Theme
function readSavedTheme(): ThemeChoice {
  const saved = globalThis.window ? localStorage.getItem("theme") : null;
  return saved === "light" || saved === "dark" ? saved : "auto";
}

/**
 * Shows {@link newTheme}. Also changes the theme colour so that the app works
 * perfectly in mobiles and PWAs.
 */
function paintTheme(newTheme: theme) {
  if (!globalThis.window) return;
  const meta = document.querySelector(`meta[name="theme-color"]`) as HTMLMetaElement | null;
  if (!meta) return;
  document.body?.classList[newTheme === "light" ? "add" : "remove"]("light_mode");
  meta.content = newTheme === "light" ? "#ffffff" : "#000000";
}

let systemQuery: MediaQueryList | undefined;

function stopFollowingSystem() {
  if (systemQuery) systemQuery.onchange = null;
  systemQuery = undefined;
}

function followSystem() {
  const preferred = globalThis.matchMedia("(prefers-color-scheme: dark)");
  useAppStore.getState().applyTheme(preferred.matches ? "dark" : "light");
  preferred.onchange = () => {
    // A theme the user picked explicitly must not be overridden by the system.
    if (useAppStore.getState().mainTheme === "auto") followSystem();
  };
  systemQuery = preferred;
}

/** Saves the choice and shows the matching theme. */
function syncTheme(choice: ThemeChoice) {
  localStorage.setItem("theme", choice);
  if (choice === "auto") followSystem();
  else {
    stopFollowingSystem();
    useAppStore.getState().applyTheme(choice);
  }
}
//#endregion

//#region Profile
const dbField = (field: "name" | "email" | "picture" | "language"): ProfileField =>
  field === "language" ? "preferredLocale" : field;

/** Saves a change that is already on screen, and takes it back if the server could not keep it. */
async function saveProfileField(field: "name" | "email" | "picture" | "language", previous: string, value: string) {
  if (!useAppStore.getState().fetched) return;
  const query = dbField(field);
  // The API only lets the user change their name and language. The email and
  // picture come from the sign-in and are not editable.
  if (query !== "name" && query !== "preferredLocale") return;
  const saved = await optimistic(`profile:${query}`, {
    from: previous,
    to: value,
    save: (next) => updateProfile({ [query]: next }),
    revert: (last) => useAppStore.setState({ [field]: last } as Partial<AppState>),
  });
  if (!saved) useAppStore.getState().notify("saveSettingFailed", { type: "error" });
}
//#endregion

export const useAppStore = create<AppState>()((set, get) => {
  /** A setter that, like `useState`, also saves the value on the server while in the app. */
  const profileSetter =
    <K extends string>(field: "name" | "email" | "picture" | "language") =>
    (value: Updater<K>, onDb = true) => {
      const current = get()[field] as unknown as K;
      if (value === current) return;
      const final = resolve(value, current);
      set({ [field]: final } as Partial<AppState>);
      if (isAppPath(globalThis.location?.pathname ?? "") && onDb) void saveProfileField(field, current, final);
    };

  return {
    theme: "light",
    mainTheme: "auto",
    language: "en",
    name: "",
    email: "",
    picture: "",
    fetched: false,
    notification: { message: "", type: "info", isOpen: false, isLang: false, vars: {} },
    confirmation: null,

    ask: (message, options) =>
      new Promise<boolean>((done) => {
        get().answer(false);
        set({ confirmation: { ...options, type: options?.type ?? "info", message, resolve: done } });
      }),
    answer: (confirmed) => {
      const open = get().confirmation;
      if (!open) return;
      set({ confirmation: null });
      open.resolve(confirmed);
    },

    applyTheme: (value) => {
      paintTheme(value);
      set({ theme: value });
    },
    setMainTheme: (value) => {
      const next = resolve(value, get().mainTheme);
      set({ mainTheme: next });
      syncTheme(next);
    },
    initTheme: () => {
      const saved = readSavedTheme();
      set({ mainTheme: saved });
      syncTheme(saved);
    },

    setLanguage: profileSetter<Locale>("language"),
    setName: profileSetter<string>("name"),
    setEmail: profileSetter<string>("email"),
    setPicture: profileSetter<string>("picture"),
    setFetched: (value) => set({ fetched: value }),

    hydrateProfile: (userData) => {
      const { setName, setEmail, setPicture, setLanguage, setFetched } = get();
      // The values come from the server, so they must not be saved back to it.
      setName(userData.name, false);
      setEmail(userData.email, false);
      setPicture(userData.picture, false);
      setLanguage(userData.preferredLocale, false);
      setFetched(true);
    },

    loadProfile: async () => {
      try {
        const user = await getProfile();
        get().hydrateProfile(user);
        return user;
      } catch (e) {
        logger(e);
        if (!globalThis.window) {
          get().setFetched(true);
          return;
        }
        // A session the API refuses even after renewing it is over. Trouble that is only the
        // network or the server keeps the session: the profile just stays empty.
        if (e instanceof ApiError && e.status === 401) endSession();
        get().setFetched(true);
      }
    },

    setNotification: (patch) => set((state) => ({ notification: { ...state.notification, ...patch } })),
    notify: (message, props) => {
      const { notification, setNotification } = get();
      setNotification({
        ...(notification.isOpen && { isOpen: false }),
        type: props?.type || "info",
        vars: props?.vars || {},
        message,
      });
      setTimeout(() => setNotification({ isOpen: true }), 500);
      setTimeout(() => setNotification({ isOpen: false }), 3500);
    },
  };
});

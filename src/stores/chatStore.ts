import { create } from "zustand";
import { resolve, type Updater } from "./updater";
import { logger } from "@/utils/utils";
import { ApiError, getChat, listChats } from "@/utils/api";
import { readMessages, removeMessages } from "@/utils/chatCache";
import { setSession } from "@/utils/session";
import { isDraft } from "@/utils/chatRoute";
import { pendingValue, settled } from "@/utils/optimistic";
import { asShown } from "./pendingChats";

interface ChatState {
  isDeep: boolean;
  settingsOpen: boolean;
  /** True on a landscape (desktop-like) window. Measured when the chat page opens. */
  isPC: boolean;
  historyLoading: boolean;
  /** Whether the open chat is what the API has. Nothing may be sent or deleted unless it is "idle". */
  chatSync: "idle" | "syncing" | "failed";
  chatHistory: ChatHistory;
  /** True while a reply is being written, in any chat. Only one is written at a time. */
  responding: boolean;
  /** A message a chat button asked to send, or false when there is none. */
  btnMessage: string | false;
  persona: string;
  chats: Chats;
  currentSessionId: string;

  /** Fills the store with what the server loaded and resets everything else. */
  initialize: (initial: { chats: Chats; currentSessionId: string; chatHistory: ChatHistory }) => void;
  setIsDeep: (value: Updater<boolean>) => void;
  setSettingsOpen: (value: Updater<boolean>) => void;
  setHistoryLoading: (value: Updater<boolean>) => void;
  setChatHistory: (value: Updater<ChatHistory>) => void;
  setBtnMessage: (value: string | false) => void;
  setResponding: (value: boolean) => void;
  /** Also saves the persona in the browser. */
  setPersona: (value: Updater<string>) => void;
  setChats: (value: Updater<Chats>) => void;
  /** Opens another chat. */
  setCurrentSessionId: (id: string) => void;
  /** Shows the stored copy of a chat at once, if there is one, and then what the API has. */
  loadChat: (id: string) => Promise<void>;
  /** Shows a chat whose messages are already known, without asking the API. */
  showChat: (id: string, history: ChatHistory) => void;
}

const defaults = {
  isDeep: false,
  settingsOpen: false,
  isPC: false,
  historyLoading: false,
  chatSync: "idle" as "idle" | "syncing" | "failed",
  chatHistory: [] as ChatHistory,
  responding: false,
  btnMessage: false as string | false,
  persona: "",
  chats: [] as Chats,
  currentSessionId: "",
};

/** Numbers each load, so that a slow answer for a chat the user has left is ignored. */
let latestLoad = 0;

export const useChatStore = create<ChatState>()((set, get) => ({
  ...defaults,

  initialize: ({ chats, currentSessionId, chatHistory }) => {
    latestLoad++;
    set({
      ...defaults,
      chats,
      currentSessionId,
      chatHistory,
      persona: localStorage.getItem("persona") || "",
      isPC: window.innerWidth / window.innerHeight > 1,
    });
  },

  setIsDeep: (value) => set((s) => ({ isDeep: resolve(value, s.isDeep) })),
  setSettingsOpen: (value) => set((s) => ({ settingsOpen: resolve(value, s.settingsOpen) })),
  setHistoryLoading: (value) => set((s) => ({ historyLoading: resolve(value, s.historyLoading) })),
  setChatHistory: (value) => set((s) => ({ chatHistory: resolve(value, s.chatHistory) })),
  setBtnMessage: (value) => set({ btnMessage: value }),
  setResponding: (responding) => set({ responding }),
  setPersona: (value) => {
    const persona = resolve(value, get().persona);
    localStorage.setItem("persona", persona);
    set({ persona });
  },
  setChats: (value) => set((s) => ({ chats: resolve(value, s.chats) })),

  setCurrentSessionId: (id) => {
    if (get().currentSessionId === id && get().chatSync !== "failed") return;
    void get().loadChat(id);
  },

  showChat: (id, history) => {
    latestLoad++;
    set({ currentSessionId: id, chatHistory: history, chatSync: "idle", historyLoading: false, btnMessage: false });
  },

  loadChat: async (id) => {
    if (isDraft(id)) return get().showChat(id, []);
    const load = ++latestLoad;
    const reopened = get().currentSessionId === id;
    // One update, so the previous chat's messages are never taken for this one's.
    set((s) => ({
      currentSessionId: id,
      chatSync: "syncing",
      chatHistory: reopened ? s.chatHistory : [],
      historyLoading: !reopened || s.chatHistory.length === 0,
      btnMessage: false,
    }));

    let answered = false;
    // Messages still being deleted would come back if the chat were read before that is saved.
    const saving = settled(`messages:${id}`);
    const request = saving ? saving.then(() => getChat(id)) : getChat(id);
    const showingStored = reopened
      ? Promise.resolve()
      : readMessages(id).then((stored) => {
          // Not once the API has answered: what it said is newer.
          if (stored && !answered && load === latestLoad) {
            set({ chatHistory: withIndexes(stored), historyLoading: false });
          }
        });

    try {
      const chat = await request;
      answered = true;
      if (load !== latestLoad) return;
      set((s) => {
        const idx = s.chats.findIndex((c) => c.id == id);
        let chats = s.chats;
        if (idx >= 0) {
          chats = structuredClone(s.chats);
          chats[idx].timestamp = chat.timestamp;
          chats[idx].title = pendingValue<string>(`title:${id}`) ?? chat.title;
        }
        return { chatHistory: withIndexes(chat.messages), historyLoading: false, chatSync: "idle", chats };
      });
    } catch (error) {
      // Offline, the request can fail before the browser's copy has been read.
      await showingStored;
      if (load !== latestLoad) return;
      logger("Could not load the chat:", error);
      set({ historyLoading: false, chatSync: "failed" });
      // Deleted somewhere else: forget it and open the latest chat instead.
      if (error instanceof ApiError && error.status === 404) {
        await removeMessages(id);
        try {
          const chats = await listChats();
          if (load !== latestLoad || chats.some((c) => c.id === id)) return;
          set((s) => ({ chats: asShown(chats, s.chats) }));
          if (chats.length) setSession(chats, get().setCurrentSessionId);
        } catch {}
      }
    }
  },
}));

/** The API stores messages without their position, which the chat view uses. */
export function withIndexes(messages: ChatHistory | undefined): ChatHistory {
  return (messages ?? []).map((message, i) => ({ ...message, index: i + 1 }));
}

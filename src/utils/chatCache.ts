/**
 * The browser's copy of the signed-in user's chat names, opened chats and AI memories, in
 * IndexedDB. It only exists to show something at once: the API stays the source of truth.
 *
 * Every record is keyed by the user's id, so one account can never read another's. Signing out
 * clears everything. Every function fails quietly (private mode, no IndexedDB, full disk): the
 * app then simply waits for the network, as it did without a cache.
 */

const DB_NAME = "sanatan-cache";
const STORES = ["chats", "messages", "memories"] as const;
type StoreName = (typeof STORES)[number];

let owner: string | null = null;
let database: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => STORES.forEach((name) => request.result.createObjectStore(name));
    request.onsuccess = () => {
      // Let a newer version of the app, or a deletion, take over.
      request.result.onversionchange = () => {
        request.result.close();
        database = null;
      };
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    database = null;
    throw error;
  });
  return database;
}

/** Runs {@link work} in one transaction and resolves once it has been committed. */
async function transaction<T>(
  names: StoreName[],
  mode: IDBTransactionMode,
  work: (tx: IDBTransaction) => IDBRequest<T> | void,
): Promise<T | undefined> {
  try {
    const db = await open();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(names, mode);
      const request = work(tx);
      tx.oncomplete = () => resolve(request ? request.result : undefined);
      tx.onabort = () => reject(tx.error);
    });
  } catch {
    return undefined;
  }
}

/** Every key that belongs to {@link userId} in a store keyed by `[userId, ...]`. */
const keysOf = (userId: string) => IDBKeyRange.bound([userId], [userId, []]);

/** Says whose data is read and written from now on, and removes anyone else's. */
export async function setCacheOwner(userId: string) {
  owner = userId;
  await transaction([...STORES], "readwrite", (tx) => {
    for (const name of STORES) {
      const store = tx.objectStore(name);
      store.getAllKeys().onsuccess = (event) => {
        for (const key of (event.target as IDBRequest<IDBValidKey[]>).result) {
          if ((key as string[])[0] !== userId) store.delete(key);
        }
      };
    }
  });
}

/** Forgets everything. Called when the session ends. */
export async function clearCache() {
  owner = null;
  await transaction([...STORES], "readwrite", (tx) => {
    STORES.forEach((name) => tx.objectStore(name).clear());
  });
}

/** Saves the list of chats and drops the stored messages of chats that are no longer in it. */
export async function saveChatList(chats: Chats) {
  const userId = owner;
  if (!userId) return;
  const ids = new Set(chats.map((chat) => chat.id));
  await transaction(["chats", "messages"], "readwrite", (tx) => {
    tx.objectStore("chats").put(chats, [userId]);
    const messages = tx.objectStore("messages");
    messages.getAllKeys(keysOf(userId)).onsuccess = (event) => {
      for (const key of (event.target as IDBRequest<IDBValidKey[]>).result) {
        if (!ids.has((key as string[])[1])) messages.delete(key);
      }
    };
  });
}

export async function readChatList() {
  const userId = owner;
  if (!userId) return undefined;
  return transaction<Chats | undefined>(["chats"], "readonly", (tx) => tx.objectStore("chats").get([userId]));
}

export async function saveMessages(chatId: string, messages: ChatHistory) {
  const userId = owner;
  if (!userId) return;
  await transaction(["messages"], "readwrite", (tx) => {
    tx.objectStore("messages").put(messages, [userId, chatId]);
  });
}

export async function readMessages(chatId: string) {
  const userId = owner;
  if (!userId) return undefined;
  return transaction<ChatHistory | undefined>(["messages"], "readonly", (tx) =>
    tx.objectStore("messages").get([userId, chatId]),
  );
}

export async function removeMessages(chatId: string) {
  const userId = owner;
  if (!userId) return;
  await transaction(["messages"], "readwrite", (tx) => {
    tx.objectStore("messages").delete([userId, chatId]);
  });
}

export async function saveMemories(memories: string[]) {
  const userId = owner;
  if (!userId) return;
  await transaction(["memories"], "readwrite", (tx) => {
    tx.objectStore("memories").put(memories, [userId]);
  });
}

export async function readMemories() {
  const userId = owner;
  if (!userId) return undefined;
  return transaction<string[] | undefined>(["memories"], "readonly", (tx) => tx.objectStore("memories").get([userId]));
}

/** Removes one memory, in a single transaction so that quick deletions do not undo each other. */
export async function removeMemory(memory: string) {
  const userId = owner;
  if (!userId) return;
  await transaction(["memories"], "readwrite", (tx) => {
    const store = tx.objectStore("memories");
    const request = store.get([userId]);
    request.onsuccess = () => {
      const memories = request.result as string[] | undefined;
      if (memories) store.put(memories.filter((item) => item !== memory), [userId]);
    };
  });
}

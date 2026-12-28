/**
 * "Act first, save after": the caller changes the screen at once and the save runs behind it.
 *
 * Saves for one key run one at a time, in the order asked for. When none is left and the last one
 * failed, the screen goes back to what the server last accepted. A failure that a later save
 * replaced changes nothing, so an old answer never undoes a newer choice.
 */
interface Entry {
  /** What the server last accepted. */
  saved: unknown;
  /** What the screen shows. */
  shown: unknown;
  pending: number;
  /** Settles when every save asked for so far has finished. */
  tail: Promise<void>;
}

const entries = new Map<string, Entry>();

/** @returns Whether this save worked. A needed revert has happened by then. */
export function optimistic<T>(
  key: string,
  change: {
    /** The value before this change. */
    from: T;
    to: T;
    save: (value: T) => Promise<unknown>;
    revert: (saved: T, shown: T) => void;
  },
): Promise<boolean> {
  const entry: Entry = entries.get(key) ?? { saved: change.from, shown: change.from, pending: 0, tail: Promise.resolve() };
  entries.set(key, entry);
  entry.shown = change.to;
  // With nothing in the way the request leaves at once, not a tick later.
  const send = () => change.save(change.to);
  const sent = entry.pending++ ? entry.tail.then(send) : new Promise((resolve) => resolve(send()));
  const result = sent.then(
      () => {
        entry.saved = change.to;
        return true;
      },
      () => false,
    );
  entry.tail = result.then((ok) => {
    if (--entry.pending) return;
    entries.delete(key);
    if (!ok) change.revert(entry.saved as T, entry.shown as T);
  });
  return entry.tail.then(() => result);
}

/** The value on screen that is still being saved, if any. */
export const pendingValue = <T>(key: string) => entries.get(key)?.shown as T | undefined;

/** Resolves once the saves for {@link key} have finished. Undefined when there is nothing to wait for. */
export const settled = (key: string) => entries.get(key)?.tail;

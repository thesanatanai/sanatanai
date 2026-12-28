"use client";
import { useEffect, useState } from "react";
import MemorySkeleton from "./skeletons/Memory";
import { Trash } from "lucide-react";
import { useNotification } from "./Notification";
import confirmation from "./Confirmation";
import { deleteMemory as apiDeleteMemory, getMemories } from "@/utils/api";
import { readMemories, removeMemory, saveMemories } from "@/utils/chatCache";

/** Memories being deleted, so that reopening the list does not show them again. */
const deleting = new Set<string>();

export default function Memory({
  setIsOpen,
}: Readonly<{
  setIsOpen: (value: boolean) => void;
}>) {
  // `shown` is true once there is a list to show, `fresh` once it is the server's.
  const [shown, setShown] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState(false);
  const [memories, setMemories] = useState<string[]>([]);
  const deleteMemory = useDeleteMemory(memories, setMemories);

  useEffect(() => {
    let answered = false;
    void readMemories().then((stored) => {
      if (!stored || answered) return;
      setMemories(stored.filter((item) => !deleting.has(item)));
      setShown(true);
    });
    async function get() {
      try {
        const latest = await getMemories();
        answered = true;
        setMemories(latest.filter((item) => !deleting.has(item)));
        setShown(true);
        setFresh(true);
        void saveMemories(latest);
      } catch {
        // A stored list that is already on screen stays there.
        setError(true);
      }
    }
    void get();
  }, []);

  return (
    <div
      className="fullscreen center-flex"
      style={{
        zIndex: 6,
        display: "flex",
      }}
    >
      <div className="w-full h-full max-w-100 max-h-120 bg-(--primary-color) shadow-2xl shadow-black rounded-lg">
        <header className="flex justify-between items-center p-4 border-b border-gray-700 relative">
          <h1 className="font-display text-2xl">Memories</h1>
          <button className="close close-btn" onClick={() => setIsOpen(false)}>
            ✕
          </button>
        </header>
        <div className="p-4 overflow-y-auto h-full col gap-0.5">
          {error && <p className="text-red-500">Failed to load memories.</p>}
          {!error && !shown && <MemorySkeleton />}
          {!error && shown && !fresh && <p role="status" className="text-sm opacity-70">Updating memories…</p>}
          {shown && memories.length === 0 && <p>No memories found.</p>}
          {shown && memories.length > 0 && (
            <ul className="list-disc pl-5">
              {memories.map((memory, index) => (
                <li
                  key={memory || index}
                  className="text-gray-300 flex justify-between my-2 p-2 rounded-lg bg-(--text-color)/5"
                >
                  {memory}
                  <Trash
                    className={`rounded-full p-1 transition-all duration-300 ${fresh ? "hover:bg-red-500/50 cursor-pointer" : "opacity-30"}`}
                    aria-disabled={!fresh}
                    onClick={fresh ? () => deleteMemory(memory) : undefined}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function useDeleteMemory(
  memories: string[],
  setMemories: (value: (memories: string[]) => string[]) => void,
) {
  const notification = useNotification();
  return async function deleteMemory(memory: string) {
    const confirmed = await confirmation("deleteMemoryMessage", {
      type: "danger",
      title: "deleteMemoryTitle",
      confirmLabel: "delete",
      vars: { memory },
    });
    if (!confirmed || deleting.has(memory)) return;
    const at = memories.indexOf(memory);
    deleting.add(memory);
    setMemories((list) => list.filter((item) => item !== memory));

    try {
      await apiDeleteMemory(memory);
      void removeMemory(memory);
      notification("deletedMemory", { language: true, type: "success" });
    } catch {
      setMemories((list) => (list.includes(memory) ? list : list.toSpliced(at, 0, memory)));
      notification("errorMemory", { language: true, type: "error" });
    } finally {
      deleting.delete(memory);
    }
  };
}

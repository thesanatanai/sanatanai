"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useChatStore } from "@/stores/chatStore";
import { useT } from "@/utils/i18n";
import { findMatches } from "@/utils/chatSearch";

export const useChatSearch = create<{ open: boolean }>(() => ({ open: false }));

const ALL = "chat-search";
const CURRENT = "chat-search-current";

/** Paints the matches. Browsers without the CSS Custom Highlight API still scroll to them. */
function paint(matches: Range[], current: number) {
  if (typeof Highlight === "undefined" || !globalThis.CSS?.highlights) return;
  CSS.highlights.delete(ALL);
  CSS.highlights.delete(CURRENT);
  if (!matches.length) return;
  CSS.highlights.set(ALL, new Highlight(...matches));
  const active = new Highlight(matches[current]);
  active.priority = 1;
  CSS.highlights.set(CURRENT, active);
}

/** Brings a match to the middle of the chat. */
function reveal(range: Range) {
  const element = range.startContainer.parentElement;
  const body = element?.closest(".chat-body");
  if (!element || !body || !range.getBoundingClientRect) return;
  // A long line of code scrolls sideways on its own.
  const pre = element.closest("pre, table");
  if (pre) pre.scrollLeft += range.getBoundingClientRect().left - pre.getBoundingClientRect().left - pre.clientWidth / 2;
  const top = range.getBoundingClientRect().top - body.getBoundingClientRect().top - body.clientHeight / 2;
  body.scrollBy?.({ top, behavior: "smooth" });
}

export default function ChatSearch() {
  const open = useChatSearch((s) => s.open);
  const chatId = useChatStore((s) => s.currentSessionId);
  // Another chat starts without the search.
  useEffect(() => () => useChatSearch.setState({ open: false }), [chatId]);
  return open ? <SearchBar /> : null;
}

function SearchBar() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState({ total: 0, current: 0 });
  const matches = useRef<Range[]>([]);
  const current = useRef(0);

  const show = useCallback((index: number, scroll: boolean) => {
    const total = matches.current.length;
    current.current = total ? (index + total) % total : 0;
    paint(matches.current, current.current);
    setFound({ total, current: current.current });
    if (scroll && total) reveal(matches.current[current.current]);
  }, []);

  /** A new query starts at the newest match; a changed page keeps its place. */
  const search = useCallback(
    (fresh: boolean) => {
      matches.current = findMatches(document, query);
      show(fresh ? matches.current.length - 1 : Math.min(current.current, matches.current.length - 1), fresh);
    },
    [query, show],
  );

  useEffect(() => {
    search(true);
    // Replies stream in and messages get deleted while the search is open.
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => search(false));
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [search]);

  useEffect(() => () => paint([], 0), []);

  const close = () => useChatSearch.setState({ open: false });
  const step = (by: number) => show(current.current + by, true);

  return (
    <div className="chat-search glass-dark" role="search">
      <input
        type="search"
        autoFocus
        value={query}
        placeholder={t("search")}
        aria-label={t("search")}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
          if (e.key === "Enter" && !e.nativeEvent.isComposing) step(e.shiftKey ? -1 : 1);
        }}
      />
      <span className="chat-search-count" aria-live="polite">
        {query.trim() && (found.total ? `${found.current + 1}/${found.total}` : t("noMatches"))}
      </span>
      <button type="button" onClick={() => step(-1)} disabled={!found.total} aria-label={t("previousMatch")}>
        <ChevronUp size={18} />
      </button>
      <button type="button" onClick={() => step(1)} disabled={!found.total} aria-label={t("nextMatch")}>
        <ChevronDown size={18} />
      </button>
      <button type="button" onClick={close} aria-label={t("closeSearch")}>
        <X size={18} />
      </button>
    </div>
  );
}

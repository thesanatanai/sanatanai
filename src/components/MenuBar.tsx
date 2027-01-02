"use client";
import { useAppStore } from "@/stores/appStore";
import { useChatStore } from "@/stores/chatStore";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Lordicon from "./Lordicon";
import { Language, useT } from "@/utils/i18n";
import useRefManager from "@/utils/useRefManager";
import { Menu, Pencil } from "lucide-react";
import { initGestures } from "@/utils/gestures";
import { confirmDeleteChat, openChat, renameChat } from "@/utils/chatActions";
import Image from "next/image";
import { isDraft } from "@/utils/chatRoute";

const MenuBar = () => {
  const src = useAppStore((s) => s.picture);
  const name = useAppStore((s) => s.name);
  const setShow = useChatStore((s) => s.setSettingsOpen);
  const chats = useChatStore((s) => s.chats);
  const sessionId = useChatStore((s) => s.currentSessionId);
  const t = useT();
  const menuRef = useRefManager<HTMLDivElement>();
  const chatSections = useMemo(() => chatList(chats, sessionId, openChat), [chats, sessionId]);

  useEffect(() => {
    return menuRef.afterAvail(initGestures);
  });

  return (
    <>
      <button
        className="menuopen center-flex"
        onClick={() => toggleMenu(menuRef)}
      >
        <Menu />
      </button>
      {/*eslint-disable-next-line react-hooks/refs*/}
      <div ref={menuRef.set} className="menuBar makeSmall">
        <div className="menu-brand font-display">
          <Image src="/192x192.png" alt="" width={28} height={28} />
          Sanatan AI
        </div>
        <div className="chat-i center-flex actions col">
          <div id="chat-list" className="chat-list col">
            {chatSections}
          </div>
        </div>
        <div className="footer col center-flex actions">
          <button
            className="profile-section center-flex"
            onClick={() => setShow(true)}
            onKeyDown={() => setShow(true)}
          >
            <Image
              width={50}
              height={50}
              unoptimized
              src={src || "/user.png"}
              alt="User's Profile"
              className="profile-img w-11.25 h-11.25"
            />
            <div className="profile-info">
              <span id="user-name-display" className="user-name font-display">
                {name}
              </span>
            </div>
          </button>
          <div className="row gap-2">
            <button
              className="action center-flex text-sm"
              aria-label={t("searchGeetaTooltip")}
              onClick={() =>
                window.open(
                  "https://shivamsharma999.github.io/gita",
                  "_self",
                  "noopener",
                )
              }
            >
              <Lordicon src="gita" target="parent" trigger="hover" />
            </button>
            <button
              className="action center-flex text-sm"
              aria-label={t("calendarTooltip")}
              onClick={() =>
                window.open(
                  "https://calendar.shivam.click",
                  "_self",
                  "noopener",
                )
              }
            >
              <Lordicon src="calendar" target="parent" trigger="hover" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
export function toggleMenu(
  menuRef: ReturnType<typeof useRefManager<HTMLDivElement>>,
) {
  menuRef.afterAvail((m) => m.classList.toggle("makeSmall"));
}

function chatList(
  chats: Chats,
  activeSessionId: string,
  setSessionId: (id: string) => void,
) {
  const groups: Record<string, Chats> = {
    today: [],
    yesterday: [],
    last7days: [],
    older: [],
  };

  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const yesterday = new Date(today - 864 * 10 ** 5).getTime();
  const last7Days = new Date(today - 864 * 10 ** 5 * 7).getTime();

  chats.forEach((session) => {
    if (session.timestamp >= today) {
      groups.today.push(session);
    } else if (session.timestamp >= yesterday) {
      groups.yesterday.push(session);
    } else if (session.timestamp >= last7Days) {
      groups.last7days.push(session);
    } else {
      groups.older.push(session);
    }
  });

  return Object.keys(groups).map((group) => {
    const Chats = listSessions(groups[group], activeSessionId, setSessionId);
    const isToday = group == "today" ? "historyToday" : null;
    const isYesterday = group == "yesterday" ? "historyYesterday" : null;
    const lastDays = group == "last7days" ? "historyLast7Days" : null;
    const groupName = isToday || isYesterday || lastDays || "historyOlder";
    return (
      <Fragment key={group}>
        {Chats?.length ? (
          <>
            <div className="chat-group-header">
              <Language need={groupName} />
            </div>
            {Chats}
          </>
        ) : (
          ""
        )}
      </Fragment>
    );
  });
}

const listSessions = (
  sessions: Chats,
  activeSessionId: string,
  setSessionId: (id: string) => void,
) => {
  const sorted = sessions.toSorted((a, b) => b.timestamp - a.timestamp);
  return sorted.map(({ id, title }) => (
    <ChatRow key={id} id={id} title={title} active={id == activeSessionId} open={setSessionId} />
  ));
};

function ChatRow({
  id,
  title,
  active,
  open,
}: Readonly<{ id: string; title: string; active: boolean; open: (id: string) => void }>) {
  const t = useT();
  const [editing, setEditing] = useState(false);
  // Enter and Escape close the box, which may also blur it: only the first of these counts.
  const done = useRef(true);
  const finish = (value?: string) => {
    if (done.current) return;
    done.current = true;
    setEditing(false);
    if (value !== undefined) void renameChat(id, value);
  };

  return (
    <div
      className={`chat-item center-flex${active ? " active" : ""}`}
      onClick={() => !editing && open(id)}
      onKeyDown={() => !editing && open(id)}
    >
      {editing ? (
        <input
          autoFocus
          className="rename-chat"
          aria-label={t("renameChat") as string}
          defaultValue={title}
          maxLength={200}
          onClick={(e) => e.stopPropagation()}
          onBlur={(e) => finish(e.currentTarget.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter") finish(e.currentTarget.value);
            if (e.key === "Escape") finish();
          }}
        />
      ) : (
        <>
          <span className="chat-title">{title}</span>
          {/* A chat still being made cannot be renamed or deleted from here yet. */}
          <span className={isDraft(id) ? "hidden" : "flex"}>
            <button
              className="rename-btn delete-chat"
              aria-label={t("renameChat") as string}
              title={t("renameChat") as string}
              onClick={(e) => {
                e.stopPropagation();
                done.current = false;
                setEditing(true);
              }}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <Pencil size={16} />
            </button>
            <button
              className="delete-chat"
              aria-label={t("delete") as string}
              onClick={(e) => {
                e.stopPropagation();
                void confirmDeleteChat(id);
              }}
            >
              <Lordicon src="trash" target="parent" size={24} />
            </button>
          </span>
        </>
      )}
    </div>
  );
}
export default MenuBar;

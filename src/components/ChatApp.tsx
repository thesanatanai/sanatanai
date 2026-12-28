"use client";
import { useAppStore } from "@/stores/appStore";
import { useChatStore } from "@/stores/chatStore";
import React from "react";
import { startHeadings } from "@/utils/startHeadings";
import Lordicon from "./Lordicon";
import Image from "next/image";
import Markdown from "@/utils/md";
import { Language, useT } from "@/utils/i18n";
import { FileText } from "lucide-react";
import { confirmDeleteMessage } from "@/utils/chatActions";
import { copyListener, sign, speak } from "@/utils/utils";
import { Err } from "./Notification";
import Messages from "./skeletons/Messages";
import { isDraft } from "@/utils/chatRoute";

sign();

//#region Chat
const ChatApp = () => {
  const history = useChatStore((s) => s.chatHistory);
  const loading = useChatStore((s) => s.historyLoading);
  return history?.length || loading ? (
    <>
      <div aria-live="polite" className="chat-body col h-full">
        <FormatChat history={history} />
      </div>
      <ScrollBtn />
    </>
  ) : (
    <Home />
  );
};

// Chat Item
interface ChatItemProps {
  chat: ChatHistory[0];
  isPC: boolean;
  index: number;
}
const ChatItem: React.FC<ChatItemProps> = React.memo(
  ({ chat, isPC, index }) => {
    // Not while the chat is being updated, made or answered.
    const canDelete = useChatStore(
      (s) => s.chatSync === "idle" && !isDraft(s.currentSessionId) && !s.chatHistory.at(-1)?.streaming,
    );
    if (chat.role == "user") {
      const text = chat.parts.map((part) => part.text).join("");
      if (!text) return "";

      return (
        <div className="user-message col">
          <div className="message-text">{text}</div>
          {chat.parts.map((part, i) => {
            if (part.inlineData) {
              const mimeType = part.inlineData.mimeType;
              const data = part.inlineData.data;
              if (mimeType.startsWith("image/")) {
                return (
                  <div className="items-end justify-end" key={i}>
                    {/*eslint-disable-next-line @next/next/no-img-element*/}
                    <img
                      src={`data:${mimeType};base64,${data}`}
                      alt=""
                      className="attachment"
                    />
                  </div>
                );
              } else {
                return (
                  <p className="file-attachment" key={i}>
                    <span className="sanatan-symbol">
                      <FileText />
                    </span>
                  </p>
                );
              }
            }
          })}
          <p className="flex gap-2">
            <button
              className="icon"
              onClick={(e) => copyListener(e, chat.parts.map((x) => x.text).join(""))}
            >
              <Lordicon size={25} src="copy" />
            </button>
            <button onClick={() => confirmDeleteMessage(index)} className="icon" disabled={!canDelete}>
              <Lordicon size={25} src="trash" />
            </button>
          </p>
        </div>
      );
    } else {
      const text = chat.parts.map((part) => part.text || "").join("");
      const isStreaming = chat.streaming;
      const isError = chat.error;
      if(!text && !isStreaming && !isError) return "";
      if(isError && !text) return <Err />
      return (
        <div className="bot-message message **:text-(--text-color)">
          <div className="flex">
            {isPC ? (
              <Image
                src="/logo.png"
                alt="Sanatan Logo"
                width={35}
                height={35}
              />
            ) : (
              ""
            )}
            <div className="message-text prose prose-h1:text-inherit">
              {!isPC ? (
                <Image
                  src="/logo.png"
                  alt="Sanatan Logo"
                  width={35}
                  height={35}
                />
              ) : (
                ""
              )}
              {text === "" && isStreaming ? (
                  <Lordicon src="loop" trigger="loop" />
                ) : (
                  <Markdown markdown={text} streaming={isStreaming} />
                )
              }
            </div>
          </div>
          {isError ? <Err /> : (<div className="row gap-2 mt-2">
            <button className="icon ml-10" onClick={speak}>
              <Lordicon size={25} src="speak" />
            </button>
            <button
              onClick={(e) => copyListener(e, chat.parts.map((x) => x.text).join(""))}
              className="icon"
            >
              <Lordicon size={25} src="copy" />
            </button>
            <button onClick={() => confirmDeleteMessage(index)} className="icon" disabled={!canDelete}>
              <Lordicon size={25} src="trash" />
            </button>
          </div>)}
        </div>
      );
    }
  },
);

ChatItem.displayName = "ChatItem";

const FormatChat = React.memo(function FormatChat({
  history,
}: {
  history: ChatHistory;
}) {
  const isPC = useChatStore((s) => s.isPC);
  const loading = useChatStore((s) => s.historyLoading);
  if (loading) return <Messages />;
  return history.map((chat, i) => (
    <ChatItem
      key={i}
      chat={chat}
      isPC={isPC}
      index={i}
    />
  ));
});

function Home() {
  const initialName = useAppStore((s) => s.name);
  const t = useT();
  const name = initialName || t("guestName");
  const language = useAppStore((s) => s.language);
  // Null on the server and during hydration, so the random pick cannot cause a mismatch.
  const [seed] = React.useState(Math.random);
  const pick = React.useSyncExternalStore(
    () => () => {},
    () => seed,
    () => null,
  );
  const headings = startHeadings[language];
  const heading =
    pick === null ? "\u00a0" : headings[Math.floor(pick * headings.length)];
  return (
    <div className="home">
      <div className="imgWrapper">
        <Image
          src="/logo.png"
          width={150}
          height={150}
          alt="Sanatan Logo"
          loading="eager"
          preload
        />
      </div>
      <h3 className="font-display">
        <Language need="greetingHello" /> {name}
      </h3>
      <h1 className="logoTxt animated-gradient-text fast-transition font-medium font-display">
        {heading}
      </h1>
    </div>
  );
}
//#endregion


//#region Scrolling

// Helper function
const scroll = (chatBody?: Element | null) => chatBody?.scrollTo({ top: chatBody?.scrollHeight, behavior: "smooth" });

// Scroll button
function ScrollBtn() {
  return (
    <button
      className="scroll-button center-flex"
      onClick={(btn) =>
        scroll(btn.currentTarget.parentElement?.querySelector(".chat-body"))
      }
    >
      <Lordicon src="down" size={24} />
    </button>
  );
}
//#endregion

export default ChatApp;

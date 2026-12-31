"use client";

import { Streamdown, defaultRemarkPlugins } from "streamdown";
import "streamdown/styles.css";
import { mermaid } from "@streamdown/mermaid";
import { code } from "@streamdown/code";
import { createMathPlugin } from "@streamdown/math";
import type { ReactNode } from "react";
import { useAppStore } from "@/stores/appStore";
import { useChatStore } from "@/stores/chatStore";
import "katex/dist/katex.min.css";
import customPlugin from "./remark";
import { isolateBlocks } from "./blocks";
import { Share2 } from "lucide-react";
import notification from "@/components/Notification";
import { useT } from "./i18n";
import { shareShloka } from "./shlokaImage";

function GeetaBlock({ children }: Readonly<{ children?: ReactNode }>) {
  return (
    <div className="gita">
      {children}
      <ShareShloka />
    </div>
  );
}

/** Reads the card it sits in, so the block needs no parsing of its own. */
function ShareShloka() {
  const t = useT();
  const share = (card: Element) => {
    const part = (tag: string) => card.querySelector(tag)?.textContent?.trim() ?? "";
    shareShloka({ heading: part("h1"), shloka: part("h2"), meaning: part("meaning") }).catch(() =>
      notification("shareShlokaFailed", { type: "error", language: true }),
    );
  };
  return (
    <button
      type="button"
      className="icon share-shloka"
      aria-label={t("shareShloka") as string}
      title={t("shareShloka") as string}
      onClick={(event) => share(event.currentTarget.parentElement!)}
    >
      <Share2 size={18} />
    </button>
  );
}

function ChatBtn({ children }: Readonly<{ children: unknown }>) {
  const setMessage = useChatStore((s) => s.setBtnMessage);
  const responding = useChatStore((s) => s.responding);
  const text = children?.toString();
  if (!text) return;
  return (
    <button className="chat-btn" onClick={() => setMessage(text)} disabled={responding}>
      {text}
    </button>
  );
}

function TimelineEvent({ children }: Readonly<{ children?: ReactNode }>) {
  return (
    <li className="timeline-block">
      <span className="tl-node" aria-hidden="true">
        <i />
      </span>
      {children}
    </li>
  );
}

const shiki = (dark: boolean): [string, string] =>
  dark ? ["slack-dark", "slack-dark"] : ["github-light", "github-light"];
const math = createMathPlugin({
  singleDollarTextMath: true,
});
export default function MarkDown({
  markdown: md,
  streaming,
}: Readonly<{
  markdown: string;
  streaming?: boolean;
}>) {
  const isDark = useAppStore((s) => s.theme === "dark");
  return (
    <Streamdown
      allowedTags={{
        gita: [],
        meaning: [],
        canvas: [],
        badge: ["type"],
        timeline: [],
        event: [],
        time: [],
        meter: ["high", "low", "optimum", "min", "max", "value"],
        "chat-btn": [],
      }}
      plugins={{
        mermaid,
        code,
        math,
      }}
      remarkPlugins={[
        ...Object.values(defaultRemarkPlugins),
        customPlugin,
      ]}
      animated={streaming}
      isAnimating={streaming}
      shikiTheme={shiki(isDark)}
      mode={streaming ? "streaming" : "static"}
      components={{
        gita: ({ children }) => <GeetaBlock>{children as ReactNode}</GeetaBlock>,
        "chat-btn": ({ children }) => <ChatBtn>{children}</ChatBtn>,
        canvas: ({ children }) => <div className="canvas">{children}</div>,
        timeline: ({ children }) => <ol className="timeline">{children as ReactNode}</ol>,
        event: ({ children }) => <TimelineEvent>{children as ReactNode}</TimelineEvent>,
      }}
      literalTagContent={["chat-btn", "badge", "meter"]}
      // Relative and z-0 to prevent other streamdown components from overlapping
      // current Sanatan AI components.
      className="not-prose relative z-0"
      mermaid={{
        config: {
          theme: isDark ? "dark" : "default",
        },
      }}
    >
      {isolateBlocks(md)}
    </Streamdown>
  );
}
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MarkDown from "@/utils/md";
import { useChatStore } from "@/stores/chatStore";
import { isolateBlocks } from "@/utils/blocks";
import { setApp } from "../helpers/stores";

/** Renders markdown and waits until its last line (the sentinel) is on screen. */
async function renderMarkdown(markdown: string, options: { dark?: boolean } = {}) {
  setApp({ theme: options.dark ? "dark" : "light" });
  const result = render(<MarkDown markdown={`${markdown}\n\nDone.`} />);
  await screen.findByText("Done.");
  return result;
}

describe("MarkDown: standard markdown", () => {
  it("renders emphasis, lists and headings", async () => {
    const { container } = await renderMarkdown("### Title\n\n**bold** and *italic*\n\n- one\n- two");
    expect(container.querySelector("h3")!.textContent).toBe("Title");
    expect(container.querySelector("strong, [data-streamdown='strong']")!.textContent).toBe("bold");
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("renders inline math with KaTeX", async () => {
    const { container } = await renderMarkdown("Euler: $e^{i\\pi} = -1$");
    await waitFor(() => expect(container.querySelector(".katex")).not.toBeNull());
  });

  it("does not execute raw script tags from model output", async () => {
    const { container } = await renderMarkdown("Hi <script>window.__pwned = true</script> there");
    expect(container.querySelector("script")).toBeNull();
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();
  });

  it("does not render inline event handlers from model output", async () => {
    const { container } = await renderMarkdown('<img src="x" onerror="window.__pwned = true">');
    expect(container.querySelector("[onerror]")).toBeNull();
  });
});

describe("MarkDown: quick-reply buttons (<chat-btn>)", () => {
  it("cannot be tapped while a reply is being written", async () => {
    useChatStore.setState({ responding: true });
    await renderMarkdown("Continue? <chat-btn>Yes</chat-btn>");
    expect((screen.getByRole("button", { name: "Yes" }) as HTMLButtonElement).disabled).toBe(true);
    useChatStore.setState({ responding: false });
  });

  it("renders each as a button", async () => {
    await renderMarkdown("Shall I continue? <chat-btn>Yes</chat-btn> <chat-btn>No</chat-btn>");
    expect(screen.getByRole("button", { name: "Yes" }).className).toBe("chat-btn");
    expect(screen.getByRole("button", { name: "No" })).toBeDefined();
  });

  it("sends the button's text as the user's next message when clicked", async () => {
    await renderMarkdown("Continue? <chat-btn>Yes</chat-btn>");
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(useChatStore.getState().btnMessage).toBe("Yes");
  });
});

describe("MarkDown: canvas (<canvas>)", () => {
  it("shows the content in a canvas box with its markdown rendered", async () => {
    const { container } = await renderMarkdown("Here:\n\n<canvas>\n# Deepawali\nA festival of **lights**\n</canvas>");
    const canvas = container.querySelector(".canvas")!;
    expect(canvas).not.toBeNull();
    expect(canvas.querySelector("h1")!.textContent).toBe("Deepawali");
    expect(canvas.textContent).toContain("A festival of");
  });

  it("supports several canvases in one answer", async () => {
    const { container } = await renderMarkdown("<canvas>\n# One\n</canvas>\n\n<canvas>\n# Two\n</canvas>");
    expect(container.querySelectorAll(".canvas")).toHaveLength(2);
  });
});

describe("MarkDown: shlokas (<gita>)", () => {
  const shloka =
    "<gita>\n<h1>Geeta 1.1</h1>\n<h2>धर्मक्षेत्रे कुरुक्षेत्रे\nमामकाः पाण्डवाश्चैव</h2>\n<meaning>What did they do?</meaning>\n</gita>";

  it.each([
    ["in its own paragraph", `Listen:\n\n${shloka}`],
    ["right under a sentence", `Listen:\n${shloka}`],
    ["on one line inside a sentence", `Listen: ${shloka.split("\n").join("")} Then:`],
    ["indented, with blank lines", `Listen:\n\n${shloka.split("\n<").join("\n\n    <")}`],
  ])("renders the reference, the verse and its meaning %s", async (_, markdown) => {
    const { container } = await renderMarkdown(markdown);
    const block = container.querySelector(".gita")!;
    expect(block.querySelector("h1")!.textContent).toBe("Geeta 1.1");
    expect(block.querySelector("h2")!.textContent).toContain("मामकाः");
    expect(block.querySelector("meaning")!.textContent).toBe("What did they do?");
    expect(container.querySelector("pre")).toBeNull();
  });

  it("keeps the line break in a verse", async () => {
    const { container } = await renderMarkdown(shloka);
    expect(container.querySelector(".gita h2")!.textContent).toBe("धर्मक्षेत्रे कुरुक्षेत्रे\nमामकाः पाण्डवाश्चैव");
  });
});

describe("MarkDown: badges (<badge>)", () => {
  it("renders the badge text", async () => {
    const { container } = await renderMarkdown('<badge type="success">Formula Correct</badge>');
    expect(container.querySelector("badge")!.textContent).toBe("Formula Correct");
  });

  // Regression test for a bug that has been fixed (see CHANGELOG).
  it("keeps the badge type that the stylesheet depends on", async () => {
    const { container } = await renderMarkdown('<badge type="error">Wrong</badge>');
    expect(container.querySelector('badge[type="error"]')).not.toBeNull();
  });
});

describe("MarkDown: timelines (<timeline>)", () => {
  const events =
    "<event>\n<time>1857</time>\n<h2>First war</h2>\n<p>A major uprising.</p>\n</event>\n<event>\n<time>1947</time>\n<h2>Independence</h2>\n</event>";

  it("renders the events in the order written", async () => {
    const { container } = await renderMarkdown(`History:\n<timeline>\n${events}\n</timeline>`);
    const items = [...container.querySelectorAll("ol.timeline li")];
    expect(items.map((item) => item.querySelector("h2")?.textContent)).toEqual(["First war", "Independence"]);
    expect(items[0].querySelector("time")!.textContent).toBe("1857");
    expect(items[0].querySelector("p")!.textContent).toBe("A major uprising.");
  });

  it("shows what has arrived of a timeline still being written", async () => {
    setApp({ theme: "light" });
    const { container } = render(<MarkDown streaming markdown={"<timeline>\n<event>\n<time>1857</time>\n<h2>Fir"} />);
    await waitFor(() => expect(container.querySelector("ol.timeline li h2")?.textContent).toBe("Fir"));
  });
});

describe("isolateBlocks", () => {
  it("leaves a mention of a tag alone", () => {
    const mention = "Use the <timeline> tag, or `<gita></gita>`.";
    expect(isolateBlocks(mention)).toBe(mention);
  });

  it("leaves a block written as code alone", () => {
    const code = "```html\n<timeline></timeline>\n```";
    expect(isolateBlocks(code)).toBe(code);
  });
});

describe("MarkDown: meters (<meter>)", () => {
  it("keeps the attributes a meter needs", async () => {
    const { container } = await renderMarkdown(
      'Score: <meter value="0.6" min="0" max="1" low="0.3" high="0.8" optimum="1"></meter>',
    );
    const meter = container.querySelector("meter")!;
    expect(meter.getAttribute("value")).toBe("0.6");
    expect(meter.getAttribute("max")).toBe("1");
  });
});

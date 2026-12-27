import { describe, expect, it, vi } from "vitest";

vi.mock("@/utils/api", () => ({
  streamReply: async function* (_id: string, _message: unknown, _thinking: string, signal: AbortSignal) {
    yield { type: "text", text: "Om " };
    await new Promise((_, reject) =>
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError"))),
    );
  },
}));

import sendMessage, { stopMessage } from "@/utils/message";

describe("stopping a reply", () => {
  it("ends normally and keeps what had arrived", async () => {
    const finished = vi.fn();
    const sending = sendMessage({ role: "user", index: 0, parts: [{ text: "hi" }] }, "c1", false, () => {}, finished);
    await new Promise((resolve) => setTimeout(resolve));

    stopMessage();

    await expect(sending).resolves.toBeUndefined();
    expect(finished).toHaveBeenCalledWith("Om ");
  });
});

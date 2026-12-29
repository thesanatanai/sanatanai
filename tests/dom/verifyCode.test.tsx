import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import VerifyCode from "@/components/VerifyCode";
import { ApiError, requestConfirmCode, requestConfirmNonce } from "@/utils/api";

// Stands in for Google's button, which answers with the nonce it was given inside the token.
vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  GoogleLogin: ({ nonce, onSuccess }: { nonce: string; onSuccess: (r: { credential: string }) => void }) => (
    <button type="button" onClick={() => onSuccess({ credential: `token:${nonce}` })}>
      Continue with Google
    </button>
  ),
}));

vi.mock("@/utils/api", async (original) => ({
  ...(await original<typeof import("@/utils/api")>()),
  requestConfirmCode: vi.fn(),
  requestConfirmNonce: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_OAUTH_CLIENT_ID", "client-id");
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  vi.mocked(requestConfirmCode).mockResolvedValue(undefined as never);
  vi.mocked(requestConfirmNonce).mockResolvedValueOnce("first").mockResolvedValue("second");
});

afterEach(() => {
  vi.unstubAllEnvs();
  delete (globalThis as Record<string, unknown>).__TAURI__;
});

const open = (onVerify = vi.fn().mockResolvedValue(undefined)) => {
  const onClose = vi.fn();
  render(<VerifyCode action="delete_account" onVerify={onVerify} onClose={onClose} />);
  return { onVerify, onClose };
};

describe("verifying before a destructive action", () => {
  it("verifies with Google, without emailing anything", async () => {
    const { onVerify, onClose } = open();
    fireEvent.click(await screen.findByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onVerify).toHaveBeenCalledWith({ credential: "token:first" });
    expect(requestConfirmNonce).toHaveBeenCalledWith("delete_account");
    expect(requestConfirmCode).not.toHaveBeenCalled();
  });

  it("says so when the Google account is another one, and gets a new nonce", async () => {
    const onVerify = vi.fn().mockRejectedValue(new ApiError(400, "no", "google_mismatch"));
    const { onClose } = open(onVerify);
    fireEvent.click(await screen.findByRole("button", { name: "Continue with Google" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Choose the Google account/);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(onVerify).toHaveBeenLastCalledWith({ credential: "token:second" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("emails a code for this action only when asked to", async () => {
    const { onVerify } = open();
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    const code = await screen.findByRole("textbox", { name: "Verification code" });
    expect(requestConfirmCode).toHaveBeenCalledWith("delete_account");
    fireEvent.change(code, { target: { value: "123456" } });
    fireEvent.submit(code.closest("form")!);
    await waitFor(() => expect(onVerify).toHaveBeenCalledWith({ otp: "123456" }));
  });

  it("offers only the code in the desktop app, and sends it at once", async () => {
    (globalThis as Record<string, unknown>).__TAURI__ = {};
    open();
    await screen.findByRole("textbox", { name: "Verification code" });
    expect(screen.queryByRole("button", { name: "Continue with Google" })).toBeNull();
    expect(requestConfirmCode).toHaveBeenCalledTimes(1);
  });
});

import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Auth from "@/app/(root)/welcome/Auth";
import { fakeApi, json } from "../helpers/api";

// Google's button is stood in for, so that a test can answer as Google would.
const google = vi.hoisted(() => ({ props: {} as Record<string, (value?: unknown) => unknown> }));
vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => children,
  GoogleLogin: (props: Record<string, (value?: unknown) => unknown>) => {
    google.props = props;
    return null;
  },
}));
vi.mock("@/components/Lordicon", () => ({ default: () => null, Icon: () => null }));

const overlay = () => document.querySelector(".animate-spin");

beforeEach(() => {
  vi.stubGlobal("location", { href: "/welcome" });
  vi.spyOn(console, "log").mockImplementation(() => {});
});

describe("<Auth /> (Google sign-in)", () => {
  it("does not cover the page just because Google's window was opened", () => {
    render(<Auth setStep={() => {}} />);
    // Closing that window calls nothing back.
    act(() => void google.props.click_listener?.());
    expect(overlay()).toBeNull();
  });

  it("removes the overlay when the API refuses the sign-in", async () => {
    let refuse!: () => void;
    fakeApi({
      "POST /v1/auth/google": () =>
        new Promise<Response>((resolve) => {
          refuse = () => resolve(json({ error: "Invalid Google Token" }, { status: 401 }));
        }),
    });
    render(<Auth setStep={() => {}} />);
    act(() => void google.props.onSuccess({ credential: "bad" }));
    expect(overlay()).not.toBeNull();

    act(() => refuse());
    await waitFor(() => expect(overlay()).toBeNull());
  });
});

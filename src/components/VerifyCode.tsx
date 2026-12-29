"use client";
import "@/css/confirmation.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useAppStore } from "@/stores/appStore";
import { ApiError, requestConfirmCode, requestConfirmNonce, type ConfirmAction, type ConfirmProof } from "@/utils/api";
import { useT, Language } from "@/utils/i18n";

type ErrorKey =
  | "verifySendFailed"
  | "verifyInvalid"
  | "verifyExpired"
  | "verifyLocked"
  | "verifyGoogleFailed"
  | "verifyGoogleMismatch"
  | "logoutAllFailed"
  | "deleteAccountFailed";

const actions = {
  logout_all: { label: "logoutAllConfirm", failed: "logoutAllFailed" },
  delete_account: { label: "deleteAccount", failed: "deleteAccountFailed" },
} as const;

/** Empty inside the desktop app, where Google sign-in does not work, and on a site without a client ID. */
function googleClientId() {
  if ((globalThis as Record<string, unknown>).__TAURI__) return "";
  return process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID || "";
}

/** The message for a proof the server refused, or for a request that failed. */
function errorFor(error: unknown, otherwise: ErrorKey): ErrorKey {
  if (!(error instanceof ApiError)) return otherwise;
  if (error.status === 429) return "verifyLocked";
  if (error.code === "otp_invalid") return "verifyInvalid";
  if (error.code === "otp_expired") return "verifyExpired";
  if (error.code === "google_mismatch") return "verifyGoogleMismatch";
  if (error.code === "google_invalid" || error.code === "google_expired") return "verifyGoogleFailed";
  return otherwise;
}

interface VerifyCodeProps {
  action: ConfirmAction;
  /** Does the action with the proof. Throws when the server refused or failed. */
  onVerify: (proof: ConfirmProof) => Promise<void>;
  onClose: () => void;
}

/**
 * Asks the signed-in person to prove who they are, with Google or with a code
 * emailed for this one action, so that nobody who only holds an open session can
 * sign out every device or delete the account.
 */
export default function VerifyCode({ action, onVerify, onClose }: Readonly<VerifyCodeProps>) {
  const email = useAppStore((s) => s.email);
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const started = useRef(false);
  // Google's button cannot be disabled, so a second answer has to be ignored here.
  const working = useRef(false);
  const [clientId] = useState(googleClientId);
  const [nonce, setNonce] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  // Without Google there is only one way, so the code is emailed as soon as this opens.
  const [sending, setSending] = useState(!clientId);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  /** Google's button needs a one-time value from the server, made for this action. */
  const newNonce = () =>
    requestConfirmNonce(action).then(setNonce, () => setError("verifyGoogleFailed"));

  const emailCode = () =>
    requestConfirmCode(action)
      .then(
        () => setCodeSent(true),
        (e: unknown) => {
          // "Wait before asking again" means the code already sent for this action still works.
          if (e instanceof ApiError && e.status === 429 && e.body.newIn) setCodeSent(true);
          else setError(errorFor(e, "verifySendFailed"));
        },
      )
      .finally(() => setSending(false));

  const send = () => {
    setError(null);
    setSending(true);
    void emailCode();
  };

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    // Once only, also when React runs effects twice in development.
    if (started.current) return;
    started.current = true;
    void (clientId ? newNonce() : emailCode());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verify = async (proof: ConfirmProof) => {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    setError(null);
    try {
      await onVerify(proof);
      onClose();
    } catch (e) {
      setError(errorFor(e, actions[action].failed));
      working.current = false;
      setBusy(false);
      // The old value may be too old to use again.
      if ("credential" in proof) void newNonce();
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (otp.length === 6) void verify({ otp });
  };

  return (
    <dialog ref={dialog} className="confirmation danger" aria-labelledby="verify-title" onCancel={(e) => {
      e.preventDefault();
      if (!busy) onClose();
    }}
    // The browser can close a dialog by itself (a repeated Escape, the Android back gesture).
    onClose={(e) => {
      if (!e.currentTarget.open) onClose();
    }}>
      <form className="confirmation-body" onSubmit={submit}>
        <span className="confirmation-icon">
          <ShieldCheck />
        </span>
        <h2 id="verify-title" className="font-display">
          <Language need="verifyTitle" />
        </h2>
        {clientId && (
          <>
            <p>{t("verifyChoose", { email }) as string}</p>
            <div className="verify-google">
              {nonce && (
                <GoogleOAuthProvider clientId={clientId}>
                  {/* Keyed, because the button reads the nonce only when it is first made. */}
                  <GoogleLogin
                    key={nonce}
                    nonce={nonce}
                    text="continue_with"
                    shape="pill"
                    onSuccess={({ credential }) => credential && void verify({ credential })}
                    onError={() => setError("verifyGoogleFailed")}
                  />
                </GoogleOAuthProvider>
              )}
            </div>
          </>
        )}
        {codeSent && (
          <>
            <p>{t("verifyMessage", { email }) as string}</p>
            <input
              className="modern-input verify-input"
              aria-label={t("verifyCodeLabel") as string}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              autoFocus
            />
          </>
        )}
        {error && <p role="alert" className="verify-error">{t(error, { email }) as string}</p>}
        <button type="button" className="underline cursor-pointer" onClick={send} disabled={busy || sending}>
          <Language need={codeSent ? "verifyResend" : "verifyEmailCode"} />
        </button>
        <div className="confirmation-actions">
          <button type="button" className="confirmation-cancel" onClick={onClose} disabled={busy}>
            <Language need="cancel" />
          </button>
          {codeSent && (
            <button type="submit" className="confirmation-accept" disabled={busy || otp.length !== 6}>
              <Language need={actions[action].label} />
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}

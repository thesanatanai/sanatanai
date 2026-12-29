"use client";
import "@/css/confirmation.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { useAppStore } from "@/stores/appStore";
import { ApiError, requestOtp } from "@/utils/api";
import { useT, Language } from "@/utils/i18n";

type ErrorKey = "verifySendFailed" | "verifyInvalid" | "verifyExpired" | "verifyLocked";

interface VerifyCodeProps {
  /** The label of the button that carries out the action. */
  action: "logoutAllConfirm" | "deleteAccount";
  /** Does the action with the code. Throws when the server refused or failed. */
  onVerify: (otp: string) => Promise<void>;
  /** The message to show when the action failed for a reason other than the code. */
  failed: "logoutAllFailed" | "deleteAccountFailed";
  onClose: () => void;
}

/**
 * Emails a code to the signed-in person and asks for it, so that nobody who only
 * holds an open session can sign out every device or delete the account.
 */
export default function VerifyCode({ action, onVerify, failed, onClose }: Readonly<VerifyCodeProps>) {
  const email = useAppStore((s) => s.email);
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const sent = useRef(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorKey | VerifyCodeProps["failed"] | null>(null);

  const send = async () => {
    setError(null);
    try {
      await requestOtp(email);
    } catch (e) {
      // "Wait before asking again" means the code already sent still works.
      if (e instanceof ApiError && e.status === 429 && e.body.newIn) return;
      setError(e instanceof ApiError && e.status === 429 ? "verifyLocked" : "verifySendFailed");
    }
  };

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    // Once only, also when React runs effects twice in development.
    if (sent.current) return;
    sent.current = true;
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onVerify(otp);
      onClose();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : undefined;
      if (code === "otp_invalid") setError("verifyInvalid");
      else if (code === "otp_expired") setError("verifyExpired");
      else if (e instanceof ApiError && e.status === 429) setError("verifyLocked");
      else setError(failed);
      setBusy(false);
    }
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
        {error && <p role="alert" className="verify-error"><Language need={error} /></p>}
        <button type="button" className="underline cursor-pointer" onClick={send} disabled={busy}>
          <Language need="verifyResend" />
        </button>
        <div className="confirmation-actions">
          <button type="button" className="confirmation-cancel" onClick={onClose} disabled={busy}>
            <Language need="cancel" />
          </button>
          <button type="submit" className="confirmation-accept" disabled={busy || otp.length !== 6}>
            <Language need={action} />
          </button>
        </div>
      </form>
    </dialog>
  );
}

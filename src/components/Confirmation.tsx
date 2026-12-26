"use client";
import "@/css/confirmation.css";
import { useEffect, useRef } from "react";
import { CheckCircle, Info, TriangleAlert } from "lucide-react";
import { useAppStore, type ConfirmationOptions, type TranslationKey } from "@/stores/appStore";
import { useT } from "@/utils/i18n";

const icons = { info: Info, success: CheckCircle, danger: TriangleAlert };

/**
 * Asks the person to confirm, from anywhere on the client.
 * The message, title and labels can be translation keys or plain text.
 *
 * @returns true only when the person confirmed
 * @example
 * if (await confirmation("logoutMessage", { type: "danger" })) await signOut();
 */
export default function confirmation(message: TranslationKey | (string & {}), options?: ConfirmationOptions) {
  return useAppStore.getState().ask(message, options);
}

/** Shows what {@link confirmation} asks. Mounted once, in the root layout. */
export function ConfirmationDialog() {
  const request = useAppStore((s) => s.confirmation);
  const answer = useAppStore((s) => s.answer);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useT();
  const text = (value: string, vars?: Record<string, string>) => t(value as TranslationKey, vars) as string;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!request) {
      if (element.open) element.close();
      return;
    }
    if (!element.open) element.showModal();
    // A destructive action starts on Cancel, so that a stray Enter does no harm.
    const focus = request.type === "danger" ? ".confirmation-cancel" : ".confirmation-accept";
    element.querySelector<HTMLButtonElement>(focus)?.focus();
  }, [request]);

  const Icon = icons[request?.type ?? "info"];
  return (
    <dialog
      ref={dialog}
      className={`confirmation ${request?.type ?? "info"}`}
      aria-labelledby="confirmation-title"
      aria-describedby="confirmation-message"
      // Escape
      onCancel={(e) => {
        e.preventDefault();
        answer(false);
      }}
      // A click on the backdrop lands on the dialog itself.
      onClick={(e) => {
        if (e.target === e.currentTarget) answer(false);
      }}
      // The browser can close a dialog by itself (a repeated Escape, the Android back gesture).
      onClose={(e) => {
        if (!e.currentTarget.open) answer(false);
      }}
    >
      {request && (
        <div className="confirmation-body">
          <span className="confirmation-icon">
            <Icon />
          </span>
          <h2 id="confirmation-title" className="font-display">
            {text(request.title ?? "areYouSure", request.vars)}
          </h2>
          <p id="confirmation-message">{text(request.message, request.vars)}</p>
          <div className="confirmation-actions">
            <button type="button" className="confirmation-cancel" onClick={() => answer(false)}>
              {text(request.cancelLabel ?? "cancel")}
            </button>
            <button type="button" className="confirmation-accept" onClick={() => answer(true)}>
              {text(request.confirmLabel ?? "confirmLabel")}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

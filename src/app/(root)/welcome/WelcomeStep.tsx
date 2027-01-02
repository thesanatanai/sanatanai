"use client";
import { Language } from "@/utils/i18n";
import { useAppStore } from "@/stores/appStore";
import Lordicon from "@/components/Lordicon";
import Auth from "./Auth";
import Image from "next/image";

export default function Step(
  props: Readonly<{
    step: string;
    setStep: (step: "google" | "terms") => void;
  }>,
) {
  const step = props.step;
  return (
    <div id={`${step}-step`} className="welcome-step col">
      {(function () {
        if (step == "google") {
          return <Auth setStep={props.setStep} />;
        } else return <Terms setStep={props.setStep} />;
      })()}
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Terms(props: any) {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  return (
    <>
      <Image src="/logo.png" alt="Sanatan Logo" width={72} height={72} className="welcome-logo" preload />
      <h1 className="logoTxt welcome-title animated-gradient-text">
        <Language need="siteTitle" />
      </h1>
      <div className="center-flex flex-wrap gap-3">
        <label className="center-flex gap-1">
          <Lordicon src="language" target="parent*2" />
          <span>
            <Language need="languageLabel" />:
          </span>
        </label>
        <div className="seg">
          <span
            className={language == "en" ? "selected" : ""}
            onClick={() => setLanguage("en")}
          >
            English
          </span>
          <span
            className={language == "hi" ? "selected" : ""}
            onClick={() => setLanguage("hi")}
          >
            हिन्दी
          </span>
        </div>
      </div>
      <h2 className="welcome-subtext">
        <Language need="termsAgree" />
      </h2>
      <button
        id="agree-btn"
        className="welcomeButton center-flex"
        onClick={() => {
          localStorage.setItem("termsAgreed", "true");
          props.setStep("google");
        }}
      >
        <Language need="agreeProceed" />
        <Lordicon src="arrow" target="parent" colors="primary:#ffffff,secondary:#ffffff" />
      </button>
    </>
  );
}

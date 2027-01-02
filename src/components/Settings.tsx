"use client";
import "@/css/settings.css";
import { LogOut, MonitorSmartphone, SettingsIcon, UserX } from "lucide-react";
import { deleteAccount, endSession, signOut, signOutEverywhere, type ConfirmAction } from "@/utils/api";
import Lordicon from "./Lordicon";
import { useAppStore } from "@/stores/appStore";
import { useChatStore } from "@/stores/chatStore";
import { useState } from "react";
import { Language, useT } from "@/utils/i18n";
import { useNotification } from "./Notification";
import Memory from "./Memory";
import confirmation from "./Confirmation";
import VerifyCode from "./VerifyCode";
import { exportChat, pickChatFile } from "@/utils/chatTransfer";

export default function Settings() {
  const language = useAppStore((s) => s.language);
  const setTheLanguage = useAppStore((s) => s.setLanguage);
  const name = useAppStore((s) => s.name);
  const setName = useAppStore((s) => s.setName);
  const theme = useAppStore((s) => s.mainTheme);
  const setTheTheme = useAppStore((s) => s.setMainTheme);
  const open = useChatStore((s) => s.settingsOpen);
  const currentSessionId = useChatStore((s) => s.currentSessionId);
  const setShow = useChatStore((s) => s.setSettingsOpen);
  const custom = useChatStore((s) => s.persona);
  const setCustom = useChatStore((s) => s.setPersona);

  const notification = useNotification();
  const t = useT();
  const setTheme = modifySetter(setTheTheme, t("themeLabel"), notification);
  const setLanguage = modifySetter(setTheLanguage, t("languageLabel"), notification);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [verifying, setVerifying] = useState<ConfirmAction | null>(null);
  const logout = async () => {
    const confirmed = await confirmation("logoutMessage", {
      type: "danger",
      title: "logoutTitle",
      confirmLabel: "logout",
    });
    if (confirmed) await signOut().then(endSession);
  };
  const logoutAll = async () => {
    const confirmed = await confirmation("logoutAllMessage", {
      type: "danger",
      title: "logoutAllTitle",
      confirmLabel: "logoutAllConfirm",
    });
    if (confirmed) setVerifying("logout_all");
  };
  const removeAccount = async () => {
    const confirmed = await confirmation("deleteAccountMessage", {
      type: "danger",
      title: "deleteAccountTitle",
      confirmLabel: "deleteAccount",
    });
    if (confirmed) setVerifying("delete_account");
  };
  return (
    <>
      {open ? (
        <>
        {memoryOpen && <Memory setIsOpen={setMemoryOpen} /> }
        {verifying && (
          <VerifyCode
            action={verifying}
            onVerify={verifying === "logout_all" ? signOutEverywhere : deleteAccount}
            onClose={() => setVerifying(null)}
          />
        )}
        <div className={`fullscreen block`}>
          <div className="settings glass-dark" id="settings-popup">
            <div className="settings-header">
              <h2 className="gradient-text font-display">
                <SettingsIcon />
                <span><Language need="settingsTitle" /></span>
              </h2>
              <button
                className="close-btn"
                id="close-settings"
                onClick={() => setShow(false)}
              >
                ✕
              </button>
            </div>
            <div className="settings-body">
              <SettingItem className="name-input">
                <label htmlFor="name">
                  <Lordicon src="avatar" target="parent*2" />
                  <span>
                    <Language need="nameLabel" />
                  </span>
                </label>
                <input
                  // Starts over when the name changes under it, as when saving it failed.
                  key={name}
                  type="text"
                  autoComplete="true"
                  className="modern-input"
                  id="name"
                  placeholder={t("enterNameLabel")}
                  defaultValue={name}
                  maxLength={25}
                  onBlur={(e) => setName(e.target.value)}
                />
              </SettingItem>
              <SettingItem className="col gap-3">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <label>
                    <Lordicon src="theme" target="parent*2" />
                    <span>
                      <Language need="themeLabel" />:
                    </span>
                  </label>
                  <div className="seg">
                    <span
                      className={theme == "light" ? "selected" : ""}
                      onClick={() => {
                        setTheme("light");
                      }}
                    >
                      <Language need="themeLight" />
                    </span>
                    <span
                      className={theme == "dark" ? "selected" : ""}
                      onClick={() => setTheme("dark")}
                    >
                      <Language need="themeDark" />
                    </span>
                    <span
                      className={theme == "auto" ? "selected" : ""}
                      onClick={() => setTheme("auto")}
                    >
                      <Language need="themeAuto" />
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <label>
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
              </SettingItem>
              <SettingItem className="col">
                <label>
                  <Language need="chatActions" />
                </label>
                <button className="btn-gradient gap-1 center-flex" onClick={() => setMemoryOpen(true)}>
                  <Lordicon src="manage" target="parent" />
                  <Language need="manageAIMemory" />
                </button>
              </SettingItem>
              <SettingItem className="col">
                <label>
                  <Language need="import" />
                </label>
                <button className="btn-gradient center-flex gap-1 mb-2" onClick={pickChatFile}>
                  <Lordicon src="import" target="parent" />
                  <Language need="importChat" />
                </button>
                <button
                  className="btn-gradient gap-1 center-flex"
                  onClick={() => exportChat(currentSessionId)}
                >
                  <Lordicon src="export" target="parent" />
                  <Language need="exportChat" />
                </button>
              </SettingItem>
              <SettingItem className="col">
                <label>
                  <Language need="account" />
                </label>
                <button className="btn-gradient btn-danger center-flex gap-1 mb-2" onClick={logout}>
                  <LogOut size={20} />
                  <Language need="logout" />
                </button>
                <button className="btn-gradient btn-danger center-flex gap-1 mb-2" onClick={logoutAll}>
                  <MonitorSmartphone size={20} />
                  <Language need="logoutAll" />
                </button>
                <button className="btn-gradient btn-danger center-flex gap-1" onClick={removeAccount}>
                  <UserX size={20} />
                  <Language need="deleteAccount" />
                </button>
              </SettingItem>
            </div>
            <SettingItem className="min-w-full mt-5">
              <label>
                <Lordicon src="persona" target="parent*2" />
                <span className="flex">
                  <Language need="persona" />:
                </span>
              </label>
              <textarea
                value={custom}
                maxLength={2000}
                onChange={(e) => setCustom(e.target.value)}
                className="modern-input resize-none h-40"
              />
            </SettingItem>
          </div>
        </div>
      </>) : (
        <></>
      )}
    </>
  );
};

function SettingItem(props: Record<string, React.ReactNode>) {
  return (
    <div
      className={`setting-item ${props.className ? " " + props.className : ""}`}
    >
      {props.children}
    </div>
  );
}

/**
 * Modify a setter function to notify when changed
 * @param setter The setter function
 * @param name The name of setting changed (Prefer with {@link useT})
 * @param notification 
 * @returns The new modified setter
 */
function modifySetter<K>(
  setter: (val: K) => void,
  name: string,
  notification: ReturnType<typeof useNotification>,
) {
  return (val: K) => {
    setter(val);
    notification("changedSetting", {
      type: "success",
      vars: { setting: name },
      language: true,
    });
  };
}
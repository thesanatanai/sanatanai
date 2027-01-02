"use client";

import Link from "next/link";
import Image from "next/image";
import confirmation from "@/components/Confirmation";
import "@/css/status.css";

async function logout() {
  const confirmed = await confirmation("logoutMessage", {
    type: "danger",
    title: "logoutTitle",
    confirmLabel: "logout",
  });
  // A full page load on purpose: after an error, nothing of the broken page is kept.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (confirmed) window.location.assign("/welcome?logout=true");
}

export default function Eror({ error: err }: Readonly<{ error: Error }>) {
  const reportUrl = `mailto:great.sanatan.ai@gmail.com?subject=${encodeURIComponent(
    "Sanatan AI error report",
  )}&body=${encodeURIComponent(err.message)}`;

  return (
    <main className="status" aria-labelledby="error-title">
      <Image className="status-logo" src="/logo.png" loading="eager" preload alt="Sanatan AI" width={72} height={72} />
      <p className="status-kicker">Some error caused.</p>
      <h1 id="error-title">Error</h1>
      <p className="status-copy">
        The page you opened is not available dur to some errors. Retry, or Logout to Sanatan AI and begin a fresh
        conversation. <br />
        We are caught with an Internal Server Error, Your problem will soon be fixed. <br />
        If not fixed, connect with us at{" "}
        <a href="mailto:great.sanatan.ai@gmail.com">our email: great.sanatan.ai@gmail.com</a>
      </p>
      <div className="status-actions">
        <Link
          className="status-primary status-danger"
          aria-label="Logout from Sanatan AI"
          href="/welcome?logout=true"
          onClick={(e) => {
            e.preventDefault();
            void logout();
          }}
        >
          Logout
        </Link>
        <button className="status-primary" aria-label="Reload this page" onClick={() => window?.location?.reload?.()}>
          Reload
        </button>
        <a aria-label="Report about this error" href={reportUrl}>
          Report
        </a>
      </div>
    </main>
  );
}

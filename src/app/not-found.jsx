import Image from "next/image";
import Link from "next/link";
import "@/css/status.css";

export default function notFound() {
  return (
    <main className="status" aria-labelledby="not-found-title">
      <Image className="status-logo" src="/logo.png" loading="eager" preload alt="Sanatan AI" width={72} height={72} />
      <p className="status-kicker">This path is quiet.</p>
      <h1 id="not-found-title">404</h1>
      <p className="status-copy">
        The page you opened is not available. Return to Sanatan AI and begin a fresh conversation.
      </p>
      <div className="status-actions">
        <Link className="status-primary" href="/">
          Return Home
        </Link>
      </div>
    </main>
  );
}

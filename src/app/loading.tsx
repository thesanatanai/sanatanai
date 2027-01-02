import "@/css/loading.css";

export default function Loading() {
  return (
    <div className="loading-ui">
      <h1 className="loading-txt font-display">Sanatan AI</h1>
      <div className="loader" aria-hidden="true">
        <div className="dot" />
        <div className="dot" />
        <div className="dot" />
      </div>
    </div>
  );
}

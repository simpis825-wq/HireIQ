import ReactMarkdown from "react-markdown";

export default function StreamPanel({ text, status, error, emptyHint }) {
  if (status === "error") {
    return <p className="rounded-lg bg-danger/5 p-3 text-sm text-danger">{error}</p>;
  }
  if (!text && status !== "streaming") {
    return emptyHint ? <p className="text-sm text-muted">{emptyHint}</p> : null;
  }
  return (
    <div className={`md ${status === "streaming" ? "caret" : ""}`} aria-live="polite">
      {text ? <ReactMarkdown>{text}</ReactMarkdown> : <p className="text-muted">Thinking…</p>}
    </div>
  );
}

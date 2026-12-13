import { useStream } from "../api/stream";
import StreamPanel from "./StreamPanel";

export default function JobSummary({ jobId }) {
  const { text, status, error, run, stop } = useStream();
  return (
    <section className="panel p-5" aria-labelledby="sum-h">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="sum-h" className="text-base font-bold">AI summary</h2>
          <p className="mt-1 text-sm text-muted">Five bullets covering what the role is about.</p>
        </div>
        {status === "streaming" ? (
          <button className="btn btn-ghost btn-sm" onClick={stop}>Stop</button>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => run(`/ai/summarize/${jobId}`, { method: "POST" })}>
            {text ? "Regenerate" : "Summarize"}
          </button>
        )}
      </div>
      {(text || status !== "idle") && (
        <div className="mt-4"><StreamPanel text={text} status={status} error={error} /></div>
      )}
    </section>
  );
}

import { Link } from "react-router";
import { useStream } from "../api/stream";
import { useAuthStore } from "../store/useAuthStore";
import ResumeUpload from "./ResumeUpload";
import StreamPanel from "./StreamPanel";

export default function SkillGap({ jobId }) {
  const user = useAuthStore((s) => s.user);
  const { text, status, error, run, stop } = useStream();

  return (
    <section className="panel p-5" aria-labelledby="gap-h">
      <h2 id="gap-h" className="text-base font-bold">Skill-gap report</h2>
      <p className="mt-1 text-sm text-muted">
        Compares your resume with this job and lists matched skills, missing skills and what to do next.
      </p>

      {!user?.resumeUrl ? (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium">Upload a resume to run the analysis.</p>
          <ResumeUpload compact />
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2">
          {status === "streaming" ? (
            <button className="btn btn-ghost btn-sm" onClick={stop}>Stop</button>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => run(`/ai/skill-gap/${jobId}`)}>
              {text ? "Run again" : "Analyze my resume"}
            </button>
          )}
          <Link to="/profile" className="text-xs text-muted underline">Manage resume</Link>
        </div>
      )}

      <div className="mt-4">
        <StreamPanel text={text} status={status} error={error} />
      </div>
    </section>
  );
}

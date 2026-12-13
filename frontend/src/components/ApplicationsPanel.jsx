import { useJob, useUpdateApplication } from "../api/hooks/useJobs";
import { usePublicUser } from "../api/hooks/useUser";
import { errMsg } from "../api/axios";
import { idOf, timeAgo } from "../lib/utils";
import { toast } from "./Toast";

/** Skills and resume come from the public GET /users/:id, since the job endpoint only populates name and email. */
function ApplicantExtras({ id }) {
  const { data: u } = usePublicUser(id);
  if (!u) return null;
  return (
    <>
      {u.skills?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">{u.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      )}
      {u.resumeUrl && (
        <a className="mt-2 inline-block text-sm text-signal underline" href={u.resumeUrl} target="_blank" rel="noreferrer">Open resume</a>
      )}
    </>
  );
}

export default function ApplicationsPanel({ jobId }) {
  // The list endpoint doesn't populate applicants; the detail endpoint does.
  const { data: job, isLoading } = useJob(jobId);
  const update = useUpdateApplication(jobId);
  const apps = job?.applications ?? [];

  if (isLoading) return <div className="panel h-20 animate-pulse" />;
  if (!apps.length) {
    return <p className="rounded-lg bg-paper p-4 text-sm text-muted">No applications yet. They'll appear here as jobseekers apply.</p>;
  }

  const setStatus = (applicationId, status) =>
    update.mutate({ applicationId, status }, {
      onSuccess: () => toast.success(status === "reviewed" ? "Marked as reviewed" : "Marked as applied"),
      onError: (e) => toast.error(errMsg(e)),
    });

  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-white">
      {apps.map((a) => {
        const person = typeof a.applicant === "object" ? a.applicant : null;
        const applicantId = idOf(a.applicant);
        return (
          <li key={a._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold">{person?.name ?? `Applicant ${String(applicantId).slice(-6)}`}</p>
              <p className="text-xs text-muted">
                {person?.email && <>{person.email} · </>}applied {timeAgo(a.appliedAt)}
              </p>
              <ApplicantExtras id={applicantId} />
              {a.coverNote && <p className="mt-2 whitespace-pre-wrap text-sm">{a.coverNote}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className={`chip ${a.status === "reviewed" ? "chip-match" : "chip-amber"}`}>{a.status}</span>
              {a.status !== "reviewed" ? (
                <button className="btn btn-ghost btn-sm" disabled={update.isPending} onClick={() => setStatus(a._id, "reviewed")}>Mark reviewed</button>
              ) : (
                <button className="btn btn-ghost btn-sm" disabled={update.isPending} onClick={() => setStatus(a._id, "applied")}>Undo</button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

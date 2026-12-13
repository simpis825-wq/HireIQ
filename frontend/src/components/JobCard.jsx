import { Link } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { useToggleSave } from "../api/hooks/useJobs";
import { hasSkill, idOf, timeAgo } from "../lib/utils";
import { errMsg } from "../api/axios";
import { toast } from "./Toast";
import MatchBar from "./MatchBar";

export default function JobCard({ job }) {
  const user = useAuthStore((s) => s.user);
  const save = useToggleSave();
  const isSeeker = user?.role === "jobseeker";
  const owned = user?.skills ?? [];
  const required = job.skillsRequired ?? [];
  const saved = (user?.savedJobs ?? []).map(idOf).includes(job._id);
  const company = job.company?.name;

  const onSave = (e) => {
    e.preventDefault();
    save.mutate({ id: job._id, saved }, {
      onSuccess: () => toast.success(saved ? "Removed from saved jobs" : "Job saved"),
      onError: (err) => toast.error(errMsg(err)),
    });
  };

  return (
    <article className="panel group relative p-5 transition-colors hover:border-ink">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug">
            <Link to={`/jobs/${job._id}`} className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-signal">
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            {company}
            {job.createdAt && <>{company && " · "}{timeAgo(job.createdAt)}</>}
            {job.applications && <> · {job.applications.length} applied</>}
          </p>
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          {isSeeker && (
            <button
              onClick={onSave}
              disabled={save.isPending}
              className="btn btn-ghost btn-sm"
              aria-pressed={saved}
            >
              {saved ? "Saved" : "Save"}
            </button>
          )}
        </div>
      </div>

      {job.description && <p className="mt-3 line-clamp-2 text-sm text-muted">{job.description}</p>}

      {required.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {required.map((s) => (
            <span key={s} className={`chip ${isSeeker && hasSkill(owned, s) ? "chip-match" : ""}`}>{s}</span>
          ))}
        </div>
      )}

      {isSeeker && owned.length > 0 && (
        <div className="mt-4">
          <MatchBar required={required} owned={owned} />
        </div>
      )}
    </article>
  );
}

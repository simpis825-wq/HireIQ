import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useApply, useDeleteJob, useJob, useToggleSave } from "../api/hooks/useJobs";
import { useMyCompanies } from "../api/hooks/useCompany";
import { useAuthStore } from "../store/useAuthStore";
import { useFilterStore } from "../store/useFilterStore";
import { coverage, hasSkill, idOf, isOwner, timeAgo } from "../lib/utils";
import { errMsg } from "../api/axios";
import { toast } from "../components/Toast";
import JobSummary from "../components/JobSummary";
import SkillGap from "../components/SkillGap";
import ApplicationsPanel from "../components/ApplicationsPanel";
import MatchBar from "../components/MatchBar";
import JobForm from "../components/JobForm";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { setChatJob, setChatOpen } = useFilterStore();
  const { data: job, isLoading, error } = useJob(id);
  const companyId = idOf(job?.company);
  const { companies } = useMyCompanies(user);
  const apply = useApply(id);
  const save = useToggleSave();
  const del = useDeleteJob();
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setChatJob(id);
    return () => setChatJob(null);
  }, [id, setChatJob]);

  if (isLoading) return <div className="mx-auto max-w-6xl px-4 py-10"><div className="panel h-64 animate-pulse" /></div>;
  if (error || !job) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Job not found</h1>
        <p className="mt-2 text-sm text-muted">{error?.userMessage ?? "It may have been removed by the recruiter."}</p>
        <Link to="/" className="btn btn-primary mt-6">Back to jobs</Link>
      </div>
    );
  }

  const isSeeker = user?.role === "jobseeker";
  const owner = isOwner(job, user);
  const owned = user?.skills ?? [];
  const required = job.skillsRequired ?? [];
  const { missing } = coverage(required, owned);
  const applied = !!user && (job.applications ?? []).some((a) => idOf(a.applicant) === user._id);
  const saved = (user?.savedJobs ?? []).map(idOf).includes(job._id);
  const companyName = job.company?.name;

  const onApply = (e) => {
    e.preventDefault();
    apply.mutate(note.trim(), {
      onSuccess: () => { toast.success("Application sent"); setNote(""); },
      onError: (err) => toast.error(errMsg(err)),
    });
  };

  const onDelete = () => {
    if (!window.confirm(`Delete "${job.title}"? Its applications will be removed too.`)) return;
    del.mutate(job._id, {
      onSuccess: () => { toast.success("Job deleted"); navigate("/dashboard"); },
      onError: (err) => toast.error(errMsg(err)),
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm text-muted hover:text-ink">‹ All jobs</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          {editing ? (
            <JobForm job={job} companies={companies} onDone={() => setEditing(false)} onCancel={() => setEditing(false)} />
          ) : (
            <article className="panel p-6 sm:p-8">
              <h1 className="text-3xl font-bold leading-tight">{job.title}</h1>
              <p className="mt-2 text-sm text-muted">
                {companyId ? <Link to={`/company/${companyId}`} className="font-semibold text-ink underline">{companyName ?? "View company"}</Link> : companyName}
                {job.createdAt && <> · Posted {timeAgo(job.createdAt)}</>}
                {job.applications && <> · {job.applications.length} applicants</>}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {required.map((s) => (
                  <span key={s} className={`chip ${isSeeker && hasSkill(owned, s) ? "chip-match" : ""}`}>{s}</span>
                ))}
              </div>

              <h2 className="mt-8 text-lg font-bold">About the role</h2>
              <p className="mt-2 max-w-[70ch] whitespace-pre-wrap leading-relaxed">{job.description}</p>
            </article>
          )}

          {owner && !editing && (
            <section aria-labelledby="apps-h">
              <h2 id="apps-h" className="mb-3 text-lg font-bold">Applications ({job.applications?.length ?? 0})</h2>
              <ApplicationsPanel jobId={job._id} />
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          {!user && (
            <div className="panel p-5">
              <p className="text-sm">Sign in to apply, save this job and use the AI tools.</p>
              <div className="mt-3 flex gap-2">
                <Link to="/login" state={{ from: `/jobs/${id}` }} className="btn btn-primary btn-sm">Sign in</Link>
                <Link to="/register" className="btn btn-ghost btn-sm">Create account</Link>
              </div>
            </div>
          )}

          {owner && !editing && (
            <div className="panel p-5">
              <h2 className="text-base font-bold">Manage this job</h2>
              <div className="mt-3 flex gap-2">
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={onDelete} disabled={del.isPending}>Delete</button>
              </div>
            </div>
          )}

          {isSeeker && (
            <div className="panel p-5">
              {owned.length > 0 ? (
                <>
                  <h2 className="text-base font-bold">Your fit</h2>
                  <div className="mt-3"><MatchBar required={required} owned={owned} /></div>
                  {missing.length > 0 && (
                    <p className="mt-3 text-sm text-muted">
                      Missing: <span className="font-medium text-ink">{missing.join(", ")}</span>
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted">
                  <Link to="/profile" className="font-semibold text-signal underline">Add your skills</Link> to see how well you fit this role.
                </p>
              )}
            </div>
          )}

          {isSeeker && (
            <div className="panel p-5">
              {applied ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Application sent</p>
                    <p className="text-xs text-muted">The recruiter can now review it.</p>
                  </div>
                  <span className="chip chip-match">Applied</span>
                </div>
              ) : (
                <form onSubmit={onApply} className="space-y-3">
                  <h2 className="text-base font-bold">Apply for this job</h2>
                  <div>
                    <label htmlFor="note" className="label">Cover note <span className="font-normal text-muted">(optional)</span></label>
                    <textarea id="note" rows={5} maxLength={2000} className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why you're a good fit" />
                  </div>
                  <button className="btn btn-primary w-full" disabled={apply.isPending}>{apply.isPending ? "Sending…" : "Send application"}</button>
                </form>
              )}
              <button
                className="btn btn-ghost mt-3 w-full"
                disabled={save.isPending}
                aria-pressed={saved}
                onClick={() => save.mutate({ id: job._id, saved }, {
                  onSuccess: () => toast.success(saved ? "Removed from saved jobs" : "Job saved"),
                  onError: (e) => toast.error(errMsg(e)),
                })}
              >
                {saved ? "Saved. Click to remove" : "Save for later"}
              </button>
            </div>
          )}

          {user && (
            <button className="btn btn-ghost w-full" onClick={() => setChatOpen(true)}>Ask the career coach about this job</button>
          )}
        </aside>
      </div>

      {user && (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <JobSummary jobId={job._id} />
          {isSeeker && <SkillGap jobId={job._id} />}
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { useDeleteJob, useJobs } from "../api/hooks/useJobs";
import { useRecommendations } from "../api/hooks/useAI";
import { useMyApplications } from "../api/hooks/useUser";
import { useCreateCompany, useMyCompanies } from "../api/hooks/useCompany";
import { idOf, isOwner, timeAgo } from "../lib/utils";
import { errMsg } from "../api/axios";
import { toast } from "../components/Toast";
import JobCard from "../components/JobCard";
import JobForm from "../components/JobForm";
import ApplicationsPanel from "../components/ApplicationsPanel";

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  return user.role === "jobseeker" ? <SeekerDashboard user={user} /> : <RecruiterDashboard user={user} />;
}

/* ---------------------------- Jobseeker ---------------------------- */

function SeekerDashboard({ user }) {
  const { data: jobs = [], isLoading } = useJobs();
  const owned = user.skills ?? [];
  const recs = useRecommendations(owned.length > 0);

  // savedJobs arrive populated but without company details, so prefer the matching entry from the jobs list.
  const saved = (user.savedJobs ?? []).map((sj) => jobs.find((j) => j._id === idOf(sj)) ?? (typeof sj === "object" ? sj : null)).filter(Boolean);
  const appsQ = useMyApplications(true);
  const applied = appsQ.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">Hi, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm text-muted">Your matches, saved jobs and applications in one place.</p>
      </div>

      {(owned.length === 0 || !user.resumeUrl) && (
        <div className="panel flex flex-wrap items-center justify-between gap-3 border-signal/40 bg-signal-wash p-5">
          <p className="text-sm">
            {owned.length === 0 ? "Add your skills to unlock AI job matches." : "Upload your resume to get skill-gap reports on any job."}
          </p>
          <Link to="/profile" className="btn btn-primary btn-sm">Complete profile</Link>
        </div>
      )}

      <section aria-labelledby="m-h">
        <h2 id="m-h" className="mb-3 text-xl font-bold">Top matches</h2>
        {owned.length === 0 ? <p className="text-sm text-muted">Matches appear once you add skills.</p>
          : recs.isLoading ? <p className="text-sm text-muted">Finding matches…</p>
          : recs.error ? <p className="text-sm text-amber">Recommendations aren't available right now.</p>
          : recs.data?.length ? <div className="grid gap-3 md:grid-cols-2">{recs.data.map((j) => <JobCard key={j._id} job={j} />)}</div>
          : <p className="text-sm text-muted">No close matches yet.</p>}
      </section>

      <section aria-labelledby="s-h">
        <h2 id="s-h" className="mb-3 text-xl font-bold">Saved jobs ({saved.length})</h2>
        {isLoading ? <p className="text-sm text-muted">Loading…</p>
          : saved.length ? <div className="grid gap-3 md:grid-cols-2">{saved.map((j) => <JobCard key={j._id} job={j} />)}</div>
          : <p className="text-sm text-muted">Nothing saved yet. Use Save on any job to keep it here.</p>}
      </section>

      <section aria-labelledby="a-h">
        <h2 id="a-h" className="mb-3 text-xl font-bold">Your applications ({applied.length})</h2>
        {appsQ.isLoading ? <p className="text-sm text-muted">Loading…</p>
          : applied.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">
              {applied.map((a) => (
                <li key={a._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <Link to={`/jobs/${a.job._id}`} className="font-semibold hover:underline">{a.job.title}</Link>
                    <p className="text-xs text-muted">
                      {a.job.company?.name && <>{a.job.company.name} · </>}Applied {timeAgo(a.appliedAt)}
                    </p>
                  </div>
                  <span className={`chip ${a.status === "reviewed" ? "chip-match" : "chip-amber"}`}>{a.status}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">You haven't applied to any jobs yet.</p>}
      </section>
    </div>
  );
}

/* ---------------------------- Recruiter ---------------------------- */

function CompanyForm() {
  const create = useCreateCompany();
  const [f, setF] = useState({ name: "", about: "" });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return toast.error("Enter your company name.");
    create.mutate({ name: f.name.trim(), about: f.about.trim() }, {
      onSuccess: () => toast.success("Company created"),
      onError: (err) => toast.error(errMsg(err)),
    });
  };

  return (
    <form onSubmit={submit} className="panel space-y-4 p-6">
      <div>
        <h2 className="text-lg font-bold">Set up your company</h2>
        <p className="text-sm text-muted">Jobs are posted under a company. Candidates see this on every posting.</p>
      </div>
      <div>
        <label className="label" htmlFor="c-name">Company name</label>
        <input id="c-name" className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="c-about">About the company</label>
        <textarea id="c-about" rows={4} className="input" value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} />
      </div>
      <button className="btn btn-primary" disabled={create.isPending}>{create.isPending ? "Creating…" : "Create company"}</button>
    </form>
  );
}

function RecruiterDashboard({ user }) {
  const { data: jobs = [], isLoading, error } = useJobs();
  const del = useDeleteJob();
  const { companies, isLoading: companiesLoading } = useMyCompanies(user);
  const [editing, setEditing] = useState(null); // null | "new" | job
  const [open, setOpen] = useState(null);

  const mine = jobs.filter((j) => isOwner(j, user));
  const hasCompany = companies.length > 0;
  const totalApps = mine.reduce((n, j) => n + (j.applications?.length ?? 0), 0);
  const pending = mine.reduce((n, j) => n + (j.applications ?? []).filter((a) => a.status !== "reviewed").length, 0);

  const onDelete = (job) => {
    if (!window.confirm(`Delete "${job.title}"? Its applications will be removed too.`)) return;
    del.mutate(job._id, {
      onSuccess: () => toast.success("Job deleted"),
      onError: (e) => toast.error(errMsg(e)),
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Your postings</h1>
          <p className="mt-1 text-sm text-muted">
            {mine.length} {mine.length === 1 ? "job" : "jobs"} · {totalApps} applications · {pending} waiting for review
          </p>
        </div>
        {editing === null && hasCompany && <button className="btn btn-primary" onClick={() => setEditing("new")}>Post a job</button>}
      </div>

      {!hasCompany && !companiesLoading && editing === null && <CompanyForm />}

      {editing !== null && (
        <JobForm job={editing === "new" ? null : editing} companies={companies} onDone={() => setEditing(null)} onCancel={() => setEditing(null)} />
      )}

      {error ? (
        <p className="panel p-6 text-sm text-danger">{error.userMessage ?? error.message}</p>
      ) : isLoading ? (
        <div className="panel h-32 animate-pulse" />
      ) : mine.length === 0 ? (
        hasCompany && editing === null && (
          <div className="panel p-8 text-center">
            <p className="font-semibold">No postings yet</p>
            <p className="mt-1 text-sm text-muted">Post your first job. It's embedded automatically so matching candidates see it first.</p>
            <button className="btn btn-primary mt-4" onClick={() => setEditing("new")}>Post a job</button>
          </div>
        )
      ) : (
        <ul className="space-y-3">
          {mine.map((j) => {
            const count = j.applications?.length ?? 0;
            const waiting = (j.applications ?? []).filter((a) => a.status !== "reviewed").length;
            const expanded = open === j._id;
            return (
              <li key={j._id} className="panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/jobs/${j._id}`} className="text-lg font-bold hover:underline">{j.title}</Link>
                    <p className="mt-0.5 text-sm text-muted">
                      {j.createdAt && <>Posted {timeAgo(j.createdAt)} · </>}{count} applications
                      {waiting > 0 && <span className="chip chip-amber ml-2">{waiting} to review</span>}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">{(j.skillsRequired ?? []).map((s) => <span key={s} className="chip">{s}</span>)}</div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost btn-sm" onClick={() => setOpen(expanded ? null : j._id)} aria-expanded={expanded}>
                      {expanded ? "Hide applications" : "View applications"}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(j); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(j)} disabled={del.isPending}>Delete</button>
                  </div>
                </div>
                {expanded && <div className="mt-4"><ApplicationsPanel jobId={j._id} /></div>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

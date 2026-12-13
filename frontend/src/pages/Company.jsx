import { Link, useParams } from "react-router";
import { useCompany } from "../api/hooks/useCompany";
import { useJobs } from "../api/hooks/useJobs";
import { idOf } from "../lib/utils";
import JobCard from "../components/JobCard";

export default function Company() {
  const { id } = useParams();
  const { data: c, isLoading, error } = useCompany(id);
  const { data: jobs = [] } = useJobs();
  const openRoles = jobs.filter((j) => idOf(j.company) === id);

  if (isLoading) return <div className="mx-auto max-w-3xl px-4 py-10"><div className="panel h-40 animate-pulse" /></div>;
  if (error || !c) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Company not found</h1>
      <Link to="/" className="btn btn-primary mt-6">Back to jobs</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/" className="text-sm text-muted hover:text-ink">‹ All jobs</Link>
      <article className="panel mt-4 p-8">
        <h1 className="text-3xl font-bold">{c.name}</h1>
        {c.recruiter?.name && <p className="mt-1 text-sm text-muted">Hiring contact: {c.recruiter.name}</p>}
        {c.about && <p className="mt-5 max-w-[70ch] whitespace-pre-wrap leading-relaxed">{c.about}</p>}
      </article>
      <h2 className="mb-3 mt-8 text-xl font-bold">Open roles ({openRoles.length})</h2>
      <div className="space-y-3">
        {openRoles.length === 0 ? <p className="text-sm text-muted">No open roles right now.</p> : openRoles.map((j) => <JobCard key={j._id} job={j} />)}
      </div>
    </div>
  );
}

import { useMemo } from "react";
import { Link } from "react-router";
import { useJobs } from "../api/hooks/useJobs";
import { useRecommendations } from "../api/hooks/useAI";
import { useAuthStore } from "../store/useAuthStore";
import { useFilterStore } from "../store/useFilterStore";
import { coverage, hasSkill } from "../lib/utils";
import JobCard from "../components/JobCard";

export default function Jobs() {
  const user = useAuthStore((s) => s.user);
  const { search, setSearch, skills, toggleSkill, onlyMatching, setOnlyMatching, sort, setSort, resetFilters } = useFilterStore();
  const isSeeker = user?.role === "jobseeker";
  const owned = user?.skills ?? [];

  const { data: jobs = [], isLoading, error, refetch } = useJobs();
  const recs = useRecommendations(isSeeker && owned.length > 0);

  const facets = useMemo(() => {
    const counts = new Map();
    jobs.forEach((j) => (j.skillsRequired ?? []).forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
  }, [jobs]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = jobs.filter((j) => {
      if (q) {
        const hay = [j.title, j.description, j.company?.name, ...(j.skillsRequired ?? [])].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (skills.length && !skills.every((s) => (j.skillsRequired ?? []).includes(s))) return false;
      if (onlyMatching && isSeeker && !(j.skillsRequired ?? []).some((s) => hasSkill(owned, s))) return false;
      return true;
    });
    if (sort === "match" && isSeeker && owned.length) {
      list = [...list].sort((a, b) => coverage(b.skillsRequired, owned).ratio - coverage(a.skillsRequired, owned).ratio);
    } else {
      list = [...list].sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));
    }
    return list;
  }, [jobs, search, skills, onlyMatching, sort, isSeeker, owned]);

  const filtersActive = search || skills.length || onlyMatching;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Open roles</h1>
          <p className="mt-1 text-sm text-muted">
            {isLoading ? "Loading jobs…" : `${visible.length} of ${jobs.length} jobs`}
          </p>
        </div>
        <div className="w-full sm:w-96">
          <label htmlFor="q" className="sr-only">Search jobs</label>
          <input id="q" type="search" className="input py-2.5" placeholder="Search by title, company or skill" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {isSeeker && (
        <section className="mt-8" aria-labelledby="rec-h">
          <h2 id="rec-h" className="text-lg font-bold">Matched to your profile</h2>
          {owned.length === 0 ? (
            <div className="panel mt-3 flex flex-wrap items-center justify-between gap-3 p-5">
              <p className="text-sm text-muted">Add your skills and we'll find the five closest roles using AI vector search.</p>
              <Link to="/profile" className="btn btn-primary btn-sm">Add skills</Link>
            </div>
          ) : recs.isLoading ? (
            <p className="mt-3 text-sm text-muted">Finding your closest matches…</p>
          ) : recs.error ? (
            <p className="mt-3 rounded-lg bg-amber-wash p-3 text-sm text-amber">Recommendations aren't available right now. Browse all roles below.</p>
          ) : recs.data?.length ? (
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {recs.data.map((j) => <JobCard key={j._id} job={j} />)}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">No close matches yet. New jobs appear here as they are posted.</p>
          )}
        </section>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside aria-label="Filters" className="lg:sticky lg:top-20 lg:self-start">
          <div className="panel space-y-5 p-4">
            {isSeeker && owned.length > 0 && (
              <label className="flex cursor-pointer items-start gap-2 text-sm">
                <input type="checkbox" className="mt-0.5 accent-signal" checked={onlyMatching} onChange={(e) => setOnlyMatching(e.target.checked)} />
                <span>Only jobs that use at least one of my skills</span>
              </label>
            )}
            {isSeeker && owned.length > 0 && (
              <div>
                <label htmlFor="sort" className="label">Sort by</label>
                <select id="sort" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="match">Best skill match</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            )}
            <div>
              <p className="label">Skills</p>
              {facets.length === 0 ? <p className="text-xs text-muted">Skills appear once jobs load.</p> : (
                <div className="flex flex-wrap gap-1.5">
                  {facets.map(([s, n]) => {
                    const on = skills.includes(s);
                    return (
                      <button key={s} onClick={() => toggleSkill(s)} aria-pressed={on}
                        className={`chip cursor-pointer transition-colors ${on ? "!border-signal !bg-signal !text-white" : "hover:border-ink"}`}>
                        {s} <span className="opacity-60">{n}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {filtersActive && <button className="btn btn-ghost btn-sm w-full" onClick={resetFilters}>Clear filters</button>}
          </div>
        </aside>

        <section aria-label="Job list" className="space-y-3">
          {error ? (
            <div className="panel p-6 text-center">
              <p className="font-semibold">Couldn't load jobs</p>
              <p className="mt-1 text-sm text-muted">{error.userMessage ?? error.message}</p>
              <button className="btn btn-primary btn-sm mt-4" onClick={() => refetch()}>Try again</button>
            </div>
          ) : isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <div key={i} className="panel h-36 animate-pulse bg-white/60" />)
          ) : visible.length === 0 ? (
            <div className="panel p-8 text-center">
              <p className="font-semibold">{jobs.length ? "No jobs match these filters" : "No jobs posted yet"}</p>
              <p className="mt-1 text-sm text-muted">{jobs.length ? "Try removing a skill or clearing your search." : "Check back soon, or post one if you're a recruiter."}</p>
              {filtersActive && <button className="btn btn-ghost btn-sm mt-4" onClick={resetFilters}>Clear filters</button>}
            </div>
          ) : (
            visible.map((j) => <JobCard key={j._id} job={j} />)
          )}
        </section>
      </div>
    </div>
  );
}

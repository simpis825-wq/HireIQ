import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useUpdateProfile } from "../api/hooks/useUser";
import { errMsg } from "../api/axios";
import { parseSkills } from "../lib/utils";
import { toast } from "../components/Toast";
import ResumeUpload from "../components/ResumeUpload";

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const update = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? "");
  const [skills, setSkills] = useState(user?.skills ?? []);
  const [draft, setDraft] = useState("");

  useEffect(() => { setName(user?.name ?? ""); setSkills(user?.skills ?? []); }, [user]);

  const isSeeker = user.role === "jobseeker";

  // Backend only allows jobseekers to edit their profile (PUT /users/profile).
  if (!isSeeker) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-bold">Your profile</h1>
        <dl className="panel mt-6 grid gap-4 p-6 sm:grid-cols-3">
          <div><dt className="text-sm text-muted">Name</dt><dd className="font-semibold">{user.name}</dd></div>
          <div><dt className="text-sm text-muted">Email</dt><dd className="font-semibold">{user.email}</dd></div>
          <div><dt className="text-sm text-muted">Role</dt><dd className="font-semibold">{user.role}</dd></div>
        </dl>
      </div>
    );
  }

  const addSkills = (raw) => {
    const next = parseSkills(raw).filter((s) => !skills.some((x) => x.toLowerCase() === s.toLowerCase()));
    if (next.length) setSkills([...skills, ...next]);
    setDraft("");
  };

  const dirty = name !== user.name || JSON.stringify(skills) !== JSON.stringify(user.skills ?? []);

  const submit = (e) => {
    e.preventDefault();
    const pending = parseSkills(draft).filter((s) => !skills.some((x) => x.toLowerCase() === s.toLowerCase()));
    update.mutate({ name: name.trim(), skills: [...skills, ...pending] }, {
      onSuccess: () => { setDraft(""); toast.success("Profile saved. Job matches updated"); },
      onError: (err) => toast.error(errMsg(err)),
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">Your profile</h1>
      <p className="mt-1 text-sm text-muted">{user.email}</p>

      <form onSubmit={submit} className="panel mt-6 space-y-5 p-6">
        <div>
          <label className="label" htmlFor="pname">Name</label>
          <input id="pname" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div>
          <label className="label" htmlFor="pskill">Skills</label>
          <div className="flex gap-2">
            <input id="pskill" className="input" value={draft} placeholder="Type a skill and press Enter"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSkills(draft); } }} />
            <button type="button" className="btn btn-ghost" onClick={() => addSkills(draft)}>Add</button>
          </div>
          <div className="mt-3 flex min-h-8 flex-wrap gap-1.5">
            {skills.length === 0 && <p className="text-sm text-muted">No skills yet. Your skills drive job recommendations.</p>}
            {skills.map((s) => (
              <span key={s} className="chip chip-signal">
                {s}
                <button type="button" className="ml-1 hover:text-danger" aria-label={`Remove ${s}`} onClick={() => setSkills(skills.filter((x) => x !== s))}>×</button>
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Saving regenerates your AI profile embedding, which can take a few seconds.</p>
        </div>

        <button className="btn btn-primary" disabled={update.isPending || (!dirty && !draft.trim())}>
          {update.isPending ? "Saving…" : "Save profile"}
        </button>
      </form>

      <section className="panel mt-6 p-6">
        <h2 className="text-lg font-bold">Resume</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Used for the skill-gap report on any job. Only PDFs are supported.</p>
        <ResumeUpload />
      </section>
    </div>
  );
}

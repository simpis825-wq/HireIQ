import { useState } from "react";
import { useSaveJob } from "../api/hooks/useJobs";
import { errMsg } from "../api/axios";
import { idOf, parseSkills } from "../lib/utils";
import { toast } from "./Toast";

export default function JobForm({ job, companies = [], onDone, onCancel }) {
  const save = useSaveJob();
  const [title, setTitle] = useState(job?.title ?? "");
  const [description, setDescription] = useState(job?.description ?? "");
  const [skills, setSkills] = useState((job?.skillsRequired ?? []).join(", "));
  const [company, setCompany] = useState(idOf(job?.company) ?? companies[0]?._id ?? "");
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (title.trim().length < 3) errs.title = "Enter a job title.";
    if (description.trim().length < 30) errs.description = "Describe the role in at least 30 characters.";
    const list = parseSkills(skills);
    if (!list.length) errs.skills = "Add at least one required skill, separated by commas.";
    if (!company) errs.company = "Choose a company. Create one first if the list is empty.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    save.mutate(
      { id: job?._id, values: { title: title.trim(), description: description.trim(), skillsRequired: list, company } },
      {
        onSuccess: () => { toast.success(job ? "Job updated" : "Job posted"); onDone?.(); },
        onError: (err) => toast.error(errMsg(err)),
      }
    );
  };

  const skillList = parseSkills(skills);

  return (
    <form onSubmit={submit} className="panel space-y-4 p-5" noValidate>
      <h2 className="text-lg font-bold">{job ? "Edit job" : "Post a job"}</h2>
      {companies.length > 1 && (
        <div>
          <label className="label" htmlFor="jf-company">Company</label>
          <select id="jf-company" className="input" value={company} onChange={(e) => setCompany(e.target.value)}>
            {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          {errors.company && <p className="mt-1 text-xs text-danger">{errors.company}</p>}
        </div>
      )}
      {companies.length === 1 && <p className="text-sm text-muted">Posting as <span className="font-semibold text-ink">{companies[0].name}</span></p>}
      <div>
        <label className="label" htmlFor="jf-title">Job title</label>
        <input id="jf-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Senior backend engineer" />
        {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
      </div>
      <div>
        <label className="label" htmlFor="jf-desc">Description</label>
        <textarea id="jf-desc" rows={7} className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What the person will do, the team, and what you expect." />
        {errors.description && <p className="mt-1 text-xs text-danger">{errors.description}</p>}
      </div>
      <div>
        <label className="label" htmlFor="jf-skills">Required skills</label>
        <input id="jf-skills" className="input" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Node.js, MongoDB, REST APIs" />
        {skillList.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{skillList.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
        {errors.skills && <p className="mt-1 text-xs text-danger">{errors.skills}</p>}
        <p className="mt-1 text-xs text-muted">Saving generates the AI embedding, which can take a few seconds.</p>
      </div>
      {errors.company && companies.length <= 1 && <p className="text-xs text-danger">{errors.company}</p>}
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={save.isPending}>{save.isPending ? "Saving…" : job ? "Save changes" : "Post job"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

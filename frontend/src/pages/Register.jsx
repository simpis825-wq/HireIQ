import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { errMsg } from "../api/axios";
import { toast } from "../components/Toast";

const ROLES = [
  { value: "jobseeker", title: "I'm looking for work", hint: "Get matched jobs, resume analysis and a career coach." },
  { value: "recruiter", title: "I'm hiring", hint: "Post jobs and review applications." },
];

export default function Register() {
  const { user, register } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "jobseeker" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Use a password with at least 6 characters.");
    setBusy(true);
    try {
      const u = await register(form);
      toast.success("Account created");
      navigate(u?.role === "jobseeker" ? "/profile" : "/dashboard", { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <form onSubmit={submit} className="panel mt-6 space-y-4 p-6">
        <fieldset>
          <legend className="label">What brings you here?</legend>
          <div className="grid gap-2">
            {ROLES.map((r) => (
              <label key={r.value} className={`cursor-pointer rounded-lg border p-3 transition-colors ${form.role === r.value ? "border-signal bg-signal-wash" : "border-line hover:border-ink"}`}>
                <input type="radio" name="role" className="sr-only" checked={form.role === r.value} onChange={() => setForm({ ...form, role: r.value })} />
                <span className="block text-sm font-semibold">{r.title}</span>
                <span className="block text-xs text-muted">{r.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" required autoComplete="name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="new-password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p role="alert" className="rounded-lg bg-danger/5 p-3 text-sm text-danger">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-4 text-sm text-muted">
        Already registered? <Link to="/login" className="font-semibold text-signal underline">Sign in</Link>
      </p>
    </div>
  );
}

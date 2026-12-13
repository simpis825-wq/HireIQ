import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { errMsg } from "../api/axios";
import { toast } from "../components/Toast";

export default function Login() {
  const { user, login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(form);
      if (!u) throw new Error("Signed in, but your profile couldn't be loaded. Check that cookies are allowed for the API.");
      toast.success(`Welcome back, ${u.name}`);
      navigate(location.state?.from ?? "/", { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Pick up your saved jobs, matches and applications.</p>
      <form onSubmit={submit} className="panel mt-6 space-y-4 p-6">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p role="alert" className="rounded-lg bg-danger/5 p-3 text-sm text-danger">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="mt-4 text-sm text-muted">
        New to HireIQ? <Link to="/register" className="font-semibold text-signal underline">Create an account</Link>
      </p>
    </div>
  );
}

import { Link, NavLink, useNavigate } from "react-router";
import { useAuthStore } from "../store/useAuthStore";
import { toast } from "./Toast";

const linkCls = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? "bg-ink text-white" : "text-muted hover:text-ink"
  }`;

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
          <span className="grid size-7 place-items-center rounded-md bg-signal text-sm text-white">iQ</span>
          HireIQ
        </Link>
        <nav className="flex items-center gap-1" aria-label="Main">
          <NavLink to="/" end className={linkCls}>Jobs</NavLink>
          {user && <NavLink to="/dashboard" className={linkCls}>{user.role === "jobseeker" ? "My jobs" : "Postings"}</NavLink>}
          {user && <NavLink to="/profile" className={linkCls}>Profile</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-muted sm:inline">
                {user.name} <span className="chip ml-1">{user.role}</span>
              </span>
              <button className="btn btn-ghost btn-sm" onClick={onLogout}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

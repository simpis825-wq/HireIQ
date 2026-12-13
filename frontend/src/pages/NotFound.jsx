import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">That address doesn't lead anywhere.</p>
      <Link to="/" className="btn btn-primary mt-6">Browse jobs</Link>
    </div>
  );
}

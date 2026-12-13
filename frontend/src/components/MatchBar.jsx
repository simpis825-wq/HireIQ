import { coverage } from "../lib/utils";
import { hasSkill } from "../lib/utils";

/** One segment per required skill; filled when the jobseeker has it. */
export default function MatchBar({ required = [], owned = [], showLabel = true }) {
  if (!required.length) return null;
  const { matched } = coverage(required, owned);
  return (
    <div>
      <div
        className="flex gap-1"
        role="img"
        aria-label={`You have ${matched.length} of ${required.length} required skills`}
      >
        {required.map((s, i) => (
          <span
            key={s + i}
            title={s}
            className={`h-1.5 flex-1 rounded-full ${hasSkill(owned, s) ? "bg-match" : "bg-line"}`}
          />
        ))}
      </div>
      {showLabel && (
        <p className="mt-1.5 text-xs text-muted">
          You have <b className="text-ink">{matched.length}</b> of {required.length} skills
        </p>
      )}
    </div>
  );
}

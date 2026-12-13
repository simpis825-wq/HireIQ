export const idOf = (x) => (x && typeof x === "object" ? x._id ?? x.id : x);

export function normalizeList(data, ...keys) {
  if (Array.isArray(data)) return data;
  for (const k of [...keys, "data", "results", "items"]) {
    if (Array.isArray(data?.[k])) return data[k];
  }
  return [];
}

const norm = (s) => String(s ?? "").trim().toLowerCase();

export function hasSkill(owned = [], skill) {
  const s = norm(skill);
  return owned.some((o) => {
    const k = norm(o);
    if (!k || !s) return false;
    if (k === s) return true;
    const [short, long] = k.length < s.length ? [k, s] : [s, k];
    return short.length >= 3 && long.includes(short);
  });
}

export function coverage(required = [], owned = []) {
  const matched = required.filter((r) => hasSkill(owned, r));
  const missing = required.filter((r) => !hasSkill(owned, r));
  return { matched, missing, ratio: required.length ? matched.length / required.length : 0 };
}

export function timeAgo(date) {
  if (!date) return "";
  const diff = (new Date(date).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units = [
    ["year", 31536000], ["month", 2592000], ["week", 604800],
    ["day", 86400], ["hour", 3600], ["minute", 60],
  ];
  for (const [u, s] of units) {
    if (Math.abs(diff) >= s) return rtf.format(Math.round(diff / s), u);
  }
  return "just now";
}

export const parseSkills = (str) =>
  [...new Set(String(str).split(",").map((s) => s.trim()).filter(Boolean))];

/** Backend rule: admin, or the recruiter who owns the job's company. */
export const isOwner = (job, user) => {
  if (!user || !job) return false;
  if (user.role === "admin") return true;
  return !!user._id && idOf(job.company?.recruiter) === user._id;
};

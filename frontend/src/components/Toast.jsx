import { create } from "zustand";

export const useToastStore = create((set, get) => ({
  toasts: [],
  push(type, message) {
    const id = crypto.randomUUID();
    set({ toasts: [...get().toasts, { id, type, message }] });
    setTimeout(() => get().dismiss(id), 4500);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

export const toast = {
  success: (m) => useToastStore.getState().push("success", m),
  error: (m) => useToastStore.getState().push("error", m),
};

export default function Toast() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="pointer-events-none fixed left-1/2 top-4 z-[60] flex -translate-x-1/2 flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-lg ${
            t.type === "error" ? "border-danger/30 bg-white text-danger" : "border-match/30 bg-white text-match"
          }`}
        >
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="text-muted hover:text-ink" aria-label="Dismiss">×</button>
        </div>
      ))}
    </div>
  );
}

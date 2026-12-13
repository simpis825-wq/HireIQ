import { useRef, useState } from "react";
import { useUploadResume } from "../api/hooks/useUser";
import { useAuthStore } from "../store/useAuthStore";
import { errMsg } from "../api/axios";
import { toast } from "./Toast";

export default function ResumeUpload({ compact = false }) {
  const user = useAuthStore((s) => s.user);
  const upload = useUploadResume();
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const send = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") return toast.error("Resume must be a PDF file.");
    if (file.size > 5 * 1024 * 1024) return toast.error("Resume must be under 5 MB.");
    upload.mutate(file, {
      onSuccess: () => toast.success("Resume uploaded"),
      onError: (e) => toast.error(errMsg(e)),
    });
  };

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); send(e.dataTransfer.files?.[0]); }}
        className={`rounded-lg border border-dashed p-4 text-center text-sm transition-colors ${
          drag ? "border-signal bg-signal-wash" : "border-line bg-paper"
        }`}
      >
        <p className="text-muted">
          {upload.isPending ? "Uploading…" : compact ? "Drop your PDF resume here" : "Drag your PDF resume here, or choose a file. Max 5 MB."}
        </p>
        <button type="button" className="btn btn-ghost btn-sm mt-2" disabled={upload.isPending} onClick={() => inputRef.current?.click()}>
          {user?.resumeUrl ? "Replace resume" : "Choose PDF"}
        </button>
        <input ref={inputRef} type="file" accept="application/pdf" hidden onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {user?.resumeUrl && (
        <p className="mt-2 text-sm">
          <span className="chip chip-match mr-2">On file</span>
          <a href={user.resumeUrl} target="_blank" rel="noreferrer" className="text-signal underline">View current resume</a>
        </p>
      )}
    </div>
  );
}

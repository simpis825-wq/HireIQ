import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../axios";
import { normalizeList } from "../../lib/utils";
import { useAuthStore } from "../../store/useAuthStore";

/** PUT /users/profile (jobseeker only, multipart: name, skills as a JSON string). */
export function useUpdateProfile() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  return useMutation({
    mutationFn: ({ name, skills }) => {
      const fd = new FormData();
      if (name) fd.append("name", name);
      fd.append("skills", JSON.stringify(skills ?? []));
      return api.put("/users/profile", fd).then((r) => r.data);
    },
    onSuccess: () => fetchMe(),
  });
}

/** POST /users/resume, field name "resume". */
export function useUploadResume() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  return useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append("resume", file);
      return api.post("/users/resume", fd).then((r) => r.data);
    },
    onSuccess: () => fetchMe(),
  });
}

/** GET /users/applications -> [{ _id, job: { _id, title, company }, status, appliedAt }] */
export const useMyApplications = (enabled) =>
  useQuery({
    queryKey: ["my-applications"],
    enabled,
    queryFn: async () => normalizeList((await api.get("/users/applications")).data),
  });

/** GET /users/:id (public) — used to show an applicant's skills and resume. */
export const usePublicUser = (id) =>
  useQuery({
    queryKey: ["user", id],
    enabled: !!id,
    queryFn: async () => (await api.get(`/users/${id}`)).data.data,
  });

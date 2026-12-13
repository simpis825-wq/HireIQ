import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../axios";
import { normalizeList } from "../../lib/utils";
import { useAuthStore } from "../../store/useAuthStore";

export const useJobs = (params = {}) =>
  useQuery({
    queryKey: ["jobs", params],
    queryFn: async () => normalizeList((await api.get("/jobs", { params })).data, "jobs"),
  });

export const useJob = (id) =>
  useQuery({
    queryKey: ["job", id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await api.get(`/jobs/${id}`);
      return data.job ?? data.data ?? data;
    },
  });

export function useApply(id) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (coverNote) => api.post(`/jobs/${id}/apply`, { coverNote }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-applications"] });
      qc.invalidateQueries({ queryKey: ["job", id] });
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

/** Backend: POST /users/saved/:jobId to save, DELETE to unsave. */
export function useToggleSave() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  return useMutation({
    mutationFn: ({ id, saved }) =>
      (saved ? api.delete(`/users/saved/${id}`) : api.post(`/users/saved/${id}`)).then((r) => r.data),
    onSuccess: () => fetchMe(),
  });
}

export function useSaveJob() {
  const qc = useQueryClient();
  const fetchMe = useAuthStore((s) => s.fetchMe);
  return useMutation({
    mutationFn: ({ id, values }) =>
      (id ? api.put(`/jobs/${id}`, values) : api.post("/jobs", values)).then((r) => r.data),
    onSuccess: async () => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["job"] });
      await fetchMe();
    },
  });
}

export function useDeleteJob() {
  const qc = useQueryClient();
  const fetchMe = useAuthStore((s) => s.fetchMe);
  return useMutation({
    mutationFn: (id) => api.delete(`/jobs/${id}`).then((r) => r.data),
    onSuccess: async () => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      await fetchMe();
    },
  });
}

export function useUpdateApplication(jobId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, status }) =>
      api.patch(`/jobs/${jobId}/applications/${applicationId}`, { status }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["job", jobId] });
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

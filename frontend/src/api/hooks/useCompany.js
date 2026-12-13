import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../axios";
import { idOf, normalizeList } from "../../lib/utils";

export const useCompany = (id) =>
  useQuery({
    queryKey: ["company", id],
    enabled: !!id,
    queryFn: async () => (await api.get(`/company/${id}`)).data.data,
  });

/** Companies the current recruiter owns (admins get all). Backend has no "mine" route, so filter GET /company. */
export function useMyCompanies(user) {
  const q = useQuery({
    queryKey: ["companies"],
    enabled: !!user && user.role !== "jobseeker",
    queryFn: async () => normalizeList((await api.get("/company")).data),
  });
  const all = q.data ?? [];
  const companies = user?.role === "admin" ? all : all.filter((c) => idOf(c.recruiter) === user?._id);
  return { companies, isLoading: q.isLoading };
}

export function useCreateCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values) => api.post("/company", values).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["companies"] }),
  });
}

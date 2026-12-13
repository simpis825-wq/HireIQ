import { useQuery } from "@tanstack/react-query";
import api from "../axios";
import { normalizeList } from "../../lib/utils";

export const useRecommendations = (enabled) =>
  useQuery({
    queryKey: ["recommendations"],
    enabled,
    staleTime: 60_000,
    retry: 0,
    queryFn: async () => normalizeList((await api.get("/ai/recommendations")).data, "recommendations", "jobs"),
  });

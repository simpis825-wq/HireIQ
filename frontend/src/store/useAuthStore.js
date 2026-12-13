import { create } from "zustand";
import api from "../api/axios";
import { queryClient } from "../api/queryClient";

export const useAuthStore = create((set, get) => ({
  user: null,
  status: "loading", // loading | ready

  /** GET /users/profile returns the full user (_id, skills, resumeUrl, populated savedJobs / postedJobs). */
  async fetchMe() {
    try {
      const { data } = await api.get("/users/profile");
      set({ user: data.data, status: "ready" });
    } catch {
      set({ user: null, status: "ready" });
    }
    return get().user;
  },

  async login(credentials) {
    await api.post("/auth/login", credentials);
    queryClient.clear();
    return get().fetchMe();
  },

  // /auth/register already sets the cookie, so no second login call is needed.
  async register(payload) {
    await api.post("/auth/register", payload);
    queryClient.clear();
    return get().fetchMe();
  },

  async logout() {
    try { await api.post("/auth/logout"); } catch { /* cookie may already be gone */ }
    queryClient.clear();
    set({ user: null });
  },
}));

if (typeof window !== "undefined") {
  window.addEventListener("hireiq:unauthorized", () => {
    if (useAuthStore.getState().user) useAuthStore.setState({ user: null });
  });
}

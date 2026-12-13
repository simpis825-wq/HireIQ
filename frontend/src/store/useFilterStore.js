import { create } from "zustand";

export const useFilterStore = create((set) => ({
  search: "",
  skills: [],
  onlyMatching: false,
  sort: "match", // match | newest

  chatOpen: false,
  chatJobId: null,

  setSearch: (search) => set({ search }),
  toggleSkill: (s) =>
    set((st) => ({ skills: st.skills.includes(s) ? st.skills.filter((x) => x !== s) : [...st.skills, s] })),
  setOnlyMatching: (onlyMatching) => set({ onlyMatching }),
  setSort: (sort) => set({ sort }),
  resetFilters: () => set({ search: "", skills: [], onlyMatching: false }),

  setChatOpen: (chatOpen) => set({ chatOpen }),
  setChatJob: (chatJobId) => set({ chatJobId }),
}));

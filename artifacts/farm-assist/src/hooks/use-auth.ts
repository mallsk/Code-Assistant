import { create } from "zustand";

interface AuthState {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("farmassist_token"),
  setToken: (token) => {
    if (token) {
      localStorage.setItem("farmassist_token", token);
    } else {
      localStorage.removeItem("farmassist_token");
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem("farmassist_token");
    set({ token: null });
  },
}));

export function useAuth() {
  return useAuthStore();
}

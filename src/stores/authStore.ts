import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, UserRole } from "@/types";
import { api } from "@/services/api";

interface AuthState {
  currentUser: User | null;
  activeRole: UserRole | null;
  isHydrated: boolean;
  sessionExpiredMessage: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    role?: "customer" | "seller";
  }) => Promise<User>;
  logout: () => Promise<void>;
  hydrateSession: () => Promise<void>;
  setUser: (user: User | null) => void;
  expireSession: () => void;
  clearSessionNotice: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      activeRole: null,
      isHydrated: false,
      sessionExpiredMessage: null,

      login: async (email, password) => {
        const res = await api.login(email, password);
        set({
          currentUser: res.user,
          activeRole: res.user.role,
          sessionExpiredMessage: null,
        });
        return res.user;
      },

      register: async (payload) => {
        const res = await api.register(payload);
        set({
          currentUser: res.user,
          activeRole: res.user.role,
          sessionExpiredMessage: null,
        });
        return res.user;
      },

      logout: async () => {
        await api.logout();
        set({
          currentUser: null,
          activeRole: null,
          sessionExpiredMessage: null,
        });
      },

      hydrateSession: async () => {
        const user = await api.getMe();
        if (user) {
          set({
            currentUser: user,
            activeRole: user.role,
            isHydrated: true,
          });
        } else {
          set({
            currentUser: null,
            activeRole: null,
            isHydrated: true,
          });
        }
      },

      setUser: (user) =>
        set({
          currentUser: user,
          activeRole: user ? user.role : null,
        }),

      expireSession: () =>
        set({
          currentUser: null,
          activeRole: null,
          sessionExpiredMessage: "Your session has expired. Please sign in to continue.",
        }),

      clearSessionNotice: () => set({ sessionExpiredMessage: null }),
    }),
    {
      name: "furniview_auth_session",
      partialize: (state) => ({
        currentUser: state.currentUser,
        activeRole: state.activeRole,
      }),
    }
  )
);

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, UserRole } from "@/types";
import { INITIAL_USERS } from "@/services/mockData";

interface AuthState {
  currentUser: User;
  activeRole: UserRole;
  switchUserRole: (role: UserRole) => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: INITIAL_USERS[0], // Default: Customer Eleanor Vance
      activeRole: "customer",
      switchUserRole: (role) => {
        const matchingUser = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[0];
        set({
          activeRole: role,
          currentUser: matchingUser,
        });
      },
      setUser: (user) => set({ currentUser: user, activeRole: user.role }),
    }),
    {
      name: "furniview_auth_session",
    }
  )
);

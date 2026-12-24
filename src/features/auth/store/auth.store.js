import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: {
        name: null,
        email: null,
        restaurant_id: null,
      },

      setAuth: (token, user) => {
        set({
          token,
          user: {
            name: user.name,
            email: user.email,
            restaurant_id: user.restaurant_id ?? null,
          },
        });
      },

      logout: () => {
        set({
          token: null,
          user: {
            name: null,
            email: null,
            restaurant_id: null,
          },
        });
      },
    }),
    {
      name: "auth-storage",
    },
  ),
);

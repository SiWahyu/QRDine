import { create } from "zustand";

export const useRestaurantStatusStore = create((set) => ({
  isInactive: false,

  setInactive: (isInactive) => set({ isInactive }),
}));

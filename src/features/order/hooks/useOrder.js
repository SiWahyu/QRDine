import { useOrderStore } from "../store/orderStore";
import { getTableToken } from "@/lib/table-token";

export const useOrder = () => {
  const order = useOrderStore((state) => state.order);
  const token = getTableToken();

  if (!order || !order.token || order.token !== token) {
    return null;
  }

  return order;
};

export const useSetOrder = () => useOrderStore((state) => state.setOrder);

export const useClearOrder = () => useOrderStore((state) => state.clearOrder);

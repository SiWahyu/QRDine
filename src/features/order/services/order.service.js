import { customerApi } from "@/lib/axios";

export const createOrder = async (payload) => {
  const { data } = await customerApi.post("/orders", payload);

  return data;
};
export const getOrderByNumber = async (orderNumber) => {
  const { data } = await customerApi.get(`/orders/${orderNumber}`);

  return data;
};

export const cancelOrder = async (orderNumber) => {
  const { data } = await customerApi.patch(`/orders/${orderNumber}/cancel`);

  return data;
};

import { customerApi } from "@/lib/axios";

export const createPayment = async (orderNumber) => {
  const { data } = await customerApi.post(`/payments/${orderNumber}/payment`);

  return data;
};

import { customerApi } from "../../../lib/axios";

export const getRestaurant = async () => {
  const response = await customerApi.get("/restaurant");

  return response.data.data;
};

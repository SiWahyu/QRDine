import { customerApi } from "../../../lib/axios";

export const getMenus = async () => {
  const response = await customerApi.get("/menus");

  return response.data.data;
};

import { customerApi } from "../../../lib/axios";

export const getCategories = async () => {
  const { data } = await customerApi.get("/categories");

  return data.data.map((category) => ({
    ...category,
    id: Number(category.id),
  }));
};

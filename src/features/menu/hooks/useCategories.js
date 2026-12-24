import { useQuery } from "@tanstack/react-query";
import { getCategories } from "../services/category.service";
import { getTableToken } from "@/lib/table-token";

export const useCategories = () => {
  return useQuery({
    queryKey: ["categories", getTableToken()],
    queryFn: getCategories,
  });
};

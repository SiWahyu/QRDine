import { useQuery } from "@tanstack/react-query";
import { getMenus } from "../services/menu.service";
import { getTableToken } from "@/lib/table-token";

export const useMenus = () => {
  return useQuery({
    queryKey: ["menus", getTableToken()],
    queryFn: getMenus,
  });
};
